import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { after, before, beforeEach, test } from 'node:test'

import { runBackendConformance } from './run.mjs'

// A minimal in-memory backend that honors the contract. Each defect breaks one
// rule, so the suite must prove that it rejects the breakage.
const origin = 'http://localhost:3000'
const limit = 120
const state = { defects: new Set(), hits: new Map(), outage: new Set(), tasks: new Map(), unmatched: 0 }
let baseUrl
let server

const broken = (name) => state.defects.has(name)

const statuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']
const invalidTaskField = (task) => {
  if (Array.isArray(task)) return 'body'
  const unknown = Object.keys(task).find((key) => !['title', 'description', 'status', 'priority'].includes(key))
  if (unknown && !broken('unknown fields')) return unknown
  if ('title' in task && (typeof task.title !== 'string' || !task.title.trim() || task.title.length > 255 || task.title.includes('\u0000'))) return 'title'
  if ((task.description ?? '').length > 2000) return 'description'
  if (task.status !== undefined && !statuses.includes(task.status)) return 'status'
  if ((task.priority ?? 0) > 10) return 'priority'
}

const invalidQueryField = (query) => {
  const page = Number(query.get('page') ?? 1)
  const pageSize = Number(query.get('pageSize') ?? 20)
  if (!(page >= 1)) return 'page'
  if (!(pageSize >= 1 && pageSize <= 100)) return 'pageSize'
  if (query.get('status') === 'nope') return 'status'
}

// Mixes the spellings that frameworks emit: $ref, allOf, anyOf with null, and type arrays.
const openapi = () => {
  const string = { type: 'string' }
  const input = {
    description: { anyOf: [string, { type: 'null' }] },
    priority: { type: 'integer' },
    status: { $ref: '#/components/schemas/Status' },
    title: string,
  }
  const task = { ...input, createdAt: string, description: { type: ['string', 'null'] }, id: broken('documented id') ? { type: 'integer' } : string, updatedAt: string }
  const body = (schema) => ({ content: { 'application/json': { schema } } })
  const success = (data) =>
    body({ allOf: [{ $ref: '#/components/schemas/SuccessEnvelope' }, { properties: { data }, required: broken('documented data') ? [] : ['data'], type: 'object' }] })
  const failure = body({ $ref: '#/components/schemas/ErrorEnvelope' })
  const one = { $ref: '#/components/schemas/Task' }
  const integer = { type: 'integer' }
  const list = {
    properties: {
      data: { items: one, type: 'array' },
      meta: { properties: { page: integer, pageSize: integer, total: integer }, required: ['page', 'pageSize', 'total'], type: 'object' },
    },
    required: ['data', 'meta'],
    type: 'object',
  }
  return {
    components: {
      schemas: {
        ErrorEnvelope: {
          properties: {
            error: string,
            errors: { additionalProperties: { items: string, type: 'array' }, type: 'object' },
            message: string,
            statusCode: integer,
            success: { type: 'boolean' },
          },
          required: ['success', 'statusCode', 'message', 'error'],
          type: 'object',
        },
        Status: { enum: statuses, type: 'string' },
        SuccessEnvelope: { properties: { data: {}, success: { type: 'boolean' } }, required: ['success', 'data'], type: 'object' },
        Task: { properties: task, required: broken('documented required') ? ['id'] : Object.keys(task), type: 'object' },
      },
    },
    openapi: '3.1.0',
    paths: {
      '/api/v1/tasks': {
        get: {
          parameters: [
            { in: 'query', name: 'page', schema: integer },
            { in: 'query', name: 'pageSize', schema: integer },
            { in: 'query', name: 'status', required: broken('documented query'), schema: { $ref: '#/components/schemas/Status' } },
          ],
          responses: { 200: success(list) },
        },
        post: { requestBody: body({ properties: input, required: ['title'], type: 'object' }), responses: { 201: success(one), 422: failure } },
      },
      '/api/v1/tasks/{id}': {
        delete: { responses: { 204: {}, 404: failure } },
        get: { responses: { 200: success(one), 404: failure } },
        patch: { requestBody: body({ properties: input, type: 'object' }), responses: { 200: success(one), 404: failure } },
      },
    },
  }
}

const readBody = async (incoming) => {
  let text = ''
  for await (const chunk of incoming) text += chunk
  return text
}

