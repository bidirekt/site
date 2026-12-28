import { Arrow } from '#/Components/Arrow'
import { Button } from '#/Components/Button'

const ISSUES_URL = 'https://github.com/bidirekt/bidirekt/issues'

export function Community() {
  return (
    <section
      aria-labelledby="community-title"
      className="grid-backdrop grid justify-items-center gap-5 py-20 text-center min-[721px]:py-28"
    >
      <h2
        id="community-title"
        className="max-w-[18ch] font-display text-[clamp(32px,4.6vw,52px)] leading-[1.05] font-bold tracking-[-0.035em] text-balance"
      >
        Help shape Bidirekt
      </h2>
      <p className="max-w-[56ch] text-[17px] text-pretty text-secondary">
        The CLI and the SDKs are open source, and the broker&apos;s code is
        public. Try it on your services, say what broke or what is missing, or
        send a pull request.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="primary" href={ISSUES_URL}>
          Open an issue
          <Arrow direction="external" />
        </Button>
        <Button href="/contact/">
          Contribute
          <Arrow direction="right" />
        </Button>
        <Button href="/hosted/">
          Try the hosted broker
          <Arrow direction="right" />
        </Button>
      </div>
    </section>
  )
}
