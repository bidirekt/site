import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'
import { SITE_URL, canonicalUrl, isSiteLaunched } from '../src/site.ts'
import { BROKER_VERSION, CLI_VERSION, withVersions } from '../src/versions.ts'

const CLIENT_DIR = 'dist/client'
const PAGE_FILE = 'index.html'
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`
const TITLE = /<title>([^<]*)<\/title>/
const INTERNAL_HREF = /href="(\/[^"#?]*)/g
const LLMS_TXT = 'public/llms.txt'
const DOCS_NAV = 'content/docs/nav.yaml'
const VERSIONED_FILES = ['llms.txt']
const TRY_SCRIPT = 'public/try'
const LLMS_DOCS_LINK = new RegExp(
  `^- \\[[^\\]]*\\]\\(${SITE_URL}/docs/([^)]+)\\)`,
  'gm',
)

type NavNode = { path?: string; items?: Array<NavNode> }

assertTitlesUnique(pageFiles())
assertPageLinksCanonical(pageFiles())
assertLlmsTxtListsDocs()
assertTryPinsVersions()
writeVersions()
writeFileSync(`${CLIENT_DIR}/robots.txt`, robotsTxt())
writeFileSync(`${CLIENT_DIR}/sitemap.xml`, sitemapXml(pageUrls()))

// CI runs public/try as it is, unbuilt, so it keeps literal versions.
function assertTryPinsVersions(): void {
  const script = readFileSync(TRY_SCRIPT, 'utf8')
  const pins = [
    `CLI_VERSION=v${CLI_VERSION}`,
    `bidirekt/bidirekt/v${BROKER_VERSION}/docker-compose.yaml`,
    `bidirekt/cli/v${CLI_VERSION}/install.sh`,
  ]
  for (const pin of pins) {
    if (!script.includes(pin)) {
      throw new Error(`${TRY_SCRIPT}: expected ${pin}, as in src/versions.ts`)
    }
  }
}

function writeVersions(): void {
  for (const file of VERSIONED_FILES) {
    const path = `${CLIENT_DIR}/${file}`
    writeFileSync(
      path,
      withVersions(readFileSync(path, 'utf8'), `public/${file}`),
    )
  }
}

function robotsTxt(): string {
  const allowAll = 'User-agent: *\nAllow: /\n'
  if (!isSiteLaunched(process.env)) return allowAll
  return `${allowAll}\nSitemap: ${SITEMAP_URL}\n`
}

function pageFiles(): Array<string> {
  return readdirSync(CLIENT_DIR, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file === PAGE_FILE || file.endsWith(`/${PAGE_FILE}`),
  )
}

function pageUrls(): Array<string> {
  return pageFiles()
    .map((file) => canonicalUrl(pagePath(file)))
    .sort()
}

function pagePath(file: string): string {
  return `/${file.slice(0, -PAGE_FILE.length)}`
}

function assertTitlesUnique(files: Array<string>): void {
  const pathByTitle = new Map<string, string>()
  for (const file of files) {
    const title = pageTitle(file)
    const path = pagePath(file)
    const other = pathByTitle.get(title)
    if (other !== undefined) {
      throw new Error(`Title "${title}" is shared by ${other} and ${path}`)
    }
    pathByTitle.set(title, path)
  }
}

function assertPageLinksCanonical(files: Array<string>): void {
  for (const file of files) {
    const html = readFileSync(`${CLIENT_DIR}/${file}`, 'utf8')
    for (const [, href] of html.matchAll(INTERNAL_HREF)) {
      if (!href.endsWith('/') && isPage(href)) {
        throw new Error(
          `${pagePath(file)} links to ${href}, which redirects: write ${href}/`,
        )
      }
    }
  }
}

function isPage(path: string): boolean {
  return existsSync(`${CLIENT_DIR}${path}/${PAGE_FILE}`)
}

function assertLlmsTxtListsDocs(): void {
  const listed = llmsTxtDocsPaths()
  const navigated = new Set(navPaths(parse(readFileSync(DOCS_NAV, 'utf8'))))
  for (const path of navigated) {
    if (!listed.has(path)) {
      throw new Error(`${LLMS_TXT}: "## Docs" does not list ${path}`)
    }
  }
  for (const path of listed) {
    if (!navigated.has(path)) {
      throw new Error(
        `${LLMS_TXT}: "## Docs" lists ${path}, not in ${DOCS_NAV}`,
      )
    }
  }
}

function llmsTxtDocsPaths(): Set<string> {
  const docs = readFileSync(LLMS_TXT, 'utf8').split(/^## Docs$/m)[1] ?? ''
  const section = docs.split(/^## /m)[0]
  return new Set([...section.matchAll(LLMS_DOCS_LINK)].map(([, path]) => path))
}

function navPaths(nodes: Array<NavNode>): Array<string> {
  return nodes.flatMap((node) => node.path ?? navPaths(node.items ?? []))
}

function pageTitle(file: string): string {
  const html = readFileSync(`${CLIENT_DIR}/${file}`, 'utf8')
  const title = TITLE.exec(html)?.[1]
  if (title === undefined) throw new Error(`${pagePath(file)} has no <title>`)
  return title
}

function sitemapXml(urls: Array<string>): string {
  const entries = urls.map((url) => `  <url><loc>${url}</loc></url>\n`)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>\n',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n',
    ...entries,
    '</urlset>\n',
  ].join('')
}
