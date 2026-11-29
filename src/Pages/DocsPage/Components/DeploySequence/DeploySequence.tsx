import { tv } from 'tailwind-variants'
import { STEPS, StoryFrame, useStepPlayer } from '#/Components/DeployStory'
import type { StepId, Verdict } from '#/Components/DeployStory'

type Lane = 'web' | 'api' | 'ci' | 'broker' | 'production'
type Message = {
  step: StepId
  from: Lane
  to: Lane
  text: string
  verdict?: Verdict
}

const LANES: Record<Lane, { x: number; name: string; role: string }> = {
  web: { x: 80, name: 'petstore_web', role: 'consumer' },
  api: { x: 220, name: 'petstore_api', role: 'provider' },
  ci: { x: 380, name: 'CI', role: 'pipeline' },
  broker: { x: 560, name: 'Broker', role: 'compares contracts' },
  production: { x: 700, name: 'production', role: 'environment' },
}

const MESSAGES: Array<Message> = [
  { step: 'web-opens', from: 'web', to: 'web', text: '#142 · 2 new fields' },
  { step: 'web-publishes', from: 'web', to: 'ci', text: 'push' },
  {
    step: 'web-publishes',
    from: 'ci',
    to: 'broker',
    text: 'publish petstore_web 1.1.0',
  },
  {
    step: 'web-asks',
    from: 'ci',
    to: 'broker',
    text: 'can-i-deploy petstore_web',
  },
  {
    step: 'web-blocked',
    from: 'broker',
    to: 'ci',
    text: 'no · 2 fields missing',
    verdict: 'no',
  },
  {
    step: 'web-blocked',
    from: 'ci',
    to: 'web',
    text: 'build fails',
    verdict: 'no',
  },
  { step: 'api-opens', from: 'api', to: 'api', text: '#88 · adds 2 fields' },
  { step: 'api-publishes', from: 'api', to: 'ci', text: 'push' },
  {
    step: 'api-publishes',
    from: 'ci',
    to: 'broker',
    text: 'publish petstore_api 1.1.0',
  },
  {
    step: 'api-allowed',
    from: 'ci',
    to: 'broker',
    text: 'can-i-deploy petstore_api',
  },
  {
    step: 'api-allowed',
    from: 'broker',
    to: 'ci',
    text: 'yes',
    verdict: 'yes',
  },
  {
    step: 'api-deploys',
    from: 'ci',
    to: 'production',
    text: 'deploy petstore_api 1.1.0',
    verdict: 'yes',
  },
  {
    step: 'web-asks-again',
    from: 'ci',
    to: 'broker',
    text: 'can-i-deploy petstore_web',
  },
  {
    step: 'web-allowed',
    from: 'broker',
    to: 'ci',
    text: 'yes',
    verdict: 'yes',
  },
  {
    step: 'web-deploys',
    from: 'ci',
    to: 'production',
    text: 'deploy petstore_web 1.1.0',
    verdict: 'yes',
  },
]

const FIRST_ROW = 76
const ROW = 24
const HEAD_WIDTH = 116
const NOTE_WIDTH = 152
const BLOCKED_FROM: StepId = 'web-blocked'
const BLOCKED_UNTIL: StepId = 'web-asks-again'
const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]'

const LABEL_MASK =
  '[paint-order:stroke] stroke-pane stroke-[6px] [stroke-linejoin:round]'

const arrow = tv({
  base: `fill-none stroke-[1.5] [stroke-dasharray:1] transition-[stroke-dashoffset] duration-700 ${EASE} motion-reduce:transition-none`,
  variants: {
    verdict: {
      none: 'stroke-secondary',
      no: 'stroke-failure',
      yes: 'stroke-success',
    },
    shown: { true: '[stroke-dashoffset:0]', false: '[stroke-dashoffset:1]' },
  },
})

const messageText = tv({
  base: `font-mono text-[11px] [text-anchor:middle] ${LABEL_MASK}`,
  variants: {
    verdict: {
      none: 'fill-secondary',
      no: 'fill-failure',
      yes: 'fill-success',
    },
  },
})

const listText = tv({
  variants: {
    verdict: {
      none: 'text-secondary',
      no: 'text-failure',
      yes: 'text-success',
    },
  },
})

export function DeploySequence() {
  const player = useStepPlayer({ autoplay: true })
  const reached = STEPS.slice(0, player.index + 1).map((step) => step.id)
  const shown = MESSAGES.map((message) => reached.includes(message.step))
  const blocked =
    reached.includes(BLOCKED_FROM) && !reached.includes(BLOCKED_UNTIL)
  return (
    <StoryFrame
      label="Sequence of a change to petstore_web that waits until petstore_api ships the fields it reads"
      player={player}
    >
      <Lanes shown={shown} blocked={blocked} />
      <MessageList shown={shown} />
    </StoryFrame>
  )
}

