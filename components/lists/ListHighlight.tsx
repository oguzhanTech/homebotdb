import { announcedYear, endYear, type ResolvedList } from "@/lib/lists";
import { parseUsdPrice } from "@/lib/rankings";
import { getRobotDisplayName } from "@/lib/robot-seo";
import { getPrimaryRobotImage } from "@/lib/robot-images";
import { COMMERCIAL_STATUS_LABELS, type Robot } from "@/types/robot";
import { HtmlRobotHover, SvgRobotHover, type ChartRobotInfo } from "@/components/lists/ChartRobotHover";

const WIDTH = 800;
const PAD_X = 28;

function compactUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(value % 1_000_000 ? 1 : 0)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}k`;
  return `$${Math.round(value)}`;
}

function robotInfo(robot: Robot, fact?: ChartRobotInfo["fact"]): ChartRobotInfo {
  return {
    slug: robot.slug,
    name: robot.name,
    brand: robot.brand,
    image: getPrimaryRobotImage(robot),
    status: COMMERCIAL_STATUS_LABELS[robot.commercialStatus],
    price: parseUsdPrice(robot.price) === null ? "Not announced" : robot.price,
    priceConfirmed: robot.priceStatus === "confirmed" && parseUsdPrice(robot.price) !== null,
    readiness: robot.readinessScore,
    reality: robot.realityScore,
    blurb: robot.shortDescription,
    ...(fact ? { fact } : {}),
  };
}

function Frame({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <figure className="rounded-[22px] border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{title}</h2>
      </div>
      <div className="-mx-1 mt-4 overflow-x-auto px-1">{children}</div>
      <figcaption className="mt-3 text-xs leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}

function PriceDistribution({ rows }: { rows: Robot[] }) {
  const priced = rows
    .map((robot) => ({ robot, price: parseUsdPrice(robot.price) }))
    .filter((item): item is { robot: Robot; price: number } => item.price !== null)
    .sort((a, b) => a.price - b.price);
  if (priced.length < 2) return null;

  const min = Math.log10(priced[0].price);
  const max = Math.log10(priced[priced.length - 1].price);
  const x = (price: number) =>
    PAD_X + ((Math.log10(price) - min) / Math.max(0.001, max - min)) * (WIDTH - PAD_X * 2);

  const baseline = 118;
  const lanes: number[] = [];
  const dots = priced.map((item) => {
    const cx = x(item.price);
    let lane = lanes.findIndex((lastX) => cx - lastX >= 15);
    if (lane === -1) {
      lane = lanes.length;
      lanes.push(cx);
    } else {
      lanes[lane] = cx;
    }
    return { ...item, cx, cy: baseline - 12 - lane * 15 };
  });

  const ticks: number[] = [];
  for (let power = Math.floor(min); power <= Math.ceil(max); power += 1) {
    for (const step of [1, 2, 5]) {
      const value = step * 10 ** power;
      if (value >= priced[0].price / 1.05 && value <= priced[priced.length - 1].price * 1.05) {
        ticks.push(value);
      }
    }
  }

  const prices = priced.map((item) => item.price);
  const mid = prices.length % 2
    ? prices[(prices.length - 1) / 2]
    : (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2;
  const low = priced[0];
  const high = priced[priced.length - 1];

  return (
    <Frame
      title="Where the prices fall"
      caption="Each dot is one robot on a log scale. Filled dots are confirmed prices, hollow dots are estimates. The dashed line is the median. Point at a dot for the robot's details."
    >
      <svg viewBox={`0 0 ${WIDTH} 160`} className="h-auto w-full min-w-[640px]" role="img" aria-label="Price distribution chart">
        <line x1={PAD_X} x2={WIDTH - PAD_X} y1={baseline} y2={baseline} stroke="var(--line)" strokeWidth="1.5" />
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={x(tick)} x2={x(tick)} y1={baseline} y2={baseline + 5} stroke="var(--muted)" />
            <text x={x(tick)} y={baseline + 18} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {compactUsd(tick)}
            </text>
          </g>
        ))}
        <line x1={x(mid)} x2={x(mid)} y1={18} y2={baseline} stroke="var(--blue)" strokeDasharray="3 4" />
        <text x={x(mid)} y={12} textAnchor="middle" className="fill-blue font-mono text-[10px] font-bold">
          median {compactUsd(mid)}
        </text>
        {dots.map((dot) => {
          const confirmed = dot.robot.priceStatus === "confirmed";
          return (
            <SvgRobotHover key={dot.robot.slug} info={robotInfo(dot.robot)}>
              <circle cx={dot.cx} cy={dot.cy} r={10} fill="transparent" />
              <circle
                cx={dot.cx}
                cy={dot.cy}
                r={5.5}
                fill={confirmed ? "var(--blue)" : "white"}
                stroke="var(--blue)"
                strokeWidth="1.5"
              />
            </SvgRobotHover>
          );
        })}
        <SvgRobotHover info={robotInfo(low.robot)}>
          <text x={PAD_X} y={baseline + 36} className="fill-ink text-[11px] font-semibold">
            {getRobotDisplayName(low.robot)} · {low.robot.price}
          </text>
        </SvgRobotHover>
        <SvgRobotHover info={robotInfo(high.robot)}>
          <text x={WIDTH - PAD_X} y={baseline + 36} textAnchor="end" className="fill-ink text-[11px] font-semibold">
            {getRobotDisplayName(high.robot)} · {high.robot.price}
          </text>
        </SvgRobotHover>
      </svg>
    </Frame>
  );
}

function Timeline({ rows }: { rows: Robot[] }) {
  const items = rows
    .map((robot) => ({ robot, year: announcedYear(robot) }))
    .filter((item): item is { robot: Robot; year: number } => item.year !== null);
  if (items.length === 0) return null;

  const now = new Date().getFullYear();
  const start = Math.min(...items.map((item) => item.year));
  const labelWidth = 190;
  const x = (year: number) =>
    labelWidth + ((year - start) / Math.max(1, now - start)) * (WIDTH - labelWidth - PAD_X);
  const rowHeight = 26;
  const top = 26;
  const height = top + items.length * rowHeight + 10;
  const years = Array.from({ length: now - start + 1 }, (_, index) => start + index);

  return (
    <Frame
      title="How long each has been waiting"
      caption="Each line runs from the year the robot was first shown to today. None of these robots can be bought yet."
    >
      <svg viewBox={`0 0 ${WIDTH} ${height}`} className="h-auto w-full min-w-[640px]" role="img" aria-label="Announcement timeline">
        {years.map((year) => (
          <g key={year}>
            <line x1={x(year)} x2={x(year)} y1={top - 6} y2={height - 6} stroke="var(--line)" />
            <text x={x(year)} y={12} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {year}
            </text>
          </g>
        ))}
        {items.map((item, index) => {
          const y = top + index * rowHeight + rowHeight / 2;
          const waited = now - item.year;
          const info = robotInfo(item.robot, {
            label: `Waiting since ${item.year}`,
            value: waited < 1 ? "Under a year" : `${waited} year${waited === 1 ? "" : "s"}`,
          });
          return (
            <g key={item.robot.slug}>
              <SvgRobotHover info={info}>
                <text x={0} y={y + 4} className="fill-ink text-[12px] font-semibold">
                  {getRobotDisplayName(item.robot)}
                </text>
              </SvgRobotHover>
              <line
                x1={x(item.year)}
                x2={x(now)}
                y1={y}
                y2={y}
                stroke="var(--blue)"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.35"
              />
              <circle cx={x(item.year)} cy={y} r={5} fill="var(--blue)" />
              <circle cx={x(now)} cy={y} r={4} fill="white" stroke="var(--blue)" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

function Lifespan({ rows }: { rows: Robot[] }) {
  const items = rows.map((robot) => {
    const end = endYear(robot);
    return { robot, start: announcedYear(robot) ?? end.year, end: end.year, known: end.known };
  });
  if (items.length === 0) return null;

  const min = Math.min(...items.map((item) => item.start));
  const max = Math.max(...items.map((item) => item.end));
  const labelWidth = 190;
  const x = (year: number) =>
    labelWidth + ((year - min) / Math.max(1, max - min)) * (WIDTH - labelWidth - PAD_X);
  const rowHeight = 30;
  const top = 26;
  const height = top + items.length * rowHeight + 10;
  const years = Array.from({ length: max - min + 1 }, (_, index) => min + index);

  return (
    <Frame
      title="From launch to exit"
      caption="Solid bars end on a sourced date. Fading bars end at the year we last confirmed the robot was off sale."
    >
      <svg viewBox={`0 0 ${WIDTH} ${height}`} className="h-auto w-full min-w-[640px]" role="img" aria-label="Product lifespan chart">
        <defs>
          <linearGradient id="lifespan-fade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        {years.map((year) => (
          <g key={year}>
            <line x1={x(year)} x2={x(year)} y1={top - 6} y2={height - 6} stroke="var(--line)" />
            <text x={x(year)} y={12} textAnchor="middle" className="fill-muted font-mono text-[10px]">
              {year}
            </text>
          </g>
        ))}
        {items.map((item, index) => {
          const y = top + index * rowHeight + 6;
          const barWidth = Math.max(8, x(item.end) - x(item.start));
          const info = robotInfo(item.robot, {
            label: "On sale",
            value: item.known ? `${item.start}–${item.end}` : `${item.start}–by ${item.end}`,
          });
          return (
            <g key={item.robot.slug}>
              <SvgRobotHover info={info}>
                <text x={0} y={y + 13} className="fill-ink text-[12px] font-semibold">
                  {getRobotDisplayName(item.robot)}
                </text>
              </SvgRobotHover>
              <rect
                x={x(item.start)}
                y={y}
                width={barWidth}
                height={18}
                rx={9}
                fill={item.known ? "var(--ink)" : "url(#lifespan-fade)"}
                opacity={item.known ? 0.75 : 1}
              />
            </g>
          );
        })}
      </svg>
    </Frame>
  );
}

function CountryBreakdown({ rows }: { rows: Robot[] }) {
  const counts = new Map<string, number>();
  for (const robot of rows) {
    for (const country of robot.countriesAvailable) {
      const name = country.startsWith("Global") ? "Global (direct order)" : country;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8);
  if (top.length === 0) return null;
  const most = top[0][1];

  return (
    <Frame
      title="Where these robots ship"
      caption={`How many of the ${rows.length} robots on this list are sold in each market, from the countries each maker lists.`}
    >
      <ul className="space-y-2.5">
        {top.map(([country, count]) => (
          <li key={country} className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-ink">{country}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-soft">
              <span
                className="block h-full rounded-full bg-gradient-to-r from-blue to-blue/60"
                style={{ width: `${(count / most) * 100}%` }}
              />
            </span>
            <span className="text-right font-mono text-xs font-bold text-ink">{count}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function parseHeightCm(height: string): number | null {
  const match = height.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*cm/i);
  return match ? Number(match[1]) : null;
}

function Silhouettes({ rows }: { rows: Robot[] }) {
  const items = rows
    .map((robot) => ({ robot, height: parseHeightCm(robot.height), image: getPrimaryRobotImage(robot) }))
    .filter((item): item is { robot: Robot; height: number; image: string } =>
      item.height !== null && Boolean(item.image),
    )
    .sort((a, b) => b.height - a.height)
    .slice(0, 10);
  if (items.length === 0) return null;
  const tallest = items[0].height;

  return (
    <Frame
      title="Side by side, to scale"
      caption="Heights from each robot's spec sheet. Robots without a listed height are left out."
    >
      <div className="flex h-56 items-end gap-3 overflow-x-auto border-b border-line pb-1">
        {items.map((item) => (
          <div key={item.robot.slug} className="flex h-full min-w-[56px] flex-col items-center justify-end">
            <img
              src={item.image}
              alt=""
              className="w-auto object-contain object-bottom"
              style={{ height: `${Math.max(12, (item.height / tallest) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 overflow-x-auto">
        {items.map((item) => (
          <HtmlRobotHover
            key={item.robot.slug}
            info={robotInfo(item.robot, { label: "Height", value: `${item.height} cm` })}
            className="block min-w-[56px] cursor-pointer text-center"
          >
            <div className="truncate text-[11px] font-semibold text-ink hover:text-blue">{item.robot.name}</div>
            <div className="font-mono text-[10px] text-muted">{item.height} cm</div>
          </HtmlRobotHover>
        ))}
      </div>
    </Frame>
  );
}

export function ListHighlight({ list }: { list: ResolvedList }) {
  switch (list.config.highlight) {
    case "price-distribution":
      return <PriceDistribution rows={list.rows} />;
    case "timeline":
      return <Timeline rows={list.rows} />;
    case "lifespan":
      return <Lifespan rows={list.rows} />;
    case "country-breakdown":
      return <CountryBreakdown rows={list.rows} />;
    case "silhouettes":
      return <Silhouettes rows={list.rows} />;
  }
}
