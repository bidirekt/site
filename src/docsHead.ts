import type { DocsPageContent } from '#/docs'
import { OVERVIEW_PATH, docsHref, docsMarkdownUrl } from '#/docsPaths'
import { SITE_URL, canonicalUrl, pageHead, structuredDataScript } from '#/site'

const DOCS_HOME_NAME = 'Docs'

export function docsPageHead(page: DocsPageContent | undefined) {
  if (page === undefined) return {}
  const head = pageHead(
    docsHref(page.path),
    docsPageTitle(page),
    page.description,
  )
  head.links.push({
    rel: 'alternate',
    type: 'text/markdown',
    href: docsMarkdownUrl(page.path),
  })
  return { ...head, scripts: [structuredDataScript(docsStructuredData(page))] }
}

function docsPageTitle(page: DocsPageContent): string {
  if (page.seoTitle !== null) return page.seoTitle
  if (page.path === OVERVIEW_PATH) return 'Documentation · Bidirekt'
  return `${page.title} · Bidirekt docs`
}

function docsStructuredData(page: DocsPageContent) {
  const url = canonicalUrl(docsHref(page.path))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: breadcrumbItems(page) },
      {
        '@type': 'TechArticle',
        headline: page.title,
        description: page.description ?? undefined,
        inLanguage: 'en',
        mainEntityOfPage: url,
        publisher: {
          '@type': 'Organization',
          name: 'Bidirekt',
          url: `${SITE_URL}/`,
        },
      },
    ],
  }
}

// Sidebar groups have no page of their own, so the trail is the docs home and
// the page: a breadcrumb item without a URL is only valid in last position.
function breadcrumbItems(page: DocsPageContent) {
  const docsHome = {
    '@type': 'ListItem',
    position: 1,
    name: DOCS_HOME_NAME,
    item: canonicalUrl(docsHref(OVERVIEW_PATH)),
  }
  if (page.path === OVERVIEW_PATH) return [docsHome]
  return [
    docsHome,
    {
      '@type': 'ListItem',
      position: 2,
      name: page.title,
      item: canonicalUrl(docsHref(page.path)),
    },
  ]
}
