import { useEffect, useRef, useState } from 'react'
import type { ComponentType, MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Link, useRouter } from '@tanstack/react-router'
import { docsMarkdownHref } from '#/docsPaths'
import type { DocsPageContent } from '#/docs'
import {
  AUTOPLAY_ATTRIBUTE,
  COPY_CODE_ATTRIBUTE,
  COPY_LABEL,
  DIAGRAM_ATTRIBUTE,
} from '#/markdown'
import type { TocEntry } from '#/markdown'
import { DocsTocInline } from '#/Contextual/DocsToc'
import { PrevNext } from '../PrevNext'
import { EditFooter } from '../EditFooter'
import { NotWrittenYet } from '../NotWrittenYet'
import { DeploySequence } from '../DeploySequence'

type ArticleProps = {
  page: DocsPageContent
  html: string
  toc: Array<TocEntry>
}

const DIAGRAMS: Record<string, ComponentType | undefined> = {
  'deploy-sequence': DeploySequence,
}

const COPIED_LABEL = 'Copied'
const COPY_FAILED_LABEL = 'Copy failed'
const COPY_FEEDBACK_MS = 1500
const copyFeedbackTimers = new WeakMap<
  HTMLElement,
  ReturnType<typeof setTimeout>
>()

export function Article({ page, html, toc }: ArticleProps) {
  const router = useRouter()
  const article = useRef<HTMLElement>(null)
  const [slots, setSlots] = useState<Array<HTMLElement>>([])

  useEffect(() => {
    const element = article.current
    if (element === null) return
    setSlots([
      ...element.querySelectorAll<HTMLElement>(`[${DIAGRAM_ATTRIBUTE}]`),
    ])
    playRecordings(element)
  }, [html])

  function onArticleClick(event: MouseEvent<HTMLElement>) {
    if (!(event.target instanceof Element)) return
    const copyButton = event.target.closest<HTMLElement>(
      `[${COPY_CODE_ATTRIBUTE}]`,
    )
    if (copyButton !== null) {
      copyCodeBlock(copyButton)
      return
    }
    const anchor = event.target.closest('a')
    if (anchor === null) return
    const href = anchor.getAttribute('href')
    if (href === null || !href.startsWith('/docs')) return
    event.preventDefault()
    void router.navigate({ href })
  }

  return (
    <main className="min-w-0 pt-6 pb-24 min-[821px]:pt-10">
      <div>
        <div className="mb-2 text-[13px] text-muted">
          <Link to="/docs/" className="pressable hover:text-primary">
            Docs
          </Link>
          {page.group !== null && ` / ${page.group}`}
        </div>
        <h1 className="mb-3 text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-display font-semibold tracking-[-0.035em] text-pretty text-primary">
          {page.title}
        </h1>
        {page.description !== null && (
          <p className="mb-7 max-w-[64ch] text-[18px] leading-[1.7] text-pretty text-secondary">
            {page.description}
          </p>
        )}
        <DocsTocInline toc={toc} />
        {page.isPlaceholder && <NotWrittenYet page={page} />}
        {!page.isPlaceholder && (
          <article
            ref={article}
            data-pagefind-body
            onClick={onArticleClick}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        {slots.map((slot, index) => (
          <DiagramPortal key={index} slot={slot} />
        ))}
        <PrevNext prev={page.prev} next={page.next} />
        <EditFooter
          editUrl={page.editUrl}
          markdownHref={docsMarkdownHref(page.path)}
        />
      </div>
    </main>
  )
}

function DiagramPortal({ slot }: { slot: HTMLElement }) {
  const Diagram = DIAGRAMS[slot.getAttribute(DIAGRAM_ATTRIBUTE) ?? '']
  if (Diagram === undefined) return null
  return createPortal(<Diagram />, slot)
}

function playRecordings(element: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (const video of element.querySelectorAll<HTMLVideoElement>(
    `video[${AUTOPLAY_ATTRIBUTE}]`,
  )) {
    video.play().catch(() => {})
  }
}

function copyCodeBlock(button: HTMLElement) {
  const text = button.closest('section')?.querySelector('pre')?.textContent
  if (text === undefined) return
  try {
    navigator.clipboard.writeText(text).then(
      () => showCopyFeedback(button, COPIED_LABEL),
      () => showCopyFeedback(button, COPY_FAILED_LABEL),
    )
  } catch {
    showCopyFeedback(button, COPY_FAILED_LABEL)
  }
}

function showCopyFeedback(button: HTMLElement, label: string) {
  button.textContent = label
  clearTimeout(copyFeedbackTimers.get(button))
  copyFeedbackTimers.set(
    button,
    setTimeout(() => {
      button.textContent = COPY_LABEL
    }, COPY_FEEDBACK_MS),
  )
}
