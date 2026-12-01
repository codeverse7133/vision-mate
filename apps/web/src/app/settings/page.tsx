'use client'

import { useEffect, useState } from 'react'
import { apiRequest } from '@/lib/api'

type User = { id: string; email: string; displayName: string; workspaceId: string; role: string }

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    apiRequest<{ user: User }>('/auth/me').then((result) => { if (alive) setUser(result.user) }).catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Could not load account details.') })
    return () => { alive = false }
  }, [])
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1><p className="page-subtitle">Account and workspace information.</p></div></div>
      {error && <div className="notice error" role="alert">{error}</div>}
      <section className="section-card settings-card"><div className="section-heading"><div><h2>Account</h2><p>Your authenticated WebPilot identity</p></div></div>
        {user ? <dl className="detail-list"><div><dt>Display name</dt><dd>{user.displayName}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Workspace ID</dt><dd className="mono">{user.workspaceId}</dd></div><div><dt>Workspace role</dt><dd><span className="role-pill">{user.role}</span></dd></div></dl> : <div className="loading-state">Loading account…</div>}
        <p className="settings-note">Profile editing, workspace member management and permission configuration are not exposed by the current API yet.</p>
      </section>
    </>
  )
}
