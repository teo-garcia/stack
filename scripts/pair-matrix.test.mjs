import assert from 'node:assert/strict'
import { test } from 'node:test'

import { checkPairMatrix } from './pair-matrix.mjs'

const include = [
  { frontend: 'next', backend: 'nest' },
  { frontend: 'next', backend: 'django' },
  { frontend: 'react-router', backend: 'fastapi' },
  { frontend: 'angular', backend: 'gin' },
  { frontend: 'tanstack', backend: 'spring' },
]

test('accepts all five successful pairs in any order', () => {
  checkPairMatrix({ include }, 'success')
  checkPairMatrix({ include: [...include].reverse() }, 'success')
})

test('rejects missing, duplicate, replaced and excluded pairs despite a green job', () => {
  const partial = include.slice(0, -1)
  for (const rows of [partial, [...partial, include[0]], [...partial, { frontend: 'next', backend: 'spring' }]]) {
    assert.throws(() => checkPairMatrix({ include: rows }, 'success'), /five frontend and backend pairs/)
  }
  assert.throws(() => checkPairMatrix({ include, exclude: [include[0]] }, 'success'), /explicit list/)
})

test('rejects failed, skipped, cancelled and missing job results', () => {
  for (const result of ['failure', 'skipped', 'cancelled', undefined]) {
    assert.throws(() => checkPairMatrix({ include }, result), /Every scheduled pair must pass/)
  }
})
