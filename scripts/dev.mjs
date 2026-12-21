#!/usr/bin/env node
// Run a web template and a backend template together for local development.
//   node scripts/dev.mjs <web> <backend>      e.g. node scripts/dev.mjs next nest
// Plain Node, no dependencies. Settings go through the environment only: no .env file is
// written or changed. Only the backend's PostgreSQL and Redis run in Docker.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import net from 'node:net'
import { dirname, join, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

export const WEB_PORT = 3000
export const API_PORT = 3001
export const DB_PORT = 15432 // host ports that leave 5432 and 6379 alone
export const REDIS_PORT = 16379

const NODE_APP = { tools: ['pnpm'], deps: ['node_modules', 'pnpm install --frozen-lockfile'] }
const PY_APP = { tools: ['uv'], deps: ['.venv', 'uv sync --frozen'] }
const GO_APP = { tools: ['go'], deps: null } // modules download on first run
const JAVA_APP = { tools: ['java'], deps: null } // ./mvnw downloads on first run

// What differs per backend. `dbPort` is the compose/env variable that sets the published
// PostgreSQL port, `portVar` the variable the app listens on, `urlVars` hold host:port
// values that must follow the new ports. `makeVars` stops Makefiles from sourcing `.env`
// (ENV_FILE=/dev/null is not a regular file, so the sourcing is skipped).
export const BACKENDS = {
  nest: { ...NODE_APP, portVar: 'PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL', 'OPENAPI_SERVER_URL'], extra: { OTEL_ENABLED: 'false' } },
  adonis: { ...NODE_APP, portVar: 'PORT', dbPort: 'DB_PORT', urlVars: [], extra: { OTEL_ENABLED: 'false' }, generate: ['APP_KEY'] },
  fastapi: { ...PY_APP, portVar: 'PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL'], extra: {} },
  django: { ...PY_APP, portVar: 'PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL'], extra: {} },
  spring: { ...JAVA_APP, portVar: 'PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL', 'OPENAPI_SERVER_URL'], extra: {}, makeVars: ['ENV_FILE=/dev/null'] },
  gin: { ...GO_APP, portVar: 'PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL', 'OPENAPI_SERVER_URL'], extra: {}, makeVars: ['ENV_FILE=/dev/null'] },
  'laravel-go': { ...GO_APP, portVar: 'SERVER_PORT', dbPort: 'DATABASE_PORT', urlVars: ['DATABASE_URL', 'REDIS_URL', 'APP_URL'], extra: {}, makeVars: ['ENV_FILE=/dev/null'] },
}
export const WEBS = {
  next: { dir: 'next-template-fullstack' },
  'react-router': { dir: 'react-router-template-fullstack' },
  tanstack: { dir: 'tanstack-template-fullstack' },
  angular: { dir: 'angular-template-fullstack' },
}
// Printed once both servers answer; pair-check.mjs waits for it.
export const READY_LINE = `  web  http://localhost:${WEB_PORT}`
const backendDir = (name) => `${name}-template-monolith`
const PROBES = { docker: ['--version'], make: ['--version'], uv: ['--version'], go: ['version'], java: ['-version'], pnpm: ['--version'] }

export const usage = () => `Usage: node scripts/dev.mjs <web> <backend>

Runs a web template on :${WEB_PORT} and a backend on :${API_PORT} (PostgreSQL :${DB_PORT} and Redis :${REDIS_PORT} in Docker).

  web      ${Object.keys(WEBS).join(', ')}   (astro is static: it has nothing to forward /api/v1 to)
  backend  ${Object.keys(BACKENDS).join(', ')}

Example: node scripts/dev.mjs next nest`

// ---- pure logic (tested in dev.test.mjs) ----

export function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) return { help: true }
  if (argv.length !== 2) return { error: `Expected <web> <backend>, got ${argv.length} argument(s). See --help.` }
  const [web, backend] = argv
  if (web === 'astro') return { error: 'astro is static: it has no server to forward /api/v1 to, so there is nothing to run against a backend. Use one of: ' + Object.keys(WEBS).join(', ') + '.' }
  if (!(web in WEBS)) return { error: `Unknown web "${web}". Choose one of: ${Object.keys(WEBS).join(', ')}.` }
  if (!(backend in BACKENDS)) return { error: `Unknown backend "${backend}". Choose one of: ${Object.keys(BACKENDS).join(', ')}.` }
  return { web, backend }
}

