import Link from "next/link";
import { uiCopy } from "@/config/ui-copy";
import { listPath, type ResolvedList } from "@/lib/lists";

export function ListsHome({ lists }: { lists: ResolvedList[] }) {
  if (lists.length === 0) return null;

  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {uiCopy.homepage.listsEyebrow}
          </div>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">
            {uiCopy.homepage.listsHeading}
          </h2>
        </div>
        <Link
          href="/lists"
          className="cursor-pointer text-xs font-bold uppercase tracking-wider text-blue"
        >
          {uiCopy.updates.viewAll}
        </Link>
      </div>
      <div className="grid gap-px overflow-hidden rounded-[22px] border border-line bg-line shadow-card sm:grid-cols-2 xl:grid-cols-4">
        {lists.map((list) => {
          const stat = list.stats[0];
          return (
            <Link
              key={list.slug}
              href={listPath(list.slug)}
              className="group flex cursor-pointer flex-col bg-white p-4 transition-colors hover:bg-blue-soft/50"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue">
                {list.config.eyebrow}
              </span>
              <span className="mt-2 text-[14px] font-semibold leading-snug tracking-tight text-ink group-hover:text-blue">
                {list.h1}
              </span>
              {stat ? (
                <span className="mt-auto flex items-baseline gap-2 pt-4">
                  <span className="font-mono text-xl font-bold text-ink">{stat.value}</span>
                  <span className="text-[10px] uppercase tracking-[0.12em] text-muted">{stat.label}</span>
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
