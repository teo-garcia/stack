import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { BACKEND_NAMES, SERVER_FRONTENDS } from './checkout.mjs'
import { API_PORT, BACKENDS, DB_PORT, REDIS_PORT, buildBackendEnv, checkStarters, createPrefixer, descendants, parseArgs, parseEnvFile, requiredTools, frontendEnv } from './dev.mjs'

test('parseArgs accepts a valid pair and --help', () => {
  for (const frontend of SERVER_FRONTENDS) {
    for (const backend of BACKEND_NAMES) assert.deepEqual(parseArgs([frontend, backend]), { frontend, backend })
  }
  assert.equal(parseArgs(['--help']).help, true)
})

test('parseArgs names the choices for unknown values and explains astro', () => {
  assert.match(parseArgs(['foo', 'nest']).error, /Unknown frontend "foo".*angular, next, react-router, tanstack/)
  assert.match(parseArgs(['next', 'foo']).error, /Unknown backend "foo".*nest, fastapi, django, spring, gin/)
  assert.match(parseArgs(['astro', 'nest']).error, /static/)
  assert.match(parseArgs(['next']).error, /Expected/)
})

test('parseEnvFile handles quotes, comments and blanks', () => {
  const env = parseEnvFile('# c\nA=1\nB="two words"  # x\nC=\nD=3 # trailing\nexport E=5\n')
  assert.deepEqual(env, { A: '1', B: 'two words', C: '', D: '3', E: '5' })
})

test('buildBackendEnv moves ports and URLs onto the dev ports', () => {
  const ex = parseEnvFile('PORT=3000\nDATABASE_PORT=5432\nREDIS_PORT=6379\nDATABASE_URL=jdbc:postgresql://localhost:5432/x\nOPENAPI_SERVER_URL=http://localhost:3000\nOTEL_ENABLED=true')
  const env = buildBackendEnv('spring', ex)
  assert.equal(env.PORT, String(API_PORT))
  assert.equal(env.DATABASE_PORT, String(DB_PORT))
  assert.equal(env.REDIS_PORT, String(REDIS_PORT))
  assert.equal(env.DATABASE_URL, `jdbc:postgresql://localhost:${DB_PORT}/x`)
  assert.equal(env.OPENAPI_SERVER_URL, `http://localhost:${API_PORT}`)
})

test('local pairs enable Swagger and use the serving origin without an explicit URL', () => {
  for (const name of BACKEND_NAMES) {
    const env = buildBackendEnv(name, {})
    assert.equal(env.DOCS_ENABLED, 'true')
    if (['spring', 'gin', 'nest'].includes(name)) assert.equal(env.OPENAPI_SERVER_URL, '/')
  }
})

test('the launcher respects explicit documentation overrides', () => {
  const options = { DOCS_ENABLED: 'false', OPENAPI_SERVER_URL: 'https://api.example.com' }
  const env = buildBackendEnv('nest', { DOCS_ENABLED: 'true' }, options)
  assert.equal(env.DOCS_ENABLED, 'false')
  assert.equal(env.OPENAPI_SERVER_URL, options.OPENAPI_SERVER_URL)
})

test('only catalog backends are offered and each has runtime settings', () => {
  assert.deepEqual(Object.keys(BACKENDS).sort(), [...BACKEND_NAMES].sort())
  assert.match(parseArgs(['__proto__', 'nest']).error, /Unknown frontend/)
  assert.match(parseArgs(['next', 'constructor']).error, /Unknown backend/)
  for (const b of Object.values(BACKENDS)) for (const k of ['tools', 'deps', 'urlVars']) assert.ok(k in b)
})

test('dev suggests the clone and install commands from the catalog root', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'stack-dev-'))
  t.after(() => rmSync(root, { recursive: true }))
  const check = () => checkStarters('next', 'django', root).problems
  const frontend = join(root, 'next-template-fullstack')
  const api = join(root, 'django-template-monolith')
  assert.match(check().join('\n'), /node scripts\/checkout.mjs next django/)
  mkdirSync(frontend)
  mkdirSync(api)
  assert.match(check().join('\n'), /Inspect the existing path/)
  writeFileSync(join(frontend, 'package.json'), '{}')
  writeFileSync(join(api, 'Makefile'), '')
  assert.match(check()[0], /pnpm --dir next-template-fullstack install --frozen-lockfile/)
  assert.match(check()[1], /uv sync --frozen --directory django-template-monolith/)
  mkdirSync(join(frontend, 'node_modules'))
  mkdirSync(join(api, '.venv'))
  assert.deepEqual(check(), [])
})

test('frontendEnv points the frontend at the backend', () => {
  assert.equal(frontendEnv().API_BASE_URL, `http://localhost:${API_PORT}`)
})

test('requiredTools lists only what the pair needs', () => {
  assert.deepEqual(requiredTools('gin'), ['docker', 'make', 'go', 'pnpm'])
  assert.deepEqual(requiredTools('nest'), ['docker', 'make', 'pnpm'])
  assert.deepEqual(requiredTools('django'), ['docker', 'make', 'uv', 'pnpm'])
})

test('createPrefixer prefixes whole lines across chunks', () => {
  const out = []
  const p = createPrefixer('nest', (s) => out.push(s), 4)
  p.push('a\nb')
  p.push('c\n\nd')
  p.flush()
  assert.deepEqual(out, ['[nest] a', '[nest] bc', '[nest] ', '[nest] d'])
})

test('descendants walks the process tree', () => {
  const ps = '10 1\n11 10\n12 11\n13 10\n20 1\n'
  assert.deepEqual(descendants(ps, 10).sort(), [11, 12, 13])
  assert.deepEqual(descendants(ps, 20), [])
})
