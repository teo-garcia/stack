import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'

import { runChecks } from '../conformance/shared.mjs'
import { READY_LINE } from './dev.mjs'
import { pairChecks, withPair } from './pair-check.mjs'

const invalid = { success: false, statusCode: 422, message: 'Validation failed', error: 'ValidationError', errors: { title: ['must not be blank'] } }

// A pair in one server: it answers as both the frontend and the backend. Overrides break one part.
async function results(overrides = {}) {
  const tasks = []
  const routes = {
    create: (input) => {
      const now = new Date().toISOString()
      const task = { id: `task-${tasks.length}`, status: 'PENDING', createdAt: now, updatedAt: now, ...input }
      tasks.push(task)
      return [201, { success: true, data: task }]
    },
    list: () => [200, { success: true, data: { data: tasks, meta: { page: 1, pageSize: 20, total: tasks.length } } }],
    read: (id) => [200, { success: true, data: tasks.find((task) => task.id === id) }],
    invalid: () => [422, invalid],
    ...overrides,
  }
  const server = createServer(async (req, res) => {
    let text = ''
    for await (const chunk of req) text += chunk
    const input = text && JSON.parse(text)
    const [status, body, headers] = req.method === 'POST'
      ? (input.title.trim() ? routes.create(input) : routes.invalid())
      : req.url === '/api/v1/tasks' ? routes.list() : routes.read(req.url.split('/').pop())
    const requestId = req.headers['x-request-id'] ?? 'generated-id'
    res.writeHead(status, { 'content-type': 'application/json', 'x-request-id': requestId, ...headers })
    res.end(typeof body === 'string' ? body : JSON.stringify({ meta: { requestId }, ...body }))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const url = `http://127.0.0.1:${server.address().port}`
  const failed = {}
  for (const [name, check] of pairChecks(url, url)) {
    try { await check() } catch (error) { failed[name] = error.message }
  }
  await new Promise((done) => server.close(done))
  return failed
}

const CREATE = 'create through the frontend'
const LIST = 'list through the frontend includes the created task'
const BACKEND = 'the backend itself holds the created task'
const INVALID = 'validation error through the frontend'

test('a working pair passes every check', async () => {
  assert.deepEqual(await results(), {})
})

test('a proxy replacing the caller ID in both the header and envelope fails', async () => {
  const failed = await results({
    invalid: () => [422, { ...invalid, meta: { requestId: 'replaced' } }, { 'x-request-id': 'replaced' }],
  })
  assert.match(failed[INVALID], /caller request ID/)
})

test('a generated header without a matching envelope request ID fails', async () => {
  const failed = await results({ create: () => [201, { success: true, meta: {} }] })
  assert.match(failed[CREATE], /meta.requestId/)
})

test('a wrong 422 shape fails only the validation check', async () => {
  const shapes = {
    'errors as a list': { ...invalid, errors: [{ field: 'title', message: 'blank' }] },
    'message instead of a list of messages': { ...invalid, errors: { title: 'blank' } },
    'no messages': { ...invalid, errors: { title: [] } },
    'missing errors': { ...invalid, errors: undefined },
    'another field': { ...invalid, errors: { name: ['blank'] } },
    'an extra field': { ...invalid, errors: { title: ['blank'], name: ['blank'] } },
    'another error name': { ...invalid, error: 'Unprocessable Entity' },
    'success envelope': { ...invalid, success: true },
  }
  for (const [label, body] of Object.entries(shapes)) {
    assert.deepEqual(Object.keys(await results({ invalid: () => [422, body] })), [INVALID], label)
  }
})

test('a validation error with another status fails', async () => {
  const failed = await results({ invalid: () => [400, { ...invalid, statusCode: 400 }] })
  assert.match(failed[INVALID], /expected 422, got 400/)
})

test('a missing task fails, even when the list is not empty', async () => {
  const other = { id: 'other', title: 'Other' }
  for (const data of [[], [other]]) {
    const failed = await results({ list: () => [200, { success: true, data: { data, meta: {} } }] })
    assert.deepEqual(Object.keys(failed), [LIST])
    assert.match(failed[LIST], /is missing/)
  }
})

test('a task the backend never received fails', async () => {
  const failed = await results({ read: () => [404, { success: false, statusCode: 404 }] })
  assert.deepEqual(Object.keys(failed), [BACKEND])
})

test('the frontend answering while the backend is down fails every check', async () => {
  const down = () => [503, { success: false, statusCode: 503, message: 'Backend unavailable', error: 'Service Unavailable' }]
  const failed = await results({ create: down, list: down, read: down, invalid: down })
  assert.deepEqual(Object.keys(failed), [CREATE, LIST, BACKEND, INVALID])
  assert.match(failed[CREATE], /expected 201, got 503.*Backend unavailable/)
})

test('changed fields, a numeric id, an HTML page, and a redirect fail the create check', async () => {
  const task = { id: 'a', title: 'x', description: 'frontend to backend', priority: 10, status: 'PENDING', createdAt: '', updatedAt: '' }
  const answers = {
    'snake case field': (input) => [201, { success: true, data: { ...task, ...input, createdAt: undefined, created_at: '' } }],
    'numeric id': (input) => [201, { success: true, data: { ...task, ...input, id: 1 } }],
    'lost value': (input) => [201, { success: true, data: { ...task, ...input, priority: 0 } }],
    'no envelope': (input) => [201, { ...task, ...input }],
    'HTML page': () => [201, '<!doctype html>'],
    redirect: () => [307, '', { location: 'http://127.0.0.1:1/api/v1/tasks' }],
  }
  for (const [label, create] of Object.entries(answers)) assert.ok((await results({ create }))[CREATE], label)
})

const shared = new URL('../conformance/shared.mjs', import.meta.url).href
const script = (code) => [process.execPath, '--input-type=module', '-e', `import { cli } from ${JSON.stringify(shared)}; ${code}`]
const readyThen = (onStop) => script(`process.on('SIGTERM', () => { ${onStop} }); setInterval(() => {}, 1000); cli.info(${JSON.stringify(READY_LINE)})`)
const quiet = { write: () => {} }

test('withPair runs the checks once ready and stops the pair', async () => {
  let ran = false
  await withPair(readyThen('process.exit(0)'), async () => { ran = true }, quiet)
  assert.ok(ran)
})

test('withPair fails when a check fails, and still stops the pair', async () => {
  let log = ''
  const failures = []
  const failing = () => runChecks([['broken', async () => assert.fail('broken')]], { error: (message) => failures.push(message) })
  await assert.rejects(withPair(readyThen("cli.info('stopped'); process.exit(0)"), failing, { write: (s) => { log += s } }), /1 of 1 checks failed/)
  assert.deepEqual(failures, ['✗ broken: broken'])
  assert.match(log, /stopped/)
})

test('withPair fails when the pair exits early, never gets ready, or stops badly', async () => {
  const never = async () => assert.fail('the checks must not run')
  await assert.rejects(withPair(script('process.exit(1)'), never, quiet), /stopped early \(1\)/)
  await assert.rejects(withPair(script('process.exit(0)'), never, quiet), /stopped early \(0\)/)
  await assert.rejects(withPair(script('setInterval(() => {}, 1000)'), never, { ...quiet, startTimeout: 200 }), /not ready within 0.2s/)
  await assert.rejects(withPair(readyThen('process.exit(3)'), async () => {}, quiet), /did not stop cleanly \(3\)/)
})

test('withPair fails when the pair dies during the checks', async () => {
  const dies = script(`cli.info(${JSON.stringify(READY_LINE)}); setTimeout(() => process.exit(1), 100)`)
  await assert.rejects(withPair(dies, () => new Promise(() => {}), quiet), /stopped early \(1\)/)
})
