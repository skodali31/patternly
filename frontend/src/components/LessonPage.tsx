import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, api } from '../api/client'
import type { Attempt, Lesson, RevealResult, Streak } from '../api/types'
import AnswerBox from './AnswerBox'
import Critique from './Critique'
import LessonCard from './LessonCard'
import Steps from './Steps'
import RevealPanel from './RevealPanel'
import ScenarioCloth from './ScenarioCloth'

/** Which try an attempt was: ungraded answers don't use one up, so they aren't counted. */
function tryNumber(attempts: Attempt[], a: Attempt): number {
  return attempts.filter((x) => x.verdict !== 'ungraded' && x.attempt <= a.attempt).length
}

interface Props {
  onStreak: (streak: Streak) => void
  onUnauthorized: () => void
}

/** Today's lesson: the scenario, the learner's tries with feedback, and the reveal when it ends. */
export default function LessonPage({ onStreak, onUnauthorized }: Props) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [busy, setBusy] = useState<'grading' | 'showing' | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Kept in a ref so `fail` stays stable even if the parent passes a new function each render.
  const unauthorized = useRef(onUnauthorized)
  useEffect(() => {
    unauthorized.current = onUnauthorized
  }, [onUnauthorized])

  const fail = useCallback((err: unknown) => {
    if (err instanceof ApiError && err.status === 401) unauthorized.current()
    else setError(err instanceof ApiError ? err.message : 'Something went wrong')
  }, [])

  useEffect(() => {
    let live = true
    api.today().then(
      (l) => live && setLesson(l),
      (err) => live && fail(err),
    )
    return () => {
      live = false
    }
  }, [fail])

  // After a try is graded (or the learner asks for the answer), bring its result into view: the reveal if the lesson ended, else the feedback.
  const result = useRef<HTMLDivElement>(null)
  const submitted = useRef(false)
  const tries = lesson?.attempts.length ?? 0
  const status = lesson?.status
  useEffect(() => {
    if (!submitted.current) return
    submitted.current = false
    result.current?.focus({ preventScroll: true })
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    result.current?.scrollIntoView?.({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }, [tries, status])

  async function update(doing: 'grading' | 'showing', request: () => Promise<RevealResult>) {
    setBusy(doing)
    setError(null)
    try {
      const updated = await request()
      submitted.current = true
      setLesson(updated.lesson)
      onStreak(updated.streak)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(null)
    }
  }

  if (!lesson) {
    return error ? (
      <div className="panel">
        <p className="alert" role="alert">
          {error}
        </p>
      </div>
    ) : (
      <div className="panel skeleton" aria-busy="true" aria-label="Loading today's lesson">
        <span />
        <span />
        <span />
        <span />
      </div>
    )
  }
  const last = lesson.attempts.at(-1)
  return (
    <div className="lesson-page">
      <div className={`scenario ${lesson.status === 'open' ? '' : 'over'}`}>
        <ScenarioCloth />
        <Steps status={lesson.status} />
        <LessonCard lesson={lesson} />
      </div>
      {/* When the lesson is over, the reveal goes first so it isn't buried under the earlier tries. */}
      <div className="result" ref={result} tabIndex={-1}>
        {lesson.status !== 'open' && lesson.reveal && (
          <RevealPanel reveal={lesson.reveal} status={lesson.status} nextReview={lesson.next_review} />
        )}
        {last && (
          <Critique attempt={last} tryNumber={tryNumber(lesson.attempts, last)} final={lesson.status !== 'open'}>
            {lesson.can_show_answer && (
              <div className="skip">
                <p>
                  Revise it below, come back later, or see the answer now. Seeing it finishes today's lesson and counts
                  toward your streak. Your review schedule stays the same, so this pattern comes back another day.
                </p>
                <button
                  type="button"
                  className="secondary"
                  disabled={busy !== null}
                  onClick={() => update('showing', api.showAnswer)}
                >
                  Show me the answer
                </button>
              </div>
            )}
          </Critique>
        )}
      </div>
      {/* Earlier answers fold away so the latest feedback and the answer box stay close together. */}
      {lesson.attempts.length > 1 && (
        <details className="earlier">
          <summary>
            Earlier answers <span className="muted">({lesson.attempts.length - 1})</span>
          </summary>
          <div>
            {lesson.attempts
              .slice(0, -1)
              .reverse()
              .map((a) => (
                <Critique key={a.attempt} attempt={a} tryNumber={tryNumber(lesson.attempts, a)} />
              ))}
          </div>
        </details>
      )}
      {error && (
        <div className="panel">
          <p className="alert" role="alert">
            {error}
          </p>
        </div>
      )}
      {lesson.status === 'open' && (
        <AnswerBox
          key={lesson.attempts.length}
          attemptsLeft={lesson.attempts_left}
          busy={busy === 'grading'}
          onSubmit={(answer) => update('grading', () => api.submit(answer))}
          initial={last?.answer}
        />
      )}
    </div>
  )
}
