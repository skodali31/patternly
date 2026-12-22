/**
 * One word in a sentence that changes with `active`, rolling up into place. Every word sits in the same grid cell,
 * so the slot is as wide as the longest one and the sentence never reflows. Screen readers get the first word only.
 */
export default function WordSlot({ words, active }: { words: string[]; active: number }) {
  const leaving = (active - 1 + words.length) % words.length
  return (
    <span className="word-slot">
      <span className="sr-only">{words[0]}</span>
      <span className="word-slot-track" aria-hidden="true">
        {words.map((w, i) => (
          <span key={w} className={i === active ? 'is-active' : i === leaving ? 'is-leaving' : ''}>
            {w}
          </span>
        ))}
      </span>
    </span>
  )
}
