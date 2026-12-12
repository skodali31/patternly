import { useEffect, useState } from 'react'

interface Props {
  words: string[]
  /** Milliseconds each word stays before the next one rolls in. */
  interval?: number
}

/**
 * One word in a sentence that cycles through `words`, rolling up into place. Every word sits in the same grid
 * cell, so the slot is as wide as the longest one and the sentence never reflows. Screen readers get the first
 * word only. It stays still for reduced motion and pauses while the tab is hidden.
 */
export default function WordSlot({ words, interval = 2200 }: Props) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (words.length < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    const start = () => {
      window.clearInterval(timer)
      timer = window.setInterval(() => setActive((i) => (i + 1) % words.length), interval)
    }
    const onVisibility = () => (document.hidden ? window.clearInterval(timer) : start())
    // Hold the first word until the headline's own entrance has finished.
    const delay = window.setTimeout(start, 1400)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(delay)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [words.length, interval])

  return (
    <span className="word-slot">
      <span className="sr-only">{words[0]}</span>
      <span className="word-slot-track" aria-hidden="true">
        {words.map((w, i) => (
          <span key={w} className={i === active ? 'is-active' : i === (active - 1 + words.length) % words.length ? 'is-leaving' : ''}>
            {w}
          </span>
        ))}
      </span>
    </span>
  )
}
