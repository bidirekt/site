import { tv } from 'tailwind-variants'
import {
  API_PR,
  STEPS,
  StoryFrame,
  WEB_PR,
  useStepPlayer,
} from '#/Components/DeployStory'
import type { Card, CardSpot, Step, Verdict } from '#/Components/DeployStory'

type Point = { x: number; y: number }
type Anchor = Point & { stem: boolean }
type Lane = {
  dev: Point
  ci: Point
  production: Point
  toCi: string
  toBroker: string
  toProduction: string
  cards: Record<CardSpot, Anchor>
}
type Layout = {
  viewBox: string
  broker: Point
  web: Lane
  api: Lane
  cardWidth: number
  laneLabels: boolean
  waitingLabel: Point
}

const WIDE: Layout = {
  viewBox: '0 0 1040 350',
  broker: { x: 520, y: 200 },
  cardWidth: 200,
  laneLabels: true,
  waitingLabel: { x: 700, y: 84 },
  web: {
    dev: { x: 150, y: 110 },
    ci: { x: 330, y: 110 },
    production: { x: 900, y: 110 },
    toCi: 'M150 110 H330',
    toBroker: 'M330 110 C 420 110, 430 200, 520 200',
    toProduction: 'M520 200 C 610 200, 620 110, 700 110 H900',
    cards: {
      dev: { x: 160, y: 70, stem: true },
      ci: { x: 330, y: 70, stem: true },
      broker: { x: 520, y: 152, stem: true },
      waiting: { x: 700, y: 58, stem: false },
      production: { x: 880, y: 70, stem: true },
    },
  },
  api: {
    dev: { x: 150, y: 290 },
    ci: { x: 330, y: 290 },
    production: { x: 900, y: 290 },
    toCi: 'M150 290 H330',
    toBroker: 'M330 290 C 420 290, 430 200, 520 200',
    toProduction: 'M520 200 C 610 200, 620 290, 700 290 H900',
    cards: {
      dev: { x: 160, y: 250, stem: true },
      ci: { x: 330, y: 250, stem: true },
      broker: { x: 520, y: 152, stem: true },
      waiting: { x: 520, y: 152, stem: true },
      production: { x: 880, y: 250, stem: true },
    },
  },
}

const TALL: Layout = {
  viewBox: '0 0 360 728',
  broker: { x: 180, y: 470 },
  cardWidth: 168,
  laneLabels: false,
  waitingLabel: { x: 90, y: 352 },
  web: {
    dev: { x: 90, y: 90 },
    ci: { x: 90, y: 250 },
    production: { x: 90, y: 662 },
    toCi: 'M90 90 V250',
    toBroker: 'M90 250 C 90 360, 180 360, 180 470',
    toProduction: 'M180 470 C 180 560, 90 560, 90 662',
    cards: {
      dev: { x: 90, y: 52, stem: true },
      ci: { x: 90, y: 212, stem: true },
      broker: { x: 180, y: 420, stem: true },
      waiting: { x: 90, y: 420, stem: false },
      production: { x: 90, y: 612, stem: true },
    },
  },
  api: {
    dev: { x: 270, y: 90 },
    ci: { x: 270, y: 250 },
    production: { x: 270, y: 662 },
    toCi: 'M270 90 V250',
    toBroker: 'M270 250 C 270 360, 180 360, 180 470',
    toProduction: 'M180 470 C 180 560, 270 560, 270 662',
    cards: {
      dev: { x: 270, y: 52, stem: true },
      ci: { x: 270, y: 212, stem: true },
      broker: { x: 270, y: 420, stem: false },
      waiting: { x: 270, y: 420, stem: false },
      production: { x: 270, y: 612, stem: true },
    },
  },
}

const SPOT_ORDER: Record<CardSpot, number> = {
  dev: 0,
  ci: 1,
  broker: 2,
  waiting: 2,
  production: 3,
}

const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]'

