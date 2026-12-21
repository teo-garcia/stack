import assert from 'node:assert/strict'
import { test } from 'node:test'
import { API_PORT, BACKENDS, DB_PORT, REDIS_PORT, buildBackendEnv, createPrefixer, descendants, parseArgs, parseEnvFile, requiredTools, webEnv } from './dev.mjs'

test('parseArgs accepts a valid pair and --help', () => {
  assert.deepEqual(parseArgs(['next', 'nest']), { web: 'next', backend: 'nest' })
  assert.equal(parseArgs(['--help']).help, true)
})

test('parseArgs names the choices for unknown values and explains astro', () => {
  assert.match(parseArgs(['foo', 'nest']).error, /Unknown web "foo".*next, react-router, tanstack, angular/)
  assert.match(parseArgs(['next', 'foo']).error, /Unknown backend "foo".*laravel-go/)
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

test('buildBackendEnv: adonis gets a generated APP_KEY, laravel-go uses SERVER_PORT and REDIS_URL', () => {
  assert.equal(buildBackendEnv('adonis', { PORT: '3333', APP_KEY: '' }, () => 'k').APP_KEY, 'k')
  assert.equal(buildBackendEnv('adonis', { APP_KEY: 'keep' }, () => 'k').APP_KEY, 'keep')
  const env = buildBackendEnv('laravel-go', { SERVER_PORT: '8000', REDIS_URL: 'redis://127.0.0.1:6379', APP_URL: 'http://localhost:8000' })
  assert.equal(env.SERVER_PORT, String(API_PORT))
  assert.equal(env.REDIS_URL, `redis://127.0.0.1:${REDIS_PORT}`)
  assert.equal(env.APP_URL, `http://localhost:${API_PORT}`)
})

test('every backend has a complete table row', () => {
  for (const b of Object.values(BACKENDS)) for (const k of ['tools', 'portVar', 'dbPort', 'urlVars', 'extra']) assert.ok(k in b)
})

test('webEnv points the web app at the backend', () => {
  assert.equal(webEnv().API_BASE_URL, `http://localhost:${API_PORT}`)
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
  assert.deepEqual(out, ['[nest] a\n', '[nest] bc\n', '[nest] \n', '[nest] d\n'])
})

test('descendants walks the process tree', () => {
  const ps = '10 1\n11 10\n12 11\n13 10\n20 1\n'
  assert.deepEqual(descendants(ps, 10).sort(), [11, 12, 13])
  assert.deepEqual(descendants(ps, 20), [])
})
