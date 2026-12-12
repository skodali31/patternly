import WordSlot from './WordSlot'

// Real pattern names from the lessons, short enough to fit the headline's slot on a phone.
const SLOT_WORDS = ['pattern', 'heap', 'quicksort', 'prefix sum', 'merge sort']

const HOW = [
  { title: 'Read a scenario', text: 'A short, everyday problem with an algorithm pattern hidden inside.' },
  { title: 'Explain it', text: 'No code. The tutor checks your idea and hints without giving it away.' },
  { title: 'See the pattern', text: 'Get its name and a worked solution. It comes back for review days later.' },
]

/** The signed-out pitch shown next to the login form. */
export default function Intro() {
  return (
    <section className="intro">
      <h2>
        <span className="line">
          <span>
            Spot the{' '}
            <span className="serif">
              <WordSlot words={SLOT_WORDS} />
            </span>
          </span>
        </span>
        <span className="line">
          <span>before it's named.</span>
        </span>
      </h2>
      <p className="lede">
        One ten-minute lesson a day. Explain how you'd solve an everyday problem in your own words, and get hints
        that point the way without handing you the answer.
      </p>
      <ol className="how">
        {HOW.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
