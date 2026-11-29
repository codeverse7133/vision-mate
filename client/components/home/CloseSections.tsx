import { Link } from "react-router-dom";
import { ArrowRight, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHead, container } from "./SectionHead";

const hosting = [
  { c: "Frontend", p: "Cloudflare Pages", n: "Static hosting" },
  { c: "API", p: "Render Free", n: "Sleeps after 15 min idle" },
  { c: "Database", p: "Supabase Free", n: "500 MB, may pause when inactive" },
  { c: "Evidence storage", p: "Supabase Storage", n: "1 GB file storage" },
  { c: "CI/CD", p: "GitHub Actions", n: "Build, test and deploy" },
  { c: "Browser execution", p: "Local runner", n: "No cloud compute used" },
];

export function FreeDeploy() {
  return (
    <section className="bg-secondary/50">
      <div
        className={cn(container, "grid gap-12 py-24 lg:grid-cols-[1fr_1.2fr]")}
      >
        <div>
          <SectionHead
            eyebrow="Free deployment"
            title="$0/month, honestly scoped"
            body="Free hosting is a demo and hobby target, not an SLA. Browser execution is the costly part, so it defaults to your own machine. Re-check provider quotas at deploy time."
          />
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm">
            <Bot className="size-4 text-primary" /> No paid API or AI key
            required
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {hosting.map((h) => (
              <li
                key={h.c}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 sm:grid-cols-[9rem_1fr_auto]"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  {h.c}
                </span>
                <span className="text-right text-sm font-semibold sm:text-left">
                  {h.p}
                </span>
                <span className="col-span-2 text-xs text-muted-foreground sm:col-span-1 sm:text-right">
                  {h.n}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const phases: { n: number; t: string; d: string; s?: string; key?: boolean }[] =
  [
    { n: 0, t: "Project foundation", d: "2–3 days", s: "ready" },
    { n: 1, t: "Identity & workspace", d: "4–6 days", s: "next" },
    { n: 2, t: "Projects & environments", d: "3–5 days" },
    { n: 3, t: "Browser automation", d: "5–7 days", key: true },
    { n: 4, t: "Discovery & builder", d: "5–7 days" },
    { n: 5, t: "Test management", d: "4–6 days" },
    { n: 6, t: "Orchestration & evidence", d: "6–8 days", key: true },
    { n: 7, t: "Reporting & advanced", d: "5–7 days" },
    { n: 8, t: "AI, scheduling, integrations", d: "5–8 days" },
    { n: 9, t: "Production readiness", d: "5–7 days", s: "release" },
  ];

export function RoadmapPreview() {
  return (
    <section className={cn(container, "py-24")}>
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHead
          eyebrow="Roadmap"
          title="Ten phases to v1.0"
          body="Each phase ships code, tests and acceptance criteria before the next begins. Roughly 44–64 working days for one developer."
        />
        <Button variant="outline" asChild className="shrink-0 bg-card">
          <Link to="/roadmap">
            Full roadmap <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
      <ol className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {phases.map((p) => (
          <li
            key={p.n}
            className={cn(
              "rounded-xl border bg-card p-4",
              p.s === "ready" ? "border-primary/50 bg-accent" : "border-border",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-muted-foreground">
                Phase {p.n}
              </span>
              {p.s && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                    p.s === "ready" && "bg-primary text-primary-foreground",
                    p.s === "next" && "bg-secondary text-foreground",
                    p.s === "release" && "bg-ink text-signal",
                  )}
                >
                  {p.s}
                </span>
              )}
              {p.key && (
                <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-warning">
                  Critical
                </span>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold leading-snug">{p.t}</p>
            <p className="mt-1 text-xs text-muted-foreground">{p.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className={cn(container, "pb-24")}>
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-16 text-center text-ink-foreground sm:px-12">
        <div className="bg-grid-dark absolute inset-0" />
        <div className="absolute left-1/2 top-0 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal/25 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-balance text-3xl font-bold sm:text-4xl">
            Test the sites you own, without writing a single script
          </h2>
          <p className="mt-4 text-ink-foreground/65">
            Create a project, approve a plan, and get evidence-backed results
            in minutes.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-12 bg-signal px-6 text-base text-ink hover:bg-signal/90"
              asChild
            >
              <Link to="/dashboard">
                Open the dashboard <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 border-white/20 bg-transparent px-6 text-base text-ink-foreground hover:bg-white/10 hover:text-ink-foreground"
              asChild
            >
              <Link to="/docs">Read the docs</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
