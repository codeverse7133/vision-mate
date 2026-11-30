'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '@/lib/api'

type Runner = {
  id: string
  name: string
  platform: string | null
  status: string
  lastSeenAt: string | null
  createdAt: string
}
export default function RunnersPage() {
  const [runners, setRunners] = useState<Runner[]>([])
  const [name, setName] = useState('My local Windows runner')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function load() {
    try {
      setRunners(await apiRequest<Runner[]>('/runners'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load runners')
    }
  }
  useEffect(() => {
    void load()
  }, [])
  async function register(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setToken('')
    try {
      const result = await apiRequest<{ runner: Runner; token: string }>('/runners/register', {
        method: 'POST',
        body: JSON.stringify({ name, platform: `${navigator.platform} · ${navigator.userAgent.slice(0, 60)}` }),
      })
      setToken(result.token)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not register runner')
    } finally {
      setBusy(false)
    }
  }
  async function revoke(id: string) {
    if (!confirm('Revoke this runner? It will no longer be able to claim jobs.')) return
    try {
      await apiRequest(`/runners/${id}`, { method: 'DELETE' })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not revoke runner')
    }
  }
  return (
    <main className="phase-page">
      <header className="phase-header">
        <a href="/">← Dashboard</a>
        <span className="phase-brand">WebPilot / Runners</span>
      </header>
      <div className="phase-content">
        <p className="eyebrow">PHASE 3 · LOCAL BROWSER AGENT</p>
        <h1>Runner management</h1>
        <p className="phase-subtitle">
          Register a trusted machine to run Playwright jobs. Runner tokens are shown only once; store them securely.
        </p>
        <section className="phase-card">
          <h2>Register a runner</h2>
          <form className="phase-form" onSubmit={register}>
            <label>
              Runner name
              <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={120} required />
            </label>
            <button className="button primary" disabled={busy}>
              {busy ? 'Registering…' : '＋ Generate runner token'}
            </button>
          </form>
          {error && <p className="form-error">{error}</p>}
          {token && (
            <div className="token-panel">
              <b>Copy this token now — it will not be shown again.</b>
              <code>{token}</code>
              <button className="button secondary" onClick={() => void navigator.clipboard.writeText(token)}>
                Copy token
              </button>
              <p>Add the token to the runner machine's `.env` as `WEBPILOT_RUNNER_TOKEN`.</p>
            </div>
          )}
        </section>
        <section className="phase-card">
          <div className="phase-section-heading">
            <h2>Registered runners</h2>
            <button className="button secondary" onClick={() => void load()}>
              Refresh
            </button>
          </div>
          {runners.length ? (
            <div className="phase-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>NAME</th>
                    <th>PLATFORM</th>
                    <th>STATUS</th>
                    <th>LAST SEEN</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {runners.map((r) => (
                    <tr key={r.id}>
                      <td>{r.name}</td>
                      <td>{r.platform ?? '—'}</td>
                      <td>
                        <span className={`phase-status ${r.status}`}>{r.status}</span>
                      </td>
                      <td>{r.lastSeenAt ? new Date(r.lastSeenAt).toLocaleString() : 'Never'}</td>
                      <td>
                        <button className="button danger" onClick={() => void revoke(r.id)}>
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="phase-muted">No runners registered yet.</p>
          )}
        </section>
        <section className="phase-card">
          <h2>Run the local agent</h2>
          <p>On the machine that can access your test website, install dependencies and Playwright Chromium:</p>
          <pre>
            corepack pnpm install{'\n'}corepack pnpm --filter @webpilot/runner exec playwright install chromium{'\n'}
            corepack pnpm --filter @webpilot/runner agent
          </pre>
          <p>Configure these values in the root `.env` on that machine:</p>
          <pre>
            WEBPILOT_API_URL=http://localhost:4000/api/v1{'\n'}WEBPILOT_RUNNER_TOKEN= paste-your-token{'\n'}
            SECRETS_ENCRYPTION_KEY= same-key-as-api{'\n'}RUNNER_ALLOW_PRIVATE_NETWORK=true
          </pre>
          <p className="phase-warning">
            Only enable private-network access for a runner you control and projects you trust. The default is to block
            localhost/private/reserved IPs.
          </p>
        </section>
      </div>
    </main>
  )
}
