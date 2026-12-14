import { SiteFooter } from '#/Contextual/SiteFooter'
import { SiteNav } from '#/Contextual/SiteNav'
import { SITE_URL, pageHead, structuredDataScript } from '#/site'
import { BrokerView } from './Components/BrokerView'
import { Catches } from './Components/Catches'
import { CiGate } from './Components/CiGate'
import { Comparison } from './Components/Comparison'
import { Faq, QUESTIONS } from './Components/Faq'
import { FinalCall } from './Components/FinalCall'
import { Hero } from './Components/Hero'
import { Protocols } from './Components/Protocols'
import { Sdks } from './Components/Sdks'
import { TryIt } from './Components/TryIt'
import { WhatItIs } from './Components/WhatItIs'

const TITLE = 'Bidirectional contract testing for microservices · Bidirekt'
const DESCRIPTION =
  'Know which service your deploy breaks: services declare what they provide and read, and can-i-deploy names the field and the fix. REST and GraphQL.'
const SOCIAL_DESCRIPTION =
  'Know which service your deploy breaks. Contract testing in both directions, without the test environment.'

const HOME_URL = `${SITE_URL}/`
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Bidirekt',
      url: HOME_URL,
      description: SOCIAL_DESCRIPTION,
      inLanguage: 'en',
    },
    {
      '@type': 'Organization',
      name: 'Bidirekt',
      url: HOME_URL,
      sameAs: ['https://github.com/bidirekt'],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Bidirekt CLI',
      url: `${SITE_URL}/docs/start/install/`,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Linux, macOS',
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      codeRepository: 'https://github.com/bidirekt/cli',
    },
    {
      '@type': 'FAQPage',
      mainEntity: QUESTIONS.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ],
}

const CONTENT = 'mx-auto w-full max-w-[1120px] px-4'
const PLAIN = 'border-t border-line'

export function landingPageHead() {
  return {
    ...pageHead('/', TITLE, DESCRIPTION, SOCIAL_DESCRIPTION),
    scripts: [structuredDataScript(STRUCTURED_DATA)],
  }
}

export function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteNav />
      <main>
        <div className={CONTENT}>
          <Hero />
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <Protocols />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <Sdks />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <WhatItIs />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <CiGate />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <Catches />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <BrokerView />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <Comparison />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <TryIt />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <Faq />
          </div>
        </div>
        <div className={PLAIN}>
          <div className={CONTENT}>
            <FinalCall />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
