import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Braces,
  Eye,
  Globe2,
  Laptop,
  Layers,
  Radar,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Workflow as WorkflowIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHead, container } from "./SectionHead";

export function ValueStrip() {
  const items = [
    { k: "0", v: "lines of test code for common flows" },
    { k: "100%", v: "of plans human-approved before running" },
    { k: "3×", v: "evidence: screenshot, trace and logs" },
    { k: "$0", v: "target monthly hosting cost" },
  ];
  return (
    <section className="border-y border-border bg-card">
      <div
        className={cn(
          container,
          "grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4",
        )}
      >
        {items.map((i) => (
          <div key={i.v} className="px-2 text-center lg:text-left">
            <p className="font-display text-4xl font-bold text-primary">
              {i.k}
            </p>
            <p className="mx-auto mt-1 max-w-[16rem] text-sm text-muted-foreground lg:mx-0">
              {i.v}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

const flow: {
  icon: LucideIcon;
  title: string;
  body: string;
  gate?: boolean;
}[] = [
  { icon: Globe2, title: "Base URL", body: "Add a project and confirm you’re authorized to test it." },
  { icon: Radar, title: "Discovery", body: "Crawl allowed pages for links, forms, buttons and inputs." },
  { icon: Sparkles, title: "Suggestions", body: "Get draft test plans generated from what was found." },
  { icon: Eye, title: "Review & edit", body: "Tweak visual steps, locators and assertions." },
  { icon: ShieldCheck, title: "Approve", body: "Nothing runs until a person signs off.", gate: true },
  { icon: Laptop, title: "Execute", body: "A runner drives Chromium through Playwright." },
  { icon: Layers, title: "Report", body: "Step results, screenshots, traces, HTML/JSON export." },
];

export function Workflow() {
  return (
    <section className={cn(container, "py-24")}>
      <SectionHead
        eyebrow="Semi-automatic by design"
        title="Seven steps from URL to report, with a human in the loop"
        body="WebPilot never fires a destructive test just because it found a form or a button. Every plan passes through an explicit approval gate."
      />
      <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {flow.map((s, i) => (
          <li
            key={s.title}
            className={cn(
              "relative rounded-2xl border p-5 transition-shadow hover:shadow-md",
              s.gate ? "border-primary/40 bg-accent" : "border-border bg-card",
            )}
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "grid size-10 place-items-center rounded-xl",
                  s.gate
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground",
                )}
              >
                <s.icon className="size-5" />
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                0{i + 1}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </p>
            {s.gate && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                Approval gate
              </span>
            )}
          </li>
        ))}
        <li className="flex items-center justify-center rounded-2xl border border-dashed border-border p-5">
          <Button variant="ghost" asChild>
            <Link to="/dashboard">
              See it in the dashboard <ArrowRight className="size-4" />
            </Link>
          </Button>
        </li>
      </ol>
    </section>
  );
}

const levels: {
  level: string;
  title: string;
  icon: LucideIcon;
  items: string[];
  tag: string;
  optional?: boolean;
}[] = [
  {
    level: "Level 1",
    title: "Basic automation",
    icon: Braces,
    tag: "Core",
    items: ["Open URL, click, fill, select", "Submit forms", "Check visibility, text, URL", "Wait for element"],
  },
  {
    level: "Level 2",
    title: "Workflow automation",
    icon: WorkflowIcon,
    tag: "Core",
    items: ["Login / logout, registration", "Search and CRUD workflows", "Multi-page navigation", "Form validation"],
  },
  {
    level: "Level 3",
    title: "Advanced testing",
    icon: ScanSearch,
    tag: "Full scope",
    items: ["Responsive viewports", "Screenshot comparison", "Console and network errors", "Accessibility and performance"],
  },
  {
    level: "Level 4",
    title: "Intelligent testing",
    icon: Bot,
    tag: "Optional AI",
    optional: true,
    items: ["Natural-language test steps", "Failure explanations", "Locator repair suggestions", "Coverage suggestions"],
  },
];

export function Capabilities() {
  return (
    <section className="bg-secondary/50">
      <div className={cn(container, "py-24")}>
        <SectionHead
          eyebrow="Automation capabilities"
          title="Start simple. Grow into advanced testing."
          body="Four levels of capability, from a single click assertion to AI-assisted coverage. AI is adapter-based, off by default, and never runs anything unapproved."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {levels.map((l) => (
            <article
              key={l.level}
              className="flex flex-col rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-ink text-signal">
                  <l.icon className="size-5" />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium",
                    l.optional
                      ? "bg-warning/15 text-warning"
                      : "bg-accent text-accent-foreground",
                  )}
                >
                  {l.tag}
                </span>
              </div>
              <p className="mt-5 font-mono text-xs text-muted-foreground">
                {l.level}
              </p>
              <h3 className="mt-1 text-xl font-semibold">{l.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                {l.items.map((it) => (
                  <li key={it} className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                    {it}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
