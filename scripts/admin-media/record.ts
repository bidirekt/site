// Records the admin screenshots and the API key video in public/media/admin, and the home page matrix in public/media/home.
// Starts a throwaway broker on 127.0.0.1:18090 with Docker Compose, fills it with the petstore example,
// and removes it at the end. Needs Docker, ffmpeg and `npx playwright install chromium`.
// Run: npm run record-admin
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import type { Browser, BrowserContext, Locator, Page } from 'playwright'

const HERE = import.meta.dirname
const OUT = join(HERE, '../../public/media/admin')
const HOME_OUT = join(HERE, '../../public/media/home')
const COMPOSE_FILE = join(HERE, 'compose.yaml')
const BROKER = 'http://localhost:18090'
const PETSTORE_TARBALL =
  'https://codeload.github.com/bidirekt/petstore-example/tar.gz/a89a6d594e096415bb7eb352a9531bdcf2d24d77'
const ADMIN = {
  email: 'admin@petstore.example.com',
  password: 'petstore-admin-password',
}
const VIEWPORT = { width: 1280, height: 800 }

const work = mkdtempSync(join(tmpdir(), 'bidirekt-admin-media-'))
const petstore = join(work, 'petstore')
const composeEnv = {
  ...process.env,
  PETSTORE_DIR: petstore,
  BIDIREKT_API_KEY: '',
}

