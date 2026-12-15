"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";

export function DataLoadError({
  title,
  description,
  retryLabel,
}: {
  title: string;
  description: string;
  retryLabel: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <section className="data-surface flex flex-col items-start gap-4" role="alert" aria-busy={pending}>
      <AlertTriangle className="size-6 text-warning" aria-hidden="true" />
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="max-w-2xl text-sm leading-relaxed text-base-content/70">{description}</p>
      </div>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        disabled={pending}
        onClick={() => startTransition(() => router.refresh())}
      >
        <RefreshCw className={`size-4 ${pending ? "animate-spin" : ""}`} aria-hidden="true" />
        {retryLabel}
      </button>
    </section>
  );
}