const nodeBox = tv({
  base: `fill-page stroke-1 transition-[fill,stroke] duration-500 ${EASE} motion-reduce:transition-none`,
  variants: {
    tone: {
      idle: 'stroke-edge',
      active: 'fill-raised stroke-primary',
      no: 'fill-failure-bg stroke-failure',
      yes: 'fill-success/10 stroke-success',
    },
  },
})

const nodeIcon = tv({
  base: 'fill-none stroke-[1.6] transition-[stroke] duration-500 [stroke-linecap:round] [stroke-linejoin:round] motion-reduce:transition-none',
  variants: {
    tone: {
      idle: 'stroke-muted',
      active: 'stroke-primary',
      no: 'stroke-failure',
      yes: 'stroke-success',
    },
  },
})

const wire = tv({
  base: `fill-none stroke-[1.5] [stroke-dasharray:1] transition-[stroke-dashoffset,stroke] duration-900 ${EASE} motion-reduce:transition-none`,
  variants: {
    tone: {
      off: '[stroke-dashoffset:1] stroke-primary',
      on: '[stroke-dashoffset:0] stroke-primary',
      no: '[stroke-dashoffset:0] stroke-failure',
      yes: '[stroke-dashoffset:0] stroke-success',
    },
  },
})

const cardBox = tv({
  base: 'fill-raised stroke-1 transition-[stroke] duration-300',
  variants: {
    verdict: {
      none: 'stroke-edge',
      no: 'stroke-failure',
      yes: 'stroke-success',
    },
  },
})

const cardStatus = tv({
  base: 'font-mono text-[11px] transition-[fill] duration-300 [text-anchor:end]',
  variants: {
    verdict: {
      none: 'fill-secondary',
      no: 'fill-failure',
      yes: 'fill-success',
    },
  },
})

const LABEL_MASK =
  '[paint-order:stroke] stroke-pane stroke-[6px] [stroke-linejoin:round]'
const NAME = `fill-primary font-sans text-[13px] font-semibold [text-anchor:middle] ${LABEL_MASK}`
const SUB = `font-mono text-[11px] [text-anchor:middle] ${LABEL_MASK}`

type NodeTone = 'idle' | 'active' | Verdict

const ICONS = {
  terminal: 'M-9 -5 l6 5 -6 5 M1 6 h9',
  pipeline: 'M-10 -8 h20 v16 h-20z M-10 -3 h20',
  broker: 'M-12 -7 h24 M-12 0 h24 M-12 7 h14',
  environment: 'M-9 -9 h18 v18 h-18z M-4 -4 h8 v8 h-8z',
}

export function FlowDiagram() {
  const player = useStepPlayer({ autoplay: true })
  const step = STEPS[player.index]
  return (
    <StoryFrame
      label="A change to petstore_web waits in CI until petstore_api ships the fields it reads"
      player={player}
    >
      <Diagram layout={WIDE} step={step} className="max-[720px]:hidden" />
      <Diagram
        layout={TALL}
        step={step}
        className="mx-auto max-w-[400px] min-[721px]:hidden"
      />
    </StoryFrame>
  )
}

type DiagramProps = { layout: Layout; step: Step; className: string }

