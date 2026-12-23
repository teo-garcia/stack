import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { selection } from '../../scripts/checkout.mjs'

const read = (file) => readFileSync(new URL('../../' + file, import.meta.url), 'utf8')
const catalog = read('README.md')
export const shared = [
  'eslint-config-shared', 'prettier-config-shared', 'tsconfig-shared', 'vitest-config-shared',
  'ruff-config-shared', 'mypy-config-shared', 'pytest-config-shared',
  'golangci-config-shared', 'gotest-config-shared',
]
export const active = [...selection(['--all']), ...shared]

const inactive = [
  'adonis-template-monolith', 'expo-template-mobile', 'laravel-go-template-monolith',
  'nest-template-microservice', 'fastapi-template-microservice', 'spring-template-microservice',
  'microservices-template-stack', 'observability-template-stack', 'terraform-template-baseline',
  'helm-template-baseline', 'python-core', 'react-native-shared', 'react-shared', 'ts-core',
]

export function checkCatalog(markdown) {
  const sections = markdown.split(/^## (Active|Inactive)\s*$/m)
  assert.deepEqual([sections.length, sections[1], sections[3]], [5, 'Active', 'Inactive'], 'Expected Active and Inactive headings')
  for (const [section, expected] of [[sections[2], active], [sections[4], inactive]]) {
    const names = [...section.matchAll(/\]\(https:\/\/github\.com\/teo-garcia\/([a-z0-9-]+)\)/g)]
      .map((match) => match[1])
    assert.deepEqual(names.sort(), [...expected].sort(), 'Catalog links must match the repository inventory')
  }
}

checkCatalog(catalog)

// Keep the existing branch check for expiring exceptions.
const today = process.env.GOVERNANCE_DATE ?? new Date().toISOString().slice(0, 10)
for (const line of read('STANDARDS.md').split('\n').filter((line) => line.includes('GHSA-'))) {
  const deadline = line.match(/through `(\d{4}-\d{2}-\d{2})`/)?.[1]
  if (!deadline || deadline < today) throw new Error('Missing or expired security review date in ' + line)
}