export function parseEnvFile(text) {
  const out = {}
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    const q = v[0]
    if ((q === '"' || q === "'") && v.lastIndexOf(q) > 0) v = v.slice(1, v.lastIndexOf(q))
    else v = v.replace(/\s+#.*$/, '')
    out[m[1]] = v
  }
  return out
}

// Backend settings = the repository's own .env.example, moved onto the dev ports.
export function buildBackendEnv(name, example, key = () => randomBytes(32).toString('base64url')) {
  const b = BACKENDS[name]
  const own = example[b.portVar]
  const env = { ...example, ...b.extra, [b.portVar]: String(API_PORT), [b.dbPort]: String(DB_PORT), REDIS_PORT: String(REDIS_PORT) }
  for (const k of b.urlVars) {
    if (env[k] === undefined) continue
    env[k] = env[k].replace(':5432', `:${DB_PORT}`).replace(':6379', `:${REDIS_PORT}`)
    if (own) env[k] = env[k].replace(`:${own}`, `:${API_PORT}`)
  }
  for (const k of b.generate ?? []) if (!env[k]) env[k] = key()
  return env
}

export const webEnv = () => ({
  PORT: String(WEB_PORT),
  APP_PORT: String(WEB_PORT),
  API_BASE_URL: `http://localhost:${API_PORT}`,
  OTEL_ENABLED: 'false',
})

export const requiredTools = (backend) => ['docker', 'make', ...BACKENDS[backend].tools, 'pnpm']
  .filter((t, i, all) => all.indexOf(t) === i)

// Splits streamed chunks into lines and writes each with a `[name]` prefix.
export function createPrefixer(name, write, width = name.length) {
  const tag = `[${name}]`.padEnd(width + 2)
  let rest = ''
  return {
    push(chunk) {
      const lines = (rest + chunk).split(/\r?\n/)
      rest = lines.pop()
      for (const l of lines) write(`${tag} ${l}\n`)
    },
    flush() {
      if (rest) write(`${tag} ${rest}\n`)
      rest = ''
    },
  }
}

// `ps -A -o pid=,ppid=` output -> every descendant pid of root.
export function descendants(psOutput, root) {
  const kids = new Map()
  for (const line of psOutput.split('\n')) {
    const [pid, ppid] = line.trim().split(/\s+/).map(Number)
    if (!pid) continue
    if (!kids.has(ppid)) kids.set(ppid, [])
    kids.get(ppid).push(pid)
  }
  const out = []
  const walk = (p) => { for (const c of kids.get(p) ?? []) { out.push(c); walk(c) } }
  walk(root)
  return out
}

// ---- side effects ----

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...opts })
const alive = (pid) => { try { process.kill(pid, 0); return true } catch { return false } }
const groupAlive = (pid) => { try { process.kill(-pid, 0); return true } catch { return false } }

function portBusy(port) {
  const probe = (host) => new Promise((res) => {
    const s = net.connect({ port, host })
    s.setTimeout(500, () => { s.destroy(); res(false) })
    s.on('connect', () => { s.destroy(); res(true) })
    s.on('error', () => res(false))
  })
  const bind = () => new Promise((res) => {
    const s = net.createServer()
    s.on('error', () => res(true))
    s.listen(port, () => s.close(() => res(false)))
  })
  return Promise.all([probe('127.0.0.1'), probe('::1'), bind()]).then((r) => r.some(Boolean))
}

async function preflight(web, backend, root) {
  const problems = []
  const dirs = [[web, WEBS[web].dir, NODE_APP.deps], [backend, backendDir(backend), BACKENDS[backend].deps]]
  const present = []
  for (const [name, dir, deps] of dirs) {
    const path = join(root, dir)
    if (!existsSync(path) || readdirSync(path).length === 0) {
      problems.push(`${dir} is not checked out. Run: git submodule update --init ${dir}`)
      continue
    }
    present.push(dir)
    if (deps && !existsSync(join(path, deps[0]))) problems.push(`${dir}: dependencies are not installed. Run: cd ${dir} && ${deps[1]}`)
  }
  const missing = requiredTools(backend).filter((t) => run(t, PROBES[t], { stdio: 'ignore' }).status !== 0)
  for (const t of missing) problems.push(`${t} is required but was not found (or does not run) on PATH.`)
  if (!missing.includes('docker') && run('docker', ['info'], { stdio: 'ignore' }).status !== 0) problems.push('Docker is not running. Start Docker, then run this again.')
  for (const [port, what] of [[WEB_PORT, 'web app'], [API_PORT, 'backend'], [DB_PORT, 'PostgreSQL'], [REDIS_PORT, 'Redis']]) {
    if (await portBusy(port)) problems.push(`Port ${port} (${what}) is already in use. Free it first (find the owner with: lsof -nP -iTCP:${port} -sTCP:LISTEN).` + (port >= DB_PORT ? ` If an earlier run left it, "docker ps" shows a templates-dev-* project: docker compose -p <project> stop` : ''))
  }
  return { problems, present }
}

