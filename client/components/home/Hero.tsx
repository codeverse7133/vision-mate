import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Globe,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const steps = [
  { label: "navigate  /login", ms: 412, ok: true },
  { label: "fill  textbox “Email”  ← {{TEST_EMAIL}}", ms: 96, ok: true },
  { label: "fill  textbox “Password”  ← ••••••••", ms: 88, ok: true },
  { label: "click  button “Sign in”", ms: 241, ok: true },
  { label: "assert_url  contains /dashboard", ms: 1204, ok: false },
];

function RunConsole() {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setShown((n) => (n >= steps.length + 3 ? 0 : n + 1)),
      900,
    );
    return () => clearInterval(t);
  }, []);

  const done = shown >= steps.length;

  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-signal/25 via-transparent to-warning/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-ink text-ink-foreground shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
            <span className="size-2.5 rounded-full bg-white/20" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 font-mono text-xs text-ink-foreground/70">
            <Globe className="size-3 shrink-0" />
            <span className="truncate">shop.example.com</span>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 text-xs text-signal">
            <span className="size-2 animate-pulse-ring rounded-full bg-signal" />
            Local runner
          </span>
        </div>

        <div className="space-y-1 p-4 font-mono text-[13px]">
          <div className="mb-3 flex items-center justify-between gap-3 font-sans">
            <div>
              <p className="text-sm font-semibold">Login flow · v3</p>
              <p className="text-xs text-ink-foreground/50">
                Approved by Linh · Testing env
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium",
                done
                  ? "bg-destructive/20 text-red-300"
                  : "bg-signal/15 text-signal",
              )}
            >
              {done ? "FAILED" : "RUNNING"}
            </span>
          </div>

          {steps.map((s, i) => {
            const visible = i < shown;
            const running = i === shown;
            return (
              <div
                key={s.label}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-300",
                  visible
                    ? "bg-white/5 opacity-100"
                    : running
                      ? "bg-white/[0.03] opacity-100"
                      : "opacity-30",
                )}
              >
                <span className="grid size-5 shrink-0 place-items-center">
                  {visible ? (
                    s.ok ? (
                      <Check className="size-4 text-signal" />
                    ) : (
                      <X className="size-4 text-red-400" />
                    )
                  ) : running ? (
                    <Loader2 className="size-4 animate-spin text-ink-foreground/70" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-white/30" />
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate">{s.label}</span>
                <span className="text-xs text-ink-foreground/40">
                  {visible ? `${s.ms}ms` : ""}
                </span>
              </div>
            );
          })}

          <div
            className={cn(
              "mt-3 rounded-lg border border-red-400/30 bg-red-500/10 p-3 font-sans transition-all duration-500",
              done ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
            )}
          >
            <p className="text-xs font-semibold text-red-300">
              Evidence captured
            </p>
            <p className="mt-1 text-xs text-ink-foreground/60">
              Expected URL to contain “/dashboard”, received “/login?error=1”.
              Screenshot, trace and logs saved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8 lg:pb-28">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
              HYBRID
            </span>
            Cloud dashboard + local runner
          </span>
          <h1 className="mt-6 text-balance text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
            Point it at a URL.
            <br />
            Approve the plan.
            <br />
            <span className="text-primary">Watch it run.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            WebPilot discovers your site’s links, forms and buttons, drafts a
            test plan you can edit and approve, then runs it in Playwright with
            screenshots, traces and step-by-step results. No scripts to write.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="h-12 px-6 text-base" asChild>
              <Link to="/dashboard">
                Try the dashboard <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 bg-card px-6 text-base"
              asChild
            >
              <Link to="/roadmap">View roadmap</Link>
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" /> Human approval
              before every run
            </span>
            <span className="flex items-center gap-2">
              <Check className="size-4 text-primary" /> Free-tier friendly
            </span>
          </div>
        </div>
        <div className="animate-fade-up [animation-delay:150ms]">
          <RunConsole />
        </div>
      </div>
    </section>
  );
}
