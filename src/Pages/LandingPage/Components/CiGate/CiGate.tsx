import { pane } from '#/Components/Pane'
import { ExitChip } from '../ExitChip'
import { SectionHeading } from '../SectionHeading'
import { YamlBlock } from '../YamlBlock'

const WORKFLOW = `name: deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      BIDIREKT_BROKER_URL: https://bidirekt.example.com
      BIDIREKT_API_KEY: \${{ secrets.BIDIREKT_API_KEY }}
    steps:
      - uses: actions/checkout@v4
      - run: curl -sSfL https://raw.githubusercontent.com/bidirekt/cli/v0.7.0/install.sh | sudo sh -s -- -b /usr/local/bin v0.7.0
      - run: bidirekt publish --participant petstore_api --version \${{ github.sha }}
      - run: bidirekt can-i-deploy petstore_api --version \${{ github.sha }} --environment production
      - run: ./deploy.sh
      - run: bidirekt record-deployment petstore_api --version \${{ github.sha }} --environment production`

type Step = { name: string; outcome: 'passed' | 'failed' | 'skipped' }

const RUN: Array<Step> = [
  { name: 'bidirekt publish', outcome: 'passed' },
  { name: 'bidirekt can-i-deploy', outcome: 'failed' },
  { name: './deploy.sh', outcome: 'skipped' },
  { name: 'bidirekt record-deployment', outcome: 'skipped' },
]

const OUTCOME_CLASS: Record<Step['outcome'], string> = {
  passed: 'text-primary',
  failed: 'text-failure',
  skipped: 'text-muted',
}

const OUTCOME_LABEL: Record<Step['outcome'], string> = {
  passed: 'done',
  failed: 'failed',
  skipped: 'skipped',
}

export function CiGate() {
  const slots = pane()
  return (
    <section aria-labelledby="ci-title" className="py-16 min-[721px]:py-[88px]">
      <SectionHeading
        id="ci-title"
        title="Gate the deploy in CI"
        lede="Publish the contract, ask can-i-deploy, and record the deploy. When the answer is no, can-i-deploy exits 1 and the job stops before the deploy."
      />
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-4 max-[900px]:grid-cols-[minmax(0,1fr)]">
        <section
          aria-label="GitHub Actions workflow"
          className={slots.root({ className: 'overflow-hidden' })}
        >
          <div className="border-b border-line px-4 py-2 font-mono text-[12px] text-muted">
            .github/workflows/deploy.yml
          </div>
          <YamlBlock yaml={WORKFLOW} />
        </section>
        <section
          aria-label="A run where petstore_api 2.0.0 breaks petstore_web"
          className={slots.root({ className: 'self-start overflow-hidden' })}
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
            <span className="font-mono text-[12px] text-muted">
              deploy · petstore_api 2.0.0
            </span>
            <ExitChip code={1} />
          </div>
          <ol className="px-4 py-3 font-mono text-[13px] leading-[1.75]">
            {RUN.map((step) => (
              <li key={step.name} className="flex justify-between gap-4">
                <span className={OUTCOME_CLASS[step.outcome]}>{step.name}</span>
                <span className={OUTCOME_CLASS[step.outcome]}>
                  {OUTCOME_LABEL[step.outcome]}
                </span>
              </li>
            ))}
          </ol>
          <div className="border-t border-line px-4 py-3 font-mono text-[13px] leading-[1.75] text-secondary">
            <div className="text-failure">
              petstore_api 2.0.0 cannot be deployed to production
            </div>
            <div className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              {
                "  Pet.status — petstore_api doesn't provide it, but petstore_web reads it"
              }
            </div>
          </div>
        </section>
      </div>
    </section>
  )
}
