// Shapes returned by the API (backend/src/patternly/service/app.py).

export interface Token {
  access_token: string
  token_type: 'bearer'
}

export interface Streak {
  current: number
  longest: number
  freezes: number
  done_today: boolean
}

export interface Reminders {
  enabled: boolean
  hour: number // local hour the email goes out, 0-23
}

export interface Me {
  id: number
  email: string
  timezone: string
  guest: boolean // a demo account from "Try it as a guest": no email, no reminders
  streak: Streak
  reminders: Reminders
}

export interface Attempt {
  attempt: number
  answer: string
  verdict: 'pass' | 'fail' | 'ungraded' // 'ungraded': the tutor wasn't available; no try used, never a miss
  ideas_hit: string[]
  ideas_total: number
  hint: string
  hint_level: number | null
  graded_by: 'tutor' | 'offline' // 'offline': simple word matching (demo limit reached or the tutor unavailable)
}

export interface Reveal {
  pattern: string
  summary: string | null
  reference_solution: string
  time_complexity: string
  space_complexity: string
}

export interface Lesson {
  date: string
  kind: 'new' | 'review' | 'practice'
  status: 'open' | 'passed' | 'revealed' | 'ungraded' // 'ungraded': ended by asking for the answer
  scenario: { id: string; title: string; prompt: string }
  attempts: Attempt[]
  attempts_left: number
  can_show_answer: boolean // the last answer went ungraded, so the learner may skip to the reveal
  reveal: Reveal | null
  next_review: string | null
}

export interface SubmitResult {
  attempt: Attempt
  lesson: Lesson
  streak: Streak
}

export interface RevealResult {
  lesson: Lesson
  streak: Streak
}

export interface Review {
  pattern: string
  name: string
  box: number
  due: string
  last_outcome: 'clean' | 'hinted' | 'missed'
}

export interface Reviews {
  due: Review[]
  upcoming: Review[]
}
