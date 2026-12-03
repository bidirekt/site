import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { HOSTED_WAITLIST_URL, pageHead } from '#/site'

const TITLE = 'Pricing'
const DESCRIPTION =
  'Run the Bidirekt broker yourself for free, or get notified when the hosted broker, run by us, is ready.'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'
const PLAN_TAG = 'text-[14px] text-muted'
const FEATURES =
  'flex flex-col gap-1.5 text-[15px] leading-[1.6] text-secondary'
const ACTIONS = 'mt-auto flex flex-wrap gap-2 pt-2'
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

export function pricingPageHead() {
  return pageHead('/pricing', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function PricingPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section className="mx-auto w-full max-w-[1120px] px-4 pt-12 pb-8 md:pt-24 md:pb-16">
        <h1 className="mb-8 text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-display font-semibold tracking-[-0.035em] text-pretty text-primary">
          Free to run yourself. Hosted is coming.
        </h1>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Self-hosted</h2>
            <p className={PLAN_TAG}>Free · source-available · available now</p>
            <p className={PANE_TEXT}>
              You run the broker, with a Docker image, a binary or Homebrew, and
              a Postgres database, and you look after its upgrades and backups.
            </p>
            <Features items={SELF_HOSTED_FEATURES} />
            <div className={ACTIONS}>
              <Button variant="primary" href="/docs/start/run-the-broker/">
                Run the broker
                <Arrow direction="right" />
              </Button>
              <Button href="/#try">Try it</Button>
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Hosted</h2>
            <p className={PLAN_TAG}>Coming soon</p>
            <p className={PANE_TEXT}>
              We run the broker for you. Leave your email and we&apos;ll let you
              know when it&apos;s ready.
            </p>
            <Features items={HOSTED_FEATURES} />
            <div className={ACTIONS}>
              <Button variant="primary" href={HOSTED_WAITLIST_URL}>
                Get notified
                <Arrow direction="external" />
              </Button>
            </div>
          </Pane>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

function Features({ items }: { items: Array<string> }) {
  return (
    <ul className={FEATURES}>
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true" className="text-muted">
            ✓
          </span>
          {item}
        </li>
      ))}
    </ul>
  )
}
