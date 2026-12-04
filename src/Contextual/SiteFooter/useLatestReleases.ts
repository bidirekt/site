import { useEffect, useState } from 'react'

export type Repo = (typeof REPOS)[number]

export type LatestRelease = { repo: Repo; tag: string; url: string }

export const REPOS = [
  'cli',
  'broker',
  'typescript-sdk',
  'php-sdk',
  'go-sdk',
] as const

const REPO_NAME: Record<Repo, string> = {
  cli: 'cli',
  broker: 'bidirekt',
  'typescript-sdk': 'typescript-sdk',
  'php-sdk': 'php-sdk',
  'go-sdk': 'go-sdk',
}

export function repoName(repo: Repo): string {
  return REPO_NAME[repo]
}

type GitHubRelease = { tag_name?: unknown; html_url?: unknown }

export function useLatestReleases(): Array<LatestRelease> {
  const [releases, setReleases] = useState<
    Partial<Record<Repo, LatestRelease>>
  >({})

  useEffect(() => {
    let unmounted = false
    for (const repo of REPOS) {
      void fetchLatestRelease(repo).then((release) => {
        if (unmounted || release === null) return
        setReleases((found) => ({ ...found, [repo]: release }))
      })
    }
    return () => {
      unmounted = true
    }
  }, [])

  return REPOS.flatMap((repo) => releases[repo] ?? [])
}

async function fetchLatestRelease(repo: Repo): Promise<LatestRelease | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/bidirekt/${repoName(repo)}/releases/latest`,
    )
    if (!response.ok) return null
    const release = (await response.json()) as GitHubRelease
    if (
      typeof release.tag_name !== 'string' ||
      typeof release.html_url !== 'string'
    ) {
      return null
    }
    return { repo, tag: release.tag_name, url: release.html_url }
  } catch {
    return null
  }
}
