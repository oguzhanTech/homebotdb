"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function CiteBox({ citation }: { citation: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-labelledby="cite-heading"
      className="rounded-[22px] border border-dashed border-blue/35 bg-blue-soft/50 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="cite-heading" className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue">
          Cite this list
        </h2>
        <button
          type="button"
          onClick={copy}
          className={cn(
            "cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition",
            copied
              ? "border-blue bg-blue text-white"
              : "border-blue/30 bg-white text-blue hover:border-blue",
          )}
        >
          {copied ? "Copied" : "Copy citation"}
        </button>
      </div>
      <p className="mt-3 break-words font-mono text-[12px] leading-relaxed text-ink">{citation}</p>
      <p className="mt-2 text-xs text-muted">
        Free to quote and reuse with a link back, under CC BY 4.0.
      </p>
    </section>
  );
}
