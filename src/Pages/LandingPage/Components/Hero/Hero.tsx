import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'
import { HOSTED_SIGNUP_URL } from '#/site'
import { DemoTerminal } from '../DemoTerminal'

const LINK =
  'pressable text-secondary underline decoration-muted underline-offset-[3px] hover:text-primary hover:decoration-primary'

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="grid-backdrop grid grid-cols-[minmax(0,1fr)] justify-items-center gap-6 pt-12 pb-16 text-center min-[721px]:pt-16 min-[721px]:pb-24"
    >
      <h1
        id="hero-title"
        className="max-w-[14ch] font-display text-[clamp(44px,7.4vw,92px)] leading-[0.95] font-bold tracking-[-0.04em] text-balance text-primary"
      >
        Know which service your deploy breaks
      </h1>
      <p className="max-w-[62ch] text-[17px] text-pretty text-secondary min-[721px]:text-[19px]">
        Integration testing for microservices, without the test environment.
        Each service declares what it provides and what it reads;{' '}
        <code className="whitespace-nowrap text-primary">can-i-deploy</code>{' '}
        compares the declarations before the deploy and{' '}
        <strong className="font-medium text-primary">
          names the field, the side and the fix
        </strong>
        . Nothing runs. Works with REST and GraphQL.
      </p>
      <div className="mt-2 grid justify-items-center gap-4">
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="primary"
            href={HOSTED_SIGNUP_URL}
            className="px-4 py-2.5 text-[16px]"
          >
            Try it now
            <Arrow direction="external" />
          </Button>
          <Button href="/docs/" className="px-4 py-2.5 text-[16px]">
            Read the docs
            <Arrow direction="right" />
          </Button>
        </div>
        <p className="text-[14px] text-muted">
          On the hosted broker, open to the community in beta. Or{' '}
          <a href="/docs/start/run-the-broker/" className={LINK}>
            run your own
          </a>
          .
        </p>
      </div>
      <div className="mt-6 w-full max-w-[1120px]">
        <DemoTerminal />
        <p className="mt-3 text-[13px] text-muted">
          Output of the petstore demo. The deploy and record-deployment lines
          are the next step in CI.{' '}
          <a href="/docs/start/demo/" className={LINK}>
            Run it with Docker, without an account
            <Arrow direction="right" />
          </a>
        </p>
      </div>
    </section>
  )
}
