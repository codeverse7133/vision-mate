import { ArrowRight, Cloud, Database, FileCode2, Globe2, KeyRound, Laptop, LockKeyhole, Braces, Network, ServerCog, ShieldAlert, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHead, container } from "./SectionHead";

const dsl = `{
  "version": 1,
  "name": "Login test",
  "steps": [
    { "type": "navigate", "url": "/login" },
    {
      "type": "fill",
      "target": { "role": "textbox", "name": "Email" },
      "value": {
        "type": "environment_variable",
        "name": "TEST_EMAIL"
      }
    },
    {
      "type": "click",
      "target": { "role": "button", "name": "Sign in" }
    },
    { "type": "assert_url", "contains": "/dashboard" }
  ]
}`;

export function DslSection() {
  const points: { icon: LucideIcon; t: string; b: string }[] = [
    { icon: Braces, t: "Typed and validated", b: "Every step is checked against a versioned schema before it can run." },
    { icon: LockKeyhole, t: "No arbitrary JavaScript", b: "Cloud workers only accept validated DSL, never user scripts." },
    { icon: KeyRound, t: "Masked secret references", b: "Plans reference variables. Runners receive only the credentials a case needs." },
    { icon: FileCode2, t: "Versioned and reproducible", b: "Each approved version is checksummed so old runs can be replayed." },
  ];
  return (
    <section className={cn(container, "py-24")}>
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <SectionHead
            eyebrow="Typed Test DSL"
            title="Readable test plans, safe to execute"
            body="Tests are data, not code. Accessible role-based locators make plans resilient, reviewable and easy to edit visually."
          />
          <ul className="mt-10 grid gap-6 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p.t}>
                <span className="grid size-9 place-items-center rounded-lg bg-accent text-primary">
                  <p.icon className="size-[18px]" />
                </span>
                <h3 className="mt-3 font-sans text-base font-semibold">
                  {p.t}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {p.b}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="font-mono text-xs text-ink-foreground/60">
              login.test.json
            </span>
            <span className="rounded-full bg-signal/15 px-2 py-0.5 text-[11px] font-medium text-signal">
              v3 · approved
            </span>
          </div>
          <pre className="p-5 text-[12.5px] leading-relaxed text-ink-foreground/85 sm:text-sm">
            <code className="font-mono">{dsl}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}

export function Architecture() {
  const nodes: { icon: LucideIcon; t: string; b: string }[] = [
    { icon: Globe2, t: "Dashboard", b: "Projects, plans, runs and reports" },
    { icon: ServerCog, t: "API", b: "Modular monolith with RBAC and audit logs" },
    { icon: Database, t: "PostgreSQL queue", b: "Atomic claim with lease expiry" },
  ];
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="relative overflow-hidden">
        <div className="bg-grid-dark absolute inset-0" />
        <div className={cn(container, "relative py-24")}>
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-signal">
              Hybrid architecture
            </p>
            <h2 className="mt-3 text-balance text-3xl font-bold sm:text-4xl">
              Cloud control plane. Runners wherever your site lives.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-foreground/65">
              The same test logic runs on your laptop or a cloud worker. The
              local runner connects out over HTTPS, so you never open an
              inbound port, and it can reach localhost and private staging.
            </p>
          </div>

          <div className="mt-14 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {nodes.map((n, i) => (
              <div key={n.t} className="contents">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <n.icon className="size-6 text-signal" />
                  <h3 className="mt-4 font-sans text-base font-semibold">
                    {n.t}
                  </h3>
                  <p className="mt-1 text-sm text-ink-foreground/60">{n.b}</p>
                </div>
                {i < nodes.length - 1 && (
                  <div className="flex items-center justify-center text-signal/60">
                    <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-signal/30 bg-signal/10 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Laptop className="size-6 text-signal" />
                <h3 className="font-sans text-lg font-semibold">
                  Local runner
                </h3>
                <span className="rounded-full bg-signal px-2 py-0.5 text-[11px] font-semibold text-ink">
                  Default
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-ink-foreground/70">
                <li>Windows, Linux and macOS Node.js CLI</li>
                <li>Reaches localhost and private dev environments</li>
                <li>Polls and leases jobs, no inbound ports</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <Cloud className="size-6 text-ink-foreground/80" />
                <h3 className="font-sans text-lg font-semibold">
                  Cloud runner adapter
                </h3>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-ink-foreground/70">
                  Optional
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-ink-foreground/70">
                <li>Isolated Chromium with timeout and memory caps</li>
                <li>Validated DSL only, public targets only</li>
                <li>Can use GitHub Actions for limited CI workloads</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Security() {
  const items: { icon: LucideIcon; t: string; b: string }[] = [
    { icon: Network, t: "SSRF protection", b: "URLs are validated after DNS resolution. Private, loopback, link-local and metadata IPs are blocked on cloud runners." },
    { icon: KeyRound, t: "Encrypted secrets", b: "Secrets are encrypted at rest, never returned by the API, and redacted from logs and reports." },
    { icon: ShieldCheck, t: "Workspace isolation", b: "Owner, Admin, Editor and Viewer roles with project-level checks to block cross-tenant access." },
    { icon: ServerCog, t: "Runner trust", b: "Short-lived execution tokens, heartbeats and instant revocation, separate from dashboard sessions." },
    { icon: LockKeyhole, t: "Argon2id + cookies", b: "HttpOnly cookie sessions, refresh rotation and CSRF protection for mutations." },
    { icon: ShieldAlert, t: "Safety boundaries", b: "No CAPTCHA or MFA bypass, no stress tests, no real payments, no unapproved destructive actions." },
  ];
  return (
    <section className={cn(container, "py-24")}>
      <SectionHead
        eyebrow="Security first"
        title="Built so it can’t become an SSRF tool"
        body="Letting a platform open any URL is risky. WebPilot treats authorization, network egress and secrets as core features."
      />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <div
            key={i.t}
            className="rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
              <i.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-sans text-base font-semibold">{i.t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {i.b}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
