import { cn } from "@/lib/utils";

export const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export function SectionHead({
  eyebrow,
  title,
  body,
  className,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="font-mono text-xs font-medium uppercase tracking-widest text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-balance text-3xl font-bold sm:text-4xl">
        {title}
      </h2>
      {body && (
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {body}
        </p>
      )}
    </div>
  );
}
