import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { HOSTED_WAITLIST_URL, pageHead } from '#/site'
import { BROKER_VERSION } from '#/versions'

const TITLE = 'Pricing'
const DESCRIPTION =
  'Run the Bidirekt broker yourself for free, or get notified when the hosted broker, run by us, is ready.'
const CONTENT = 'mx-auto w-full max-w-[1120px] px-4'
const SECTION = 'border-t border-line py-16 min-[721px]:py-[88px]'
const SECTION_TITLE =
  'mb-3 font-display text-[clamp(30px,4vw,44px)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance'
const SECTION_LEDE = 'mb-9 max-w-[62ch] text-[17px] text-pretty text-secondary'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PLAN_PRICE = 'text-[17px] font-medium text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'

const SELF_HOSTED_FEATURES = [
  'Runs where you choose; your contracts stay on your servers',
  'REST and GraphQL contracts',
  'can-i-deploy and record-deployment in your CI',
  'TypeScript, PHP and Go SDKs',
  'The admin: compatibility, checks, users and API keys',
  'Users invited by email, with read or write permission',
]
const HOSTED_FEATURES = [
  'The same broker, CLI, SDKs and admin',
  'No server or database to run',
  'Upgrades applied by us',
  'Backups taken by us',
  'SSO with Okta, Google Workspace and Microsoft Entra ID',
]

type Chore = { title: string; text: string; commands?: Array<string> }

const CHORES: Array<Chore> = [
  {
    title: 'No server to run',
    text: 'Self-hosted, you run the broker and its Postgres database, keep the database off the internet, keep a signing key, and put a reverse proxy in front for HTTPS. Hosted, there is nothing to run.',
    commands: [
      `docker run -d --name bidirekt-broker --restart unless-stopped \\\n    -p 127.0.0.1:8080:8080 \\\n    -e BIDIREKT_DATABASE_URL='postgres://bidirekt:<password>@db.example.com:5432/bidirekt?sslmode=require' \\\n    -e BIDIREKT_PUBLIC_URL=https://bidirekt.example.com \\\n    -e BIDIREKT_TOKEN_SIGNING_KEY='<signing-key>' \\\n    ghcr.io/bidirekt/broker:${BROKER_VERSION}`,
    ],
  },
  {
    title: 'Upgrades done for you',
    text: 'Each release migrates the database when it starts, and a migration does not go back, so every upgrade starts with a backup. Hosted, we upgrade the broker.',
    commands: [
      'docker compose exec -T postgres pg_dump --format=custom -U bidirekt bidirekt > bidirekt-$(date +%Y%m%d).dump',
      'docker compose up -d',
      'curl -s http://localhost:8080/livez',
    ],
  },
  {
    title: 'Backups handled',
    text: 'The database holds every contract and deployment your CI relies on. Self-hosted, you schedule its backups and check that they restore. Hosted, we back it up.',
    commands: [
      "pg_dump --format=custom --file=bidirekt-$(date +%Y%m%d).dump 'postgres://bidirekt:<password>@db.example.com:5432/bidirekt'",
      "pg_restore --clean --dbname='postgres://bidirekt:<password>@db.example.com:5432/bidirekt' bidirekt-<date>.dump",
    ],
  },
  {
    title: 'Sign in with SSO',
    text: 'Your team signs in to the admin with Okta, Google Workspace or Microsoft Entra ID. Self-hosted, the admin invites each user by email.',
  },
]

const QUESTIONS = [
  {
    question: 'Is Hosted a different product?',
    answer:
      'No. It is the same broker, CLI and SDKs. Your CLI and your CI point at the hosted broker instead of yours.',
  },
  {
    question: 'When will Hosted be ready?',
    answer:
      'We are building it. Leave your email with Get notified and we will write to you when it opens.',
  },
  {
    question: 'How much will Hosted cost?',
    answer:
      'The price will be announced before Hosted opens. Self-hosted is free.',
  },
  {
    question: 'Can I keep running the broker myself?',
    answer:
      'Yes. The broker is source-available under BSL 1.1: you may run it in production, as long as you do not offer it to others as a competing product or service.',
  },
]

export function pricingPageHead() {
  return pageHead('/pricing', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function PricingPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section
        className={`${CONTENT} grid-backdrop pt-12 pb-16 md:pt-24 md:pb-[88px]`}
      >
        <h1 className="mb-4 max-w-[18ch] font-display text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-primary">
          Run it yourself, or let us run it.
        </h1>
        <p className="mb-6 max-w-[62ch] text-[17px] text-pretty text-secondary min-[721px]:text-[19px]">
          The same broker either way. Self-hosted is free today. Hosted is
          coming, for teams that would rather not run a server.
        </p>
        <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-2">
          <WaitlistButton>Get notified when Hosted opens</WaitlistButton>
          <p className="text-[14px] text-muted">Opens a short Google Form.</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
          <Pane
            className="border-white/28"
            bodyClassName="flex flex-1 flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className={PANE_TITLE}>Hosted</h2>
              <span className="rounded-full border border-edge px-2.5 py-0.5 text-[12px] font-medium text-primary">
                Coming soon
              </span>
            </div>
            <p className={PLAN_PRICE}>Price announced before it opens</p>
            <p className="text-[14px] text-muted">Run by us</p>
            <p className={PANE_TEXT}>
              We run the broker for you. Leave your email and we&apos;ll let you
              know when it&apos;s ready.
            </p>
            <Features items={HOSTED_FEATURES} />
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              <WaitlistButton />
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Self-hosted</h2>
            <p className={PLAN_PRICE}>Free</p>
            <p className="text-[14px] text-muted">
              Source-available · available now
            </p>
            <p className={PANE_TEXT}>
              You run the broker, with a Docker image, a binary or Homebrew, and
              a Postgres database, and you look after its upgrades and backups.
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

      <section aria-labelledby="chores-title" className={SECTION}>
        <div className={CONTENT}>
          <h2 id="chores-title" className={SECTION_TITLE}>
            What Hosted takes off your plate
          </h2>
          <p className={SECTION_LEDE}>
            Self-hosting is free, and it is work. These are the chores Hosted
            does for you, with the commands you run for them today.
          </p>
          <div className="grid grid-cols-2 gap-4 max-[720px]:grid-cols-1">
            {CHORES.map((chore) => (
              <Pane
                key={chore.title}
                bodyClassName="flex flex-1 flex-col gap-3"
              >
                <h3 className={PANE_TITLE}>{chore.title}</h3>
                <p className={PANE_TEXT}>{chore.text}</p>
                {chore.commands !== undefined && (
                  <Commands lines={chore.commands} />
                )}
              </Pane>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="pricing-faq-title" className={SECTION}>
        <div
          className={`${CONTENT} grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 max-[820px]:grid-cols-[minmax(0,1fr)] max-[820px]:gap-4`}
        >
          <h2
            id="pricing-faq-title"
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
            Want Hosted when it opens?
          </h2>
          <p className="max-w-[52ch] text-[17px] text-pretty text-secondary">
            Leave your email and we&apos;ll let you know. Until then, the
            self-hosted broker is free to run.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <WaitlistButton />
            <Button href="/docs/start/run-the-broker/">
              Run the broker
              <Arrow direction="right" />
            </Button>
          </div>
        </Pane>
      </section>
      <SiteFooter />
    </main>
  )
}

function WaitlistButton({ children = 'Get notified' }: { children?: string }) {
  return (
    <Button variant="primary" href={HOSTED_WAITLIST_URL}>
      {children}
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
