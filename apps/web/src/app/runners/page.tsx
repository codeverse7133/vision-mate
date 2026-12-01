'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '@/lib/api'

type Runner = { id: string; name: string; platform: string | null; status: string; lastSeenAt: string | null; createdAt: string }

export default function RunnersPage() {
  const [runners, setRunners] = useState<Runner[]>([])
  const [name, setName] = useState('My local Windows runner')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    try { setRunners(await apiRequest<Runner[]>('/runners')); setError('') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load runners.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  async function register(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setError(''); setToken('')
    try {
      const result = await apiRequest<{ runner: Runner; token: string }>('/runners/register', {
        method: 'POST',
        body: JSON.stringify({ name, platform: `${navigator.platform} · ${navigator.userAgent.slice(0, 60)}` }),
      })
      setToken(result.token)
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not register runner.')
    } finally { setBusy(false) }
  }

  async function revoke(id: string) {
    if (!window.confirm('Revoke this runner? It will no longer be able to claim jobs.')) return
    try { await apiRequest(`/runners/${id}`, { method: 'DELETE' }); await load() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not revoke runner.') }
  }

  const online = runners.filter((runner) => runner.status === 'online').length

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">AUTOMATION / RUNNERS</p><h1>Runner management</h1><p className="page-subtitle">Register a trusted machine to execute Playwright jobs close to your target website.</p></div><span className={`api-status ${online ? 'online' : 'offline'}`}><i />{online} online</span></div>
      {error && <div className="notice error" role="alert">{error}</div>}
      <div className="runner-summary">
        <article className="stat-card"><div className="stat-top">Registered runners <span className="stat-icon mint">▤</span></div><strong>{runners.length}</strong><small>Machines in this workspace</small></article>
        <article className="stat-card"><div className="stat-top">Online now <span className="stat-icon blue">●</span></div><strong>{online}</strong><small>Available to claim jobs</small></article>
        <article className="stat-card"><div className="stat-top">Offline / revoked <span className="stat-icon orange">◷</span></div><strong>{runners.length - online}</strong><small>Not currently available</small></article>
      </div>
      <div className="runner-layout">
        <section className="section-card form-card">
          <div className="section-heading"><div><h2>Register a runner</h2><p>Generate a scoped token for a machine you control.</p></div></div>
          <form className="stack-form" onSubmit={register}>
            <label>Runner name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={120} required /></label>
            <button className="button primary" disabled={busy}>{busy ? 'Registering…' : '＋ Generate runner token'}</button>
          </form>
          {token && <div className="token-panel"><b>Copy this token now — it will not be shown again.</b><code>{token}</code><button className="button secondary small" onClick={() => void navigator.clipboard.writeText(token)}>Copy token</button><p>Save it on the runner machine as <code>WEBPILOT_RUNNER_TOKEN</code>.</p></div>}
        </section>
        <section className="section-card runner-instructions">
          <div className="section-heading"><div><h2>Start the local agent</h2><p>On the machine that can access your test website.</p></div></div>
          <ol className="instruction-list"><li>Install workspace dependencies.</li><li>Install Chromium for Playwright.</li><li>Configure the API URL and runner token.</li><li>Start the agent and keep it running.</li></ol>
          <pre>{`corepack pnpm install\ncorepack pnpm --filter @webpilot/runner exec playwright install chromium\ncorepack pnpm --filter @webpilot/runner agent`}</pre>
          <p className="warning-note">Private-network access is disabled by default. Enable it only for a runner you trust and websites you are authorized to test.</p>
        </section>
      </div>
      <section className="section-card runner-table-card">
        <div className="section-heading"><div><h2>Registered machines</h2><p>Runner heartbeat and availability</p></div><button className="button secondary small" onClick={() => void load()}>↻ Refresh</button></div>
        {loading ? <div className="loading-state">Loading runners…</div> : runners.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>RUNNER</th><th>PLATFORM</th><th>STATUS</th><th>LAST SEEN</th><th /></tr></thead><tbody>{runners.map((runner) => <tr key={runner.id}><td><b>{runner.name}</b><small className="cell-subtitle mono">{runner.id.slice(0, 8)}</small></td><td>{runner.platform || '—'}</td><td><span className={`status-pill ${runner.status}`}>{runner.status}</span></td><td>{runner.lastSeenAt ? new Date(runner.lastSeenAt).toLocaleString() : 'Never'}</td><td><button className="button danger small" disabled={runner.status === 'revoked'} onClick={() => void revoke(runner.id)}>Revoke</button></td></tr>)}</tbody></table></div> : <div className="empty-state compact"><span className="empty-icon">▤</span><h3>No runners registered</h3><p>Register a local runner to process discovery and test execution jobs.</p></div>}
      </section>
    </>
  )
}
