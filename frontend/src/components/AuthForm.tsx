import { type FormEvent, useState } from 'react'
import { ApiError, api } from '../api/client'
import { ArrowRight } from './Icons'

function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export default function AuthForm({ onAuthed }: { onAuthed: (token: string) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function run(getToken: () => Promise<{ access_token: string }>) {
    setBusy(true)
    setError(null)
    try {
      onAuthed((await getToken()).access_token)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    run(() => (mode === 'login' ? api.login(email, password) : api.register(email, password, browserTimeZone())))
  }

  const isLogin = mode === 'login'
  return (
    <div className="auth glass">
      <div className="guest">
        <h2>Try today's lesson</h2>
        <p className="muted small">No sign-up needed. Your progress stays with a guest account on this browser.</p>
        <button type="button" className="block" disabled={busy} onClick={() => run(() => api.guest(browserTimeZone()))}>
          Try it as a guest
          <ArrowRight className="icon-nudge" />
        </button>
      </div>
      <p className="divider">or</p>
      <form onSubmit={submit}>
        <h2>{isLogin ? 'Log in' : 'Create an account'}</h2>
        <label>
          Email
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            minLength={isLogin ? undefined : 8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && (
          <p className="alert small" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="secondary block" disabled={busy}>
          {isLogin ? 'Log in' : 'Sign up'}
        </button>
        <button type="button" className="link alt" onClick={() => setMode(isLogin ? 'register' : 'login')}>
          {isLogin ? 'New here? Create an account' : 'Have an account? Log in'}
        </button>
      </form>
    </div>
  )
}
