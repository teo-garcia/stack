import assert from 'node:assert/strict'

import { loadPlaywright } from '../web/run.mjs'

const tasks = '/api/v1/tasks'
const example = { title: 'Plan the release', description: 'Review the checklist', priority: 3, status: 'PENDING' }

// Exercise Swagger's rendered controls. Calling the API directly would miss a
// broken JS bundle, a blocked request or an incorrect OpenAPI server URL.
export async function checkSwagger(origin, frontendDir) {
  const { chromium, expect } = loadPlaywright(frontendDir)
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ baseURL: origin })
    page.setDefaultTimeout(10_000)
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
    )
    await page.goto('/docs')

    async function open(method, path) {
      const operation = page.locator(`.opblock-${method}:has([data-path="${path}"])`)
      await operation.locator('.opblock-summary-control').click()
      await operation.getByRole('button', { name: 'Try it out' }).click()
      return operation
    }

    async function execute(operation, method, path, status) {
      const [response] = await Promise.all([
        page.waitForResponse((res) => res.url() === origin + path && res.request().method() === method),
        operation.getByRole('button', { name: 'Execute' }).click(),
      ])
      assert.equal(response.status(), status, `${method} ${path}`)
      await expect(operation.locator('.live-responses-table tbody .response-col_status')).toHaveText(String(status))
      return response.json()
    }

    const post = await open('post', tasks)
    await expect(post.locator('tr[data-code="201"]')).toContainText(example.title)
    await expect(post.locator('tr[data-code="422"]')).toContainText('ValidationError')
    const body = post.locator('textarea')
    assert.deepEqual(JSON.parse(await body.inputValue()), example, 'Swagger should offer the shared create example')
    const { data } = await execute(post, 'POST', tasks, 201)
    assert.ok(data.id)
    const get = await open('get', tasks + '/{id}')
    await get.getByRole('textbox').fill(data.id)
    const saved = await execute(get, 'GET', tasks + '/' + data.id, 200)
    assert.deepEqual(saved.data, data)
    await expect(get.locator('.live-responses-table')).toContainText(example.title)

    await body.fill(JSON.stringify({ title: '   ' }))
    const rejected = await execute(post, 'POST', tasks, 422)
    assert.equal(rejected.error, 'ValidationError')
    assert.ok(rejected.errors.title.length)
    await expect(post.locator('tr[data-code="422"]')).toContainText(rejected.errors.title[0])
  } finally {
    await browser.close()
  }
}
