import type { Reviews } from '../api/types'
import { BLOCKS } from '../quilt'
import Patch from './Patch'

/**
 * The learner's quilt: every pattern has a fixed place, blank until a lesson on it is graded and finished. Today's
 * place is not marked, since that would give away which pattern the lesson is about.
 */
export default function Quilt({ reviews }: { reviews: Reviews | null }) {
  const learned = new Set([...(reviews?.due ?? []), ...(reviews?.upcoming ?? [])].map((r) => r.pattern))
  const have = BLOCKS.filter((b) => learned.has(b.id))
  return (
    <section className="panel your-quilt" aria-label="Your quilt">
      <h3>Your quilt</h3>
      <p className="count">
        {have.length} of {BLOCKS.length} patterns
      </p>
      <div className="blocks">
        {BLOCKS.map((b) =>
          learned.has(b.id) ? <Patch key={b.id} pattern={b.id} title={b.name} /> : <span key={b.id} className="blank" />,
        )}
      </div>
      {reviews && have.length === 0 && <p className="first">Finish a graded lesson to sew in your first block.</p>}
      {have.length > 0 && <p className="sr-only">Learned: {have.map((b) => b.name).join(', ')}.</p>}
    </section>
  )
}
