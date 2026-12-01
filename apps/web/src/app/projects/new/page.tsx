'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { apiRequest } from '@/lib/api'
import type { CreateProjectInput, ProjectEnvironment, ProjectSummary } from '@webpilot/shared'

export default function NewProjectPage() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const input: CreateProjectInput = {
      name: String(form.get('name') ?? '').trim(),
      baseUrl: String(form.get('baseUrl') ?? '').trim(),
      description: String(form.get('description') ?? '').trim(),
      environment: String(form.get('environment') ?? 'staging') as ProjectEnvironment,
    }
    setBusy(true)
    setError('')
    try {
      const project = await apiRequest<ProjectSummary>('/projects', { method: 'POST', body: JSON.stringify(input) })
      router.replace(`/projects/${project.id}`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create project.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">PROJECT SETUP</p><h1>Add a website</h1><p className="page-subtitle">Connect a website you own or are authorized to test.</p></div>
        <Link className="button secondary" href="/projects">← Back to projects</Link>
      </div>
      <div className="form-layout">
        <section className="section-card form-card">
          <div className="section-heading"><div><h2>Project details</h2><p>Start with the base URL. You can add more environments later.</p></div></div>
          <form className="stack-form" onSubmit={submit}>
            <label>Project name<input name="name" minLength={2} maxLength={100} required placeholder="My website" /></label>
            <label>Base URL<input name="baseUrl" type="url" maxLength={2048} required placeholder="https://example.com" /><small>Use the root URL of the environment that the runner can access.</small></label>
            <label>Description <span className="optional">(optional)</span><textarea name="description" rows={4} maxLength={500} placeholder="What should WebPilot help you test?" /></label>
            <label>Default environment<select name="environment" defaultValue="staging"><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option></select></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-actions"><Link className="button secondary" href="/projects">Cancel</Link><button className="button primary" disabled={busy}>{busy ? 'Creating…' : 'Create project'}</button></div>
          </form>
        </section>
        <aside className="helper-card">
          <span className="helper-icon">✦</span><h3>What happens next?</h3>
          <ol><li><b>Configure environments</b><span>Add Development, Staging or Production URLs and encrypted test secrets.</span></li><li><b>Connect a runner</b><span>Register the local machine that can access your website.</span></li><li><b>Discover and test</b><span>Inspect pages, review test cases and approve a test plan before execution.</span></li></ol>
          <p className="helper-note">Creating a project does not start a scan or execute browser actions.</p>
        </aside>
      </div>
    </>
  )
}
