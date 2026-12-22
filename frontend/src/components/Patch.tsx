import type { CSSProperties } from 'react'
import { type Shape, findBlock } from '../quilt'

function Piece({ shape, i }: { shape: Shape; i: number }) {
  const props = { fill: `var(--q-${shape.fill})`, style: { '--i': i } as CSSProperties }
  if (shape.kind === 'rect') return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} {...props} />
  if (shape.kind === 'circle') return <circle cx={shape.x} cy={shape.y} r={shape.r} {...props} />
  return <polygon points={shape.points} {...props} />
}

/** One quilt block. Decorative: whatever it stands for is always also written out next to it. */
export default function Patch({ pattern, title }: { pattern: string; title?: string }) {
  return (
    <span className="patch" title={title} aria-hidden="true">
      <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" focusable="false">
        {findBlock(pattern).shapes.map((shape, i) => (
          <Piece key={i} shape={shape} i={i} />
        ))}
      </svg>
    </span>
  )
}
