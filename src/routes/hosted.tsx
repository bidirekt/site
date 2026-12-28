import { createFileRoute } from '@tanstack/react-router'
import { HostedPage, hostedPageHead } from '#/Pages/HostedPage'

export const Route = createFileRoute('/hosted')({
  head: hostedPageHead,
  component: HostedPage,
})
