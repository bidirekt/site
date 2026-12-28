import { SectionHeading } from '../SectionHeading'

type Answer = { aspect: string; text: string }

const END_TO_END: Array<Answer> = [
  {
    aspect: 'What it tells you',
    text: 'The services behave as expected together',
  },
  { aspect: 'What has to run', text: 'The services, their databases and data' },
  {
    aspect: 'When it answers',
    text: 'After deploying to a shared environment',
  },
  { aspect: 'What it leaves out', text: 'The paths no test goes through' },
]

const BIDIREKT: Array<Answer> = [
  {
    aspect: 'What it tells you',
    text: 'What one service reads is what the other provides',
  },
  { aspect: 'What has to run', text: 'Only the broker: it compares files' },
  { aspect: 'When it answers', text: 'Before the deploy, in CI' },
  {
    aspect: 'What it leaves out',
    text: 'Behavior: a right shape can carry a wrong value',
  },
]

export function Comparison() {
  return (
    <section
      aria-labelledby="why-title"
      className="py-16 min-[721px]:py-[88px]"
    >
      <SectionHeading
        id="why-title"
        title="Where it fits in your tests"
        lede="Bidirekt answers one question: do these services still agree on what they exchange? Moving that question out of the end-to-end tests leaves them for what only they can check."
      />
      <div className="grid grid-cols-2 gap-3 max-[820px]:grid-cols-[minmax(0,1fr)]">
        <Side title="End-to-end tests" answers={END_TO_END} />
        <Side title="Bidirekt" answers={BIDIREKT} />
      </div>
    </section>
  )
}

function Side({ title, answers }: { title: string; answers: Array<Answer> }) {
  return (
    <div className="grid content-start gap-5 rounded-pane border border-line bg-pane p-6">
      <h3 className="font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-primary">
        {title}
      </h3>
      <dl className="grid gap-4">
        {answers.map(({ aspect, text }) => (
          <div key={aspect}>
            <dt className="text-[12.5px] font-medium text-muted">{aspect}</dt>
            <dd className="text-[16px] text-primary">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
