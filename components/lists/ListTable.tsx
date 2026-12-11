import { RobotCell } from "@/components/rankings/RankingTable";
import { checkedAt, isConfirmed, type ListCell, type ResolvedList } from "@/lib/lists";
import { cn, formatDate } from "@/lib/utils";
import type { Robot } from "@/types/robot";

const TONE_FILL = {
  positive: "bg-emerald-500",
  negative: "bg-rose-400",
  neutral: "bg-blue",
} as const;

const TONE_TEXT = {
  positive: "text-emerald-700",
  negative: "text-rose-600",
  neutral: "text-ink",
} as const;

function Cell({ cell }: { cell: ListCell }) {
  if (cell.kind === "text") {
    return <span className={cell.muted ? "text-muted" : undefined}>{cell.text}</span>;
  }

  if (cell.kind === "bar") {
    const tone = cell.tone ?? "neutral";
    return (
      <div className="flex min-w-[140px] items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-soft">
          <div
            className={cn("h-full rounded-full", TONE_FILL[tone])}
            style={{ width: `${Math.max(4, cell.value * 100)}%` }}
          />
        </div>
        <span className={cn("w-16 text-right font-mono text-[11px] font-bold", TONE_TEXT[tone])}>
          {cell.label}
        </span>
      </div>
    );
  }

  const range = Math.max(1, cell.max - cell.min);
  const left = ((cell.from - cell.min) / range) * 100;
  const width = Math.max(3, ((cell.to - cell.from) / range) * 100);
  return (
    <div className="flex min-w-[170px] items-center gap-2.5">
      <div className="relative h-1.5 flex-1 rounded-full bg-soft">
        <div
          className={cn(
            "absolute inset-y-0 rounded-full",
            cell.open ? "bg-gradient-to-r from-ink/70 to-ink/10" : "bg-ink/70",
          )}
          style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
        />
      </div>
      <span className="w-24 whitespace-nowrap text-right font-mono text-[11px] font-bold text-ink">
        {cell.label}
      </span>
    </div>
  );
}

function CheckBadge({ confirmed }: { confirmed: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]",
        confirmed ? "bg-blue-soft text-blue" : "bg-soft text-muted",
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full", confirmed ? "bg-blue" : "border border-muted")}
        aria-hidden
      />
      {confirmed ? "Confirmed" : "Unconfirmed"}
    </span>
  );
}

export function ListTable({ list }: { list: ResolvedList }) {
  const { config, rows } = list;
  const group = config.trailingGroup;
  const main = group ? rows.filter((robot) => !group.test(robot)) : rows;
  const trailing = group ? rows.filter(group.test) : [];
  const context = { rows };
  const columnCount = config.columns.length + 4;
  const checkLabel = config.verify === "price" ? "Price check" : "Status check";

  const row = (robot: Robot, rank?: number) => {
    const date = checkedAt(robot, config.verify);
    return (
      <tr key={robot.slug} className="border-b border-line transition-colors last:border-0 hover:bg-blue-soft/40">
        <td className="px-4 py-3 font-mono text-xs text-muted">{rank ?? ""}</td>
        <td className="px-4 py-3">
          <RobotCell robot={robot} />
        </td>
        {config.columns.map((column) => (
          <td
            key={column.id}
            className={cn("px-4 py-3", column.numeric && "whitespace-nowrap font-mono text-[13px]")}
          >
            <Cell cell={column.render(robot, context)} />
          </td>
        ))}
        <td className="px-4 py-3">
          <CheckBadge confirmed={isConfirmed(robot, config.verify)} />
        </td>
        <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
          <time dateTime={date}>{formatDate(date)}</time>
        </td>
      </tr>
    );
  };

  return (
    <div className="overflow-x-auto rounded-[18px] border border-line bg-panel/82 shadow-card">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="border-b border-line text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
            <th className="px-4 py-3 font-bold">#</th>
            <th className="px-4 py-3 font-bold">Robot</th>
            {config.columns.map((column) => (
              <th key={column.id} className="px-4 py-3 font-bold">
                {column.label}
              </th>
            ))}
            <th className="px-4 py-3 font-bold">{checkLabel}</th>
            <th className="px-4 py-3 font-bold">Last checked</th>
          </tr>
        </thead>
        <tbody>
          {main.map((robot, index) => row(robot, index + 1))}
          {trailing.length > 0 && group ? (
            <tr className="border-b border-line bg-soft/60">
              <td
                colSpan={columnCount}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-muted"
              >
                {group.label}
              </td>
            </tr>
          ) : null}
          {trailing.map((robot) => row(robot))}
        </tbody>
      </table>
    </div>
  );
}
