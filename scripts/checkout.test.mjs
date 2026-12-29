import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

import { missingClones, selection } from './checkout.mjs'

test('checkout selects a starter, a pair, or all eleven independent repositories', () => {
  assert.deepEqual(selection(['expo']), ['expo-template-mobile'])
  assert.deepEqual(selection(['astro']), ['astro-template-fullstack'])
  assert.deepEqual(selection(['spring']), ['spring-template-monolith'])
  assert.deepEqual(selection(['next', 'nest']), ['next-template-fullstack', 'nest-template-monolith'])
  assert.deepEqual(selection(['--all']).sort(), [
    'angular-template-fullstack', 'astro-template-fullstack', 'django-template-monolith',
    'expo-template-mobile', 'fastapi-template-monolith', 'gin-template-monolith', 'nest-template-monolith',
    'next-template-fullstack', 'react-router-template-fullstack', 'spring-template-monolith',
    'tanstack-template-fullstack',
  ])
})

test('checkout rejects unknown names, invalid pairs and paths', () => {
  for (const args of [[], ['--all', 'gin'], ['../next'], ['next', 'unknown'], ['nest', 'next'], ['astro', 'gin'], ['expo', 'nest'], ['next', 'gin', 'nest']]) {
    assert.throws(() => selection(args), /Usage/)
  }
})

test('checkout skips existing clones and linked Git directories and refuses other paths', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'stack-checkout-'))
  t.after(() => rmSync(root, { recursive: true }))
  const frontend = join(root, 'next-template-fullstack')
  const api = join(root, 'nest-template-monolith')
  const missing = () => missingClones(['next', 'nest'], root)
  mkdirSync(join(frontend, '.git'), { recursive: true })
  assert.deepEqual(missing(), ['nest-template-monolith'])
  mkdirSync(api)
  assert.throws(missing, /already exists/)
  writeFileSync(join(api, '.git'), 'gitdir: ../.git/modules/nest-template-monolith')
  assert.deepEqual(missing(), [])
  writeFileSync(join(root, 'gin-template-monolith'), 'unrelated')
  symlinkSync(frontend, join(root, 'astro-template-fullstack'), 'dir')
  for (const name of ['gin', 'astro']) assert.throws(() => missingClones([name], root), /already exists/)
})

test('CLI clones an independent repository and preserves local work on rerun', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'stack-cli-'))
  t.after(() => rmSync(root, { recursive: true }))
  const repo = 'astro-template-fullstack'
  const origin = `https://github.com/teo-garcia/${repo}.git`
  const local = join(root, 'origin')
  execFileSync('git', ['init', '--quiet', local])
  for (const message of ['first', 'second']) {
    execFileSync('git', ['-C', local, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.org',
      'commit', '--no-gpg-sign', '--allow-empty', '-qm', message])
  }
  // Redirect the exact HTTPS URL to a local fixture and block network transports.
  const env = {
    ...process.env, GIT_ALLOW_PROTOCOL: 'file', GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: `url.${pathToFileURL(local).href}.insteadOf`, GIT_CONFIG_VALUE_0: origin,
  }
  for (const [actions, count] of [['false', '2'], ['true', '1']]) {
    const dir = join(root, actions)
    const script = join(dir, 'scripts', 'checkout.mjs')
    mkdirSync(join(dir, 'scripts'), { recursive: true })
    copyFileSync(new URL('./checkout.mjs', import.meta.url), script)
    symlinkSync(script, join(dir, 'checkout.mjs'))
    const run = () => execFileSync(process.execPath, [join(dir, 'checkout.mjs'), 'astro'], {
      env: { ...env, GITHUB_ACTIONS: actions }, stdio: 'pipe',
    })
    run()
    const work = join(dir, repo, 'local.txt')
    writeFileSync(work, 'local edit')
    run()
    assert.equal(readFileSync(work, 'utf8'), 'local edit')
    const git = (...args) => execFileSync('git', ['-C', join(dir, repo), ...args], { encoding: 'utf8' }).trim()
    assert.equal(git('config', '--local', 'remote.origin.url'), origin)
    assert.equal(git('rev-list', '--count', 'HEAD'), count)
  }
})
