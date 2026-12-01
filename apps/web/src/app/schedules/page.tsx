import Link from 'next/link'

export default function SchedulesPage() {
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">AUTOMATION / SCHEDULES</p><h1>Schedules</h1><p className="page-subtitle">Plan recurring browser test runs for your projects.</p></div></div>
      <section className="section-card feature-placeholder">
        <span className="placeholder-icon">◷</span>
        <p className="eyebrow">NOT AVAILABLE IN THIS RELEASE</p>
        <h2>Scheduled execution is not connected yet</h2>
        <p>The current NestJS API supports manual test-plan execution through an online runner. Schedule persistence, timezone handling and recurring job creation have not been implemented, so this page does not show simulated schedules.</p>
        <Link className="button primary" href="/projects">Browse projects</Link>
      </section>
    </>
  )
}
