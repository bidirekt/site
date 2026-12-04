import { createFileRoute } from '@tanstack/react-router'
import { SecurityPage, securityPageHead } from '#/Pages/SecurityPage'

export const Route = createFileRoute('/security')({
  head: securityPageHead,
  component: SecurityPage,
})
