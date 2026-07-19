import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

type DeploymentWorkflow = {
  file: string
  target: 'testing' | 'production'
}

const workflows: DeploymentWorkflow[] = [
  { file: '.github/workflows/dev-deploy.yml', target: 'testing' },
  { file: '.github/workflows/prod-deploy.yml', target: 'production' },
]

function readWorkflow(file: string) {
  return readFileSync(resolve(process.cwd(), file), 'utf8')
}

describe.each(workflows)('$file', ({ file, target }) => {
  const workflow = readWorkflow(file)

  it('uses the pinned Node toolchain and blocking verification sequence', () => {
    expect(workflow).toContain('actions/checkout@v4')
    expect(workflow).toContain('actions/setup-node@v4')
    expect(workflow).toContain("node-version: '20.19.0'")
    expect(workflow).toContain("cache: 'npm'")

    const commands = [
      'run: npm ci',
      'run: npm run lint',
      'run: npm run type-check',
      'run: npm run test:run',
      'run: npm run build',
    ]
    const commandOffsets = commands.map((command) => workflow.indexOf(command))

    expect(commandOffsets.every((offset) => offset >= 0)).toBe(true)
    expect(commandOffsets).toEqual([...commandOffsets].sort((a, b) => a - b))
  })

  it('validates credentials without exposing information about the secret', () => {
    expect(workflow).toContain('FIREBASE_SERVICE_ACCOUNT: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}')
    expect(workflow).toContain('KEY_FILE="$RUNNER_TEMP/firebase-key.json"')
    expect(workflow).toContain('umask 077')
    expect(workflow).toMatch(/trap\s+cleanup\s+EXIT/)
    expect(workflow).toContain('rm -f "$KEY_FILE"')
    expect(workflow).toContain("required_fields = ('type', 'project_id', 'client_email', 'private_key')")
    expect(workflow).toContain('json.load')
    expect(workflow).toContain('export GOOGLE_APPLICATION_CREDENTIALS="$KEY_FILE"')

    expect(workflow).not.toMatch(
      /length:|first non-whitespace|last non-whitespace|fields present|wc -c|sorted\(d\.keys|echo\s+["']?\$FIREBASE_SERVICE_ACCOUNT/i,
    )
  })

  it(`deploys hosting:${target} with the repository-pinned Firebase CLI`, () => {
    expect(workflow).toContain('./node_modules/.bin/firebase --version')
    expect(workflow).toContain('./node_modules/.bin/firebase deploy')
    expect(workflow).toContain(`--only hosting:${target}`)
    expect(workflow).toContain('--project dilly-portfolio')
    expect(workflow).toContain('--non-interactive')

    expect(workflow).not.toMatch(
      /\|\|\s*echo|npx(?:\s|$)|firebase-tools@latest|FirebaseExtended\/action-hosting-deploy|tee\s|tail\s|npm run lint[^\n]*--fix/i,
    )
  })
})
