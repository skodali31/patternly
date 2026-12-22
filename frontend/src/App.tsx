import { useCallback, useEffect, useState } from 'react'
import { ApiError, api, getToken, setToken } from './api/client'
import type { Me, Streak } from './api/types'
import AuthForm from './components/AuthForm'
import { Github } from './components/Icons'
import Intro from './components/Intro'
import LessonPage from './components/LessonPage'
import Logo from './components/Logo'
import ProgressCard from './components/ProgressCard'
import ReminderSettings from './components/ReminderSettings'
import Patch from './components/Patch'
import Quilt from './components/Quilt'
import ReviewQueue from './components/ReviewQueue'
import StreakBadge from './components/StreakBadge'
import { BLOCKS } from './quilt'
import { useReviews } from './useReviews'

export default function App() {
  const [token, setTokenState] = useState(getToken)
  const [streak, setStreak] = useState<Streak | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  // Bumped after each graded try, so the review queue reloads when a lesson finishes.
  const [graded, setGraded] = useState(0)
  const reviews = useReviews(token !== null, graded)

  const onStreak = useCallback((s: Streak) => {
    setStreak(s)
    setGraded((n) => n + 1)
  }, [])

  function signIn(t: string) {
    setToken(t)
    setTokenState(t)
    window.scrollTo(0, 0)
  }

  const signOut = useCallback(() => {
    setToken(null)
    setTokenState(null)
    window.scrollTo(0, 0)
    setStreak(null)
    setMe(null)
  }, [])

  useEffect(() => {
    if (!token) return
    let live = true
    api.me().then(
      (m) => {
        if (!live) return
        setMe(m)
        setStreak(m.streak)
      },
      (err) => live && err instanceof ApiError && err.status === 401 && signOut(),
    )
    return () => {
      live = false
    }
  }, [token, signOut])

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner glass">
          <h1>
            <Logo />
          </h1>
          {token ? (
            <nav>
              {streak && <StreakBadge streak={streak} />}
              <button type="button" className="link" onClick={signOut}>
                Log out
              </button>
            </nav>
          ) : (
            <nav>
              <a className="link" href="https://github.com/skodali31/patternly">
                GitHub
              </a>
            </nav>
          )}
        </div>
      </header>
      {token ? (
        <main className="layout">
          <div className="strip" aria-hidden="true">
            {BLOCKS.map((b) => (
              <Patch key={b.id} pattern={b.id} />
            ))}
          </div>
          <div className="main-col">
            <LessonPage onStreak={onStreak} onUnauthorized={signOut} />
          </div>
          <div className="side-col">
            <Quilt reviews={reviews} />
            {streak && <ProgressCard streak={streak} />}
            <ReviewQueue reviews={reviews} />
            {me &&
              (me.guest ? (
                <aside className="panel guest-card" aria-label="Guest account">
                  <h3>Guest account</h3>
                  <p>
                    You're trying Patternly as a guest. To keep your streak and get a daily reminder email, log out
                    and create an account.
                  </p>
                </aside>
              ) : (
                <ReminderSettings key={me.id} initial={me.reminders} timezone={me.timezone} />
              ))}
          </div>
        </main>
      ) : (
        <main className="start">
          <Intro>
            <AuthForm onAuthed={signIn} />
          </Intro>
        </main>
      )}
      <footer className="footer">
        <div className="footer-inner">
          <span>One pattern a day, explained in your own words.</span>
          <a href="https://github.com/skodali31/patternly">
            <Github size={16} />
            Source on GitHub
          </a>
        </div>
      </footer>
    </>
  )
}