function Diagram({ layout, step, className }: DiagramProps) {
  const { web, api, broker } = layout
  return (
    <svg
      viewBox={layout.viewBox}
      role="img"
      aria-label={`${step.title}. ${step.detail}.`}
      className={`block h-auto w-full ${className}`}
    >
      <LaneWires lane={web} card={step.web} />
      <LaneWires lane={api} card={step.api} />
      {layout.laneLabels && (
        <>
          <text
            x={24}
            y={web.dev.y - 14}
            className="fill-muted font-mono text-[11px]"
          >
            consumer
          </text>
          <text
            x={24}
            y={api.dev.y - 14}
            className="fill-muted font-mono text-[11px]"
          >
            provider
          </text>
        </>
      )}
      <Node
        at={web.dev}
        icon="terminal"
        name="petstore_web"
        tone={spotTone(step.web, 'dev')}
      />
      <Node
        at={web.ci}
        icon="pipeline"
        name="CI"
        tone={spotTone(step.web, 'ci')}
      />
      <Node
        at={api.dev}
        icon="terminal"
        name="petstore_api"
        tone={spotTone(step.api, 'dev')}
      />
      <Node
        at={api.ci}
        icon="pipeline"
        name="CI"
        tone={spotTone(step.api, 'ci')}
      />
      <Node
        at={broker}
        size={60}
        icon="broker"
        name="Broker"
        sub={brokerSub(step)}
        subTone={verdictFill(verdictOf(step.broker))}
        tone={brokerTone(step)}
        ring={ringOf(step.broker, step.id)}
      />
      <Node
        at={web.production}
        icon="environment"
        name="production"
        sub={`web ${step.deployed.web}`}
        tone={productionTone(step.deployed.web)}
        ring={deployRing(step, 'web-deploys')}
      />
      <Node
        at={api.production}
        icon="environment"
        name="production"
        sub={`api ${step.deployed.api}`}
        tone={productionTone(step.deployed.api)}
        ring={deployRing(step, 'api-deploys')}
      />
      <text
        x={layout.waitingLabel.x}
        y={layout.waitingLabel.y}
        className={`fill-failure font-mono text-[11px] [text-anchor:middle] transition-opacity duration-500 ${LABEL_MASK} ${visibility(step.web.spot === 'waiting')}`}
      >
        waiting on petstore_api
      </text>
      <PrCard
        pr={WEB_PR}
        version="petstore_web 1.1.0"
        card={step.web}
        anchors={web.cards}
        width={layout.cardWidth}
      />
      <PrCard
        pr={API_PR}
        version="petstore_api 1.1.0"
        card={step.api}
        anchors={api.cards}
        width={layout.cardWidth}
      />
    </svg>
  )
}

function LaneWires({ lane, card }: { lane: Lane; card: Card | undefined }) {
  const reached = reachedOf(card)
  return (
    <g>
      {[lane.toCi, lane.toBroker, lane.toProduction].map((d) => (
        <path key={d} d={d} className="fill-none stroke-edge stroke-[1.5]" />
      ))}
      <path
        d={lane.toCi}
        pathLength={1}
        className={wire({ tone: wireTone(reached >= 1) })}
      />
      <path
        d={lane.toBroker}
        pathLength={1}
        className={wire({ tone: brokerWireTone(reached >= 2, card) })}
      />
      <path
        d={lane.toProduction}
        pathLength={1}
        className={wire({ tone: deployWireTone(reached >= 3) })}
      />
    </g>
  )
}

type NodeProps = {
  at: Point
  icon: keyof typeof ICONS
  name: string
  tone: NodeTone
  size?: number
  sub?: string
  subTone?: string
  ring?: string
}

function Node({
  at,
  icon,
  name,
  tone,
  size = 44,
  sub,
  subTone = 'fill-muted',
  ring,
}: NodeProps) {
  const half = size / 2
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <rect
        x={-half}
        y={-half}
        width={size}
        height={size}
        rx={9}
        className={nodeBox({ tone })}
      />
      {ring !== undefined && (
        <rect
          key={ring}
          x={-half}
          y={-half}
          width={size}
          height={size}
          rx={9}
          className={`animate-ring fill-none stroke-[1.5] origin-center [transform-box:fill-box] motion-reduce:hidden ${ringStroke(tone)}`}
        />
      )}
      <path d={ICONS[icon]} className={nodeIcon({ tone })} />
      <text y={half + 18} className={NAME}>
        {name}
      </text>
      {sub !== undefined && (
        <text y={half + 34} className={`${SUB} ${subTone}`}>
          {sub}
        </text>
      )}
    </g>
  )
}

