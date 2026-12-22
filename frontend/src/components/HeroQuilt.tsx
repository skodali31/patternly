import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import Patch from './Patch'

const COLUMNS = 5
const ROWS = [
  ['bfs', 'topological-sort', 'prefix-sum', 'quicksort', 'kruskal'],
  ['sliding-window', 'heap', 'merge-sort', 'binary-search', 'dijkstra'],
  ['merge-sort', 'binary-search', 'backtracking', 'dfs', 'monotonic-stack'],
  ['prefix-sum', 'quicksort', 'dynamic-programming', 'dutch-national-flag', 'topological-sort'],
  ['dijkstra', 'kruskal', 'monotonic-stack', 'bfs', 'backtracking'],
]

/** Where the lens may rest: beside the sign-in card on wide screens, above it on narrow ones. */
const WIDE = { columns: [0, 1], rows: [1, 2, 3, 4] }
const NARROW = { columns: [0, 1, 2, 3, 4], rows: [0, 1] }

const WIDE_QUERY = '(min-width: 1000px)' // the same width index.css switches at

function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia?.(WIDE_QUERY).matches ?? true)
  useEffect(() => {
    const query = window.matchMedia?.(WIDE_QUERY)
    if (!query) return
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}

function Cloth({ repeat = 1 }: { repeat?: number }) {
  return (
    <>
      {Array.from({ length: repeat }, () => ROWS.flat()).flat().map((pattern, i) => (
        <Patch key={i} pattern={pattern} />
      ))}
    </>
  )
}

/**
 * The quilt on the start page, with a glass lens that slides to the block the headline is naming. The lens holds an
 * enlarged copy of the whole quilt that moves against it, so it magnifies whatever it passes over in every browser.
 */
export default function HeroQuilt({ spot, children }: { spot: string; children: ReactNode }) {
  const wide = useWide()
  const area = wide ? WIDE : NARROW
  const at = area.rows.flatMap((r) => area.columns.map((c) => ({ c, r }))).find(({ c, r }) => ROWS[r][c] === spot)
  const place = { '--c': at?.c ?? 1, '--r': at?.r ?? 1, '--columns': COLUMNS } as CSSProperties
  return (
    <div className="hero-quilt">
      <div className="cloth" aria-hidden="true">
        {/* Stacked, the quilt is as tall as the sign-in card on top of it, so it needs more rows. */}
        <Cloth repeat={wide ? 1 : 3} />
        <div className="lens" style={place}>
          <div className="cloth">
            <Cloth />
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
