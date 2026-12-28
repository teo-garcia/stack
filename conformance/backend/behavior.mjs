import assert from 'node:assert/strict'

import { readJson, request } from '../shared.mjs'
import { assertDocumentedTypes } from './document.mjs'

const tasksPath = '/api/v1/tasks'
export const taskFields = [
  'createdAt',
  'description',
  'id',
  'priority',
  'status',
  'title',
  'updatedAt',
]
const internalDetail =
  /insert into|select .* from|relation "|sqlstate|econn|connection refused|byte sequence|traceback|stack trace|\bat [\w.$]+\(/i

const send = (baseUrl, method, path, body, headers = {}) =>
  request(baseUrl, path, {
    method,
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
    headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
  })

const assertError = async (response, statuses, label) => {
  const text = await response.text()
  assert.ok(
    [statuses].flat().includes(response.status),
    `${label}: expected ${[statuses].flat().join(' or ')}, got ${response.status} ${text.slice(0, 160)}`
  )
  let body
  try {
    body = JSON.parse(text)
  } catch {
    assert.fail(`${label}: error body must be JSON`)
  }
  assert.equal(body.success, false, `${label}: must use the error envelope`)
  assert.equal(typeof body.error, 'string', `${label}: must use the error envelope`)
  assert.equal(body.statusCode, response.status, `${label}: statusCode must match the response`)
  assert.doesNotMatch(text, internalDetail, `${label}: must not expose internal details`)
  return body
}

const create = async (baseUrl, body) => {
  const response = await send(baseUrl, 'POST', tasksPath, body)
  assert.equal(response.status, 201, `create must return 201, got ${response.status}`)
  return (await readJson(response)).data
}

const taskUrl = (id) => `${tasksPath}/${id}`

const readTask = async (baseUrl, id) => {
  const response = await request(baseUrl, taskUrl(id))
  assert.equal(response.status, 200, 'saved task must remain readable')
  return (await readJson(response)).data
}

// One shape everywhere, so a form can show each message beside its field.
export const assertValidationError = async (response, field, label) => {
  const body = await assertError(response, 422, label)
  assert.equal(body.error, 'ValidationError', `${label}: a 422 must use the error name ValidationError`)
  const entries = Object.entries(body.errors ?? {})
  assert.ok(
    !Array.isArray(body.errors) &&
      entries.length > 0 &&
      entries.every(([, messages]) => Array.isArray(messages) && messages.length > 0 && messages.every((message) => message && typeof message === 'string')),
    `${label}: errors must map each field to its messages, got ${JSON.stringify(body.errors)}`
  )
  assert.deepEqual(Object.keys(body.errors), [field], `${label}: errors must name the field ${field}`)
  return body
}

const invalidTasks = {
  'blank title': ['title', { title: '   ' }],
  'missing title': ['title', { description: 'a' }],
  'null title': ['title', { title: null }],
  'numeric title': ['title', { title: 123 }],
  'title over 255 characters': ['title', { title: 'x'.repeat(256) }],
  'null character in title': ['title', { title: 'a\u0000b' }],
  'unknown field': ['unexpected', { title: 'a', unexpected: true }],
  'unknown status': ['status', { title: 'a', status: 'nope' }],
  'priority over 10': ['priority', { title: 'a', priority: 99 }],
  'description over 2000 characters': ['description', { title: 'a', description: 'x'.repeat(2001) }],
  'array instead of object': ['body', [1]],
}

const invalidQueries = ['page=0', 'page=abc', 'pageSize=0', 'pageSize=100000', 'status=nope']

