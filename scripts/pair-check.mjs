#!/usr/bin/env node
// Start a frontend + backend pair with dev.mjs and prove they work together through the frontend
// app's own /api/v1, then stop everything.
//   node scripts/pair-check.mjs <frontend> <backend> [--swagger]
// Exits 0 only when every check passed and the pair stopped cleanly.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { assertValidationError, taskFields } from '../conformance/backend/behavior.mjs'
import { checkSwagger } from '../conformance/backend/swagger.mjs'
import { cli, request, runChecks } from '../conformance/shared.mjs'
import { frontendDir } from './checkout.mjs'
import { API_PORT, READY_LINE, FRONTEND_PORT, parseArgs } from './dev.mjs'

const TASKS = '/api/v1/tasks'
const START_TIMEOUT = 9 * 60_000 // the first run downloads images, modules, and build tools
const STOP_TIMEOUT = 90_000
const REQUEST_TIMEOUT = 60_000 // a dev server compiles the route on its first request

// Redirects are refused: the frontend must forward the request, not send the client elsewhere.
const send = (baseUrl, path, body, headers = {}) =>
  request(baseUrl, path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    ...(body === undefined
      ? {}
      : { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }),
  })

function assertCorrelation(response, body, label, suppliedId) {
  const id = response.headers.get('x-request-id')
  assert.match(id ?? '', /^[A-Za-z0-9._-]{1,128}$/, `${label}: missing or invalid request ID`)
  if (suppliedId) assert.equal(id, suppliedId, `${label}: must preserve the caller request ID`)
  assert.equal(body.meta?.requestId, id, `${label}: meta.requestId must match the response header`)
}

async function readData(response, status, label) {
  const text = await response.text()
  assert.equal(response.status, status, `${label}: expected ${status}, got ${response.status} ${text.slice(0, 300)}`)
  let body
  try {
    body = JSON.parse(text)
  } catch {
    assert.fail(`${label}: the body must be JSON, got ${text.slice(0, 300)}`)
  }
  assert.equal(body?.success, true, `${label}: must use the success envelope`)
  assertCorrelation(response, body, label)
  return body.data
}

function assertTask(task, input, label) {
  assert.deepEqual(Object.keys(task ?? {}).sort(), taskFields, `${label}: task fields must match the contract`)
  assert.ok(typeof task.id === 'string' && task.id, `${label}: a task id must be a string`)
  for (const [field, value] of Object.entries({ ...input, status: 'PENDING' })) {
    assert.equal(task[field], value, `${label}: ${field} must be kept`)
  }
}

export function pairChecks(frontendUrl, apiUrl) {
  // The highest priority sorts first, so the task is on the first page even with older data.
  const input = { title: `Pair check ${randomUUID()}`, description: 'frontend to backend', priority: 10 }
  let id
  const created = () => assert.ok(id, 'no task was created')
  return [
    ['create through the frontend', async () => {
      const task = await readData(await send(frontendUrl, TASKS, input), 201, 'create')
      assertTask(task, input, 'create')
      id = task.id
    }],
    ['list through the frontend includes the created task', async () => {
      created()
      const page = await readData(await send(frontendUrl, TASKS), 200, 'list')
      assert.ok(Array.isArray(page?.data), 'list: data.data must be an array')
      const task = page.data.find((item) => item.id === id)
      assert.ok(task, `list: the created task ${id} is missing`)
      assertTask(task, input, 'list')
    }],
    ['the backend itself holds the created task', async () => {
      created()
      assertTask(await readData(await send(apiUrl, `${TASKS}/${id}`), 200, 'backend read'), input, 'backend read')
    }],
    ['validation error through the frontend', async () => {
      const id = randomUUID()
      const response = await send(frontendUrl, TASKS, { title: '   ' }, { 'x-request-id': id })
      const body = await assertValidationError(response, 'title', 'blank title')
      assertCorrelation(response, body, 'blank title', id)
    }],
  ]
}