function containerConflicts(project, composeEnv, cwd) {
  const cfg = run('docker', ['compose', '-p', project, 'config', '--format', 'json'], { cwd, env: composeEnv })
  if (cfg.status !== 0) return [`docker compose config failed: ${cfg.stderr.trim().split('\n')[0]}`]
  const services = JSON.parse(cfg.stdout).services
  const out = []
  for (const s of ['db', 'redis']) {
    const name = services[s]?.container_name
    if (!name) continue
    const found = run('docker', ['ps', '-a', '--filter', `name=^/${name}$`, '--format', '{{.Label "com.docker.compose.project"}}']).stdout
    if (!found.trim() && !found.includes('\n')) continue // no such container
    const owner = found.trim()
    if (owner !== project) out.push(`A container named ${name} already exists (${owner ? `compose project "${owner}"` : 'not from compose'}, not ours). Not touching it; stop or rename it, or run this from a different checkout.`)
  }
  return out
}

function startProcess(name, cmd, args, { cwd, env }, out, procs) {
  const child = spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true }) // own process group
  const p = { name, child, pid: child.pid, exited: null }
  for (const s of [child.stdout, child.stderr]) {
    s.setEncoding('utf8')
    s.on('data', (c) => out[name].push(c))
  }
  p.done = new Promise((res) => child.on('close', (code, sig) => { p.exited = { code, sig }; out[name].flush(); res(p.exited) }))
  procs.push(p)
  return p
}

async function stopTree(p) {
  if (!p.pid) return
  const ps = run('ps', ['-A', '-o', 'pid=,ppid='], { stdio: ['ignore', 'pipe', 'ignore'] }).stdout ?? ''
  const tree = descendants(ps, p.pid)
  const signal = (sig) => {
    try { process.kill(-p.pid, sig) } catch { /* group gone */ }
    for (const pid of tree) { try { process.kill(pid, sig) } catch { /* gone */ } }
  }
  signal('SIGTERM')
  for (let i = 0; i < 80 && (groupAlive(p.pid) || tree.some(alive)); i++) await sleep(100)
  if (groupAlive(p.pid) || tree.some(alive)) { signal('SIGKILL'); await sleep(300) }
}

async function waitHttp(url, procs, timeoutMs) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    const dead = procs.find((p) => p.exited)
    if (dead) return `${dead.name} exited before ${url} answered`
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2000) })
      if (r.ok) return null
    } catch { /* not up yet */ }
    await sleep(500)
  }
  return `${url} did not answer within ${timeoutMs / 1000}s`
}

async function waitHealthy(project, cwd, env, timeoutMs) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    const ids = run('docker', ['compose', '-p', project, 'ps', '-q', 'db', 'redis'], { cwd, env }).stdout.split('\n').filter(Boolean)
    const states = ids.map((id) => run('docker', ['inspect', '-f', '{{.State.Health.Status}}', id]).stdout.trim())
    if (ids.length === 2 && states.every((s) => s === 'healthy')) return null
    await sleep(1000)
  }
  return 'PostgreSQL/Redis did not become healthy in time (docker compose -p ' + project + ' logs)'
}

