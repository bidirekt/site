import { Arrow } from '#/Components/Arrow'
import { HOSTED_SIGNUP_URL, HOSTED_SIGN_IN_URL } from '#/site'

const GITHUB_URL = 'https://github.com/bidirekt/bidirekt'
const NAV_LINK = 'pressable whitespace-nowrap text-secondary hover:text-primary'

export function SiteNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-page/80 backdrop-blur-[12px]">
      <nav className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3">
        <a
          href="/"
          className="pressable flex items-center gap-2.5 font-display text-[19px] font-semibold tracking-[-0.02em] whitespace-nowrap"
        >
          <span aria-hidden="true" className="text-[20px] leading-none">
            🤝
          </span>
          bidirekt
        </a>
        <div className="flex items-center gap-4 min-[721px]:gap-6">
          <div className="flex gap-4 text-[14px] min-[721px]:gap-6">
            <a href="/docs/" className={NAV_LINK}>
              docs
            </a>
            <a href="/#sdks" className={`${NAV_LINK} max-[480px]:hidden`}>
              sdks
            </a>
            <a href="/hosted/" className={NAV_LINK}>
              hosted
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={NAV_LINK}
            >
              github
              <Arrow direction="external" />
            </a>
            <a
              href={HOSTED_SIGN_IN_URL}
              target="_blank"
              rel="noreferrer"
              className={`${NAV_LINK} max-[480px]:hidden`}
            >
              sign in
              <Arrow direction="external" />
            </a>
          </div>
          <a
            href={HOSTED_SIGNUP_URL}
            target="_blank"
            rel="noreferrer"
            className="pressable rounded-[10px] bg-accent px-3.5 py-1.5 text-[14px] font-medium whitespace-nowrap text-page hover:bg-accent-hover"
          >
            Try it
          </a>
        </div>
      </nav>
    </header>
  )
}
