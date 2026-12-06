import Link from "next/link";
import { uiCopy } from "@/config/ui-copy";

export function SocialSignalSection({
  viewAllHref = "/feeds",
}: {
  viewAllHref?: string;
}) {
  const copy = uiCopy.homepage.socialFeed;

  return (
    <section className="mt-10" aria-labelledby="social-signal-heading">
      <Link
        href={viewAllHref}
        className="group flex cursor-pointer flex-col rounded-[18px] border border-line bg-panel/82 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-blue/35"
      >
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          {copy.eyebrow}
        </div>
        <h2
          id="social-signal-heading"
          className="mt-1 text-xl font-semibold tracking-tight text-ink group-hover:text-blue"
        >
          {copy.heading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#565f6b]">
          {copy.homeLead}
        </p>
        <span className="mt-4 text-xs font-bold uppercase tracking-wider text-blue">
          {copy.viewAll}
        </span>
      </Link>
    </section>
  );
}