const handle = async (incoming, response) => {
  const { method } = incoming
  const url = new URL(incoming.url, baseUrl)
  const given = incoming.headers['x-request-id']
  const requestId = given && (broken('request IDs') || /^[\w.-]{1,128}$/.test(given)) ? given : randomUUID()
  const common = { timestamp: new Date().toISOString(), version: '1' }
  const send = (statusCode, body, headers = {}) => {
    response.writeHead(statusCode, {
      'content-security-policy': "default-src 'none'",
      'content-type': 'application/json',
      'referrer-policy': 'no-referrer',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'x-request-id': requestId,
      ...(incoming.headers.origin === origin ? { 'access-control-allow-origin': origin } : {}),
      ...headers,
    })
    response.end(body === undefined ? undefined : JSON.stringify(body))
  }
  const details = (statusCode) => ({ method, path: url.pathname, statusCode, timestamp: common.timestamp })

  if (url.pathname === '/health/live') return send(200, { ...common, status: 'ok' })
  if (url.pathname.startsWith('/health')) {
    const check = (name) => (state.outage.has(name) ? 'down' : 'up')
    const status = state.outage.size ? 'degraded' : 'ok'
    return send(state.outage.size ? 503 : 200, {
      ...common,
      checks: { database: check('postgres'), redis: check('redis') },
      status,
    })
  }
  if (url.pathname === '/docs') {
    response.writeHead(200, { 'content-type': 'text/html' })
    return response.end('<html>Swagger loads /openapi.json</html>')
  }
  if (url.pathname === '/openapi.json') return send(200, openapi())
  if (url.pathname === '/metrics') {
    response.writeHead(200, { 'content-type': 'text/plain' })
    const label = broken('metrics') ? 'other' : 'unmatched'
    return response.end(
      `http_requests_total{route="${label}",status="404"} ${state.unmatched}\nhttp_request_duration_seconds 0.1\n`
    )
  }

  const forwarded = (incoming.headers['x-forwarded-for'] ?? 'peer').split(',').map((entry) => entry.trim())
  const client = broken('proxy') ? forwarded[0] : forwarded.at(-1)
  const used = (state.hits.get(client) ?? 0) + 1
  state.hits.set(client, used)
  const rate = {
    'x-ratelimit-limit': String(limit),
    'x-ratelimit-remaining': String(Math.max(0, limit - used)),
    'x-ratelimit-reset': '1',
  }
  const invalid = (field) =>
    send(
      422,
      {
        ...details(422),
        error: 'ValidationError',
        errors: broken('error format') ? [{ field, message: 'is invalid' }] : { [field]: ['is invalid'] },
        message: 'Validation failed',
        meta: { requestId },
        success: false,
      },
      rate
    )
  const ok = (statusCode, data) =>
    send(statusCode, { ...details(statusCode), data, meta: { duration: 1, requestId, version: '1' }, success: true }, rate)
  const fail = (statusCode, message, headers = {}) =>
    send(
      statusCode,
      { ...details(statusCode), error: 'RequestError', message, meta: { requestId }, success: false },
      { ...rate, ...headers }
    )

  if (method === 'OPTIONS') return send(204)
  if (client !== 'peer' && used > limit) return fail(429, 'Too many requests', { 'retry-after': '30' })

  const collection = url.pathname === '/api/v1/tasks'
  const id = url.pathname.match(/^\/api\/v1\/tasks\/([\w-]+)$/)?.[1]
  if (!collection && !id) {
    state.unmatched += 1
    return fail(404, 'Resource not found')
  }
  if (state.outage.has('redis') && broken('redis outage')) return fail(500, 'Unavailable')
  if (state.outage.has('postgres')) {
    return fail(500, broken('leak') ? 'connect ECONNREFUSED 127.0.0.1:5432' : 'Internal server error')
  }
  if (collection && method === 'GET') {
    const field = invalidQueryField(url.searchParams)
    if (field) return invalid(field)
    const all = [...state.tasks.values()]
    const pageSize = Number(url.searchParams.get('pageSize') ?? 20)
    return ok(200, { data: all.slice(0, pageSize), meta: { page: 1, pageSize, total: all.length } })
  }
  if (id && !state.tasks.has(id)) return fail(404, 'Task not found')
  if (id && method === 'GET') return ok(200, state.tasks.get(id))
  if (id && method === 'DELETE') {
    state.tasks.delete(id)
    return send(204)
  }
  if (!(collection && method === 'POST') && !(id && method === 'PATCH')) return fail(405, 'Method not allowed')

  let input
  try {
    input = JSON.parse(await readBody(incoming))
  } catch {
    return fail(400, 'Malformed JSON')
  }
  const field = invalidTaskField(input) ?? (collection && !('title' in input) ? 'title' : undefined)
  if (id && field && broken('partial update') && 'priority' in input) {
    state.tasks.get(id).priority = input.priority
  }
  if (field) return invalid(field)
  if (id) {
    const changes = broken('null clears') && input.description === null ? {} : input
    state.tasks.set(id, { ...state.tasks.get(id), ...changes })
    return ok(200, state.tasks.get(id))
  }
  const created = { description: null, id: broken('numeric id') ? state.tasks.size + 1 : randomUUID(), priority: 0, status: 'PENDING', updatedAt: common.timestamp, ...input }
  created[broken('field names') ? 'created_at' : 'createdAt'] = common.timestamp
  state.tasks.set(created.id, created)
  return ok(201, created)
}

const dependency = (name) => ({
  start: async () => state.outage.delete(name),
  stop: async () => state.outage.add(name),
})

const runSuite = () =>
  runBackendConformance(baseUrl, {
    corsOrigin: origin,
    dependencies: { postgres: dependency('postgres'), redis: dependency('redis') },
    trustedProxy: true,
    logger: null,
  })

before(async () => {
  server = createServer((incoming, response) => {
    handle(incoming, response).catch((error) => response.destroy(error))
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

beforeEach(() => {
  for (const value of Object.values(state)) if (typeof value === 'object') value.clear()
  state.unmatched = 0
})

after(async () => {
  server.closeAllConnections()
  await new Promise((resolve) => server.close(resolve))
})

test('accepts a backend that implements the shared contract', runSuite)

for (const [defect, message] of Object.entries({
  'documented data': /data as required/,
  'documented id': /id must be a string/,
  'documented query': /status query as optional/,
  'documented required': /as required/,
  'error format': /map each field/,
  'field names': /camelCase/,
  leak: /internal details/,
  metrics: /unmatched/,
  'null clears': /read back as null/,
  'numeric id': /id must be a string/,
  'partial update': /rejected PATCH must leave the task unchanged/,
  proxy: /must not reset the limit/,
  'redis outage': /without Redis/,
  'request IDs': /must be replaced/,
  'unknown fields': /unknown field/,
})) {
  test(`rejects a backend with a broken rule: ${defect}`, async () => {
    state.defects.add(defect)
    await assert.rejects(runSuite(), (error) => {
      assert.ok(error instanceof AggregateError)
      assert.ok(error.errors.some((failure) => message.test(failure.message)), String(error.errors))
      return true
    })
  })
}