export async function main(argv) {
  const parsed = parseArgs(argv)
  if (parsed.help) { console.log(usage()); return 0 }
  if (parsed.error) { console.error(parsed.error); return 2 }
  const { web, backend } = parsed
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const { problems, present } = await preflight(web, backend, root)
  const apiDir = join(root, backendDir(backend))
  const webDir = join(root, WEBS[web].dir)
  let example = {}
  if (present.includes(backendDir(backend))) {
    const f = join(apiDir, '.env.example')
    if (existsSync(f)) example = parseEnvFile(readFileSync(f, 'utf8'))
    else problems.push(`${backendDir(backend)}/.env.example is missing; cannot derive the settings.`)
  }
  const apiEnv = { ...process.env, ...buildBackendEnv(backend, example) }
  const project = `templates-dev-${backend}`
  if (!problems.length) problems.push(...containerConflicts(project, apiEnv, apiDir))
  if (problems.length) {
    console.error(`Cannot start ${web} + ${backend}:`)
    for (const p of problems) console.error(`  - ${p}`)
    return 1
  }

  const width = Math.max(web.length, backend.length, 'setup'.length)
  const out = Object.fromEntries([web, backend, 'setup'].map((n) => [n, createPrefixer(n, (s) => process.stdout.write(s), width)]))
  const log = (m) => process.stdout.write(`[dev] ${m}\n`)
  const procs = []
  let stopping = false
  let exitCode = 0
  let finish
  const finished = new Promise((r) => { finish = r })
  const compose = (...args) => run('docker', ['compose', '-p', project, ...args], { cwd: apiDir, env: apiEnv })
  const stopAll = async (why) => {
    if (stopping) return
    stopping = true
    log(`${why}; stopping`)
    await Promise.all(procs.map(stopTree))
    const r = compose('stop', 'db', 'redis')
    log(r.status === 0 ? `docker compose stop done (project ${project}; data kept in its volumes)` : `docker compose stop failed: ${r.stderr.trim()}`)
    // Docker can hold the published ports for a few seconds; wait so the next run can start at once.
    for (let i = 0; i < 30 && ((await portBusy(DB_PORT)) || (await portBusy(REDIS_PORT))); i++) await sleep(500)
    finish()
  }
  const onSignal = (sig) => {
    if (!stopping) return void stopAll(`received ${sig}`)
    for (const p of procs) { try { process.kill(-p.pid, 'SIGKILL') } catch { /* gone */ } } // second signal: do not wait
  }
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => onSignal(s))

  // 1. databases
  log(`starting PostgreSQL :${DB_PORT} and Redis :${REDIS_PORT} (compose project ${project})`)
  const up = compose('up', '-d', 'db', 'redis')
  if (up.status !== 0) { console.error(up.stderr.trim()); await stopAll('database start failed'); return 1 }
  const unhealthy = await waitHealthy(project, apiDir, apiEnv, 90000)
  if (unhealthy && !stopping) { console.error(unhealthy); await stopAll('database start failed'); return 1 }
  if (stopping) return exitCode

  // 2. migrations
  const makeVars = BACKENDS[backend].makeVars ?? []
  log(`migrating: make db-deploy`)
  const mig = startProcess('setup', 'make', ['db-deploy', ...makeVars], { cwd: apiDir, env: apiEnv }, out, procs)
  const migrated = await mig.done
  procs.splice(procs.indexOf(mig), 1)
  if (stopping) return exitCode
  if (migrated.code !== 0) { console.error(`migration failed (exit ${migrated.code ?? migrated.sig})`); await stopAll('migration failed'); return 1 }

  // 3. both dev servers
  const api = startProcess(backend, 'make', ['dev', ...makeVars], { cwd: apiDir, env: apiEnv }, out, procs)
  const front = startProcess(web, 'pnpm', ['dev'], { cwd: webDir, env: { ...process.env, ...webEnv() } }, out, procs)
  const first = Promise.race([api.done.then((e) => [api, e]), front.done.then((e) => [front, e])])
  void first.then(async ([p, e]) => {
    if (stopping) return
    exitCode = e.code === 0 ? 0 : 1
    console.error(`${p.name} exited (${e.code ?? e.sig})`)
    await stopAll(`${p.name} exited`)
  })

  // 4. readiness
  const apiUrl = `http://localhost:${API_PORT}`
  const webUrl = `http://localhost:${WEB_PORT}`
  const err = await waitHttp(`${apiUrl}/health/ready`, procs, 240000) ?? await waitHttp(`${webUrl}/api/health`, procs, 240000)
  if (err && !stopping) { console.error(err); exitCode = 1; await stopAll('startup failed') }
  if (!stopping) console.log(`\n${READY_LINE}\n  api  ${apiUrl}\n  docs ${apiUrl}/docs\n\n  Ctrl-C stops both and the databases (data is kept).\n`)

  await finished
  return exitCode
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1) })
}