export const behaviorChecks = (baseUrl) => [
  [
    'task lifecycle and field names',
    async () => {
      const task = await create(baseUrl, { title: 'Conformance', description: 'kept', priority: 3 })
      assert.deepEqual(Object.keys(task).sort(), taskFields, 'task fields must be camelCase and complete')
      assert.equal(task.status, 'PENDING')
      assert.equal(typeof task.id, 'string', 'a task id must be a string')
      for (const field of ['createdAt', 'updatedAt']) {
        assert.match(task[field], /^\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:\d\d)$/, `${field} must be ISO-8601 with an offset`)
      }

      const renamed = await send(baseUrl, 'PATCH', taskUrl(task.id), { title: 'Renamed' })
      assert.equal(renamed.status, 200)
      const updated = (await readJson(renamed)).data
      assert.equal(updated.title, 'Renamed')
      assert.equal(updated.description, 'kept', 'PATCH must leave omitted fields unchanged')
      assert.equal(updated.priority, 3, 'PATCH must leave omitted fields unchanged')

      const cleared = await send(baseUrl, 'PATCH', taskUrl(task.id), { description: null })
      assert.equal(cleared.status, 200, 'PATCH with description null must clear it')
      assert.equal((await readTask(baseUrl, task.id)).description, null, 'a cleared description must read back as null')

      const removed = await send(baseUrl, 'DELETE', taskUrl(task.id))
      assert.equal(removed.status, 204)
      await assertError(await request(baseUrl, taskUrl(task.id)), 404, 'read after delete')
      await assertError(await send(baseUrl, 'DELETE', taskUrl(task.id)), 404, 'second delete')
    },
  ],
  [
    'pagination',
    async () => {
      const created = [await create(baseUrl, { title: 'Page 1' }), await create(baseUrl, { title: 'Page 2' })]
      const response = await request(baseUrl, `${tasksPath}?page=1&pageSize=1`)
      assert.equal(response.status, 200)
      const { data } = await readJson(response)
      assert.equal(data.data.length, 1, 'pageSize must limit the page')
      assert.equal(data.meta.page, 1)
      assert.equal(data.meta.pageSize, 1)
      assert.ok(data.meta.total >= 2, 'total must count every match')
      for (const query of invalidQueries) {
        await assertValidationError(await request(baseUrl, `${tasksPath}?${query}`), query.split('=')[0], query)
      }
      for (const { id } of created) await send(baseUrl, 'DELETE', taskUrl(id))
    },
  ],
  [
    'invalid input',
    async () => {
      for (const [label, [field, body]] of Object.entries(invalidTasks)) {
        await assertValidationError(await send(baseUrl, 'POST', tasksPath, body), field, label)
      }
      const { id } = await create(baseUrl, { title: 'Invalid changes', description: 'kept', priority: 3 })
      try {
        const saved = await readTask(baseUrl, id)
        assert.deepEqual(Object.keys(saved).sort(), taskFields)
        for (const [field, changes] of [
          ['title', { title: ' ' }],
          ['title', { title: null }],
          ['status', { status: 'nope' }],
          ['unexpected', { unexpected: true }],
          ['title', { priority: 7, title: ' ' }],
        ]) {
          const label = `PATCH ${JSON.stringify(changes)}`
          await assertValidationError(await send(baseUrl, 'PATCH', taskUrl(id), changes), field, label)
          assert.deepEqual(await readTask(baseUrl, id), saved, `${label}: rejected PATCH must leave the task unchanged`)
        }
      } finally {
        await send(baseUrl, 'DELETE', taskUrl(id))
      }
      await assertError(await send(baseUrl, 'POST', tasksPath, '{"title":'), 400, 'malformed JSON')
      await assertError(
        await send(baseUrl, 'POST', tasksPath, 'title=a', { 'content-type': 'text/plain' }),
        [400, 415, 422],
        'unsupported content type'
      )
      await assertError(
        await send(baseUrl, 'POST', tasksPath, { title: 'a', description: 'x'.repeat(2_000_000) }),
        [413, 422],
        'two-megabyte body'
      )
    },
  ],
  [
    'unknown resources and methods',
    async () => {
      await assertError(await request(baseUrl, taskUrl('00000000-0000-4000-8000-000000000000')), 404, 'absent task')
      await assertError(await request(baseUrl, taskUrl('not-an-id')), 404, 'malformed task id')
      await assertError(await send(baseUrl, 'DELETE', tasksPath), [404, 405], 'unsupported method')
      const malformed = await request(baseUrl, '/api/v1/%E0%A4%A')
      assert.ok([400, 404].includes(malformed.status), `malformed path must return 400 or 404, got ${malformed.status}`)
    },
  ],
  [
    'security headers and request IDs',
    async () => {
      const response = await request(baseUrl, tasksPath)
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
      assert.match(response.headers.get('x-frame-options') ?? '', /^(DENY|SAMEORIGIN)$/)
      for (const header of ['content-security-policy', 'referrer-policy']) {
        assert.ok(response.headers.get(header), `${header} must be set`)
      }
      for (const value of ['bad id <script>', 'a'.repeat(500)]) {
        const replaced = (await request(baseUrl, tasksPath, { headers: { 'x-request-id': value } })).headers.get('x-request-id')
        assert.match(replaced ?? '', /^[\w.-]{1,128}$/, 'an invalid x-request-id must be replaced')
      }
    },
  ],
  [
    'documented operations',
    async () => {
      const document = await readJson(await request(baseUrl, '/openapi.json'))
      const item = document.paths['/api/v1/tasks/{id}']
      assert.ok(document.paths[tasksPath]?.post?.responses?.['201'], 'OpenAPI must document POST tasks 201')
      assert.ok(document.paths[tasksPath]?.post?.responses?.['422'], 'OpenAPI must document POST tasks 422')
      for (const method of ['get', 'patch', 'delete']) {
        assert.ok(item?.[method]?.responses?.['404'], `OpenAPI must document ${method} task 404`)
      }
      const serialized = JSON.stringify(document)
      assert.ok(!serialized.includes('"created_at"'), 'OpenAPI must use camelCase fields')
    },
  ],
  [
    'documented types',
    async () => assertDocumentedTypes(await readJson(await request(baseUrl, '/openapi.json'))),
  ],
  [
    'unmatched requests share one metric route',
    async () => {
      await request(baseUrl, '/__conformance__/scan-1')
      await request(baseUrl, '/__conformance__/scan-2')
      const body = await (await request(baseUrl, '/metrics')).text()
      const series = body.split('\n').filter((line) => line.startsWith('http_requests_total{'))
      assert.ok(
        series.some((line) => line.includes('route="unmatched"') && line.includes('status="404"')),
        'unknown routes must be counted as route="unmatched"'
      )
      assert.ok(!series.some((line) => line.includes('scan-')), 'raw unknown paths must not become labels')
    },
  ],
]

