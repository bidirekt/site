import { Arrow } from '#/Components/Arrow'
import { SectionHeading } from '../SectionHeading'

export function BrokerView() {
  return (
    <section
      aria-labelledby="broker-view-title"
      className="py-16 min-[721px]:py-[88px]"
    >
      <SectionHeading
        id="broker-view-title"
        title="See every service in the broker"
        lede="The broker's admin shows where each service's newest version stands in every environment, which deploy is blocked and who it breaks. Every can-i-deploy answer opens as the same report the CLI prints."
      />
      <figure className="grid gap-4">
        <div className="overflow-hidden rounded-pane border border-line bg-pane shadow-sheen">
          <img
            src="/media/home/compatibility.png"
            alt="The Compatibility page of the broker with eight services in dev, staging and production: petstore_api 2.0.0 is blocked in dev because it breaks admin_web and petstore_web, payments_api 1.1.0 is blocked in dev because it breaks checkout_web, orders_api 1.2.0 is ready for production, petstore_web 1.1.0 is ready for staging, and the rest are up to date or not asked yet."
            width={1280}
            height={1145}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
        <figcaption className="text-[15px] text-secondary">
          Compatibility, Overview, checks, participants, environments and API
          keys:{' '}
          <a
            href="/docs/start/use-the-admin/"
            className="pressable text-primary underline decoration-muted underline-offset-[3px] hover:decoration-primary"
          >
            Use the admin
            <Arrow direction="right" />
          </a>
        </figcaption>
      </figure>
    </section>
  )
}
