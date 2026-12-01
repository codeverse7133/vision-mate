'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { apiRequest } from '@/lib/api'

type AppUser = {
  id: string
  email: string
  displayName: string
  workspaceId: string
  role: string
}

const navigation = [
  { label: 'Overview', href: '/', icon: '▦', section: 'WORKSPACE' },
  { label: 'Projects', href: '/projects', icon: '▰', section: 'WORKSPACE' },
  { label: 'Test cases', href: '/test-cases', icon: '☷', section: 'QUALITY' },
  { label: 'Test runs', href: '/test-runs', icon: '▶', section: 'QUALITY' },
  { label: 'Reports', href: '/reports', icon: '▥', section: 'QUALITY' },
  { label: 'Schedules', href: '/schedules', icon: '◷', section: 'AUTOMATION' },
  { label: 'Runners', href: '/runners', icon: '▤', section: 'AUTOMATION' },
  { label: 'Settings', href: '/settings', icon: '⚙', section: 'PREFERENCES' },
]

function isAuthRoute(pathname: string) {
  return pathname === '/login' || pathname === '/register'
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<AppUser | null>(null)
  const [apiState, setApiState] = useState<'checking' | 'online' | 'offline'>('checking')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')

  const current = useMemo(() => navigation.find((item) =>
    item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`),
  ), [pathname])

  useEffect(() => {
    if (isAuthRoute(pathname)) return
    let alive = true
    apiRequest<{ user: AppUser }>('/auth/me')
      .then((result) => {
        if (!alive) return
        setUser(result.user)
        setApiState('online')
      })
      .catch((error: unknown) => {
        if (!alive) return
        const message = error instanceof Error ? error.message : ''
        if (/unauthor|authentication|required|expired|session/i.test(message)) {
          router.replace('/login')
          return
        }
        setApiState('offline')
      })
    return () => { alive = false }
  }, [pathname, router])

  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } finally {
      router.replace('/login')
      router.refresh()
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = search.trim()
    window.location.assign(value ? `/projects?search=${encodeURIComponent(value)}` : '/projects')
    setMobileOpen(false)
  }

  if (isAuthRoute(pathname)) return <>{children}</>

  const sections = ['WORKSPACE', 'QUALITY', 'AUTOMATION', 'PREFERENCES']

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <Link className="brand" href="/" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">↗</span>
          <span>webpilot</span>
          <i />
        </Link>

        <div className="workspace-switcher">
          <span className="workspace-avatar">{user?.displayName?.slice(0, 1).toUpperCase() ?? 'W'}</span>
          <span className="workspace-copy">
            <b>My workspace</b>
            <small>{user?.role ? `${user.role} workspace` : 'Secure workspace'}</small>
          </span>
          <span className="workspace-chevron">⌄</span>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          {sections.map((section) => (
            <div className="nav-section" key={section}>
              <p className="nav-section-label">{section}</p>
              {navigation.filter((item) => item.section === section).map((item) => {
                const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`side-nav-link ${active ? 'active' : ''}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.label === 'Projects' && <span className="nav-arrow">›</span>}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="runner-promo">
            <span className="promo-icon">✦</span>
            <b>Run tests on your machine</b>
            <p>Keep browser execution close to your website and credentials.</p>
            <Link href="/runners">Configure local runner <span>→</span></Link>
          </div>
          <div className="profile-card">
            <span className="profile-avatar">{user?.displayName?.slice(0, 2).toUpperCase() ?? 'WP'}</span>
            <span className="profile-copy">
              <b>{user?.displayName ?? 'WebPilot account'}</b>
              <small>{user?.email ?? 'Checking session…'}</small>
            </span>
            <button className="profile-menu" onClick={() => void logout()} title="Sign out" aria-label="Sign out">↪</button>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-button" onClick={() => setMobileOpen((value) => !value)} aria-label="Toggle navigation">☰</button>
            <div className="breadcrumbs">
              <span>Workspace</span><b>›</b><strong>{current?.label ?? 'Project workspace'}</strong>
            </div>
          </div>
          <div className="top-actions">
            <form className="global-search" onSubmit={submitSearch}>
              <span>⌕</span>
              <input aria-label="Search projects" placeholder="Search projects…" value={search} onChange={(event) => setSearch(event.target.value)} />
              <kbd>↵</kbd>
            </form>
            <span className={`api-status ${apiState}`}><i />{apiState === 'checking' ? 'Checking API' : apiState === 'online' ? 'API connected' : 'API unavailable'}</span>
            <button className="top-avatar" title="Sign out" onClick={() => void logout()}>{user?.displayName?.slice(0, 2).toUpperCase() ?? 'WP'}</button>
          </div>
        </header>

        <main className="content" id="main-content">{children}</main>
      </div>
    </div>
  )
}