export const corsChecks = (baseUrl, origin) => [
  [
    'CORS',
    async () => {
      const preflight = (value) =>
        request(baseUrl, tasksPath, {
          headers: {
            'access-control-request-headers': 'content-type',
            'access-control-request-method': 'POST',
            origin: value,
          },
          method: 'OPTIONS',
        })
      assert.equal((await preflight(origin)).headers.get('access-control-allow-origin'), origin)
      const refused = (await preflight('https://not-allowed.example')).headers.get('access-control-allow-origin')
      assert.ok(![`https://not-allowed.example`, '*'].includes(refused), 'CORS must not allow other origins')
    },
  ],
]

// The application runs with TRUST_PROXY_HOPS=1, as it does behind the bundled nginx.
export const proxyChecks = (baseUrl) => [
  [
    'rate limits follow the client behind one proxy',
    async () => {
      const from = (address) => request(baseUrl, tasksPath, { headers: { 'x-forwarded-for': address } })
      const remaining = (response) => Number(response.headers.get('x-ratelimit-remaining'))
      const suffix = 1 + Math.floor(Math.random() * 250)
      const first = remaining(await from(`198.51.100.${suffix}`))
      const second = remaining(await from(`198.51.100.${suffix}`))
      const other = remaining(await from(`203.0.113.${suffix}`))
      assert.ok(second < first, 'one client must use up its own limit')
      assert.ok(other > second, 'another client must have its own limit')
      const spoofed = remaining(await from(`192.0.2.${suffix}, 198.51.100.${suffix}`))
      assert.ok(spoofed < second, 'a client-supplied X-Forwarded-For entry must not reset the limit')

      const blockedClient = `198.18.0.${suffix}`
      const limit = Number((await from(blockedClient)).headers.get('x-ratelimit-limit'))
      assert.ok(limit > 0 && limit <= 1000, 'run conformance with a THROTTLE_LIMIT of at most 1000')
      let blocked
      // A fixed window may roll over once part-way, so allow two windows' worth of requests.
      for (let count = 0; count <= 2 * limit && blocked?.status !== 429; count += 1) blocked = await from(blockedClient)
      const retryAfter = Number(blocked.headers.get('retry-after') ?? Number.NaN)
      assert.equal(blocked.headers.get('x-ratelimit-remaining'), '0', '429 must keep the rate-limit headers')
      await assertError(blocked, 429, 'exhausted limit')
      assert.ok(retryAfter > 0, '429 must include Retry-After in seconds')
    },
  ],
]

const settled = async (baseUrl, status) => {
  const deadline = Date.now() + 45_000
  while (Date.now() < deadline) {
    try {
      if ((await request(baseUrl, '/health/ready')).status === status) return
    } catch {
      // The dependency is still changing state.
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  assert.fail(`readiness did not become ${status}`)
}

const readinessWithin = async (baseUrl, milliseconds) => {
  const started = Date.now()
  const response = await request(baseUrl, '/health/ready')
  assert.ok(Date.now() - started < milliseconds, `readiness must answer within ${milliseconds} ms during an outage`)
  assert.equal(response.status, 503)
  return (await readJson(response)).checks
}

export const outageChecks = (baseUrl, { redis, postgres }) => [
  [
    'Redis outage keeps the API available',
    async () => {
      await redis.stop()
      try {
        const checks = await readinessWithin(baseUrl, 6_000)
        assert.deepEqual(checks, { database: 'up', redis: 'down' })
        assert.equal((await request(baseUrl, '/health/live')).status, 200)
        assert.equal((await request(baseUrl, tasksPath)).status, 200, 'requests must succeed without Redis')
      } finally {
        await redis.start()
      }
      await settled(baseUrl, 200)
    },
  ],
  [
    'database outage fails fast and recovers',
    async () => {
      await postgres.stop()
      try {
        const checks = await readinessWithin(baseUrl, 6_000)
        assert.deepEqual(checks, { database: 'down', redis: 'up' })
        assert.equal((await request(baseUrl, '/health/live')).status, 200)
        await assertError(await request(baseUrl, tasksPath), [500, 503], 'database outage')
      } finally {
        await postgres.start()
      }
      await settled(baseUrl, 200)
    },
  ],
]
