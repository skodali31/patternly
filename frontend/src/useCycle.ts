import { useEffect, useState } from 'react'

/**
 * Counts 0..count-1 round and round. Stays at 0 for reduced motion, pauses while the tab is hidden, and holds the
 * first step until the page's entrance has finished.
 */
export function useCycle(count: number, interval = 2800, hold = 1600): number {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (count < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    const stop = () => window.clearInterval(timer)
    const start = () => {
      stop()
      timer = window.setInterval(() => setActive((i) => (i + 1) % count), interval)
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    const delay = window.setTimeout(start, hold)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(delay)
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [count, interval, hold])

  return active
}
