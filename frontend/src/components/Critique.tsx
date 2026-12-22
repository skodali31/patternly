import { type ReactNode, useLayoutEffect, useRef } from 'react'
import type { Attempt } from '../api/types'
import { ArrowRight, Check, Circle, Lightbulb } from './Icons'

const LEVEL_LABEL: Record<number, string> = { 1: 'Nudge', 2: 'Shape', 3: 'Strong clue' }

interface Props {
  attempt: Attempt
  /** Which try this is. Differs from `attempt.attempt` when earlier answers went ungraded: those aren't tries. */
  tryNumber?: number
  /** The try that used up the lesson: the answer is on screen, so its hint has nothing left to lead to. */
  final?: boolean
  /** What the learner can do next, shown under the feedback. */
  children?: ReactNode
}

/** The tutor's feedback on one attempt: which key ideas the learner stated, and a hint if they failed. */
export default function Critique({ attempt, tryNumber = attempt.attempt, final = false, children }: Props) {
  const hit = attempt.ideas_hit.length
  const passed = attempt.verdict === 'pass'
  const ungraded = attempt.verdict === 'ungraded'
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
      className={`panel critique ${attempt.verdict}`}
      aria-label={ungraded ? 'Ungraded answer' : `Feedback on try ${tryNumber}`}
    >
      <header>
        <span className="badge-icon">
          {passed ? <Check size={16} /> : ungraded ? <Circle size={16} /> : <ArrowRight size={16} />}
        </span>
        <h3>{ungraded ? 'Not graded' : `Try ${tryNumber}: ${passed ? 'you got it' : 'not yet'}`}</h3>
      </header>
      {/* No idea count here: word matching misses too many, so a low count would read as "wrong". */}
      {ungraded ? (
        <p className="summary">
          The AI tutor wasn't available (the demo's daily limit may have been reached), so this answer couldn't be
          fully graded. It may well be right. It didn't use up a try, and it won't count as a miss.
        </p>
      ) : (
        <>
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
        </>
      )}
      {!passed && !final && attempt.hint && (
        <p className="hint">
          <Lightbulb />
          <span>
            <strong>{LEVEL_LABEL[attempt.hint_level ?? 1] ?? 'Hint'}:</strong> {attempt.hint}
          </span>
        </p>
      )}
      {children}
    </section>
  )
}
