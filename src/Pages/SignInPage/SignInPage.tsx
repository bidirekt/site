import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { HOSTED_WAITLIST_URL, pageHead } from '#/site'

const TITLE = 'Sign in'
const DESCRIPTION =
  'The Bidirekt admin runs inside your own broker: sign in at your broker’s address, start a broker, or get notified when the hosted broker opens.'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'
const ACTIONS = 'mt-auto flex flex-wrap gap-2 pt-2'

export function signInPageHead() {
  return pageHead('/sign-in', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function SignInPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section className="mx-auto w-full max-w-[1120px] px-4 pt-12 pb-16 md:pt-24 md:pb-[88px]">
        <h1 className="mb-4 max-w-[18ch] font-display text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-primary">
          Sign in on your broker.
        </h1>
        <p className="mb-10 max-w-[62ch] text-[17px] text-pretty text-secondary min-[721px]:text-[19px]">
          There is no Bidirekt account on this site. The admin runs inside your
          own broker, so you sign in at the address your broker runs on.
        </p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>You run a broker</h2>
            <p className={PANE_TEXT}>
              Open its address, the one set in{' '}
              <code className="font-mono text-[14px] text-primary">
                BIDIREKT_PUBLIC_URL
              </code>
              . On your machine that is{' '}
              <code className="font-mono text-[14px] text-primary">
                http://localhost:8080
              </code>
              . The first visit creates the admin; everyone else signs in with
              the invite the admin sends them.
            </p>
            <div className={ACTIONS}>
              <Button href="/docs/start/use-the-admin/">
                Use the admin
                <Arrow direction="right" />
              </Button>
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>No broker yet</h2>
            <p className={PANE_TEXT}>
              Start one with Docker and a Postgres database, then open{' '}
              <code className="font-mono text-[14px] text-primary">
                http://localhost:8080
              </code>{' '}
              to create the admin.
            </p>
            <div className={ACTIONS}>
              <Button href="/docs/start/run-the-broker/">
                Run the broker
                <Arrow direction="right" />
              </Button>
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Rather not run a server</h2>
            <p className={PANE_TEXT}>
              A hosted broker, run by us, is coming. Leave your email and
              we&apos;ll let you know when it opens.
            </p>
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
