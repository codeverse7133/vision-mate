import { useState } from "react";
import { toast } from "sonner";
import {
  Activity,
  Camera,
  Check,
  CircleDashed,
  Clock,
  FileJson,
  FileText,
  Globe,
  Laptop,
  Pencil,
  Play,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type RunStatus = "PASSED" | "FAILED" | "RUNNING" | "CANCELLED";
type StepStatus = "PASSED" | "FAILED" | "SKIPPED";

interface Run {
  id: string;
  suite: string;
  env: string;
  status: RunStatus;
  trigger: "MANUAL" | "SCHEDULED" | "CI";
  passed: number;
  total: number;
  duration: string;
  when: string;
  steps: { type: string; detail: string; ms: number; status: StepStatus; error?: string }[];
}

const loginSteps: Run["steps"] = [
  { type: "navigate", detail: "/login", ms: 412, status: "PASSED" },
  { type: "fill", detail: "textbox “Email” ← {{TEST_EMAIL}}", ms: 96, status: "PASSED" },
  { type: "fill", detail: "textbox “Password” ← ••••••••", ms: 88, status: "PASSED" },
  { type: "click", detail: "button “Sign in”", ms: 241, status: "PASSED" },
  { type: "assert_url", detail: "contains /dashboard", ms: 318, status: "PASSED" },
];

const runs: Run[] = [
  {
    id: "run_8f21",
    suite: "Checkout smoke suite",
    env: "Testing",
    status: "FAILED",
    trigger: "MANUAL",
    passed: 3,
    total: 4,
    duration: "48s",
    when: "12 min ago",
    steps: [
      { type: "navigate", detail: "/login", ms: 402, status: "PASSED" },
      { type: "fill", detail: "textbox “Email” ← {{TEST_EMAIL}}", ms: 91, status: "PASSED" },
      { type: "fill", detail: "textbox “Password” ← ••••••••", ms: 84, status: "PASSED" },
      { type: "click", detail: "button “Sign in”", ms: 233, status: "PASSED" },
      {
        type: "assert_url",
        detail: "contains /dashboard",
        ms: 1204,
        status: "FAILED",
        error: "Expected URL to contain “/dashboard”, received “/login?error=1”.",
      },
      { type: "click", detail: "link “Cart”", ms: 0, status: "SKIPPED" },
    ],
  },
  {
    id: "run_8f1c",
    suite: "Login flow",
    env: "Testing",
    status: "PASSED",
    trigger: "SCHEDULED",
    passed: 1,
    total: 1,
    duration: "6s",
    when: "2 h ago",
    steps: loginSteps,
  },
  {
    id: "run_8ee0",
    suite: "Full regression",
    env: "Staging",
    status: "PASSED",
    trigger: "CI",
    passed: 12,
    total: 12,
    duration: "2m 14s",
    when: "Yesterday",
    steps: loginSteps,
  },
  {
    id: "run_8e9a",
    suite: "Search & navigation",
    env: "Testing",
    status: "CANCELLED",
    trigger: "MANUAL",
    passed: 1,
    total: 3,
    duration: "9s",
    when: "Yesterday",
    steps: loginSteps.slice(0, 3),
  },
  {
    id: "run_8e41",
    suite: "Login flow",
    env: "Testing",
    status: "PASSED",
    trigger: "SCHEDULED",
    passed: 1,
    total: 1,
    duration: "5s",
    when: "2 days ago",
    steps: loginSteps,
  },
];

const trend = [92, 88, 100, 75, 94, 100, 96, 83, 100, 91, 100, 88];

const planSteps = [
  "Open /register",
  "Fill “Full name”, “Email”, “Password”",
  "Click “Create account”",
  "Assert text “Check your inbox” is visible",
];

const statusStyle: Record<RunStatus, string> = {
  PASSED: "bg-success/12 text-success",
  FAILED: "bg-destructive/12 text-destructive",
  RUNNING: "bg-primary/12 text-primary",
  CANCELLED: "bg-muted text-muted-foreground",
};

function StatusPill({ status }: { status: RunStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        statusStyle[status],
      )}
    >
      {status}
    </span>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-sm font-medium">{label}</span>
        <Icon className="size-4" />
      </div>
      <p className="mt-3 font-display text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function PlanApproval() {
  const [state, setState] = useState<"pending" | "approved" | "rejected">(
    "pending",
  );

  return (
    <div
      className={cn(
        "rounded-2xl border p-5 sm:p-6",
        state === "pending" && "border-warning/50 bg-warning/5",
        state === "approved" && "border-success/40 bg-success/5",
        state === "rejected" && "border-border bg-card",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className={cn(
                "size-5",
                state === "pending" && "text-warning",
                state === "approved" && "text-success",
                state === "rejected" && "text-muted-foreground",
              )}
            />
            <h2 className="font-sans text-base font-semibold">
              Suggested plan: Registration flow
            </h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Found on /register by discovery #4 · 1 form, 3 inputs, 1 button.
            Submitting this form creates an account, so it needs your approval.
          </p>
        </div>
        <span className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border">
          {state === "pending"
            ? "Awaiting approval"
            : state === "approved"
              ? "Approved · v1"
              : "Rejected"}
        </span>
      </div>

      <ol className="mt-5 space-y-2">
        {planSteps.map((s, i) => (
          <li
            key={s}
            className="flex items-center gap-3 rounded-lg bg-card px-3 py-2.5 text-sm ring-1 ring-border"
          >
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-secondary font-mono text-[11px]">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap gap-2">
        {state === "pending" ? (
          <>
            <Button
              onClick={() => {
                setState("approved");
                toast.success("Plan approved. It can now be run.");
              }}
            >
              <Check className="size-4" /> Approve plan
            </Button>
            <Button
              variant="outline"
              className="bg-card"
              onClick={() => toast("Visual editor arrives in Phase 4.")}
            >
              <Pencil className="size-4" /> Edit steps
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setState("rejected");
                toast("Plan rejected.");
              }}
            >
              <X className="size-4" /> Reject
            </Button>
          </>
        ) : (
          <Button
            variant="outline"
            className="bg-card"
            onClick={() => setState("pending")}
          >
            <RotateCcw className="size-4" /> Reopen review
          </Button>
        )}
      </div>
    </div>
  );
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "PASSED")
    return <Check className="size-4 text-success" aria-label="Passed" />;
  if (status === "FAILED")
    return <X className="size-4 text-destructive" aria-label="Failed" />;
  return (
    <SkipForward className="size-4 text-muted-foreground" aria-label="Skipped" />
  );
}

function RunDetail({ run }: { run: Run }) {
  const failed = run.steps.find((s) => s.status === "FAILED");
  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base font-semibold">{run.suite}</h2>
            <StatusPill status={run.status} />
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {run.id} · {run.env} · {run.duration}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => toast("HTML report export arrives in Phase 7.")}
          >
            <FileText className="size-4" /> HTML
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => toast("JSON report export arrives in Phase 7.")}
          >
            <FileJson className="size-4" /> JSON
          </Button>
          {run.status === "FAILED" && (
            <Button
              size="sm"
              onClick={() => toast.success("Retry queued for failed cases.")}
            >
              <RotateCcw className="size-4" /> Retry failed
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.4fr_1fr]">
        <ul className="divide-y divide-border">
          {run.steps.map((s, i) => (
            <li key={i} className="px-5 py-3">
              <div className="flex items-center gap-3">
                <StepIcon status={s.status} />
                <span className="w-24 shrink-0 font-mono text-xs font-medium">
                  {s.type}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                  {s.detail}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {s.status === "SKIPPED" ? "–" : `${s.ms}ms`}
                </span>
              </div>
              {s.error && (
                <p className="ml-7 mt-2 rounded-md bg-destructive/8 px-3 py-2 text-xs text-destructive">
                  {s.error}
                </p>
              )}
            </li>
          ))}
        </ul>

        <div className="border-t border-border p-5 lg:border-l lg:border-t-0">
          <p className="text-sm font-semibold">Evidence</p>
          {failed ? (
            <div className="mt-3 space-y-3">
              <div className="overflow-hidden rounded-lg border border-border">
                <div className="flex items-center gap-1.5 border-b border-border bg-secondary px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
                  <Globe className="size-3" /> /login?error=1
                </div>
                <div className="space-y-2 bg-background p-4">
                  <div className="h-2.5 w-1/3 rounded bg-secondary" />
                  <div className="h-8 rounded border border-border bg-card" />
                  <div className="h-8 rounded border border-destructive/50 bg-card" />
                  <div className="h-2 w-2/3 rounded bg-destructive/30" />
                  <div className="h-8 rounded bg-primary/70" />
                </div>
              </div>
              <ul className="space-y-1.5 text-sm">
                <li className="flex items-center gap-2 text-muted-foreground">
                  <Camera className="size-4" /> failure-step-5.png · 84 KB
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  <Activity className="size-4" /> trace.zip · 1.2 MB
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  <FileText className="size-4" /> console.log · 3 KB
                </li>
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No failures. Screenshots and traces are captured automatically
              when a step fails.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [env, setEnv] = useState("testing");
  const [selected, setSelected] = useState(runs[0].id);
  const run = runs.find((r) => r.id === selected) ?? runs[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            Acme workspace / Projects
          </p>
          <h1 className="mt-1 text-3xl font-bold">My E-commerce</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Globe className="size-3.5" /> https://shop.example.com
            <span className="mx-1">·</span>
            <ShieldCheck className="size-3.5 text-success" /> Ownership
            confirmed
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={env} onValueChange={setEnv}>
            <SelectTrigger className="w-40 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="testing">Testing</SelectItem>
              <SelectItem value="staging">Staging</SelectItem>
              <SelectItem value="local">Local (runner)</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={() =>
              toast.success(`Run queued on ${env} for the local runner.`)
            }
          >
            <Play className="size-4" /> Run suite
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={TrendingUp} label="Pass rate" value="92%" hint="Last 30 days" />
        <Stat icon={Activity} label="Total runs" value="148" hint="+12 this week" />
        <Stat icon={Clock} label="Avg duration" value="38s" hint="Per suite run" />
        <Stat icon={CircleDashed} label="Flaky tests" value="2" hint="Review recommended" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <PlanApproval />

          <div className="rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border p-5">
              <h2 className="font-sans text-base font-semibold">Run history</h2>
              <span className="text-xs text-muted-foreground">
                Select a run for details
              </span>
            </div>
            <ul className="divide-y divide-border">
              {runs.map((r) => (
                <li key={r.id}>
                  <button
                    onClick={() => setSelected(r.id)}
                    className={cn(
                      "flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-secondary/60",
                      r.id === selected && "bg-accent/70",
                    )}
                  >
                    <StatusPill status={r.status} />
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block truncate text-sm font-medium">
                        {r.suite}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {r.env} · {r.trigger.toLowerCase()} · {r.when}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {r.passed}/{r.total} passed
                    </span>
                    <span className="w-14 text-right font-mono text-xs text-muted-foreground">
                      {r.duration}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-sans text-base font-semibold">Pass rate trend</h2>
            <p className="text-xs text-muted-foreground">Last 12 runs</p>
            <div className="mt-5 flex h-32 items-end gap-1.5">
              {trend.map((v, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-primary/80 transition-colors hover:bg-primary"
                  style={{ height: `${v}%` }}
                  title={`${v}%`}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold">Runner</h2>
              <span className="flex items-center gap-1.5 text-xs font-medium text-success">
                <span className="size-2 rounded-full bg-success" /> Online
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-ink text-signal">
                <Laptop className="size-5" />
              </span>
              <div>
                <p className="text-sm font-medium">linh-macbook</p>
                <p className="font-mono text-xs text-muted-foreground">
                  Chromium · 1 concurrent job
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Last heartbeat</dt>
                <dd className="font-mono text-xs">4s ago</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Local-target mode</dt>
                <dd className="font-mono text-xs">Enabled</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Queue</dt>
                <dd className="font-mono text-xs">0 pending</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <div className="mt-6">
        <RunDetail run={run} />
      </div>
    </div>
  );
}
