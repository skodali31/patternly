import type { Lesson } from '../api/types'

const KIND_LABEL: Record<Lesson['kind'], string> = {
  new: 'New pattern',
  review: 'Review',
  practice: 'Practice',
}

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

export default function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <article className="panel lesson">
      <p className="meta">
        <span className={`chip ${lesson.kind}`}>{KIND_LABEL[lesson.kind]}</span> Today's lesson
        {lesson.date && <span className="date">{longDate(lesson.date)}</span>}
      </p>
      <h2>{lesson.scenario.title}</h2>
      <p className="prompt">{lesson.scenario.prompt}</p>
      <p className="instruction">Explain how you'd solve it in plain words. No code needed.</p>
    </article>
  )
}
