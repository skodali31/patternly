import { useLayoutEffect, useRef } from 'react'
import type { Attempt } from '../api/types'
import { ArrowRight, Check, Lightbulb } from './Icons'

const LEVEL_LABEL: Record<number, string> = { 1: 'Nudge', 2: 'Shape', 3: 'Strong clue' }

interface Props {
  attempt: Attempt
  /** The try that used up the lesson: the answer is on screen, so its hint has nothing left to lead to. */
  final?: boolean
}

/** The tutor's feedback on one attempt: which key ideas the learner stated, and a hint if they failed. */
export default function Critique({ attempt, final = false }: Props) {
  const hit = attempt.ideas_hit.length
  const passed = attempt.verdict === 'pass'
  const ref = useRef<HTMLElement>(null)

  // The latest card stays mounted between tries, so replay its arrival (card, meter, ideas) when a new try lands.
  useLayoutEffect(() => {
    const animations = ref.current?.getAnimations?.({ subtree: true }) ?? []
    for (const a of animations) {
      a.cancel()
      a.play()
    }
  }, [attempt.attempt])

  return (
    <section
      ref={ref}
      className={`panel critique ${passed ? 'pass' : 'fail'}`}
      aria-label={`Feedback on try ${attempt.attempt}`}
    >
      <header>
        <span className="badge-icon">{passed ? <Check size={16} /> : <ArrowRight size={16} />}</span>
        <h3>
          Try {attempt.attempt}: {passed ? 'you got it' : 'not yet'}
        </h3>
      </header>
      <p className="summary">
        You covered {hit} of {attempt.ideas_total} key ideas.
      </p>
      <div className="meter" aria-hidden="true">
        {Array.from({ length: attempt.ideas_total }, (_, i) => (
          <span key={i} className={i < hit ? 'on' : ''} style={{ '--i': i } as React.CSSProperties} />
        ))}
      </div>
      {hit > 0 && (
        <ul className="ideas">
          {attempt.ideas_hit.map((idea, i) => (
            <li key={idea} style={{ '--i': i } as React.CSSProperties}>
              <Check size={16} />
              <span>{idea}</span>
            </li>
          ))}
        </ul>
      )}
      {attempt.graded_by === 'offline' && (
        <p className="note">
          This try was graded by simple word matching, not the AI tutor, because the tutor isn't available right
          now (the demo's daily limit may have been reached). Full grading comes back later.
        </p>
      )}
      {!passed && !final && attempt.hint && (
        <p className="hint">
          <Lightbulb />
          <span>
            <strong>{LEVEL_LABEL[attempt.hint_level ?? 1] ?? 'Hint'}:</strong> {attempt.hint}
          </span>
        </p>
      )}
    </section>
  )
}