function compose(...args: string[]): string {
  return execFileSync('docker', ['compose', '-f', COMPOSE_FILE, ...args], {
    env: composeEnv,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
}

// can-i-deploy exits 1 on a no, which is part of the story here.
function cli(...args: string[]): void {
  try {
    compose('--progress', 'quiet', 'run', '--rm', 'cli', ...args)
  } catch (error) {
    if (args[0] !== 'can-i-deploy') throw error
  }
}

function downloadPetstore(): void {
  mkdirSync(petstore)
  execFileSync('sh', [
    '-c',
    `curl -fsSL "$0" | tar -xz --strip-components=1 -C "$1"`,
    PETSTORE_TARBALL,
    petstore,
  ])
}

async function createApiKey(
  page: Page,
  name: string,
  permission: string,
  expiration: string,
): Promise<string> {
  await page.goto(`${BROKER}/profile/api-keys/new`)
  await page.fill('#name', name)
  await page.check(`input[name=permission][value="${permission}"]`)
  await page.check(`input[name=expiration][value="${expiration}"]`)
  await page.click('button:has-text("Create API key")')
  return page.inputValue('input.copy')
}

async function setUpBroker(browser: Browser): Promise<BrowserContext> {
  const context = await browser.newContext({ viewport: VIEWPORT })
  const page = await context.newPage()
  await page.goto(BROKER)
  await page.fill('#email', ADMIN.email)
  await page.fill('#password', ADMIN.password)
  await page.click('button:has-text("Create the admin")')
  await page.waitForURL(`${BROKER}/`)

  composeEnv.BIDIREKT_API_KEY = await createApiKey(
    page,
    'petstore CI',
    'write',
    '90',
  )
  await createApiKey(page, 'laptop', 'read', '365')

  await page.goto(`${BROKER}/users/invite`)
  await page.fill('#email', 'dev@petstore.example.com')
  await page.check('input[name=permission][value=write]')
  await page.click('button:has-text("Invite")')
  await page.close()
  return context
}

function fillBroker(): void {
  cli('create-environment', 'dev')
  cli('create-environment', 'staging')
  cli('create-environment', 'production')
  cli('create-participant', 'petstore_api')
  cli('create-participant', 'petstore_web')
  cli(
    'publish',
    'deployed/petstore_api.yaml',
    '--participant',
    'petstore_api',
    '--version',
    '1.0.0',
  )
  cli(
    'publish',
    'deployed/petstore_web.yaml',
    '--participant',
    'petstore_web',
    '--version',
    '1.0.0',
  )
  for (const environment of ['dev', 'staging', 'production']) {
    for (const participant of ['petstore_api', 'petstore_web']) {
      cli(
        'can-i-deploy',
        participant,
        '--version',
        '1.0.0',
        '--environment',
        environment,
      )
      cli(
        'record-deployment',
        participant,
        '--version',
        '1.0.0',
        '--environment',
        environment,
      )
    }
  }
  // petstore_web 1.1.0 goes out to dev and is ready for staging.
  cli(
    'publish',
    'deployed/petstore_web.yaml',
    '--participant',
    'petstore_web',
    '--version',
    '1.1.0',
  )
  cli(
    'can-i-deploy',
    'petstore_web',
    '--version',
    '1.1.0',
    '--environment',
    'dev',
  )
  cli(
    'record-deployment',
    'petstore_web',
    '--version',
    '1.1.0',
    '--environment',
    'dev',
  )
  cli(
    'can-i-deploy',
    'petstore_web',
    '--version',
    '1.1.0',
    '--environment',
    'staging',
  )
  // petstore_api 2.0.0 drops `status`, which petstore_web reads: blocked in dev.
  cli(
    'publish',
    'contracts/petstore_api.yaml',
    '--participant',
    'petstore_api',
    '--version',
    '2.0.0',
  )
  cli(
    'can-i-deploy',
    'petstore_api',
    '--version',
    '2.0.0',
    '--environment',
    'dev',
  )
}

// Outlines the element the step is about, so the eye lands on it before the click.
async function spotlight(target: Locator, holdMs = 900): Promise<void> {
  const box = await target.boundingBox()
  if (!box) throw new Error(`no box for ${target.toString()}`)
  await target.page().evaluate((rect) => {
    const ring = document.createElement('div')
    ring.id = 'media-spotlight'
    Object.assign(ring.style, {
      position: 'fixed',
      left: `${rect.x - 6}px`,
      top: `${rect.y - 6}px`,
      width: `${rect.width + 12}px`,
      height: `${rect.height + 12}px`,
      border: '3px solid #e5484d',
      borderRadius: '8px',
      boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.18)',
      pointerEvents: 'none',
      zIndex: '2147483647',
    })
    document.body.appendChild(ring)
  }, box)
  await target.page().waitForTimeout(holdMs)
  await target
    .page()
    .evaluate(() => document.getElementById('media-spotlight')?.remove())
}

async function recordApiKeyVideo(
  browser: Browser,
  signedIn: BrowserContext,
): Promise<void> {
  const videoDir = join(work, 'video')
  const context = await browser.newContext({
    viewport: VIEWPORT,
    storageState: await signedIn.storageState(),
    recordVideo: { dir: videoDir, size: VIEWPORT },
  })
  const startedAt = Date.now()
  const page = await context.newPage()
  await page.goto(BROKER)
  const loadedAfter = (Date.now() - startedAt) / 1000
  await page.waitForTimeout(1200)

  const profile = page.locator('nav a', { hasText: 'Profile' }).first()
  await spotlight(profile)
  await profile.click()
  await page.waitForTimeout(500)

  const newKey = page.locator('a', { hasText: 'New API key' })
  await spotlight(newKey)
  await newKey.click()
  await page.waitForTimeout(400)

  await page.locator('#name').pressSequentially('payments CI', { delay: 60 })
  const write = page.locator('label.radio', {
    has: page.locator('input[value=write]'),
  })
  await spotlight(write, 600)
  await write.click()
  const expires = page.locator('label.radio', {
    has: page.locator('input[value="90"]'),
  })
  await spotlight(expires, 600)
  await expires.click()

  const create = page.locator('button', { hasText: 'Create API key' })
  await spotlight(create, 600)
  await create.click()
  await page.waitForTimeout(400)
  await spotlight(page.locator('input.copy'), 2200)
  await page.waitForTimeout(600)

  const raw = await page.video()!.path()
  await context.close()
  execFileSync('ffmpeg', [
    '-loglevel',
    'error',
    '-y',
    '-ss',
    loadedAfter.toFixed(2),
    '-i',
    raw,
    '-an',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '28',
    '-preset',
    'slow',
    '-movflags',
    '+faststart',
    join(OUT, 'create-api-key.mp4'),
  ])
}

async function shoot(
  page: Page,
  path: string,
  file: string,
  dir = OUT,
): Promise<void> {
  await page.goto(`${BROKER}${path}`)
  // Cut the empty space under a short page, keeping a margin below its last element.
  const contentBottom = await page.evaluate(() =>
    Math.max(
      ...[
        ...(document.querySelector('main') ?? document.body).querySelectorAll(
          '*',
        ),
      ].map((element) => element.getBoundingClientRect().bottom),
    ),
  )
  const height = Math.min(VIEWPORT.height, Math.ceil(contentBottom) + 36)
  await page.screenshot({
    path: join(dir, `${file}.png`),
    clip: { x: 0, y: 0, width: VIEWPORT.width, height },
  })
}

async function takeScreenshots(signedIn: BrowserContext): Promise<void> {
  const page = await signedIn.newPage()
  await shoot(page, '/', 'overview')
  await shoot(page, '/compatibility?open=petstore_api', 'compatibility')
  await page.goto(`${BROKER}/participants/petstore_api/checks`)
  const check = await page
    .locator('a[href^="/checks/"]')
    .first()
    .getAttribute('href')
  await shoot(page, check!, 'check')
  await shoot(page, '/participants/petstore_web', 'participant')
  await page.goto(`${BROKER}/environments`)
  const staging = await page
    .locator('a[href^="/environments/"]', { hasText: 'staging' })
    .first()
    .getAttribute('href')
  await shoot(page, staging!, 'environment')
  await shoot(page, '/users', 'users')
  await shoot(page, '/profile', 'profile')
  await page.close()
}

// The home page shows the matrix larger than the docs do, so it gets a sharper capture.
async function takeHomeScreenshot(
  browser: Browser,
  signedIn: BrowserContext,
): Promise<void> {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    storageState: await signedIn.storageState(),
  })
  const page = await context.newPage()
  await shoot(
    page,
    '/compatibility?open=petstore_api',
    'compatibility',
    HOME_OUT,
  )
  await context.close()
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true })
  mkdirSync(HOME_OUT, { recursive: true })
  downloadPetstore()
  compose('down', '-v', '--remove-orphans')
  compose('up', '-d', '--wait')
  const browser = await chromium.launch()
  try {
    const signedIn = await setUpBroker(browser)
    fillBroker()
    await takeScreenshots(signedIn)
    await takeHomeScreenshot(browser, signedIn)
    await recordApiKeyVideo(browser, signedIn)
  } finally {
    await browser.close()
    compose('down', '-v', '--remove-orphans')
    rmSync(work, { recursive: true, force: true })
  }
}

await main()
