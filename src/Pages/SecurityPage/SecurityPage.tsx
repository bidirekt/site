import type { ReactNode } from 'react'
import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { pageHead } from '#/site'

const TITLE = 'Security'
const DESCRIPTION =
  'How to report a vulnerability in Bidirekt privately, which versions get security fixes, and how the self-hosted broker handles API keys, users, sessions and HTTPS.'
const GITHUB_URL = 'https://github.com/bidirekt'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'
const LINK =
  'text-primary underline decoration-accent underline-offset-[3px] hover:text-accent'
const ACTIONS = 'mt-auto flex flex-wrap gap-2'
const OTHER_REPOS = [
  { name: 'cli', label: 'CLI' },
  { name: 'typescript-sdk', label: 'TypeScript SDK' },
  { name: 'php-sdk', label: 'PHP SDK' },
  { name: 'go-sdk', label: 'Go SDK' },
  { name: 'skills', label: 'Agent skill' },
  { name: 'petstore-example', label: 'Petstore example' },
  { name: 'site', label: 'This site' },
]
const SUPPORTED = [
  { part: 'Broker', versions: 'the latest release' },
  { part: 'CLI', versions: 'the latest release' },
  { part: 'SDKs', versions: 'the latest release of each' },
  { part: 'Agent skill', versions: 'main' },
  { part: 'Petstore example', versions: 'main' },
  { part: 'This site', versions: 'the live bidirekt.com' },
]

export function securityPageHead() {
  return pageHead('/security', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function SecurityPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section className="mx-auto w-full max-w-[1120px] px-4 pt-12 pb-8 md:pt-24 md:pb-16">
        <h1 className="mb-8 text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-display font-semibold tracking-[-0.035em] text-pretty text-primary">
          Report a vulnerability privately.
        </h1>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Report a vulnerability</h2>
            <p className={PANE_TEXT}>
              Report it privately on GitHub, with{' '}
              <Code>Report a vulnerability</Code> in the security tab of the
              affected repository. Never open a public issue for a
              vulnerability.
            </p>
            <p className={PANE_TEXT}>
              The report stays private until the fix is released and the
              security advisory is published.
            </p>
            <div className={ACTIONS}>
              <Button variant="primary" href={reportUrl('bidirekt')}>
                Report for the broker
                <Arrow direction="external" />
              </Button>
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Other repositories</h2>
            <p className={PANE_TEXT}>
              Every repository takes private reports the same way. Pick the part
              the vulnerability is in.
            </p>
            <div className={ACTIONS}>
              {OTHER_REPOS.map((repo) => (
                <Button key={repo.name} href={reportUrl(repo.name)}>
                  {repo.label}
                  <Arrow direction="external" />
                </Button>
              ))}
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Supported versions</h2>
            <p className={PANE_TEXT}>Security fixes go only to:</p>
            <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-[15px] leading-[1.7] text-secondary">
              {SUPPORTED.map((row) => (
                <div key={row.part} className="contents">
                  <dt className="text-primary">{row.part}</dt>
                  <dd>{row.versions}</dd>
                </div>
              ))}
            </dl>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>API keys</h2>
            <p className={PANE_TEXT}>
              The CLI and CI sign in with an API key that each user creates in
              the broker, with the permission <Code>read</Code> or{' '}
              <Code>write</Code>, never more than its user has, and an expiry of
              30, 90 or 365 days, or never.
            </p>
            <p className={PANE_TEXT}>
              The broker shows a key once and keeps only its hash. Revoke stops
              a key at once, and deactivating a user revokes all of theirs.{' '}
              <a href="/docs/start/use-the-admin/#api-keys" className={LINK}>
                API keys
              </a>
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Users and sessions</h2>
            <p className={PANE_TEXT}>
              Only the admin manages users. An invite link works once, for 24
              hours. A session ends after 8 hours without use, or 7 days after
              sign-in.
            </p>
            <p className={PANE_TEXT}>
              Failed sign-ins are limited per IP over 15 minutes: 10 for one
              email, 50 for any accounts.{' '}
              <a href="/docs/start/use-the-admin/#users" className={LINK}>
                Users
              </a>
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Running the broker</h2>
            <p className={PANE_TEXT}>
              The broker is self-hosted: your contracts and deployments stay in
              your own Postgres database. Its image runs as a non-root user and
              has no shell.
            </p>
            <p className={PANE_TEXT}>
              It does not serve TLS: put a reverse proxy in front of it for
              HTTPS. It refuses to start when <Code>BIDIREKT_PUBLIC_URL</Code>{' '}
              is not <Code>https://</Code> outside localhost, or when the token
              signing key is missing or shorter than 32 bytes.{' '}
              <a href="/docs/start/run-the-broker/#production" className={LINK}>
                Production
              </a>
            </p>
          </Pane>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}

function reportUrl(repo: string): string {
  return `${GITHUB_URL}/${repo}/security/advisories/new`
}

function Code({ children }: { children: ReactNode }) {
  return <code className="text-primary">{children}</code>
}
