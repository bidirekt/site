import type { CSSProperties, ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import { pane } from '#/Components/Pane'
import { STEPS } from './steps'
import type { OutputLine } from './steps'
import type { StepPlayer } from './useStepPlayer'

const CONTROL =
  'pressable cursor-pointer rounded-[8px] px-2.5 py-1 font-sans text-[13px] font-medium text-secondary hover:bg-raised hover:text-primary'

const OUTPUT_TONE: Record<NonNullable<OutputLine['tone']>, string> = {
  command: 'text-primary',
  failed: 'text-failure',
  passed: 'text-success',
  added: 'text-success',
  muted: 'text-muted',
}

const LINE_HEIGHT_EM = 1.75
const OUTPUT_MIN_HEIGHT = `${Math.max(...STEPS.map((step) => step.output.length)) * LINE_HEIGHT_EM}em`

const segment = tv({
  base: 'absolute inset-0 origin-left bg-primary',
  variants: {
    state: { done: 'scale-x-100', current: '', next: 'scale-x-0' },
  },
})

type StoryFrameProps = {
  label: string
  player: StepPlayer
  children: ReactNode
}

export function StoryFrame({ label, player, children }: StoryFrameProps) {
  const step = STEPS[player.index]
  return (
    <section
      ref={player.root}
      aria-label={label}
      className={pane().root({ className: 'overflow-hidden' })}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
        <span className="font-mono text-[12px] text-muted">
          production · petstore_api {step.deployed.api} · petstore_web{' '}
          {step.deployed.web}
        </span>
        {player.animated && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={CONTROL}
              onClick={player.togglePlaying}
            >
              {playLabel(player.playing)}
            </button>
            <button type="button" className={CONTROL} onClick={player.replay}>
              Replay
            </button>
          </div>
        )}
      </div>
      <div className="px-4 pt-2">{children}</div>
      <div
        key={player.index}
        className="animate-settle px-4 pt-2 pb-4 text-center motion-reduce:animate-none"
      >
        <div className="text-[17px] font-semibold tracking-[-0.01em] text-primary">
          {step.title}
        </div>
        <div className="text-[14px] text-secondary">{step.detail}</div>
      </div>
      <div role="group" aria-label="Steps" className="flex gap-1 px-4 pb-3">
        {STEPS.map((each, index) => (
          <button
            key={each.id}
            type="button"
            aria-label={`${index + 1}. ${each.label}`}
            aria-pressed={index === player.index}
            onClick={() => player.show(index)}
            className="group flex h-4 flex-1 cursor-pointer items-center"
          >
            <span className="relative block h-0.5 w-full overflow-hidden rounded-full bg-edge transition-colors group-hover:bg-muted">
              <span
                key={progressKey(index, player)}
                className={segment({ state: segmentState(index, player) })}
                style={fillStyle(index, player)}
              />
            </span>
          </button>
        ))}
      </div>
      <div
        aria-live="polite"
        style={{ minHeight: `calc(${OUTPUT_MIN_HEIGHT} + 1.5rem)` }}
        className="border-t border-line bg-page px-4 py-3 font-mono text-[13px] leading-[1.75] whitespace-pre-wrap text-secondary [overflow-wrap:anywhere]"
      >
        {step.output.map((line, index) => (
          <div
            key={`${player.index}-${index}`}
            className={`min-h-lh animate-settle motion-reduce:animate-none ${outputTone(line)}`}
          >
            <OutputText line={line} />
          </div>
        ))}
      </div>
    </section>
  )
}

function OutputText({ line }: { line: OutputLine }) {
  if (line.tone !== 'command') return line.text
  return (
    <>
      <span className="text-muted">$ </span>
      {line.text.slice(2)}
    </>
  )
}

function outputTone(line: OutputLine): string {
  if (line.tone === undefined) return ''
  return OUTPUT_TONE[line.tone]
}

function playLabel(playing: boolean): string {
  if (playing) return 'Pause'
  return 'Play'
}

function segmentState(
  index: number,
  player: StepPlayer,
): 'done' | 'current' | 'next' {
  if (index < player.index) return 'done'
  if (index > player.index) return 'next'
  if (player.playing) return 'current'
  return 'done'
}

function progressKey(index: number, player: StepPlayer): string {
  if (index !== player.index) return 'idle'
  return `current-${player.index}`
}

function fillStyle(
  index: number,
  player: StepPlayer,
): CSSProperties | undefined {
  if (index !== player.index || !player.playing) return undefined
  return {
    animation: `grow ${STEPS[index].durationMs}ms linear both`,
  }
}
