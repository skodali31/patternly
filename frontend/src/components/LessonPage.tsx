import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, api } from '../api/client'
import type { Lesson, Streak } from '../api/types'
import AnswerBox from './AnswerBox'
import Critique from './Critique'
import LessonCard from './LessonCard'
import Steps from './Steps'
import RevealPanel from './RevealPanel'

interface Props {
  onStreak: (streak: Streak) => void
  onUnauthorized: () => void
}

/** Today's lesson: the scenario, the learner's tries with feedback, and the reveal when it ends. */
export default function LessonPage({ onStreak, onUnauthorized }: Props) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [busy, setBusy] = useState(false)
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

  // After a try is graded, bring its result into view: the reveal if the lesson ended, else the feedback.
  const result = useRef<HTMLDivElement>(null)
  const submitted = useRef(false)
  const tries = lesson?.attempts.length ?? 0
  useEffect(() => {
    if (!submitted.current) return
    submitted.current = false
    result.current?.focus({ preventScroll: true })
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    result.current?.scrollIntoView?.({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }, [tries])

  async function submit(answer: string) {
    setBusy(true)
    setError(null)
    try {
      const graded = await api.submit(answer)
      submitted.current = true
      setLesson(graded.lesson)
      onStreak(graded.streak)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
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
      <Steps status={lesson.status} />
      <LessonCard lesson={lesson} />
      {/* When the lesson is over, the reveal goes first so it isn't buried under the earlier tries. */}
      <div className="result" ref={result} tabIndex={-1}>
        {lesson.status !== 'open' && lesson.reveal && (
          <RevealPanel reveal={lesson.reveal} status={lesson.status} nextReview={lesson.next_review} />
        )}
        {last && <Critique attempt={last} final={lesson.status !== 'open'} />}
      </div>
      {/* Earlier tries fold away so the latest feedback and the answer box stay close together. */}
      {lesson.attempts.length > 1 && (
        <details className="earlier">
          <summary>
            Earlier tries <span className="muted">({lesson.attempts.length - 1})</span>
          </summary>
          <div>
            {lesson.attempts
              .slice(0, -1)
              .reverse()
              .map((a) => (
                <Critique key={a.attempt} attempt={a} />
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
          busy={busy}
          onSubmit={submit}
          initial={last?.answer}
        />
      )}
    </div>
  )
}
