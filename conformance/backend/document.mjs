import assert from 'node:assert/strict'

// Frontend templates generate their client types from /openapi.json, reading them by
// path. These helpers check what the generated types depend on, whatever the
// framework calls its schemas or however it spells null and composition.
const isNull = (schema) => schema.type === 'null'

export const resolveSchema = (document, schema, label) => {
  assert.ok(schema, `OpenAPI must describe ${label}`)
  if (schema.$ref) {
    const target = schema.$ref.split('/').slice(1).reduce((node, key) => node?.[key], document)
    return resolveSchema(document, target, label)
  }
  if (schema.allOf) {
    const parts = [...schema.allOf, { ...schema, allOf: undefined }].map((part) => resolveSchema(document, part, label))
    return parts.reduce((merged, part) => ({
      ...merged,
      ...Object.fromEntries(Object.entries(part).filter(([, value]) => value !== undefined)),
      nullable: merged.nullable || part.nullable,
      properties: { ...merged.properties, ...part.properties },
      // Type generators read each part alone: every part that describes a field
      // must also require it, or the generated type is optional.
      required: Object.keys({ ...merged.properties, ...part.properties }).filter((name) =>
        parts.every((other) => !other.properties?.[name] || other.required?.includes(name))
      ),
    }), {})
  }
  const options = schema.anyOf ?? schema.oneOf
  if (options) {
    const present = options.filter((option) => !isNull(option))
    assert.equal(present.length, 1, `OpenAPI must give ${label} one type`)
    const only = resolveSchema(document, present[0], label)
    return { ...only, nullable: only.nullable || present.length < options.length }
  }
  if (Array.isArray(schema.type)) {
    const types = schema.type.filter((type) => type !== 'null')
    return { ...schema, nullable: types.length < schema.type.length, type: types[0] }
  }
  return schema
}

const taskPath = '/api/v1/tasks/{id}'
const statuses = ['CANCELLED', 'COMPLETED', 'IN_PROGRESS', 'PENDING']
const inputFields = ['description', 'priority', 'status', 'title']
const taskFields = ['createdAt', 'description', 'id', 'priority', 'status', 'title', 'updatedAt']

export const assertDocumentedTypes = (document) => {
  const resolve = (schema, label) => resolveSchema(document, schema, label)
  const property = (schema, name, label) => resolve(schema.properties?.[name], `${label} ${name}`)
  const requires = (schema, names, label) => {
    for (const name of names) assert.ok(schema.required?.includes(name), `OpenAPI must mark ${label} ${name} as required`)
  }
  const json = (message, label) => resolve(message?.content?.['application/json']?.schema, label)
  const operation = (path, method) => {
    const found = document.paths[path]?.[method]
    assert.ok(found, `OpenAPI must document ${method} ${path}`)
    return found
  }
  const success = (path, method, code) => {
    const label = `${method} ${path} ${code}`
    const envelope = json(operation(path, method).responses?.[code], label)
    requires(envelope, ['success', 'data'], label)
    return property(envelope, 'data', label)
  }
  const assertFields = (schema, label) => {
    const status = property(schema, 'status', label)
    assert.deepEqual([...(status.enum ?? [])].sort(), statuses, `OpenAPI must list every status in ${label}`)
    assert.match(property(schema, 'priority', label).type, /^(integer|number)$/, `OpenAPI ${label} priority must be a number`)
    assert.equal(property(schema, 'title', label).type, 'string', `OpenAPI ${label} title must be a string`)
    const description = property(schema, 'description', label)
    assert.equal(description.type, 'string', `OpenAPI ${label} description must be a string`)
    assert.ok(description.nullable, `OpenAPI must mark ${label} description as nullable`)
  }
  const assertTask = (schema, label) => {
    assert.deepEqual(Object.keys(schema.properties ?? {}).sort(), taskFields, `OpenAPI ${label} must have exactly the task fields`)
    requires(schema, taskFields, label)
    assertFields(schema, label)
    for (const name of ['id', 'createdAt', 'updatedAt']) {
      assert.equal(property(schema, name, label).type, 'string', `OpenAPI ${label} ${name} must be a string`)
    }
  }
  const assertInput = (method, path, required) => {
    const label = `${method} ${path} body`
    const schema = json(operation(path, method).requestBody, label)
    assert.deepEqual(Object.keys(schema.properties ?? {}).sort(), inputFields, `OpenAPI ${label} must have exactly the input fields`)
    assert.deepEqual(schema.required ?? [], required, `OpenAPI ${label} must require ${required.join() || 'nothing'}`)
    assertFields(schema, label)
  }

  const list = success('/api/v1/tasks', 'get', '200')
  requires(list, ['data', 'meta'], 'task list')
  const rows = property(list, 'data', 'task list')
  assert.equal(rows.type, 'array', 'OpenAPI task list data must be an array')
  assertTask(resolve(rows.items, 'task list item'), 'task list item')
  const meta = property(list, 'meta', 'task list')
  requires(meta, ['page', 'pageSize', 'total'], 'task list meta')
  const query = (operation('/api/v1/tasks', 'get').parameters ?? [])
    .map((parameter) => resolve(parameter, 'task list query'))
    .filter((parameter) => parameter.in === 'query')
  for (const parameter of query) assert.ok(!parameter.required, `OpenAPI must mark the ${parameter.name} query as optional`)
  const filter = (name) => resolve(query.find((parameter) => parameter.name === name)?.schema, `the ${name} query`)
  for (const name of ['page', 'pageSize']) {
    assert.match(filter(name).type ?? '', /^(integer|number)$/, `OpenAPI ${name} query must be a number`)
  }
  assert.deepEqual([...(filter('status').enum ?? [])].sort(), statuses, 'OpenAPI must list every status in the status query')

  assertTask(success('/api/v1/tasks', 'post', '201'), 'created task')
  assertTask(success(taskPath, 'get', '200'), 'task')
  assertTask(success(taskPath, 'patch', '200'), 'updated task')
  assertInput('post', '/api/v1/tasks', ['title'])
  assertInput('patch', taskPath, [])

  const failure = json(operation('/api/v1/tasks', 'post').responses?.['422'], 'the 422 response')
  requires(failure, ['success', 'statusCode', 'message', 'error'], '422 response')
  const messages = resolve(property(failure, 'errors', '422 response').additionalProperties, '422 response errors')
  assert.equal(messages.type, 'array', 'OpenAPI 422 errors must map each field to an array of messages')
  assert.equal(resolve(messages.items, '422 message').type, 'string', 'OpenAPI 422 messages must be strings')
}