const timeout = (ms, value) => new Promise((done) => setTimeout(done, ms, value).unref())

// Runs `command` (dev.mjs), waits for its ready line, runs `check`, and always stops it.
export async function withPair(command, check, { startTimeout = START_TIMEOUT, stopTimeout = STOP_TIMEOUT, write } = {}) {
  // Its own process group: a Ctrl-C reaches it once, from here, so it can stop in order.
  const child = spawn(command[0], command.slice(1), { stdio: ['ignore', 'pipe', 'pipe'], detached: true })
  const exited = new Promise((done) => {
    child.on('error', (error) => done(error.message))
    child.on('exit', (code, signal) => done(code ?? signal))
  })
  let output = ''
  const ready = new Promise((done) => {
    child.stdout.setEncoding('utf8').on('data', (chunk) => {
      output += chunk
      if (output.split('\n').slice(0, -1).includes(READY_LINE)) done('ready')
      output = output.slice(output.lastIndexOf('\n') + 1)
    })
  })
  if (write) {
    child.stdout.on('data', write)
    child.stderr.setEncoding('utf8').on('data', write)
  } else {
    child.stdout.pipe(process.stdout, { end: false })
    child.stderr.pipe(process.stderr, { end: false })
  }

  let interrupted
  const interrupt = new Promise((done) => { interrupted = (signal) => done(`received ${signal}`) })
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP']
  for (const signal of signals) process.on(signal, interrupted)

  const stopped = exited.then((status) => { throw new Error(`the pair stopped early (${status}); see its log above`) })
  const cancelled = interrupt.then((why) => { throw new Error(why) })
  for (const promise of [stopped, cancelled]) promise.catch(() => {})
  const failures = []
  try {
    const state = await Promise.race([ready, stopped, cancelled, timeout(startTimeout, 'timeout')])
    assert.equal(state, 'ready', `the pair was not ready within ${startTimeout / 1000}s`)
    await Promise.race([check(), stopped, cancelled])
  } catch (error) {
    failures.push(error)
  }

  const kill = (signal) => { try { child.kill(signal) } catch { /* gone */ } }
  kill('SIGTERM')
  const status = await Promise.race([exited, timeout(stopTimeout, 'timeout')])
  if (status === 'timeout') {
    kill('SIGTERM') // a second signal makes dev.mjs kill its servers at once
    if (await Promise.race([exited, timeout(10_000, 'timeout')]) === 'timeout') kill('SIGKILL')
  }
  for (const signal of signals) process.off(signal, interrupted)
  if (status !== 0 && failures.length === 0) failures.push(new Error(`the pair did not stop cleanly (${status})`))
  if (failures.length) throw failures[0]
}

async function main(argv) {
  const swagger = argv.at(-1) === '--swagger'
  const parsed = parseArgs(swagger ? argv.slice(0, -1) : argv)
  if (parsed.help) { cli.info('Usage: node scripts/pair-check.mjs <frontend> <backend> [--swagger]'); return 0 }
  if (parsed.error) { cli.error(parsed.error); return 2 }
  const name = `${parsed.frontend} + ${parsed.backend}`
  const dev = fileURLToPath(new URL('./dev.mjs', import.meta.url))
  const started = Date.now()
  try {
    const api = `http://localhost:${API_PORT}`
    const checks = pairChecks(`http://localhost:${FRONTEND_PORT}`, api)
    if (swagger) {
      const workspace = resolve(import.meta.dirname, '..', frontendDir(parsed.frontend))
      checks.push(['create, read and reject a task in Swagger UI', () => checkSwagger(api, workspace)])
    }
    await withPair([process.execPath, dev, parsed.frontend, parsed.backend], () => runChecks(checks))
  } catch (error) {
    cli.error(`\nFAILED ${name}: ${error.message}`)
    return 1
  }
  cli.info(`\nPASSED ${name} in ${Math.round((Date.now() - started) / 1000)}s`)
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2))
}