type PrCardProps = {
  pr: { number: string; title: string }
  version: string
  card: Card | undefined
  anchors: Record<CardSpot, Anchor>
  width: number
}

function PrCard({ pr, version, card, anchors, width }: PrCardProps) {
  const anchor = anchors[card?.spot ?? 'dev']
  const verdict = card?.verdict ?? 'none'
  const left = -width / 2
  return (
    <g
      style={{ transform: `translate(${anchor.x}px, ${anchor.y}px)` }}
      className={`transition-[transform,opacity] duration-900 ${EASE} motion-reduce:transition-none ${visibility(card !== undefined)}`}
    >
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={22}
        className={`stroke-edge [stroke-dasharray:2_3] transition-opacity duration-300 ${visibility(anchor.stem)}`}
      />
      <rect
        x={left}
        y={-54}
        width={width}
        height={54}
        rx={7}
        className={cardBox({ verdict })}
      />
      <text x={left + 12} y={-36} className="fill-muted font-mono text-[11px]">
        {pr.number}
      </text>
      <text x={-left - 12} y={-36} className={cardStatus({ verdict })}>
        {card?.status}
      </text>
      <text
        x={left + 12}
        y={-19}
        className="fill-primary font-sans text-[13px] font-medium"
      >
        {pr.title}
      </text>
      {[0, 1].map((field) => (
        <rect
          key={field}
          x={left + 12 + field * 10}
          y={-11}
          width={7}
          height={4}
          rx={1}
          className={`transition-[fill] duration-300 ${pipFill(verdict)}`}
        />
      ))}
      <text
        x={left + 36}
        y={-6}
        className="fill-secondary font-mono text-[11px]"
      >
        {version}
      </text>
    </g>
  )
}

function reachedOf(card: Card | undefined): number {
  if (card === undefined) return -1
  return SPOT_ORDER[card.spot]
}

function spotTone(card: Card | undefined, spot: CardSpot): NodeTone {
  if (card?.spot === spot) return 'active'
  return 'idle'
}

function brokerTone(step: Step): NodeTone {
  if (step.broker === undefined) return 'idle'
  if (step.broker === 'checking') return 'active'
  return step.broker
}

function brokerSub(step: Step): string {
  const verdict = verdictOf(step.broker)
  if (verdict === undefined) return 'can-i-deploy'
  return `can-i-deploy: ${verdict}`
}

function verdictOf(broker: Step['broker']): Verdict | undefined {
  if (broker === 'no' || broker === 'yes') return broker
  return undefined
}

function verdictFill(verdict: Verdict | undefined): string {
  if (verdict === 'no') return 'fill-failure'
  if (verdict === 'yes') return 'fill-success'
  return 'fill-muted'
}

function ringOf(broker: Step['broker'], id: string): string | undefined {
  if (verdictOf(broker) === undefined) return undefined
  return id
}

function deployRing(step: Step, deployStep: Step['id']): string | undefined {
  if (step.id !== deployStep) return undefined
  return step.id
}

function productionTone(version: string): NodeTone {
  if (version === '1.1.0') return 'yes'
  return 'idle'
}

function ringStroke(tone: NodeTone): string {
  if (tone === 'no') return 'stroke-failure'
  return 'stroke-success'
}

function wireTone(on: boolean): 'off' | 'on' {
  if (on) return 'on'
  return 'off'
}

function brokerWireTone(
  on: boolean,
  card: Card | undefined,
): 'off' | 'on' | 'no' {
  if (!on) return 'off'
  if (card?.verdict === 'no') return 'no'
  return 'on'
}

function deployWireTone(on: boolean): 'off' | 'yes' {
  if (on) return 'yes'
  return 'off'
}

function pipFill(verdict: Verdict | 'none'): string {
  if (verdict === 'no') return 'fill-failure'
  return 'fill-success'
}

function visibility(shown: boolean): string {
  if (shown) return 'opacity-100'
  return 'opacity-0'
}
