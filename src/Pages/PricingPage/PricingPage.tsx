import type { ReactNode } from 'react'
import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { HOSTED_WAITLIST_URL, pageHead } from '#/site'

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
  'Everything in Self-hosted',
  'Nothing to manage: the server, the database, upgrades and backups are on us',
  'SSO with Okta, Google Workspace and Microsoft Entra ID',
]

type Chore = { title: string; text: string; commands?: Array<string> }

const CHORES: Array<Chore> = [
  {
    title: 'No server to run',
    text: 'Self-hosted, you run the broker and its Postgres database, keep the database off the internet and serve the broker over HTTPS. Hosted, there is nothing to run.',
    commands: ['docker compose up -d'],
  },
  {
    title: 'Upgrades done for you',
    text: 'Each release migrates the database when it starts, and a migration does not go back, so every upgrade starts with a backup. Hosted, we upgrade the broker.',
    commands: [
      'docker compose exec -T postgres pg_dump --format=custom -U bidirekt bidirekt > bidirekt-$(date +%Y%m%d).dump',
      'docker compose up -d',
      'curl -s http://localhost:8080/health',
    ],
  },
  {
    title: 'Backups handled',
    text: 'The database holds every contract and deployment your CI relies on. Self-hosted, its backups are yours to set up. Hosted, we back it up.',
  },
  {
    title: 'Sign in with SSO',
    text: 'Your team signs in to the admin with Okta, Google Workspace or Microsoft Entra ID. Self-hosted, the admin invites each user by email.',
  },
]

type Row = { label: string; selfHosted: ReactNode; hosted: ReactNode }

const ROWS: Array<Row> = [
  { label: 'Price', selfHosted: 'Free', hosted: 'Announced before launch' },
  { label: 'Available', selfHosted: 'Now', hosted: 'Coming soon' },
  {
    label: 'Contracts, can-i-deploy, SDKs and the admin',
    selfHosted: <Included />,
    hosted: <Included />,
  },
  {
    label: 'Where the broker runs',
    selfHosted: 'Your infrastructure',
    hosted: 'Ours',
  },
  {
    label: 'Server and Postgres',
    selfHosted: 'You run them',
    hosted: 'We run them',
  },
  {
    label: 'Upgrades',
    selfHosted: 'You apply each release',
    hosted: 'We apply them',
  },
  { label: 'Backups', selfHosted: 'You set them up', hosted: 'We take them' },
  {
    label: 'Sign-in',
    selfHosted: 'Email and password, users invited by email',
    hosted: 'SSO with Okta, Google Workspace and Microsoft Entra ID',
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
      <section className={`${CONTENT} pt-12 pb-16 md:pt-24 md:pb-[88px]`}>
        <h1 className="mb-4 max-w-[18ch] font-display text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-semibold tracking-[-0.035em] text-pretty text-primary">
          Run it yourself, or let us run it.
        </h1>
        <p className="mb-10 max-w-[62ch] text-[17px] text-pretty text-secondary min-[721px]:text-[19px]">
          The same broker either way. Self-hosted is free today. Hosted is
          coming, for teams that would rather not run a server.
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Self-hosted</h2>
            <p className="text-[14px] text-muted">
              Free · source-available · available now
            </p>
            <p className={PANE_TEXT}>
              You run the broker, with a Docker image, a binary or Homebrew, and
              a Postgres database, and you look after its upgrades and backups.
            </p>
            <Features items={SELF_HOSTED_FEATURES} />
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              <Button variant="primary" href="/docs/start/run-the-broker/">
                Run the broker
                <Arrow direction="right" />
              </Button>
              <Button href="/#try">Try it</Button>
            </div>
          </Pane>
          <Pane
            className="border-edge bg-raised"
            bodyClassName="flex flex-1 flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className={PANE_TITLE}>Hosted</h2>
              <span className="rounded-full border border-edge px-2.5 py-0.5 text-[12px] font-medium text-primary">
                Coming soon
              </span>
            </div>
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

      <section aria-labelledby="compare-title" className={SECTION}>
        <div className={CONTENT}>
          <h2 id="compare-title" className={SECTION_TITLE}>
            Side by side
          </h2>
          <p className={SECTION_LEDE}>
            Both run the same broker. What changes is who looks after it.
          </p>
          <Pane bodyClassName="p-0">
            <table className="w-full border-collapse text-left text-[15px] leading-[1.6]">
              <thead>
                <tr className="border-b border-line text-[14px] text-muted">
                  <th scope="col" className="px-4 py-3 font-medium">
                    <span className="sr-only">Feature</span>
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Self-hosted
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-medium text-primary"
                  >
                    Hosted
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr
                    key={row.label}
                    className="border-b border-line last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="w-[34%] px-4 py-3 font-normal text-secondary"
                    >
                      {row.label}
                    </th>
                    <td className="px-4 py-3 text-secondary">
                      {row.selfHosted}
                    </td>
                    <td className="px-4 py-3 text-primary">{row.hosted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Pane>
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
                <p className="max-w-[62ch] text-[15.5px] text-secondary">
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

function WaitlistButton() {
  return (
    <Button variant="primary" href={HOSTED_WAITLIST_URL}>
      Get notified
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
    <pre className="mt-auto rounded-[10px] border border-line bg-page px-4 py-3 font-mono text-[13px] leading-[1.8] whitespace-pre-wrap text-secondary [overflow-wrap:anywhere]">
      {lines.map((line) => (
        <span key={line} className="block">
          <span className="text-muted select-none">$ </span>
          {line}
        </span>
      ))}
    </pre>
  )
}

function Included() {
  return (
    <>
      <Check />
      <span className="sr-only">Included</span>
    </>
  )
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-[5px] size-[14px] shrink-0 text-muted"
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
