import type { CSSProperties } from 'react'

type Color = 'red' | 'yellow' | 'blue' | 'white' | 'soft'
type Corner = 'tl' | 'tr' | 'bl' | 'br'

/** One place in the patchwork: cloth, a piece sewn into one corner of it, or only the stitches marking where it goes. */
interface Cell {
  at: [column: number, row: number]
  cloth?: Color
  piece: 'triangle' | 'quarter'
  corner: Corner
  fill?: Color
}

const SIZE = 40
const COLUMNS = 8
const ROWS = 10

/**
 * Fullest in the bottom right, thinning out to stitches above and to the left. Phones show only the bottom row, which
 * has no yellow or white along its lower edge because the panel below can be either.
 */
const CELLS: Cell[] = [
  { at: [7, 9], cloth: 'blue', piece: 'quarter', corner: 'tr', fill: 'yellow' },
  { at: [7, 8], cloth: 'soft', piece: 'triangle', corner: 'bl', fill: 'red' },
  { at: [7, 7], cloth: 'yellow', piece: 'quarter', corner: 'tr', fill: 'white' },
  { at: [7, 6], cloth: 'soft', piece: 'triangle', corner: 'tr', fill: 'blue' },
  { at: [7, 5], cloth: 'red', piece: 'quarter', corner: 'bl', fill: 'soft' },
  { at: [7, 4], cloth: 'white', piece: 'triangle', corner: 'br', fill: 'yellow' },
  { at: [7, 3], piece: 'quarter', corner: 'br', fill: 'soft' },
  { at: [7, 2], piece: 'triangle', corner: 'br' },
  { at: [6, 9], cloth: 'soft', piece: 'triangle', corner: 'tr', fill: 'red' },
  { at: [6, 8], cloth: 'white', piece: 'quarter', corner: 'br', fill: 'blue' },
  { at: [6, 7], piece: 'triangle', corner: 'br', fill: 'soft' },
  { at: [6, 6], piece: 'quarter', corner: 'tr', fill: 'yellow' },
  { at: [6, 5], piece: 'quarter', corner: 'br' },
  { at: [6, 4], piece: 'triangle', corner: 'tr', fill: 'soft' },
  { at: [6, 3], piece: 'triangle', corner: 'br' },
  { at: [5, 9], piece: 'quarter', corner: 'br', fill: 'blue' },
  { at: [5, 8], piece: 'triangle', corner: 'br', fill: 'soft' },
  { at: [5, 7], piece: 'quarter', corner: 'tr' },
  { at: [5, 6], piece: 'triangle', corner: 'br' },
  { at: [4, 9], piece: 'triangle', corner: 'br', fill: 'soft' },
  { at: [3, 9], piece: 'quarter', corner: 'tr' },
  { at: [2, 9], piece: 'triangle', corner: 'br' },
]

const CORNERS: Record<Corner, [x: number, y: number]> = { tl: [0, 0], tr: [1, 0], bl: [0, 1], br: [1, 1] }

/** The edge of a piece that crosses its cell, from one neighbouring corner to the other; `L` or an arc between them. */
function edge({ at: [column, row], piece, corner }: Cell): { corner: string; line: string } {
  const [x, y] = CORNERS[corner]
  const point = (px: number, py: number) => `${(column + px) * SIZE} ${(row + py) * SIZE}`
  const to = piece === 'triangle' ? 'L' : `A${SIZE} ${SIZE} 0 0 ${x === y ? 1 : 0}`
  return { corner: point(x, y), line: `M${point(1 - x, y)}${to} ${point(x, 1 - y)}` }
}

/**
 * Patchwork at the edge of the scenario panel. It is the same for every lesson and shares nothing with the patterns'
 * own blocks, so it can't hint at today's pattern.
 */
export default function ScenarioCloth() {
  return (
    <div className="scenario-cloth" aria-hidden="true">
      <svg viewBox={`0 0 ${COLUMNS * SIZE} ${ROWS * SIZE}`} focusable="false">
        {CELLS.map((cell, i) => {
          const { corner, line } = edge(cell)
          const [column, row] = cell.at
          return (
            <g key={i} style={{ '--i': COLUMNS - 1 - column + (ROWS - 1 - row) } as CSSProperties}>
              {cell.cloth && (
                <rect x={column * SIZE} y={row * SIZE} width={SIZE} height={SIZE} fill={`var(--q-${cell.cloth})`} />
              )}
              {cell.fill ? (
                <path d={`${line}L${corner}Z`} fill={`var(--q-${cell.fill})`} />
              ) : (
                <path className="stitches" d={line} />
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
