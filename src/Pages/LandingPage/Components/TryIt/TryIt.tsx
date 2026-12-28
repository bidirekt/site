import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { HOSTED_SIGNUP_URL } from '#/site'
import { CopyCommand } from '../CopyCommand'
import { SectionHeading } from '../SectionHeading'

const TRY_COMMAND = 'curl -sL bidirekt.com/try | sh'
const TRY_SCRIPT_URL = 'https://github.com/bidirekt/site/blob/main/public/try'
const DEMO_COMMAND = 'curl -sL bidirekt.com/demo | sh'
const DEMO_SCRIPT_URL = 'https://github.com/bidirekt/site/blob/main/public/demo'

const LINK =
  'pressable text-[14px] text-secondary underline decoration-muted underline-offset-[3px] hover:text-primary hover:decoration-primary'
const TEXT = 'text-[15px] text-secondary'

const path = tv({
  base: 'flex min-w-0 flex-col gap-4 rounded-pane border p-5 min-[721px]:p-6',
  variants: {
    recommended: {
      true: 'border-white/28 bg-pane',
      false: 'border-line bg-page',
    },
  },
  defaultVariants: { recommended: false },
})

export function TryIt() {
  return (
    <section
      id="try"
      aria-labelledby="try-title"
      className="scroll-mt-20 py-16 min-[721px]:py-24"
    >
      <SectionHeading
        id="try-title"
        title="Try it on your services"
        lede="Start on the hosted broker, with no server to set up. If you would rather keep the broker with you, run your own."
      />
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3 max-[900px]:grid-cols-[minmax(0,1fr)]">
        <Path title="On the hosted broker" recommended>
          <p className={TEXT}>
            Name your organization, confirm your email and set a password:
          </p>
          <div>
            <Button variant="primary" href={HOSTED_SIGNUP_URL}>
              Create your account
              <Arrow direction="external" />
            </Button>
          </div>
          <p className={TEXT}>
            Then run this in your project. It installs the <code>bidirekt</code>{' '}
            CLI and the agent skill, and prints the steps to your first
            contract:
          </p>
          <CopyCommand command={TRY_COMMAND} className="w-full" />
          <p className="mt-auto flex flex-wrap gap-x-5 gap-y-2">
            <a href="/docs/start/getting-started/" className={LINK}>
              Getting started
              <Arrow direction="right" />
            </a>
            <a href={TRY_SCRIPT_URL} className={LINK}>
              Read the script
            </a>
          </p>
        </Path>
        <Path title="On your own broker">
          <p className={TEXT}>
            The same broker on your machine or your servers, with Docker,
            Homebrew or a binary, and a Postgres database.
          </p>
          <div>
            <Button href="/docs/start/run-the-broker/">
              Run the broker
              <Arrow direction="right" />
            </Button>
          </div>
          <div className="mt-auto grid gap-3 border-t border-line pt-4">
            <p className="text-[14px] text-muted">
              Only want to see a break caught? The petstore demo needs Docker
              and no account.{' '}
              <a href={DEMO_SCRIPT_URL} className={LINK}>
                Read the script
              </a>
            </p>
            <CopyCommand command={DEMO_COMMAND} className="w-full" />
          </div>
        </Path>
      </div>
    </section>
  )
}

type PathProps = {
  title: string
  recommended?: boolean
  children: ReactNode
}

function Path({ title, recommended, children }: PathProps) {
  return (
    <div className={path({ recommended })}>
      <h3 className="font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em]">
        {title}
      </h3>
      {children}
    </div>
  )
}
