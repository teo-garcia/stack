import { pathToFileURL } from 'node:url'
import { active } from './check.mjs'

const OWNER = 'teo-garcia'

export const disabledWorkflows = (workflowsByRepo) =>
  Object.entries(workflowsByRepo).flatMap(([repo, workflows]) =>
    workflows
      .filter((workflow) => workflow.state !== 'active')
      .map((workflow) => `${repo}: ${workflow.name} is ${workflow.state}`)
  )

const fetchWorkflows = async (repo, token) => {
  const response = await fetch(`https://api.github.com/repos/${OWNER}/${repo}/actions/workflows?per_page=100`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) throw new Error(`${repo}: GitHub API returned ${response.status}`)
  const body = await response.json()
  if (!body.workflows.length || body.total_count !== body.workflows.length) {
    throw new Error(repo + ': expected a complete, nonempty workflow inventory')
  }
  return body.workflows.map(({ name, state }) => ({ name, state }))
}

const main = async () => {
  const token = process.env.GITHUB_TOKEN
  const workflowsByRepo = {}
  for (const repo of active) workflowsByRepo[repo] = await fetchWorkflows(repo, token)

  const disabled = disabledWorkflows(workflowsByRepo)
  if (disabled.length > 0) {
    throw new Error(
      `Disabled workflows (re-enable with gh workflow enable -R ${OWNER}/<repo> "<name>"):\n${disabled.join('\n')}`
    )
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main()
}
