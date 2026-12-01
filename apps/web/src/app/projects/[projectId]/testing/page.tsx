'use client'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { apiRequest, apiBase } from '@/lib/api'

type TestCase = {
  id: string
  name: string
  description: string | null
  steps: Record<string, unknown>[]
  status: string
}
type TestPlan = { id: string; name: string; status: string; testCaseIds: string[]; createdAt: string }
type Environment = { id: string; name: string; type: string; baseUrl: string; secretCount: number }
type Discovery = {
  id: string
  pageCount: number
  baseUrl: string
  data: { pages?: Array<{ url: string; title: string; forms?: unknown[]; buttons?: unknown[]; links?: unknown[] }> }
  createdAt: string
}
type Execution = {
  id: string
  status: string
  summary: { passed?: number; failed?: number; total?: number } | null
  createdAt: string
}
type Evidence = { id: string; filename: string; mimeType: string; sizeBytes: number }
const sample = JSON.stringify(
  [{ type: 'navigate', path: '/' }, { type: 'expectVisible', selector: 'body' }, { type: 'screenshot' }],
  null,
  2,
)
export default function ProjectTestingPage() {
  const params = useParams<{ projectId: string }>()
  const projectId = params.projectId
  const [cases, setCases] = useState<TestCase[]>([])
  const [plans, setPlans] = useState<TestPlan[]>([])
  const [envs, setEnvs] = useState<Environment[]>([])
  const [discoveries, setDiscoveries] = useState<Discovery[]>([])
  const [executions, setExecutions] = useState<Execution[]>([])
  const [evidence, setEvidence] = useState<Record<string, Evidence[]>>({})
  const [selectedCases, setSelectedCases] = useState<string[]>([])
  const [selectedEnv, setSelectedEnv] = useState('')
  const [caseName, setCaseName] = useState('Smoke test')
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null)
  const [stepsText, setStepsText] = useState(sample)
  const [planName, setPlanName] = useState('Regression plan')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try {
      const [c, p, e, d, x] = await Promise.all([
        apiRequest<TestCase[]>(`/projects/${projectId}/test-cases`),
        apiRequest<TestPlan[]>(`/projects/${projectId}/test-plans`),
        apiRequest<Environment[]>(`/projects/${projectId}/environments`),
        apiRequest<Discovery[]>(`/projects/${projectId}/discovery`),
        apiRequest<Execution[]>(`/projects/${projectId}/executions`),
      ])
      setCases(c)
      setPlans(p)
      setEnvs(e)
      setDiscoveries(d)
      setExecutions(x)
      setSelectedEnv((current) => current || e[0]?.id || '')
      const ids = x.filter((item) => item.status === 'passed' || item.status === 'failed').slice(0, 10)
      const nextEvidence: Record<string, Evidence[]> = {}
      await Promise.all(
        ids.map(async (item) => {
          try {
            nextEvidence[item.id] = await apiRequest<Evidence[]>(`/executions/${item.id}/evidence`)
          } catch {
            nextEvidence[item.id] = []
          }
        }),
      )
      setEvidence(nextEvidence)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load project testing data')
    }
  }, [projectId])
  useEffect(() => {
    void load()
  }, [load])
  useEffect(() => {
    const timer = setInterval(() => {
      void load()
    }, 8000)
    return () => clearInterval(timer)
  }, [load])
  async function action(fn: () => Promise<unknown>, success: string) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await fn()
      setMessage(success)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed')
    } finally {
      setBusy(false)
    }
  }
  async function startDiscovery() {
    await action(
      () => apiRequest(`/projects/${projectId}/discovery`, { method: 'POST', body: JSON.stringify({ maxPages: 10 }) }),
      'Discovery queued. Keep a runner online; this page refreshes automatically.',
    )
  }
  async function createCase() {
    let steps: unknown
    try {
      steps = JSON.parse(stepsText)
    } catch {
      setError('Steps must be valid JSON.')
      return
    }
    console.log('Parsing steps text:', steps)
    console.log('Type of steps:', typeof steps)
    console.log('Is array:', Array.isArray(steps))
    console.log(JSON.stringify({ name: caseName, steps }))
    await action(
      async () => {
        await apiRequest(editingCaseId ? `/test-cases/${editingCaseId}` : `/projects/${projectId}/test-cases`, {
          method: editingCaseId ? 'PATCH' : 'POST',
          body: JSON.stringify({ name: caseName, steps }),
        })
        setEditingCaseId(null)
        setCaseName('Smoke test')
        setStepsText(sample)
      },
      editingCaseId ? 'Draft test case updated.' : 'Draft test case created.',
    )
  }
  function editCase(testCase: TestCase) {
    setEditingCaseId(testCase.id)
    setCaseName(testCase.name)
    setStepsText(JSON.stringify(testCase.steps, null, 2))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  async function createPlan() {
    await action(async () => {
      const plan = await apiRequest<TestPlan>(`/projects/${projectId}/test-plans`, {
        method: 'POST',
        body: JSON.stringify({ name: planName, testCaseIds: selectedCases }),
      })
      return plan
    }, 'Draft test plan created. Submit it for human approval.')
  }
  async function startExecution(planId: string) {
    if (!selectedEnv) {
      setError('Create an environment before running a test plan.')
      return
    }
    await action(
      () =>
        apiRequest(`/test-plans/${planId}/executions`, {
          method: 'POST',
          body: JSON.stringify({ environmentId: selectedEnv }),
        }),
      'Execution queued. Keep a runner online to process it.',
    )
  }
  return (
    <div className="project-testing-page">
      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">DISCOVERY · TEST DESIGN · EXECUTION</p>
          <h2>Website testing</h2>
          <p className="page-subtitle">
            Discover the website, create deterministic test cases, get human approval, then execute them on a registered
            Playwright runner.
          </p>
        </div>
        <button className="button secondary" onClick={() => void load()}>
          ↻ Refresh data
        </button>
      </div>
      {error && <p className="phase-alert error">{error}</p>}
      {message && <p className="phase-alert success">{message}</p>}
      <nav className="testing-step-nav" aria-label="Testing workflow">
        <a href="#discovery">01 Discovery</a>
        <a href="#test-builder">02 Test cases</a>
        <a href="#approval">03 Approval</a>
        <a href="#execution">04 Executions</a>
      </nav>
      <section id="discovery" className="phase-card">
        <div className="phase-section-heading">
          <div>
            <h2>1. Website discovery</h2>
            <p>
              Runner crawls same-origin pages and records forms, buttons, and links.{' '}
              <a href="/runners">Manage runners</a>
            </p>
          </div>
          <button className="button primary" disabled={busy} onClick={() => void startDiscovery()}>
            Start discovery
          </button>
        </div>
        {discoveries.length ? (
          discoveries.slice(0, 3).map((d) => (
            <div className="discovery-item" key={d.id}>
              <b>{d.pageCount} pages discovered</b>
              <span>
                {d.baseUrl} · {new Date(d.createdAt).toLocaleString()}
              </span>
              <div className="discovery-pages">
                {(d.data.pages ?? []).map((p, i) => (
                  <details key={`${d.id}-${i}`}>
                    <summary>{p.title || p.url}</summary>
                    <small>{p.url}</small>
                    <p>
                      {p.forms?.length ?? 0} forms · {p.buttons?.length ?? 0} buttons · {p.links?.length ?? 0} links
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="phase-muted">
            No discovery snapshots yet. Start a discovery job after registering and starting a runner.
          </p>
        )}
      </section>
      <section id="test-builder" className="phase-card">
        <div className="phase-section-heading">
          <div>
            <h2>2. Test case builder</h2>
            <p>
              Create or generate editable drafts using the supported WebPilot DSL. Arbitrary JavaScript execution is
              intentionally not supported.
            </p>
          </div>
          <button
            className="button secondary"
            disabled={busy || !discoveries.length}
            onClick={() =>
              void action(
                () => apiRequest(`/projects/${projectId}/test-cases/suggest`, { method: 'POST' }),
                'Discovery-based smoke-test drafts generated. Review them before approval.',
              )
            }
          >
            Generate smoke-test drafts
          </button>
        </div>
        <div className="phase-form">
          <label>
            Test case name
            <input value={caseName} onChange={(e) => setCaseName(e.target.value)} />
          </label>
          <label>
            Steps JSON
            <textarea
              rows={9}
              value={stepsText}
              onChange={(e) => {
                console.log('Updating steps text:', e.target.value)
                setStepsText(e.target.value)
              }}
              spellCheck={false}
            />
          </label>
          <div className="phase-inline-actions">
            <button className="button primary" disabled={busy} onClick={() => void createCase()}>
              {editingCaseId ? 'Save draft case' : 'Create draft case'}
            </button>
            {editingCaseId && (
              <button
                className="button secondary"
                onClick={() => {
                  setEditingCaseId(null)
                  setCaseName('Smoke test')
                  setStepsText(sample)
                }}
              >
                Cancel edit
              </button>
            )}
          </div>
        </div>
        <div className="phase-list">
          {cases.map((c) => (
            <div className="phase-list-row" key={c.id}>
              <div>
                <b>{c.name}</b>
                <small>
                  {c.steps.length} steps · {c.status}
                </small>
              </div>
              {c.status === 'draft' && (
                <div className="phase-inline-actions">
                  <button className="button secondary" onClick={() => editCase(c)}>
                    Edit
                  </button>
                  <button
                    className="button secondary"
                    disabled={busy}
                    onClick={() =>
                      void action(
                        () => apiRequest(`/test-cases/${c.id}/approve`, { method: 'POST' }),
                        'Test case approved.',
                      )
                    }
                  >
                    Approve case
                  </button>
                  <button
                    className="button danger"
                    disabled={busy}
                    onClick={() =>
                      void action(
                        () => apiRequest(`/test-cases/${c.id}`, { method: 'DELETE' }),
                        'Draft test case archived.',
                      )
                    }
                  >
                    Archive
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      <section id="approval" className="phase-card">
        <h2>3. Test plan & human approval</h2>
        <p>Only approved test cases can be added to a plan.</p>
        <label className="phase-label">
          Plan name
          <input value={planName} onChange={(e) => setPlanName(e.target.value)} />
        </label>
        <div className="phase-checks">
          {cases
            .filter((c) => c.status === 'approved')
            .map((c) => (
              <label key={c.id}>
                <input
                  type="checkbox"
                  checked={selectedCases.includes(c.id)}
                  onChange={(e) =>
                    setSelectedCases((old) => (e.target.checked ? [...old, c.id] : old.filter((id) => id !== c.id)))
                  }
                />
                {c.name}
              </label>
            ))}
        </div>
        <button
          className="button primary"
          disabled={busy || selectedCases.length === 0}
          onClick={() => void createPlan()}
        >
          Create test plan
        </button>
        <div className="phase-list">
          {plans.map((p) => (
            <div className="phase-list-row" key={p.id}>
              <div>
                <b>{p.name}</b>
                <small>
                  {p.testCaseIds.length} cases · {p.status}
                </small>
              </div>
              <div className="phase-inline-actions">
                {(p.status === 'draft' || p.status === 'rejected') && (
                  <button
                    className="button secondary"
                    disabled={busy}
                    onClick={() =>
                      void action(
                        () => apiRequest(`/test-plans/${p.id}/submit`, { method: 'POST' }),
                        'Plan submitted for approval.',
                      )
                    }
                  >
                    Submit
                  </button>
                )}
                {p.status === 'submitted' && (
                  <>
                    <button
                      className="button secondary"
                      disabled={busy}
                      onClick={() =>
                        void action(
                          () => apiRequest(`/test-plans/${p.id}/approve`, { method: 'POST' }),
                          'Plan approved.',
                        )
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="button danger"
                      disabled={busy}
                      onClick={() =>
                        void action(
                          () => apiRequest(`/test-plans/${p.id}/reject`, { method: 'POST' }),
                          'Plan rejected.',
                        )
                      }
                    >
                      Reject
                    </button>
                  </>
                )}
                {p.status === 'approved' && (
                  <button
                    className="button primary"
                    disabled={busy || !envs.length}
                    onClick={() => void startExecution(p.id)}
                  >
                    Run plan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <label className="phase-label">
          Execution environment
          <select value={selectedEnv} onChange={(e) => setSelectedEnv(e.target.value)}>
            <option value="">Select environment</option>
            {envs.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {e.baseUrl}
              </option>
            ))}
          </select>
        </label>
        {!envs.length && (
          <p className="phase-muted">
            No environments configured. <a href={`/projects/${projectId}/environments`}>Create an environment</a> first.
          </p>
        )}
      </section>
      <section id="execution" className="phase-card">
        <div className="phase-section-heading">
          <div>
            <h2>4. Execution history & evidence</h2>
            <p>Results are recorded by the API after the runner completes the job.</p>
          </div>
          <button className="button secondary" onClick={() => void load()}>
            Refresh
          </button>
        </div>
        {executions.length ? (
          executions.map((x) => (
            <div className="execution-row" key={x.id}>
              <div>
                <b>{x.status.toUpperCase()}</b>
                <small>
                  {x.id} · {new Date(x.createdAt).toLocaleString()}
                </small>
              </div>
              <span>
                {x.summary?.passed ?? 0} passed / {x.summary?.failed ?? 0} failed
              </span>
              <div className="evidence-links">
                {(evidence[x.id] ?? []).map((item) => (
                  <a
                    key={item.id}
                    href={`${apiBase}/executions/${x.id}/evidence/${item.id}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.filename}
                  </a>
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="phase-muted">No test executions yet.</p>
        )}
      </section>
    </div>
  )
}