function Lanes({
  shown,
  blocked,
}: {
  shown: Array<boolean>
  blocked: boolean
}) {
  const bottom = rowY(MESSAGES.length)
  const bandTop = rowY(indexOf('web-blocked', 'ci', 'web')) + 8
  const bandBottom = rowY(indexOf('web-asks-again', 'ci', 'broker')) + 4
  return (
    <svg
      viewBox={`0 0 760 ${bottom + 8}`}
      role="img"
      aria-label="Messages between petstore_web, petstore_api, CI, the broker and production, in order"
      className="block h-auto w-full max-[640px]:hidden"
    >
      {Object.values(LANES).map((lane) => (
        <g key={lane.name}>
          <line
            x1={lane.x}
            y1={48}
            x2={lane.x}
            y2={bottom}
            className="stroke-line [stroke-dasharray:3_4]"
          />
          <rect
            x={lane.x - HEAD_WIDTH / 2}
            y={6}
            width={HEAD_WIDTH}
            height={40}
            rx={7}
            className="fill-page stroke-edge"
          />
          <text
            x={lane.x}
            y={24}
            className="fill-primary font-sans text-[13px] font-semibold [text-anchor:middle]"
          >
            {lane.name}
          </text>
          <text
            x={lane.x}
            y={38}
            className="fill-muted font-mono text-[11px] [text-anchor:middle]"
          >
            {lane.role}
          </text>
        </g>
      ))}
      <rect
        x={LANES.web.x - 46}
        y={bandTop}
        width={92}
        height={bandBottom - bandTop}
        rx={6}
        className={`fill-failure-bg stroke-failure/40 [stroke-dasharray:3_3] transition-opacity duration-500 ${visibility(blocked)}`}
      />
      <text
        x={LANES.web.x}
        y={(bandTop + bandBottom) / 2 + 4}
        className={`fill-failure font-mono text-[11px] [text-anchor:middle] transition-opacity duration-500 ${visibility(blocked)}`}
      >
        blocked
      </text>
      {MESSAGES.map((message, index) => (
        <MessageRow
          key={`${message.step}-${message.from}-${message.to}`}
          message={message}
          y={rowY(index)}
          shown={shown[index]}
        />
      ))}
    </svg>
  )
}

type MessageRowProps = { message: Message; y: number; shown: boolean }

function MessageRow({ message, y, shown }: MessageRowProps) {
  const verdict = message.verdict ?? 'none'
  const from = LANES[message.from].x
  const to = LANES[message.to].x
  const fade = `transition-opacity duration-500 ${visibility(shown)}`
  if (message.from === message.to) {
    return (
      <g className={fade}>
        <rect
          x={from - NOTE_WIDTH / 2}
          y={y - 11}
          width={NOTE_WIDTH}
          height={20}
          rx={5}
          className="fill-raised stroke-edge"
        />
        <text
          x={from}
          y={y + 3}
          className="fill-primary font-mono text-[11px] [text-anchor:middle]"
        >
          {message.text}
        </text>
      </g>
    )
  }
  const direction = Math.sign(to - from)
  return (
    <g className={fade}>
      <line
        x1={from}
        y1={y}
        x2={to - direction * 3}
        y2={y}
        pathLength={1}
        className={arrow({ verdict, shown })}
      />
      <path
        d={`M${to - direction * 9} ${y - 4} L${to - direction * 2} ${y} L${to - direction * 9} ${y + 4}`}
        className={arrow({ verdict, shown: true })}
      />
      <text x={(from + to) / 2} y={y - 7} className={messageText({ verdict })}>
        {message.text}
      </text>
    </g>
  )
}

function MessageList({ shown }: { shown: Array<boolean> }) {
  return (
    <ol
      aria-label="Messages in order"
      className="grid gap-2.5 font-mono text-[12.5px] leading-[1.5] min-[641px]:hidden"
    >
      {MESSAGES.map((message, index) => (
        <li
          key={`${message.step}-${message.from}-${message.to}`}
          className={`grid transition-opacity duration-500 ${visibility(shown[index])}`}
        >
          <span className="text-[11.5px] text-muted">{route(message)}</span>
          <span className={listText({ verdict: message.verdict ?? 'none' })}>
            {message.text}
          </span>
        </li>
      ))}
    </ol>
  )
}

function route(message: Message): string {
  const from = LANES[message.from].name
  if (message.from === message.to) return from
  return `${from} → ${LANES[message.to].name}`
}

function indexOf(step: StepId, from: Lane, to: Lane): number {
  return MESSAGES.findIndex(
    (message) =>
      message.step === step && message.from === from && message.to === to,
  )
}

function rowY(index: number): number {
  return FIRST_ROW + index * ROW
}

function visibility(shown: boolean): string {
  if (shown) return 'opacity-100'
  return 'opacity-0'
}
