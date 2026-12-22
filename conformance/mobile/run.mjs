import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { appendFile, copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { startStub } from './stub-server.mjs'

// Mobile conformance: drives an installed app build with Maestro while a stub
// backend serves each health scenario. The app must be built with its API base
// URL pointing at the stub port (on an Android emulator, http://10.0.2.2:<port>)
// and must allow cleartext HTTP to that host in the conformance build.

export const SCENARIOS = [
  { name: 'pending health', mode: 'pending', state: 'CHECKING' },
  { name: 'healthy backend', mode: 'ok', state: 'OK' },
  { name: 'degraded backend (503)', mode: 'degraded', state: 'DEGRADED' },
  { name: 'down backend (503)', mode: 'down', state: 'DOWN' },
  { name: 'invalid health body', mode: 'invalid', state: 'UNREACHABLE' },
  { name: 'unreachable backend', mode: undefined, state: 'UNREACHABLE' },
]

// Retry a known driver initialization failure once, before any flow starts.
// Unknown errors, signals, assertions and partial runs always fail.
const startupTimeout = /^(?:maestro\.MaestroDriverStartupException\$AndroidDriverTimeoutException|xcuitest\.installer\.LocalXCTestInstaller\$IOSDriverTimeoutException): /m

async function launch(maestro, appId, directory, output) {
  const child = spawn(maestro, ['test', '--env', `APP_ID=${appId}`, directory], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  // Forward Maestro's own CLI output. Keep only a bounded copy for classification.
  const limit = 64 * 1024
  const text = { stdout: '', stderr: '' }
  for (const channel of ['stdout', 'stderr']) {
    if (output) child[channel].pipe(output[channel], { end: false })
    child[channel].on('data', chunk => {
      if (text[channel].length <= limit) text[channel] += chunk
    })
  }
  const [code, signal] = await once(child, 'close')
  const transcript = text.stdout + '\n' + text.stderr
  const startupFailure = code === 1 && transcript.length <= limit &&
    startupTimeout.test(transcript) && !/Running on |> Flow |assertion|FAILED|\[Passed\]/i.test(transcript)
  return { code, signal, startupFailure }
}

export const runMobileConformance = async ({
  appId,
  port,
  host = '0.0.0.0',
  maestro = 'maestro',
  summary,
  output,
}) => {
  assert.match(appId ?? '', /^[A-Za-z][\w.]*$/, 'app ID must be an application identifier')
  assert.ok(Number.isInteger(port) && port > 0 && port <= 65535, 'port must be the stub port the app was built against')

  // One Maestro process, six independent flows. The host-side script switches
  // the stub before launch and acknowledges only after the visible UI assertion.
  const started = new Set()
  const passed = new Map()
  let stub
  let active
  let failure
  const control = createServer(async (request, response) => {
    try {
      const match = /^\/(\d+)\/(start|pass)$/.exec(request.url)
      const scenario = match && SCENARIOS[Number(match[1])]
      if (request.method !== 'POST' || !scenario) return response.writeHead(404).end()
      if (match[2] === 'start') {
        assert.ok(!started.has(scenario), 'Duplicate mobile scenario')
        started.add(scenario)
        await stub?.close()
        stub = scenario.mode ? await startStub({ mode: scenario.mode, port, host }) : undefined
        active = { scenario, start: performance.now() }
      } else {
        assert.equal(active?.scenario, scenario, 'Unexpected mobile assertion')
        passed.set(scenario, Math.round(performance.now() - active.start))
        active = undefined
      }
      response.writeHead(200).end('ok')
    } catch (error) {
      failure ??= error
      response.writeHead(500).end()
    }
  })

  const directory = await mkdtemp(path.join(tmpdir(), 'mobile-flows-'))
  try {
    control.listen(0, '127.0.0.1')
    await once(control, 'listening')
    const base = `http://127.0.0.1:${control.address().port}`
    const template = await readFile(new URL('./flows/health.yaml', import.meta.url), 'utf8')
    await copyFile(new URL('./flows/report.js', import.meta.url), path.join(directory, 'report.js'))
    for (const [i, scenario] of SCENARIOS.entries()) {
      const flow = template.replace('__CONTROL__', `${base}/${i}`).replace('__STATE__', scenario.state)
      await writeFile(path.join(directory, `${i}-${scenario.mode ?? 'unreachable'}.yaml`), flow)
    }

    let result = await launch(maestro, appId, directory, output)
    const retry = result.startupFailure && !started.size && !failure
    if (retry) result = await launch(maestro, appId, directory, output)
    if (failure) throw failure
    const missing = SCENARIOS.filter(s => !passed.has(s))
    if (summary) {
      const rows = SCENARIOS.map(s => `| ${s.name} | ${s.state} | ${passed.has(s) ? passed.get(s) : 'incomplete'} |`)
      await appendFile(summary, [
        '### Mobile health checks', '', `Driver startup retries: ${Number(retry)}`, '',
        '| Scenario | Expected | Launch through assertion (ms) |', '| --- | --- | ---: |', ...rows, '',
      ].join('\n'))
    }
    if (result.code !== 0 || missing.length) {
      const failures = missing.map(s => `${s.name} expected ${s.state}`).join(', ')
      throw new Error(`Mobile conformance failed (Maestro ${result.signal ?? result.code}) ${failures}`)
    }
  } finally {
    control.close()
    control.closeAllConnections()
    await stub?.close()
    await rm(directory, { force: true, recursive: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runMobileConformance({
    appId: process.env.INPUT_APP_ID || process.argv[2],
    port: Number(process.env.INPUT_PORT || process.argv[3]),
    maestro: process.env.MAESTRO_BIN || 'maestro',
    summary: process.env.GITHUB_STEP_SUMMARY,
    output: process,
  })
}
