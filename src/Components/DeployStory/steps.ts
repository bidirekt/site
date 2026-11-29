export type Verdict = 'no' | 'yes'

export type CardSpot = 'dev' | 'ci' | 'broker' | 'waiting' | 'production'

export type Card = { spot: CardSpot; status: string; verdict?: Verdict }

export type OutputLine = {
  text: string
  tone?: 'command' | 'failed' | 'passed' | 'added' | 'muted'
}

export type Step = {
  id: StepId
  label: string
  durationMs: number
  title: string
  detail: string
  web: Card
  api?: Card
  broker?: 'checking' | Verdict
  deployed: { api: string; web: string }
  output: Array<OutputLine>
}

export type StepId =
  | 'web-opens'
  | 'web-publishes'
  | 'web-asks'
  | 'web-blocked'
  | 'api-opens'
  | 'api-publishes'
  | 'api-allowed'
  | 'api-deploys'
  | 'web-asks-again'
  | 'web-allowed'
  | 'web-deploys'

export const WEB_PR = { number: '#142', title: 'Show vaccination badge' }
export const API_PR = { number: '#88', title: 'Send vaccination fields' }

const BEFORE = { api: '1.0.0', web: '1.0.0' }
const API_SHIPPED = { api: '1.1.0', web: '1.0.0' }
const BLOCKED: Card = { spot: 'waiting', status: 'blocked', verdict: 'no' }
const API_DEPLOYED: Card = {
  spot: 'production',
  status: 'deployed',
  verdict: 'yes',
}

const BREAK_FIXES: Array<OutputLine> = [
  {
    text: '    → petstore_web: stop reading it, or handle its absence in the code and mark it optional',
    tone: 'muted',
  },
  { text: '    → petstore_api: provide it', tone: 'muted' },
]

const ASK_WEB: OutputLine = {
  text: '$ bidirekt can-i-deploy petstore_web --version 1.1.0 --environment production',
  tone: 'command',
}

const ADDED_FIELDS: Array<OutputLine> = [
  { text: '+        vaccinated:', tone: 'added' },
  { text: '+          type: boolean', tone: 'added' },
  { text: '+        vaccinatedAt:', tone: 'added' },
  { text: '+          type: string', tone: 'added' },
]

