import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { active, checkCatalog } from './check.mjs'
import { disabledWorkflows } from './workflows.mjs'

test('only active starters and shared packages are monitored', () => {
  assert.equal(active.length, 20)
  assert.equal(active.filter((name) => name.endsWith('config-shared')).length, 9)
  assert.ok(active.includes('gin-template-monolith'))
  assert.ok(active.includes('gotest-config-shared'))
  assert.ok(active.includes('next-template-fullstack'))
  assert.ok(!active.includes('adonis-template-monolith'))
  assert.ok(active.includes('expo-template-mobile'))
  assert.ok(!active.some((name) => name.endsWith('-microservice')))
})

test('reports a workflow that GitHub disabled for inactivity', () => {
  const report = disabledWorkflows({
    'next-template-fullstack': [{ name: 'CI', state: 'active' }],
    'nest-template-monolith': [
      { name: 'CI', state: 'active' },
      { name: 'Security Scan', state: 'disabled_inactivity' },
    ],
  })
  assert.deepEqual(report, ['nest-template-monolith: Security Scan is disabled_inactivity'])
})

test('passes when every workflow is enabled', () => {
  assert.deepEqual(disabledWorkflows({ 'gin-template-monolith': [{ name: 'CI', state: 'active' }] }), [])
})

test('rejects inactive links in Active, stale destinations, duplicate entries and missing headings', () => {
  const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8')
  const extra = '[Adonis](https://github.com/teo-garcia/adonis-template-monolith)'
  for (const broken of [
    readme.replace('## Active', '## Retired'),
    readme.replace('## Inactive', extra + '\n## Inactive'),
    readme.replace('expo-template-mobile', 'expo-invalid'),
    readme + '\n' + extra,
    readme.replace('## Inactive', '[Expo](https://github.com/teo-garcia/expo-template-mobile)\n## Inactive'),
  ]) assert.throws(() => checkCatalog(broken), /Catalog links|headings/)
})
