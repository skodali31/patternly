import type { Lesson, Reveal } from '../api/types'
import { Calendar } from './Icons'
import Patch from './Patch'

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
}

/** Explanations mark variable names with backticks, as in `low`. */
function withCode(text: string) {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}

const LEAD: Record<Exclude<Lesson['status'], 'open'>, string> = {
  passed: 'Nice work. The pattern is',
  revealed: 'Out of tries. The pattern is',
  ungraded: 'The pattern is',
}

interface Props {
  reveal: Reveal
  status: Exclude<Lesson['status'], 'open'>
  nextReview: string | null
}

/** Shown when the lesson ends: the pattern's name, a short explanation, a reference solution, and its cost. */
export default function RevealPanel({ reveal, status, nextReview }: Props) {
  return (
    <section className="reveal" aria-label="Pattern reveal">
      <div className="reveal-cloth">
        <Patch pattern={reveal.pattern} />
        <div className="tiles" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <Patch key={i} pattern={reveal.pattern} />
          ))}
        </div>
        <div className="plate glass">
          <p>{LEAD[status]}</p>
          <h2>{reveal.pattern}</h2>
        </div>
      </div>
      <div className="panel reveal-body">
        {reveal.summary && <p className="summary">{withCode(reveal.summary)}</p>}
        <h3>One way to solve it</h3>
        <p className="prompt">{withCode(reveal.reference_solution)}</p>
        <dl className="cost">
          <div>
            <dt>Time</dt>
            <dd>{reveal.time_complexity}</dd>
          </div>
          <div>
            <dt>Space</dt>
            <dd>{reveal.space_complexity}</dd>
          </div>
        </dl>
        {status === 'ungraded' && (
          <p className="next-review">
            <Calendar size={16} />
            Your answer wasn't graded, so your review schedule hasn't changed. This pattern comes back another day.
          </p>
        )}
        {nextReview && (
          <p className="next-review">
            <Calendar size={16} />
            This pattern comes back for review on {formatDate(nextReview)}.
          </p>
        )}
      </div>
    </section>
  )
}
