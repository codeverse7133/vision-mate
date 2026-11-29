import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Placeholder({ title }: { title: string }) {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid absolute inset-0" />
      <div className="relative mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-accent text-primary">
          <Sparkles className="size-6" />
        </span>
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">
          This page is a placeholder. Keep prompting to have its content
          designed and built out.
        </p>
        <Button className="mt-8" asChild>
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </section>
  );
}
