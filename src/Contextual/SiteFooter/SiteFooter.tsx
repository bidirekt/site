import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { CookieSettingsButton } from '#/Contextual/CookieBanner'
import { REPOS, repoName, useLatestReleases } from './useLatestReleases'
import type { LatestRelease, Repo } from './useLatestReleases'

const GITHUB_URL = 'https://github.com/bidirekt'
const REPO_URL = `${GITHUB_URL}/bidirekt`
const FOOTER_LINK = 'pressable text-secondary hover:text-primary'
const FOOTER_INLINE_LINK = `${FOOTER_LINK} underline decoration-muted underline-offset-[3px] hover:decoration-primary`
const SEPARATOR = ' · '

export function SiteFooter() {
  const latest = useLatestReleases()

  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-x-6 gap-y-3 px-4 py-8 text-[14px] text-muted">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {latest.length > 0 && <LatestReleases releases={latest} />}
          <span>
            all releases:{' '}
            {REPOS.map((repo, index) => (
              <Fragment key={repo}>
                {index > 0 && SEPARATOR}
                <ExternalLink
                  href={releasesUrl(repo)}
                  className={FOOTER_INLINE_LINK}
                >
                  {repo}
                </ExternalLink>
              </Fragment>
            ))}
          </span>
        </div>
        <div className="flex flex-wrap gap-5">
          <a href="/docs/" className={FOOTER_LINK}>
            docs
          </a>
          <a href="/llms.txt" className={FOOTER_LINK}>
            llms.txt
          </a>
          <a href="/contact/" className={FOOTER_LINK}>
            contact
          </a>
          <ExternalLink href={REPO_URL} className={FOOTER_LINK}>
            github
          </ExternalLink>
          <a href="/privacy/" className={FOOTER_LINK}>
            privacy
          </a>
          <a href="/security/" className={FOOTER_LINK}>
            security
          </a>
          <CookieSettingsButton variant="ghost" className={FOOTER_LINK}>
            cookie settings
          </CookieSettingsButton>
        </div>
      </div>
    </footer>
  )
}

function LatestReleases({ releases }: { releases: Array<LatestRelease> }) {
  return (
    <span>
      latest:{' '}
      {releases.map((release, index) => (
        <Fragment key={release.repo}>
          {index > 0 && SEPARATOR}
          {release.repo}{' '}
          <ExternalLink href={release.url} className={FOOTER_INLINE_LINK}>
            {release.tag}
          </ExternalLink>
        </Fragment>
      ))}
    </span>
  )
}

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: ReactNode
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  )
}

function releasesUrl(repo: Repo): string {
  return `${GITHUB_URL}/${repoName(repo)}/releases`
}
