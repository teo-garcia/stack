#!/usr/bin/env node
// Optional local clones. Never pull, reset, or replace an existing checkout.
import { execFileSync } from 'node:child_process'
import { lstatSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const FRONTENDS = ['angular', 'astro', 'next', 'react-router', 'tanstack']
export const SERVER_FRONTENDS = FRONTENDS.filter((name) => name !== 'astro')
export const BACKEND_NAMES = ['nest', 'fastapi', 'django', 'gin', 'spring']
export const EXPO = 'expo-template-mobile'
export const frontendDir = (name) => `${name}-template-fullstack`
export const backendDir = (name) => `${name}-template-monolith`

export function selection(args) {
  const [first, second] = args
  if (args.length === 1) {
    if (first === '--all') return [...FRONTENDS.map(frontendDir), ...BACKEND_NAMES.map(backendDir), EXPO]
    if (first === 'expo') return [EXPO]
    if (FRONTENDS.includes(first)) return [frontendDir(first)]
    if (BACKEND_NAMES.includes(first)) return [backendDir(first)]
  }
  if (args.length === 2 && SERVER_FRONTENDS.includes(first) && BACKEND_NAMES.includes(second)) {
    return [frontendDir(first), backendDir(second)]
  }
  throw new Error(`Usage: node scripts/checkout.mjs <starter> | <frontend> <backend> | --all
  frontend  ${FRONTENDS.join(', ')} (astro is standalone)
  backend   ${BACKEND_NAMES.join(', ')}
  mobile    expo (standalone)`)
}

export function missingClones(args, root) {
  return selection(args).filter((dir) => {
    const path = join(root, dir)
    const entry = lstatSync(path, { throwIfNoEntry: false })
    if (!entry) return true
    const git = entry.isDirectory() ? lstatSync(join(path, '.git'), { throwIfNoEntry: false }) : undefined
    if (git?.isDirectory() || git?.isFile()) return false
    throw new Error(`${path} already exists. Inspect it before cloning.`)
  })
}

if (import.meta.main ?? (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))) {
  const root = resolve(import.meta.dirname, '..')
  // Actions only checks the current tree. Developers keep the full history.
  const depth = process.env.GITHUB_ACTIONS === 'true' ? ['--depth=1'] : []
  for (const dir of missingClones(process.argv.slice(2), root)) {
    execFileSync('git', ['clone', ...depth, `https://github.com/teo-garcia/${dir}.git`, dir], { cwd: root, stdio: 'inherit' })
  }
}
