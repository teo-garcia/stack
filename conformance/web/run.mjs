import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import {
  assertHealthPayload,
  cli,
  normalizeBaseUrl,
  readJson,
  request,
  runChecks,
  waitForApplication,
} from '../shared.mjs'

const healthyResponse = () => ({
  status: 'ok',
  timestamp: new Date().toISOString(),
  version: 'conformance',
})

export const loadPlaywright = (workspace) => {
  const require = createRequire(path.join(workspace, 'package.json'))

  try {
    return require('@playwright/test')
  } catch (error) {
    throw new Error(
      `@playwright/test must be installed in ${workspace}: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}

const assertHomeShell = async (page) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' })
  assert.equal(response?.status(), 200)
  await page.locator('main').waitFor({ state: 'visible' })
  assert.match(await page.title(), /\|\s*Home$/)
}

export const runWebConformance = async (
  baseUrlValue,
  workspaceValue = process.cwd(),
  { telemetry = false } = {}
) => {
  const baseUrl = normalizeBaseUrl(baseUrlValue)
  const workspace = path.resolve(workspaceValue)
  const { chromium } = loadPlaywright(workspace)

  await waitForApplication(baseUrl, '/api/health')

  const healthResponse = await request(baseUrl, '/api/health')
  assert.equal(healthResponse.status, 200)
  assertHealthPayload(await readJson(healthResponse, { requireContentType: false }), {
    checksOptional: true,
  })

  const browser = await chromium.launch({ headless: true })

  try {
    const telemetryChecks = [
      [
        'request ids and metrics',
        async () => {
          const probeId = 'conformance-probe-1'
          const echoed = await request(baseUrl, '/api/health?conformance=1', {
            headers: { 'x-request-id': probeId },
          })
          assert.equal(echoed.headers.get('x-request-id'), probeId, 'x-request-id must be echoed')

          const generated = await request(baseUrl, '/api/health')
          const generatedId = generated.headers.get('x-request-id') ?? ''
          assert.ok(generatedId.length > 0, 'x-request-id must be generated when absent')
          assert.notEqual(generatedId, probeId, 'generated x-request-id must be new')

          // A malformed path must be answered promptly, never hang the connection.
          const malformed = await request(baseUrl, '/conformance/%E0%A4%A')
          assert.ok([400, 404].includes(malformed.status), `malformed path must return 400 or 404, got ${malformed.status}`)

          // Served static assets must get a bounded asset route, never "unmatched".
          const home = await request(baseUrl, '/')
          const asset = (await home.text()).match(/(?:src|href)="(\/[^"?#]+\.(?:js|css))"/)?.[1]
          if (asset) {
            const assetResponse = await request(baseUrl, asset)
            assert.ok(assetResponse.ok, `static asset ${asset} must be served`)

            // A browser revalidation (304) of a served asset is not a redirect.
            const etag = assetResponse.headers.get('etag')
            const lastModified = assetResponse.headers.get('last-modified')
            if (etag || lastModified) {
              await request(baseUrl, asset, {
                headers: etag ? { 'if-none-match': etag } : { 'if-modified-since': lastModified },
              })
            }
          }

          const metrics = await request(baseUrl, '/api/metrics')
          assert.equal(metrics.status, 200, '/api/metrics must be enabled by default')
          assert.match(metrics.headers.get('content-type') ?? '', /text\/plain/, 'metrics must be Prometheus text')
          const body = await metrics.text()
          const series = (name) =>
            body.split('\n').filter((line) => line.startsWith(`${name}{`) && line.includes('route="/api/health"'))
          const counters = series('http_requests_total')
          assert.ok(counters.length > 0, 'http_requests_total must have an /api/health series')
          for (const label of ['method=', 'status=']) {
            assert.ok(counters.every((line) => line.includes(label)), `http_requests_total must carry ${label.slice(0, -1)}`)
          }
          assert.ok(
            series('http_request_duration_seconds_bucket').length > 0,
            'http_request_duration_seconds must have an /api/health series'
          )
          assert.ok(
            !/route="[^"]*\?/.test(body),
            'route labels must be patterns without query strings'
          )
          assert.ok(
            !/^http_requests_total\{[^}]*route="unmatched"[^}]*status="[23]\d\d"/m.test(body),
            'route="unmatched" is only for requests nothing served (no 2xx/3xx)'
          )
          assert.ok(
            !/^http_requests_total\{[^}]*route="redirect"[^}]*status="304"/m.test(body),
            'a 304 revalidation of a served asset must keep its asset route, not route="redirect"'
          )
        },
      ],
    ]

    await runChecks([
      ...(telemetry ? telemetryChecks : []),
      [
        'application shell and resolved health',
        async () => {
          const page = await browser.newPage({ baseURL: baseUrl })
          await page.route('**/api/health', async (route) => {
            await new Promise((resolve) => setTimeout(resolve, 750))
            await route.fulfill({ json: healthyResponse(), status: 200 })
          })

          await assertHomeShell(page)
          const status = page.getByRole('status')
          await status.waitFor({ state: 'visible' })
          assert.match((await status.textContent()) ?? '', /CHECKING/)
          await page.waitForFunction(
            () => document.querySelector('[role="status"]')?.textContent?.includes('OK'),
            undefined,
            { timeout: 10_000 }
          )
          await page.close()
        },
      ],
      [
        'unreachable health state',
        async () => {
          const page = await browser.newPage({ baseURL: baseUrl })
          await page.route('**/api/health', (route) =>
            route.fulfill({ json: { message: 'unavailable' }, status: 503 })
          )

          await assertHomeShell(page)
          await page.waitForFunction(
            () =>
              document
                .querySelector('[role="status"]')
                ?.textContent?.includes('UNREACHABLE'),
            undefined,
            { timeout: 10_000 }
          )
          await page.close()
        },
      ],
    ])
  } finally {
    await browser.close()
  }
}

const main = async () => {
  const baseUrl = process.env.INPUT_BASE_URL || process.argv[2]
  assert.ok(baseUrl, 'provide INPUT_BASE_URL or a base URL argument')
  const telemetry = (process.env.INPUT_TELEMETRY ?? '').toLowerCase() === 'true' || process.argv.includes('--telemetry')
  await runWebConformance(baseUrl, process.env.GITHUB_WORKSPACE || process.cwd(), { telemetry })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    cli.error(error)
    process.exitCode = 1
  })
}
