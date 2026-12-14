import { createFileRoute } from '@tanstack/react-router'
import { NOT_FOUND_TITLE, NotFound } from '#/routes/__root'

export const Route = createFileRoute('/404')({
  head: () => ({ meta: [{ title: NOT_FOUND_TITLE }] }),
  component: NotFound,
})
