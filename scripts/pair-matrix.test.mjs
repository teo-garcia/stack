import assert from 'node:assert/strict'
import { test } from 'node:test'

import { checkPairMatrix } from './pair-matrix.mjs'

const include = [
  { web: 'next', backend: 'nest' },
  { web: 'next', backend: 'django' },
  { web: 'react-router', backend: 'adonis' },
  { web: 'react-router', backend: 'fastapi' },
  { web: 'angular', backend: 'gin' },
  { web: 'tanstack', backend: 'spring' },
]

test('accepts all six successful pairs in any order', () => {
  checkPairMatrix({ include }, 'success')
  checkPairMatrix({ include: [...include].reverse() }, 'success')
})

test('rejects missing, duplicate, replaced and excluded pairs despite a green job', () => {
  const five = include.slice(0, -1)
  for (const rows of [five, [...five, include[0]], [...five, { web: 'next', backend: 'spring' }]]) {
    assert.throws(() => checkPairMatrix({ include: rows }, 'success'), /six web and backend pairs/)
  }
  assert.throws(() => checkPairMatrix({ include, exclude: [include[0]] }, 'success'), /explicit list/)
})

test('rejects failed, skipped, cancelled and missing job results', () => {
  for (const result of ['failure', 'skipped', 'cancelled', undefined]) {
    assert.throws(() => checkPairMatrix({ include }, result), /Every scheduled pair must pass/)
  }
})
