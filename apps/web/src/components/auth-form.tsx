'use client'
import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1'
export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const data = new FormData(event.currentTarget)
    const body =
      mode === 'login'
        ? { email: data.get('email'), password: data.get('password') }
        : {
            email: data.get('email'),
            password: data.get('password'),
            displayName: data.get('displayName'),
            workspaceName: data.get('workspaceName'),
          }
    try {
      const response = await fetch(`${apiBase}/auth/${mode}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok)
        throw new Error(
          Array.isArray(result.message) ? result.message.join(', ') : result.message || 'Authentication failed',
        )
      router.replace('/')
      router.refresh()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication failed')
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <a className="brand auth-brand" href="/">
          {' '}
          <span className="brand-mark">↗</span>webpilot
          <i />
        </a>
        <p className="eyebrow">YOUR TESTING WORKSPACE</p>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your workspace'}</h1>
        <p className="subtitle">
          {mode === 'login' ? 'Sign in to continue to WebPilot.' : 'Start managing your website testing projects.'}
        </p>
        <form onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label>
                Display name
                <input name="displayName" minLength={2} maxLength={120} required placeholder="Your name" />
              </label>
              <label>
                Workspace name
                <input name="workspaceName" minLength={2} maxLength={120} required placeholder="My workspace" />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" required maxLength={254} placeholder="you@example.com" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              required
              minLength={mode === 'register' ? 10 : 1}
              maxLength={128}
              placeholder={mode === 'register' ? 'At least 10 characters' : 'Your password'}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="button primary auth-submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          {mode === 'login' ? (
            <>
              New to WebPilot? <a href="/register">Create an account</a>
            </>
          ) : (
            <>
              Already have an account? <a href="/login">Sign in</a>
            </>
          )}
        </p>
        <small className="auth-note">Local-first · Your credentials are stored by the WebPilot API</small>
      </section>
    </main>
  )
}
