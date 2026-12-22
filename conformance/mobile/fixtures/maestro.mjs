#!/usr/bin/env node
// Mimic the suite protocol in a subprocess, including the real HTTP stub.
import { appendFileSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const { port, fault } = JSON.parse(readFileSync(join(dir, 'options.json')))
const calls = join(dir, 'calls')
appendFileSync(calls, 'x')
const first = readFileSync(calls, 'utf8').length === 1
const timeout = 'maestro.MaestroDriverStartupException$AndroidDriverTimeoutException: Maestro Android driver did not start up in time'
const iosTimeout = 'xcuitest.installer.LocalXCTestInstaller$IOSDriverTimeoutException: iOS driver not ready in time'

function fail(message) {
  throw new Error('\n' + message)
}

if (fault === 'timeout' || first && fault === 'retry') fail(timeout)
if (first && fault === 'ios') fail(iosTimeout)
if (fault === 'mixed') fail(timeout + '\nAssertion is false: expected CHECKING')
if (fault === 'unknown') fail('Timed out waiting for an element')
if (fault === 'signal') process.kill(process.pid, 'SIGTERM')

const observe = async () => {
  try {
    const response = await fetch('http://127.0.0.1:' + port + '/health', { signal: AbortSignal.timeout(500) })
    const body = await response.json()
    return ['ok', 'degraded', 'down'].includes(body.status) ? body.status.toUpperCase() : 'UNREACHABLE'
  } catch (error) {
    return error.name === 'TimeoutError' ? 'CHECKING' : 'UNREACHABLE'
  }
}

const suite = process.argv.at(-1)
const files = readdirSync(suite).filter(name => name.endsWith('.yaml'))
if (fault === 'skipped') files.pop()
if (fault === 'duplicate') files.push(files[0])
for (const file of files) {
  const yaml = readFileSync(join(suite, file), 'utf8')
  const url = yaml.match(/CONTROL: '([^']+)'/)[1]
  const state = yaml.match(/STATE: '([^']+)'/)[1]
  const report = phase => fetch(url + '/' + phase, { method: 'POST' })
  if (!(await report('start')).ok) fail('Unable to start test')
  if (fault === 'late') fail(timeout)
  const shown = fault === 'broken' ? 'OK' : await observe()
  if (shown === state) await report('pass')
  else process.exitCode = 1
}
if (fault === 'cleanup') process.exitCode = 1
