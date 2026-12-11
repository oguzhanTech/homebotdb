import Link from "next/link";
import { listPath, type ResolvedList } from "@/lib/lists";
import { getPrimaryRobotImage } from "@/lib/robot-images";
import { formatDate } from "@/lib/utils";

export function ListCard({ list }: { list: ResolvedList }) {
  const faces = list.rows.slice(0, 4);
  const lead = list.stats[0];

  return (
    <Link
      href={listPath(list.slug)}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-blue/35"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue">
          {list.config.eyebrow}
        </span>
        <div className="flex items-end">
          {faces.map((robot, index) => (
            <div
              key={robot.slug}
              className="h-9 w-9 overflow-hidden rounded-xl border-2 border-white bg-soft shadow-sm"
              style={{ marginLeft: index === 0 ? 0 : -10, zIndex: 10 - index }}
            >
              <img
                src={getPrimaryRobotImage(robot) ?? ""}
                alt=""
                className="h-full w-full object-cover object-bottom"
              />
            </div>
          ))}
        </div>
      </div>
      <h3 className="mt-4 text-[16px] font-semibold leading-snug tracking-tight text-ink group-hover:text-blue">
        {list.h1}
      </h3>
      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#565f6b]">{list.summary[0]}</p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        {lead ? (
          <div>
            <div className="font-mono text-[22px] font-bold leading-none text-ink">{lead.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted">{lead.label}</div>
          </div>
        ) : null}
        <span className="text-[10px] text-muted">Updated {formatDate(list.lastModified)}</span>
      </div>
    </Link>
  );
}
