import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { HOSTED_SIGNUP_URL, pageHead } from '#/site'

const TITLE = 'Hosted broker'
const DESCRIPTION =
  'Try contract testing without running a server: the hosted Bidirekt broker is open to the community, in beta. Or run your own.'
const ISSUES_URL = 'https://github.com/bidirekt/bidirekt/issues'
const LINKEDIN_URL = 'https://www.linkedin.com/in/alefcastelo'
const CONTENT = 'mx-auto w-full max-w-[1120px] px-4'
const SECTION = 'border-t border-line py-16 min-[721px]:py-[88px]'
const SECTION_TITLE =
  'mb-3 font-display text-[clamp(30px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance'
const SECTION_LEDE = 'mb-9 max-w-[62ch] text-[17px] text-pretty text-secondary'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'

const HOSTED_FEATURES = [
  'Nothing to install but the CLI',
  'A database for each organization',
  'The same broker, CLI, SDKs and admin',
  'Upgrades and backups included',
]
const SELF_HOSTED_FEATURES = [
  'Runs where you choose; your contracts stay on your servers',
  'A Docker image, a binary or Homebrew, and a Postgres database',
  'The same broker, CLI, SDKs and admin',
  'You look after its upgrades and backups',
]

type Step = { title: string; text: string; commands?: Array<string> }

const STEPS: Array<Step> = [
  {
    title: '1. Create your account',
    text: 'Name your organization, confirm your email and set a password. Then invite the rest of your team by email.',
  },
  {
    title: '2. Sign the CLI in',
    text: 'Create an API key in your profile. When login asks for the broker URL, answer https://bidirekt.cloud, then paste the key.',
    commands: ['bidirekt login'],
  },
  {
    title: '3. Publish a contract',
    text: 'Create a participant for your service and publish what it provides and consumes.',
    commands: [
      'bidirekt create-participant petstore_api',
      'bidirekt publish contracts/ --participant petstore_api --version v1',
    ],
  },
]

const QUESTIONS = [
  {
    question: 'Is it free?',
    answer:
      'Yes, hosted and self-hosted. If that ever changes for the hosted broker, you will hear it well in advance.',
  },
  {
    question: 'What does beta mean here?',
    answer:
      'It works and it is backed up, but it is new and has no uptime guarantee. If your deploys cannot wait for it, run your own broker.',
  },
  {
    question: 'Is it a different product from the self-hosted broker?',
    answer:
      'No. It is the same broker, CLI and SDKs. Only the address changes: your CLI and your CI point at https://bidirekt.cloud instead of your own broker.',
  },
  {
    question: 'Can I run the broker myself?',
    answer:
      'Yes. The broker is source-available under BSL 1.1: you may run it in production, as long as you do not offer it to others as a competing product or service.',
  },
]

export function hostedPageHead() {
  return pageHead('/hosted', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function HostedPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section
        className={`${CONTENT} grid-backdrop pt-12 pb-16 md:pt-24 md:pb-[88px]`}
      >
        <h1 className="mb-4 max-w-[20ch] font-display text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-primary">
          Try Bidirekt without running a server.
        </h1>
        <p className="mb-6 max-w-[62ch] text-[17px] text-pretty text-secondary min-[721px]:text-[19px]">
          There is a hosted broker open to the community, in beta. Use it with
          your team, see if contract testing helps you, and say what is missing.
        </p>
        <div className="mb-10 flex flex-wrap items-center gap-2">
          <SignupButton />
          <Button href="/docs/">
            Read the docs
            <Arrow direction="right" />
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className={PANE_TITLE}>Use the hosted broker</h2>
              <span className="rounded-full border border-edge px-2.5 py-0.5 text-[12px] font-medium text-primary">
                Beta
              </span>
            </div>
            <p className={PANE_TEXT}>
              The quickest way to try it with real services.
            </p>
            <Features items={HOSTED_FEATURES} />
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Run your own</h2>
            <p className={PANE_TEXT}>
              For when your contracts have to stay with you.
            </p>
            <Features items={SELF_HOSTED_FEATURES} />
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              <Button href="/docs/start/run-the-broker/">
                Run the broker
                <Arrow direction="right" />
              </Button>
            </div>
          </Pane>
        </div>
      </section>

      <section aria-labelledby="steps-title" className={SECTION}>
        <div className={CONTENT}>
          <h2 id="steps-title" className={SECTION_TITLE}>
            From zero to a published contract
          </h2>
          <p className={SECTION_LEDE}>
            You need the CLI:{' '}
            <a
              href="/docs/start/install/"
              className="text-primary underline decoration-accent underline-offset-[3px] hover:text-accent"
            >
              install it
            </a>{' '}
            first.
          </p>
          <div className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-1">
            {STEPS.map((step) => (
              <Pane key={step.title} bodyClassName="flex flex-1 flex-col gap-3">
                <h3 className={PANE_TITLE}>{step.title}</h3>
                <p className={PANE_TEXT}>{step.text}</p>
                {step.commands !== undefined && (
                  <Commands lines={step.commands} />
                )}
              </Pane>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="hosted-faq-title" className={SECTION}>
        <div
          className={`${CONTENT} grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 max-[820px]:grid-cols-[minmax(0,1fr)] max-[820px]:gap-4`}
        >
          <h2
            id="hosted-faq-title"
            className="font-display text-[clamp(30px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.03em]"
          >
            Questions
          </h2>
          <div>
            {QUESTIONS.map(({ question, answer }) => (
              <div
                key={question}
                className="border-t border-line py-5 last:border-b"
              >
                <h3 className="mb-2 text-[17px] font-medium text-primary">
                  {question}
                </h3>
                <p className="max-w-[62ch] text-[15.5px] text-pretty text-secondary">
                  {answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`${CONTENT} pb-16 min-[721px]:pb-[88px]`}>
        <Pane bodyClassName="flex flex-col items-center gap-5 px-6 py-12 text-center">
          <h2 className="max-w-[20ch] font-display text-[clamp(30px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
            Tried it? Say how it went.
          </h2>
          <p className="max-w-[52ch] text-[17px] text-pretty text-secondary">
            What broke, what confused you, what you missed: it all shapes what
            comes next.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="primary" href={ISSUES_URL}>
              Open an issue
              <Arrow direction="external" />
            </Button>
            <Button href={LINKEDIN_URL}>
              Talk to the author
              <Arrow direction="external" />
            </Button>
          </div>
        </Pane>
      </section>
      <SiteFooter />
    </main>
  )
}

function SignupButton() {
  return (
    <Button variant="primary" href={HOSTED_SIGNUP_URL}>
      Create your account
      <Arrow direction="external" />
    </Button>
  )
}

function Features({ items }: { items: Array<string> }) {
  return (
    <ul className="flex flex-col gap-1.5 text-[15px] leading-[1.6] text-secondary">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check />
          {item}
        </li>
      ))}
    </ul>
  )
}

function Commands({ lines }: { lines: Array<string> }) {
  return (
    <pre className="rounded-[10px] border border-line bg-page px-4 py-3 font-mono text-[13px] leading-[1.8] whitespace-pre-wrap text-secondary [overflow-wrap:anywhere]">
      {lines.map((line) => (
        <span key={line} className="block">
          <span className="text-muted select-none">$ </span>
          {line}
        </span>
      ))}
    </pre>
  )
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-[5px] size-[14px] shrink-0 text-secondary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  )
}
