import { type FormEvent, type KeyboardEvent, useState } from 'react'
import { ArrowRight } from './Icons'

interface Props {
  attemptsLeft: number
  /** Tries per lesson, for the dots; the API allows 4. */
  totalAttempts?: number
  busy: boolean
  onSubmit: (answer: string) => void
  /** Earlier answer to start from, so a hint means revising rather than retyping. */
  initial?: string
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export default function AnswerBox({ attemptsLeft, totalAttempts = 4, busy, onSubmit, initial = '' }: Props) {
  const [answer, setAnswer] = useState(initial)

  function send() {
    if (answer.trim() && !busy) onSubmit(answer.trim())
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    send()
  }

  // Cmd/Ctrl+Enter sends, so a long explanation doesn't need a trip to the button.
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      send()
    }
  }

  return (
    <form className={`panel answer${busy ? ' busy' : ''}`} onSubmit={submit} aria-busy={busy}>
      <label htmlFor="answer">Your explanation</label>
      <textarea
        id="answer"
        rows={8}
        maxLength={5000}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="What would you keep track of, and how would you move through the input?"
        disabled={busy}
      />
      <div className="row">
        <span className="tries">
          <span className="tries-dots" aria-hidden="true">
            {Array.from({ length: Math.max(totalAttempts, attemptsLeft) }, (_, i) => (
              <span key={i} className={i < attemptsLeft ? 'left' : 'used'} />
            ))}
          </span>
          {attemptsLeft} {attemptsLeft === 1 ? 'try' : 'tries'} left
        </span>
        <span className="row-end">
          <span className="kbd-hint">{isMac ? '⌘' : 'Ctrl'} + Enter</span>{' '}
          <button type="submit" disabled={busy || !answer.trim()}>
            {busy ? 'Grading…' : 'Check my explanation'}
            {!busy && <ArrowRight className="icon-nudge" />}
          </button>
        </span>
      </div>
      <p className="grading" role="status">
        {busy && (
          <>
            <span className="pulse" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            The tutor is reading your explanation. This usually takes 10 to 20 seconds.
          </>
        )}
      </p>
    </form>
  )
}
