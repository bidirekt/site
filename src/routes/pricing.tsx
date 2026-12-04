import { createFileRoute } from '@tanstack/react-router'
import { PricingPage, pricingPageHead } from '#/Pages/PricingPage'

export const Route = createFileRoute('/pricing')({
  head: pricingPageHead,
  component: PricingPage,
})
