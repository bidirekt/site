import { Button } from '#/Components/Button'
import { Pane } from '#/Components/Pane'
import { CookieSettingsButton } from '#/Contextual/CookieBanner'
import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { pageHead } from '#/site'

const TITLE = 'Privacy'
const DESCRIPTION =
  'What bidirekt.com measures with Google Analytics, what the hosted broker keeps about you, and your rights under the LGPD and the GDPR.'
const LINKEDIN_URL = 'https://www.linkedin.com/in/alefcastelo/'
const PANE_TITLE =
  'font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary'
const PANE_TEXT = 'text-[15px] leading-[1.7] text-secondary text-pretty'
const COOKIES = [
  {
    name: '_ga',
    duration: '2 years',
    purpose: 'tells one visitor from another',
  },
  {
    name: '_ga_<id>',
    duration: '2 years',
    purpose: 'keeps track of the current visit',
  },
]

export function privacyPageHead() {
  return pageHead('/privacy', `${TITLE} · Bidirekt`, DESCRIPTION)
}

export function PrivacyPage() {
  return (
    <main className="flex min-h-svh flex-col">
      <SiteNav />
      <section className="mx-auto w-full max-w-[1120px] px-4 pt-12 pb-8 md:pt-24 md:pb-16">
        <h1 className="mb-8 text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-display font-semibold tracking-[-0.035em] text-pretty text-primary">
          No tracking cookies until you accept.
        </h1>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Who runs Bidirekt</h2>
            <p className={PANE_TEXT}>
              Bidirekt, this site and the hosted broker are run by Alef Araujo
              Castelo, the controller of the personal data described here. For
              any privacy question or request, write to him on LinkedIn.
            </p>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button variant="primary" href={LINKEDIN_URL}>
                LinkedIn ↗
              </Button>
            </div>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Google Analytics</h2>
            <p className={PANE_TEXT}>
              The site uses Google Analytics 4 to count visits and see where
              they come from, such as a YouTube video, a search engine or
              another site. It runs only after you accept in the cookie banner.
            </p>
            <p className={PANE_TEXT}>
              Until you choose, and if you reject, the site doesn't load Google
              Analytics and sends nothing to Google.
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Cookies</h2>
            <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-[15px] leading-[1.7] text-secondary">
              {COOKIES.map((cookie) => (
                <div key={cookie.name} className="contents">
                  <dt className="font-mono text-[0.9em] text-primary">
                    {cookie.name}
                  </dt>
                  <dd>
                    {cookie.duration} · {cookie.purpose}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={PANE_TEXT}>
              Both are Google Analytics cookies on bidirekt.com, set only after
              you accept; <code className="text-primary">{'<id>'}</code> is the
              site's Google Analytics ID.
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Data and hosting</h2>
            <p className={PANE_TEXT}>
              The site has no forms and keeps no personal data. Your cookie
              choice is saved only in your browser.
            </p>
            <p className={PANE_TEXT}>
              Before the hosted broker opened, the pricing page linked to a
              Google Form. What you filled in there, your email included, is
              kept in Google Forms and used to tell you that it is ready and to
              shape it.
            </p>
            <p className={PANE_TEXT}>
              The site is hosted on GitHub Pages and served through Cloudflare,
              and the footer asks GitHub for the latest releases, so Cloudflare
              and GitHub receive your IP address, which they log for security.
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Hosted broker</h2>
            <p className={PANE_TEXT}>
              When you create an account or accept an invite, the hosted broker
              keeps your email, your organization&apos;s name, and only a hash
              of your password and of your API keys. It also keeps what your
              team records: contracts, checks and deployments.
            </p>
            <p className={PANE_TEXT}>
              This data is used only to run your account. Each organization has
              its own database. The app at app.bidirekt.com sets only the
              cookies that sign you up and keep you signed in.
            </p>
            <p className={PANE_TEXT}>
              Resend delivers the emails, so it receives your email address and
              their content. The servers run at Hostinger, and encrypted backups
              are kept at Cloudflare for about a week. To have your account
              deleted, write on LinkedIn.
            </p>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Changing your choice</h2>
            <p className={PANE_TEXT}>
              Change your choice at any time with cookie settings, here or in
              the footer: the banner opens again and the new choice applies at
              once. After a reject, Google Analytics stops using its cookies;
              your browser can delete the ones already set.
            </p>
            <CookieSettingsButton className="mt-auto self-start">
              Cookie settings
            </CookieSettingsButton>
          </Pane>
          <Pane bodyClassName="flex flex-1 flex-col gap-3">
            <h2 className={PANE_TITLE}>Your rights</h2>
            <p className={PANE_TEXT}>
              Under Brazil's LGPD and the EU's GDPR you can ask whether and how
              your data is processed, get a copy, have it corrected or deleted,
              object to its use, withdraw your consent at any time, and complain
              to a data protection authority: the ANPD in Brazil, or the
              authority of your EU country. To use these rights, write on
              LinkedIn.
            </p>
          </Pane>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
