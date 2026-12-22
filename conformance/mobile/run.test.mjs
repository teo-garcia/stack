import assert from 'node:assert/strict'
import { chmod, copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { assertHealthPayload } from '../shared.mjs'
import { runMobileConformance, SCENARIOS } from './run.mjs'
import { healthResponse, startStub } from './stub-server.mjs'

const freePort = () =>
  new Promise((resolve) => {
    const server = createServer()
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })

const client = async (t, fault) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mobile-conformance-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const maestro = path.join(directory, 'maestro.mjs')
  const port = await freePort()
  await copyFile(new URL('./fixtures/maestro.mjs', import.meta.url), maestro)
  await chmod(maestro, 0o755)
  await writeFile(path.join(directory, 'options.json'), JSON.stringify({ port, fault }))
  const summary = path.join(directory, 'summary.md')
  return {
    run: () => runMobileConformance({ appId: 'com.example.app', port, host: '127.0.0.1', maestro, summary }),
    report: () => readFile(summary, 'utf8'),
    calls: async () => (await readFile(path.join(directory, 'calls'))).length,
  }
}

test('stub health responses follow the backend health contract', () => {
  for (const mode of ['ok', 'degraded', 'down']) {
    const { statusCode, body } = healthResponse(mode)
    assertHealthPayload(body)
    assert.equal(body.status, mode)
    assert.equal(statusCode, mode === 'ok' ? 200 : 503)
  }
})

test('invalid stub body breaks the health contract', () => {
  assert.throws(() => assertHealthPayload(healthResponse('invalid').body))
})

test('pending stub never answers', async () => {
  const stub = await startStub({ mode: 'pending' })
  try {
    await assert.rejects(
      fetch(`${stub.url}/health`, { signal: AbortSignal.timeout(300) }),
      { name: 'TimeoutError' }
    )
  } finally {
    await stub.close()
  }
})

test('all six independent states run in a single process', async t => {
  assert.deepEqual(SCENARIOS.map(s => [s.mode, s.state]), [
    ['pending', 'CHECKING'],
    ['ok', 'OK'],
    ['degraded', 'DEGRADED'],
    ['down', 'DOWN'],
    ['invalid', 'UNREACHABLE'],
    [undefined, 'UNREACHABLE'],
  ])
  const suite = await client(t)
  await suite.run()
  assert.equal(await suite.calls(), 1)
  const report = await suite.report()
  assert.match(report, /Driver startup retries: 0/)
  assert.doesNotMatch(report, /incomplete/)
  for (const s of SCENARIOS) assert.ok(report.includes(`| ${s.name} | ${s.state} |`))
})

test('a client that always reports OK fails the other scenarios', async t => {
  const suite = await client(t, 'broken')
  await assert.rejects(suite.run(), error => {
    for (const s of SCENARIOS.filter(s => s.state !== 'OK')) assert.ok(error.message.includes(s.name))
    assert.doesNotMatch(error.message, /healthy backend/)
    return true
  })
  assert.equal(await suite.calls(), 1)
})

for (const fault of ['retry', 'ios']) {
  test(`one pre-flow driver timeout can recover (${fault})`, async t => {
    const suite = await client(t, fault)
    await suite.run()
    assert.equal(await suite.calls(), 2)
    assert.match(await suite.report(), /Driver startup retries: 1/)
  })
}

for (const fault of ['timeout', 'late', 'mixed', 'unknown', 'skipped', 'cleanup', 'signal', 'duplicate']) {
  test(`fail closed on ${fault}`, async t => {
    const suite = await client(t, fault)
    await assert.rejects(suite.run(), fault === 'duplicate' ? /Duplicate mobile scenario/ : /Mobile conformance failed/)
    assert.equal(await suite.calls(), fault === 'timeout' ? 2 : 1)
  })
}

test('rejects an invalid app ID or port', async () => {
  await assert.rejects(runMobileConformance({ appId: 'not an id', port: 1 }), /app ID/)
  await assert.rejects(runMobileConformance({ appId: 'com.example.app', port: 0 }), /port/)
})
