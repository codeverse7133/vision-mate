'use client'

import { useParams } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '@/lib/api'

type Environment = { id: string; projectId: string; name: string; type: string; baseUrl: string; secretKeys: string[]; secretCount: number; createdAt: string }

export default function ProjectEnvironmentsPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const [rows, setRows] = useState<Environment[]>([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    setError('')
    try { setRows(await apiRequest<Environment[]>(`/projects/${projectId}/environments`)) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load environments.') }
    finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [projectId])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const raw = String(form.get('secrets') || '').trim()
    let secrets: Record<string, string> = {}
    try {
      if (raw) secrets = Object.fromEntries(raw.split('\n').filter(Boolean).map((line) => {
        const index = line.indexOf('=')
        if (index < 1) throw new Error('Secrets must use KEY=value, one per line.')
        return [line.slice(0, index).trim(), line.slice(index + 1)]
      }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Invalid secrets.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const file = form.get('envFile') as File | null
      const base = { name: String(form.get('name')), type: String(form.get('type')), baseUrl: String(form.get('baseUrl')) }
      await apiRequest(file && file.size > 0 ? `/projects/${projectId}/environments/import` : `/projects/${projectId}/environments`, {
        method: 'POST',
        body: JSON.stringify(file && file.size > 0 ? { ...base, content: await file.text() } : { ...base, secrets }),
      })
      formElement.reset()
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save environment.')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this environment?')) return
    try {
      await apiRequest(`/projects/${projectId}/environments/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((row) => row.id !== id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete environment.')
    }
  }

  return (
    <>
      <div className="page-heading compact-heading"><div><p className="eyebrow">PROJECT CONFIGURATION</p><h2>Environments</h2><p className="page-subtitle">Configure target URLs and encrypted variables for each deployment stage.</p></div></div>
      {error && <div className="notice error" role="alert">{error}</div>}
      <div className="environment-layout">
        <section className="section-card">
          <div className="section-heading"><div><h2>Configured environments</h2><p>{rows.length} environment{rows.length === 1 ? '' : 's'} · secret values are write-only</p></div><button className="button secondary small" onClick={() => void load()}>↻ Refresh</button></div>
          {loading ? <div className="loading-state">Loading environments…</div> : rows.length ? <div className="environment-list">
            {rows.map((row) => <article className="environment-item" key={row.id}>
              <span className={`environment-icon ${row.type}`}>◉</span>
              <div className="environment-copy"><div className="environment-title"><b>{row.name}</b><span className={`environment ${row.type}`}>{row.type}</span></div><a href={row.baseUrl} target="_blank" rel="noreferrer">{row.baseUrl}</a><small>{row.secretCount} encrypted secret{row.secretCount === 1 ? '' : 's'} · {row.secretKeys.join(', ') || 'No secret keys'}</small></div>
              <button className="button danger small" onClick={() => void remove(row.id)}>Delete</button>
            </article>)}
          </div> : <div className="empty-state compact"><span className="empty-icon">◎</span><h3>No environments configured</h3><p>Create an environment to separate your test URLs and credentials.</p></div>}
        </section>

        <section className="section-card form-card">
          <div className="section-heading"><div><h2>Add environment</h2><p>Secret values are encrypted by the API before storage.</p></div></div>
          <form className="stack-form" onSubmit={create}>
            <label>Environment name<input name="name" required minLength={2} maxLength={100} placeholder="Staging" /></label>
            <label>Environment type<select name="type" defaultValue="staging"><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option></select></label>
            <label>Base URL<input name="baseUrl" type="url" required placeholder="https://staging.example.com" /></label>
            <label>Import .env file <span className="optional">(optional)</span><input className="file-control" name="envFile" type="file" accept=".env,.txt,text/plain" /></label>
            <label>Secret variables <span className="optional">(KEY=value, one per line)</span><textarea name="secrets" rows={5} spellCheck={false} placeholder={'TEST_USER_EMAIL=test@example.com\nTEST_USER_PASSWORD=••••••••'} /></label>
            <p className="form-hint">Values are encrypted using AES-256-GCM. The API returns key names and counts, never secret values.</p>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Save environment'}</button>
          </form>
        </section>
      </div>
    </>
  )
}
