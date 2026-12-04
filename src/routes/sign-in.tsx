import { createFileRoute } from '@tanstack/react-router'
import { SignInPage, signInPageHead } from '#/Pages/SignInPage'

export const Route = createFileRoute('/sign-in')({
  head: signInPageHead,
  component: SignInPage,
})
