/** The quilt: one block per algorithm pattern, on a 120 x 120 grid. Each block's geometry shows how the pattern works. */

type Color = 'red' | 'yellow' | 'blue' | 'green' | 'pink' | 'black' | 'white'

export type Shape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; fill: Color }
  | { kind: 'poly'; points: string; fill: Color }
  | { kind: 'circle'; x: number; y: number; r: number; fill: Color }

export interface Block {
  /** Same id and name as in content/patterns.yaml (quilt.test.ts checks this). */
  id: string
  name: string
  shapes: Shape[]
}

const rect = (x: number, y: number, w: number, h: number, fill: Color): Shape => ({ kind: 'rect', x, y, w, h, fill })
const poly = (points: string, fill: Color): Shape => ({ kind: 'poly', points, fill })
const circle = (x: number, y: number, r: number, fill: Color): Shape => ({ kind: 'circle', x, y, r, fill })
const ground = (fill: Color) => rect(0, 0, 120, 120, fill)
const diamond = (r: number, fill: Color) => poly(`60,${60 - r} ${60 + r},60 60,${60 + r} ${60 - r},60`, fill)
const times = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i))

export const BLOCKS: Block[] = [
  {
    // Rings outward from the start.
    id: 'bfs',
    name: 'Breadth-first search',
    shapes: [ground('blue'), diamond(60, 'pink'), diamond(46, 'red'), diamond(32, 'white'), diamond(18, 'blue'), diamond(7, 'yellow')],
  },
  {
    // A range framed inside a longer row.
    id: 'sliding-window',
    name: 'Sliding window',
    shapes: [
      ground('yellow'),
      ...times(8, (i) => rect(4 + i * 15, 0, 7, 120, 'black')),
      rect(31, 18, 53, 84, 'pink'),
      ...times(3, (i) => rect(38 + i * 15, 18, 9, 84, 'red')),
    ],
  },
  {
    // A tree of parents and children, smallest on top.
    id: 'heap',
    name: 'Heap',
    shapes: [
      ground('green'),
      ...([['yellow'], ['pink', 'pink'], ['white', 'white', 'white']] as Color[][]).flatMap((row, y) =>
        row.map((fill, x) => {
          const top = 60 - y * 20 + x * 40
          return poly(`${top},${y * 40} ${top + 20},${y * 40 + 40} ${top - 20},${y * 40 + 40}`, fill)
        }),
      ),
    ],
  },
  {
    // Half thrown away at each step.
    id: 'binary-search',
    name: 'Binary search',
    shapes: [
      rect(0, 0, 60, 120, 'green'),
      rect(60, 0, 60, 60, 'pink'),
      rect(60, 60, 30, 60, 'yellow'),
      rect(90, 60, 30, 30, 'red'),
      rect(90, 90, 15, 30, 'blue'),
      rect(105, 90, 15, 30, 'black'),
    ],
  },
  {
    // Each bar is the one above it plus one more piece.
    id: 'prefix-sum',
    name: 'Prefix sums',
    shapes: [ground('yellow'), ...times(5, (i) => rect(0, i * 24, 24 * (i + 1), 24, i % 2 ? 'white' : 'red'))],
  },
  {
    // One path followed as deep as it goes.
    id: 'dfs',
    name: 'Depth-first search',
    shapes: [
      ground('red'),
      rect(12, 12, 96, 14, 'white'),
      rect(94, 12, 14, 38, 'white'),
      rect(12, 36, 96, 14, 'white'),
      rect(12, 36, 14, 38, 'white'),
      rect(12, 60, 96, 14, 'white'),
      rect(94, 60, 14, 38, 'white'),
      rect(40, 84, 68, 14, 'white'),
      circle(36, 91, 15, 'yellow'),
    ],
  },
  {
    // Closest first, spreading from one corner.
    id: 'dijkstra',
    name: "Dijkstra's algorithm",
    shapes: [
      ground('green'),
      circle(0, 120, 118, 'pink'),
      circle(0, 120, 94, 'red'),
      circle(0, 120, 70, 'yellow'),
      circle(0, 120, 46, 'white'),
      circle(0, 120, 22, 'black'),
    ],
  },
  {
    // Two sorted runs interleaving.
    id: 'merge-sort',
    name: 'Merge sort',
    shapes: [
      ground('black'),
      ...times(4, (i) => {
        const [top, mid, end] = [i * 30, i * 30 + 15, i * 30 + 30]
        return i % 2
          ? [poly(`120,${top} 60,${mid} 120,${end}`, 'yellow'), poly(`60,${top} 0,${mid} 60,${end}`, 'yellow')]
          : [poly(`0,${top} 60,${mid} 0,${end}`, 'pink'), poly(`60,${top} 120,${mid} 60,${end}`, 'pink')]
      }).flat(),
    ],
  },
  {
    // Smaller and larger on either side of a pivot.
    id: 'quicksort',
    name: 'Quicksort',
    shapes: [ground('pink'), poly('0,0 52,60 0,120', 'blue'), poly('120,0 68,60 120,120', 'red'), rect(53, 0, 14, 120, 'black')],
  },
  {
    // Everything points the same way.
    id: 'topological-sort',
    name: 'Topological sort',
    shapes: [
      ground('blue'),
      ...(['white', 'yellow', 'pink'] as Color[]).map((fill, i) => {
        const y = i * 36
        return poly(`0,${y + 6} 60,${y + 36} 120,${y + 6} 120,${y + 24} 60,${y + 54} 0,${y + 24}`, fill)
      }),
    ],
  },
  {
    // A table filled in from its corner.
    id: 'dynamic-programming',
    name: 'Dynamic programming',
    shapes: [
      ground('pink'),
      ...times(5, (y) => times(5 - y, (x) => rect(x * 24, y * 24, 24, 24, (['green', 'yellow', 'green', 'yellow', 'black'] as Color[])[x + y]))).flat(),
    ],
  },
  {
    // Separate pieces joined at one point.
    id: 'kruskal',
    name: "Kruskal's algorithm",
    shapes: [
      ground('white'),
      poly('60,60 0,0 60,0', 'blue'),
      poly('60,60 120,0 120,60', 'yellow'),
      poly('60,60 120,120 60,120', 'blue'),
      poly('60,60 0,120 0,60', 'yellow'),
      circle(60, 60, 12, 'red'),
    ],
  },
  {
    // Always in descending order.
    id: 'monotonic-stack',
    name: 'Monotonic stack',
    shapes: [
      ground('white'),
      ...(['black', 'red', 'yellow', 'blue', 'green'] as Color[]).map((fill, i) => rect(i * 24, 8 + i * 22, 24, 112 - i * 22, fill)),
    ],
  },
  {
    // Turn after turn, inward.
    id: 'backtracking',
    name: 'Backtracking',
    shapes: [
      ground('red'),
      rect(16, 0, 104, 104, 'white'),
      rect(16, 16, 88, 88, 'blue'),
      rect(32, 16, 72, 72, 'pink'),
      rect(32, 32, 56, 56, 'yellow'),
      rect(48, 32, 40, 40, 'black'),
    ],
  },
  {
    // Three regions, two boundaries, and the scanner between them.
    id: 'dutch-national-flag',
    name: 'Dutch national flag',
    shapes: [
      rect(0, 0, 120, 40, 'red'),
      rect(0, 40, 120, 40, 'white'),
      rect(0, 80, 120, 40, 'blue'),
      poly('0,40 30,60 0,80', 'yellow'),
      poly('120,40 90,60 120,80', 'yellow'),
      circle(60, 60, 11, 'black'),
    ],
  },
]

/** Used for a pattern that has no block yet, so a new pattern never breaks the page. */
const PLAIN: Block = {
  id: 'plain',
  name: '',
  shapes: [ground('pink'), rect(0, 0, 60, 60, 'blue'), rect(60, 60, 60, 60, 'blue')],
}

/** Looks a block up by pattern id or by name (the reveal only carries the name). */
export function findBlock(idOrName: string): Block {
  return BLOCKS.find((b) => b.id === idOrName || b.name === idOrName) ?? PLAIN
}