export const STEPS: Array<Step> = [
  {
    id: 'web-opens',
    label: 'petstore_web reads 2 new fields',
    durationMs: 2600,
    title: 'A consumer change needs two new fields',
    detail: 'The vaccination badge reads Pet.vaccinated and Pet.vaccinatedAt',
    web: { spot: 'dev', status: 'opened' },
    deployed: BEFORE,
    output: [
      { text: 'contracts/petstore_web.yaml', tone: 'muted' },
      ...ADDED_FIELDS,
    ],
  },
  {
    id: 'web-publishes',
    label: 'CI publishes petstore_web',
    durationMs: 2000,
    title: 'CI publishes the contract',
    detail: 'Every build sends its contract file to the broker',
    web: { spot: 'ci', status: 'publishing' },
    deployed: BEFORE,
    output: [
      {
        text: '$ bidirekt publish contracts/petstore_web.yaml --participant petstore_web --version 1.1.0',
        tone: 'command',
      },
      { text: 'petstore_web contract publish successful' },
    ],
  },
  {
    id: 'web-asks',
    label: 'CI asks the broker',
    durationMs: 1600,
    title: 'CI asks the broker',
    detail: 'Can petstore_web 1.1.0 go to production?',
    web: { spot: 'broker', status: 'checking' },
    broker: 'checking',
    deployed: BEFORE,
    output: [ASK_WEB],
  },
  {
    id: 'web-blocked',
    label: 'can-i-deploy: no',
    durationMs: 4400,
    title: 'The broker blocks the deploy',
    detail:
      'Production runs petstore_api 1.0.0, which doesn’t send those fields',
    web: { spot: 'broker', status: 'blocked', verdict: 'no' },
    broker: 'no',
    deployed: BEFORE,
    output: [
      ASK_WEB,
      {
        text: 'petstore_web 1.1.0 cannot be deployed to production',
        tone: 'failed',
      },
      { text: '' },
      { text: 'petstore_api (1.0.0, deployed):' },
      {
        text: "  Pet.vaccinated — petstore_web reads it, but petstore_api doesn't provide it",
      },
      ...BREAK_FIXES,
      {
        text: '      · GET /pets/* response 200 at "$.vaccinated"',
        tone: 'muted',
      },
      {
        text: "  Pet.vaccinatedAt — petstore_web reads it, but petstore_api doesn't provide it",
      },
      ...BREAK_FIXES,
      {
        text: '      · GET /pets/* response 200 at "$.vaccinatedAt"',
        tone: 'muted',
      },
    ],
  },
  {
    id: 'api-opens',
    label: 'petstore_api adds the fields',
    durationMs: 2600,
    title: 'The provider adds the fields',
    detail:
      'petstore_api 1.1.0 starts sending Pet.vaccinated and Pet.vaccinatedAt',
    web: BLOCKED,
    api: { spot: 'dev', status: 'opened' },
    deployed: BEFORE,
    output: [
      { text: 'contracts/petstore_api.yaml', tone: 'muted' },
      ...ADDED_FIELDS,
    ],
  },
  {
    id: 'api-publishes',
    label: 'CI publishes petstore_api',
    durationMs: 2000,
    title: 'CI publishes the provider',
    detail: 'Same pipeline, other service',
    web: BLOCKED,
    api: { spot: 'ci', status: 'publishing' },
    deployed: BEFORE,
    output: [
      {
        text: '$ bidirekt publish contracts/petstore_api.yaml --participant petstore_api --version 1.1.0',
        tone: 'command',
      },
      { text: 'petstore_api contract publish successful' },
    ],
  },
  {
    id: 'api-allowed',
    label: 'can-i-deploy: yes',
    durationMs: 2400,
    title: 'The provider can go',
    detail: 'Adding fields breaks nobody',
    web: BLOCKED,
    api: { spot: 'broker', status: 'deployable', verdict: 'yes' },
    broker: 'yes',
    deployed: BEFORE,
    output: [
      {
        text: '$ bidirekt can-i-deploy petstore_api --version 1.1.0 --environment production',
        tone: 'command',
      },
      {
        text: 'petstore_api 1.1.0 can be deployed to production',
        tone: 'passed',
      },
      { text: 'compared with: petstore_web' },
    ],
  },
  {
    id: 'api-deploys',
    label: 'petstore_api deploys',
    durationMs: 2600,
    title: 'The provider ships first',
    detail: 'record-deployment tells the broker what production now runs',
    web: BLOCKED,
    api: API_DEPLOYED,
    deployed: API_SHIPPED,
    output: [
      {
        text: '$ bidirekt record-deployment petstore_api --version 1.1.0 --environment production',
        tone: 'command',
      },
      { text: 'petstore_api deployment recorded to production' },
    ],
  },
  {
    id: 'web-asks-again',
    label: 'CI asks again',
    durationMs: 1600,
    title: 'CI asks again',
    detail: 'Same question, new answer',
    web: { spot: 'broker', status: 'checking' },
    api: API_DEPLOYED,
    broker: 'checking',
    deployed: API_SHIPPED,
    output: [ASK_WEB],
  },
  {
    id: 'web-allowed',
    label: 'can-i-deploy: yes',
    durationMs: 2400,
    title: 'The deploy is unblocked',
    detail: 'Production now sends every field the badge reads',
    web: { spot: 'broker', status: 'deployable', verdict: 'yes' },
    api: API_DEPLOYED,
    broker: 'yes',
    deployed: API_SHIPPED,
    output: [
      ASK_WEB,
      {
        text: 'petstore_web 1.1.0 can be deployed to production',
        tone: 'passed',
      },
      { text: 'compared with: petstore_api' },
    ],
  },
  {
    id: 'web-deploys',
    label: 'petstore_web deploys',
    durationMs: 4200,
    title: 'The badge is live',
    detail: 'Caught in CI, shipped in order, no broken page in production',
    web: { spot: 'production', status: 'deployed', verdict: 'yes' },
    api: API_DEPLOYED,
    deployed: { api: '1.1.0', web: '1.1.0' },
    output: [
      {
        text: '$ bidirekt record-deployment petstore_web --version 1.1.0 --environment production',
        tone: 'command',
      },
      { text: 'petstore_web deployment recorded to production' },
    ],
  },
]
