'use client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'

type Environment = {
  id: string
  projectId: string
  name: string
  type: string
  baseUrl: string
  secretKeys: string[]
  secretCount: number
  createdAt: string
}
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1'
async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const request = () =>
    fetch(`${apiBase}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  let response = await request()
  if (response.status === 401) {
    const refresh = await fetch(`${apiBase}/auth/refresh`, { method: 'POST', credentials: 'include' })
    if (refresh.ok) response = await request()
  }
  const body = await response.json().catch(() => ({}))
  if (!response.ok)
    throw new Error(Array.isArray(body.message) ? body.message.join(', ') : body.message || 'Request failed')
  return body as T
}
export default function ProjectEnvironmentsPage() {
  const params = useParams<{ projectId: string }>()
  const router = useRouter()
  const projectId = params.projectId
  const [rows, setRows] = useState<Environment[]>([])
  const [projectName, setProjectName] = useState('Project environments')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    let active = true
    Promise.all([
      api<{ name: string }>(`/projects/${projectId}`),
      api<Environment[]>(`/projects/${projectId}/environments`),
    ])
      .then(([project, envs]) => {
        if (active) {
          setProjectName(project.name)
          setRows(envs)
        }
      })
      .catch((e) => {
        if (active) {
          const message = e instanceof Error ? e.message : 'Could not load environments'
          if (/Authentication|required|expired/i.test(message)) router.replace('/login')
          else setError(message)
        }
      })
    return () => {
      active = false
    }
  }, [projectId, router])
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const raw = String(form.get('secrets') || '').trim()
    let secrets: Record<string, string> = {}
    try {
      if (raw)
        secrets = Object.fromEntries(
          raw
            .split('\n')
            .filter(Boolean)
            .map((line) => {
              const i = line.indexOf('=')
              if (i < 1) throw new Error('Secrets must use KEY=value, one per line')
              return [line.slice(0, i).trim(), line.slice(i + 1)]
            }),
        )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid secrets')
      setSaving(false)
      return
    }
    try {
      const file = form.get('envFile') as File | null
      const base = {
        name: String(form.get('name')),
        type: String(form.get('type')),
        baseUrl: String(form.get('baseUrl')),
      }
      const created = await api<Environment>(
        `/projects/${projectId}/environments${file && file.size > 0 ? '/import' : ''}`,
        {
          method: 'POST',
          body: JSON.stringify(file && file.size > 0 ? { ...base, content: await file.text() } : { ...base, secrets }),
        },
      )
      setRows((v) => [...v, created])
      formElement.reset()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save environment')
    } finally {
      setSaving(false)
    }
  }
  async function remove(id: string) {
    if (!confirm('Delete this environment?')) return
    try {
      await api(`/projects/${projectId}/environments/${id}`, { method: 'DELETE' })
      setRows((v) => v.filter((r) => r.id !== id))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete environment')
    }
  }
  return (
    <main className="env-page">
      <header className="env-header">
        <Link href="/">← Back to projects</Link>
        <span className="brand">
          <span className="brand-mark">↗</span>webpilot
          <i />
        </span>
      </header>
      <section className="env-content">
        <p className="eyebrow">PROJECT CONFIGURATION</p>
        <h1>{projectName}</h1>
        <p className="subtitle">
          Manage development, staging and production URLs. Secret values are encrypted before storage and are never
          returned by the API.
        </p>
        {error && <p className="form-error">{error}</p>}
        <div className="env-grid">
          <section className="section-card env-list">
            <div className="section-heading">
              <div>
                <h2>Environments</h2>
                <p>{rows.length} configured</p>
              </div>
            </div>
            {rows.length === 0 ? (
              <div className="empty-state">
                <h3>No environments configured</h3>
                <p>Create one to separate test targets and credentials.</p>
              </div>
            ) : (
              rows.map((row) => (
                <article className="env-item" key={row.id}>
                  <div>
                    <b>{row.name}</b>
                    <span className={`environment ${row.type}`}>{row.type}</span>
                    <p>
                      <a href={row.baseUrl} target="_blank" rel="noreferrer">
                        {row.baseUrl}
                      </a>
                    </p>
                    <small>
                      {row.secretCount} encrypted secret(s): {row.secretKeys.join(', ') || 'none'}
                    </small>
                  </div>
                  <button className="button secondary" onClick={() => void remove(row.id)}>
                    Delete
                  </button>
                </article>
              ))
            )}
          </section>
          <section className="section-card env-create">
            <h2>Add environment</h2>
            <p>Use one environment per target URL.</p>
            <form onSubmit={create}>
              <label>
                Environment name
                <input name="name" required minLength={2} maxLength={100} placeholder="Staging" />
              </label>
              <label>
                Environment type
                <select name="type" defaultValue="staging">
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </label>
              <label>
                Base URL
                <input name="baseUrl" type="url" required placeholder="https://staging.example.com" />
              </label>
              <label>
                Import .env file <small>(optional; takes precedence over manual variables)</small>
                <input name="envFile" type="file" accept=".env,.txt,text/plain" />
              </label>
              <label>
                Secrets <small>(optional, KEY=value per line if no file is selected)</small>
                <textarea
                  name="secrets"
                  rows={6}
                  placeholder={'TEST_USER_EMAIL=test@example.com\nTEST_USER_PASSWORD=change-me'}
                />
              </label>
              <small className="auth-note">
                Secret values are encrypted using AES-256-GCM. They are not included in list responses.
              </small>
              <button className="button primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save environment'}
              </button>
            </form>
          </section>
        </div>
      </section>
    </main>
  )
}
