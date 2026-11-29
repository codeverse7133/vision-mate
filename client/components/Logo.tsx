import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-8 place-items-center rounded-lg bg-ink text-signal shadow-sm",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-4.5" fill="none" aria-hidden>
        <path
          d="M4 12.5 20 4l-5.5 16-3-6.5L4 12.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn("flex items-center gap-2.5 font-display", className)}
    >
      <LogoMark />
      <span className="text-lg font-bold tracking-tight">WebPilot</span>
    </Link>
  );
}
