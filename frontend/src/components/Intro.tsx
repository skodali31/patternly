import type { ReactNode } from 'react'
import { BLOCKS } from '../quilt'
import { useCycle } from '../useCycle'
import HeroQuilt from './HeroQuilt'
import Patch from './Patch'
import WordSlot from './WordSlot'

// What the headline says, and the quilt block the lens rests on while it says it.
const SPOTS = [
  { word: 'pattern', block: 'sliding-window' },
  { word: 'heap', block: 'heap' },
  { word: 'binary search', block: 'binary-search' },
  { word: 'merge sort', block: 'merge-sort' },
  { word: 'prefix sum', block: 'prefix-sum' },
  { word: 'quicksort', block: 'quicksort' },
]
const WORDS = SPOTS.map((s) => s.word)

const HOW = [
  { title: 'Read a scenario', text: 'A short, everyday problem with an algorithm pattern hidden inside.' },
  { title: 'Explain it', text: 'No code. The tutor checks your idea and hints without giving it away.' },
  { title: 'See the pattern', text: 'Get its name and a worked solution. It comes back for review days later.' },
]

/** The signed-out page: the pitch, the quilt with the sign-in card (`children`) on top of it, and how it works. */
export default function Intro({ children }: { children: ReactNode }) {
  const active = useCycle(SPOTS.length)
  return (
    <>
      <div className="hero">
        <section className="intro">
          <h2>
            <span className="line">Spot the</span>{' '}
            <span className="line">
              <WordSlot words={WORDS} active={active} />
            </span>{' '}
            <span className="line">before it's</span> <span className="line">named.</span>
          </h2>
          <p className="lede">
            One ten-minute lesson a day. Explain how you'd solve an everyday problem in your own words, and get hints
            that point the way without handing you the answer.
          </p>
        </section>
        <HeroQuilt spot={SPOTS[active].block}>{children}</HeroQuilt>
      </div>
      <ol className="how">
        {HOW.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
      <section className="fifteen">
        <h2>{BLOCKS.length} patterns to learn. Sew them all into your quilt.</h2>
        <div className="row-of-blocks" aria-hidden="true">
          {['dfs', 'dijkstra', 'dynamic-programming', 'monotonic-stack', 'topological-sort'].map((p) => (
            <Patch key={p} pattern={p} />
          ))}
        </div>
      </section>
    </>
  )
}
