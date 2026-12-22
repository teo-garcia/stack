import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Keep this contract independent of the scheduled jobs. A matrix can finish
// successfully even after a row has been accidentally dropped or replaced.
export function checkPairMatrix(matrix, result) {
  assert.equal(result, 'success', 'Every scheduled pair must pass')
  assert.deepEqual(Object.keys(matrix), ['include'], 'Use an explicit list of pairs')
  const pairs = matrix.include.map(({ web, backend }) => `${web} + ${backend}`)
  assert.deepEqual(pairs.sort(), [
    'angular + gin',
    'next + django',
    'next + nest',
    'react-router + adonis',
    'react-router + fastapi',
    'tanstack + spring',
  ], 'Expected the six web and backend pairs exactly once')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  checkPairMatrix(JSON.parse(readFileSync(0, 'utf8')), process.env.RESULT)
}
