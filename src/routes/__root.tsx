import type { ReactNode } from 'react'
import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import appCss from '#/styles.css?url'
import { isSiteLaunched } from '#/site'
import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { CookieBanner } from '#/Contextual/CookieBanner'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'bidirekt' },
      ...noindexUntilLaunch(),
    ],
    links: [
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  notFoundComponent: NotFound,
  shellComponent: RootShell,
})

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <CookieBanner />
        <Scripts />
      </body>
    </html>
  )
}

export const NOT_FOUND_TITLE = 'Page not found · Bidirekt'

export function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Pane bodyClassName="flex max-w-md flex-col gap-4 p-6">
        <h1 className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-primary">
          Page not found
        </h1>
        <p className="text-muted">
          This page does not exist. The documentation covers everything Bidirekt
          does; the home page explains what it is.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" href="/docs/">
            Read the documentation
          </Button>
          <Button href="/">Back to home</Button>
        </div>
      </Pane>
    </main>
  )
}

function noindexUntilLaunch(): Array<{ name: string; content: string }> {
  if (isSiteLaunched(import.meta.env)) return []
  return [{ name: 'robots', content: 'noindex' }]
}
