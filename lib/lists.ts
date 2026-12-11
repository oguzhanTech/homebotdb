import listNotes from "@/data/lists.generated.json";
import { siteConfig } from "@/config/site";
import { getRobots } from "@/lib/data/repository";
import { getRobotDisplayName } from "@/lib/robot-seo";
import { isBuyable, parseUsdPrice } from "@/lib/rankings";
import {
  COMMERCIAL_STATUS_LABELS,
  type CommercialStatus,
  type Robot,
} from "@/types/robot";

/** Plain data so lib stays React-free; `ListTable` decides how each kind looks. */
export type ListCell =
  | { kind: "text"; text: string; muted?: boolean }
  | { kind: "bar"; value: number; label: string; tone?: "positive" | "negative" | "neutral" }
  | { kind: "span"; from: number; to: number; min: number; max: number; label: string; open?: boolean };

export interface ListContext {
  rows: Robot[];
}

export interface ListColumn {
  id: string;
  label: string;
  render: (robot: Robot, context: ListContext) => ListCell;
  /** Right-align numeric columns. */
  numeric?: boolean;
}

export type ListHighlightType =
  | "price-distribution"
  | "timeline"
  | "silhouettes"
  | "country-breakdown"
  | "lifespan";

export const LIST_HIGHLIGHT_TYPES: readonly ListHighlightType[] = [
  "price-distribution",
  "timeline",
  "silhouettes",
  "country-breakdown",
  "lifespan",
];

export interface ListStat {
  label: string;
  value: string;
}

export interface ListConfig {
  slug: string;
  /** SEO title. `{year}` is filled at build time. */
  title: string;
  h1: string;
  description: string;
  /** One line for hub cards and the eyebrow. */
  eyebrow: string;
  filter: (robot: Robot) => boolean;
  sort: (a: Robot, b: Robot) => number;
  /** List-specific columns. The template adds Robot, the check badge and Last checked. */
  columns: ListColumn[];
  /** Which field the Confirmed / Unconfirmed badge and Last checked date read. */
  verify: "price" | "commercialStatus";
  highlight: ListHighlightType;
  /** At least two sentences, at least one number. Computed from rows, never typed. */
  summary: (rows: Robot[]) => string[];
  stats: (rows: Robot[]) => ListStat[];
  /** Rows matching this go in a trailing group with its own label. */
  trailingGroup?: { label: string; test: (robot: Robot) => boolean };
  relatedRankings: string[];
  /** Defaults to 8. */
  minRows?: number;
}

export interface ListNote {
  slug: string;
  content: string;
  wordCount: number;
  reviewedAt: string;
}

export interface ResolvedList {
  config: ListConfig;
  slug: string;
  title: string;
  h1: string;
  description: string;
  rows: Robot[];
  summary: string[];
  stats: ListStat[];
  note: ListNote | null;
  /** Newest `lastUpdated` among rows. Drives sitemap and the cite date. */
  lastModified: string;
  published: boolean;
  /** Why an unpublished list is held back. Empty when published. */
  blockers: string[];
}

const DEFAULT_MIN_ROWS = 8;
const MIN_NOTE_WORDS = 80;
const TEMPLATE_COLUMN_IDS = new Set(["robot", "check", "lastChecked"]);

const buildYear = String(new Date().getFullYear());

function fillYear(text: string): string {
  return text.replace(/\{year\}/g, buildYear);
}

function usd(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

function priceOf(robot: Robot): number | null {
  return parseUsdPrice(robot.price);
}

function byPriceThenName(a: Robot, b: Robot): number {
  const priceA = priceOf(a) ?? Number.POSITIVE_INFINITY;
  const priceB = priceOf(b) ?? Number.POSITIVE_INFINITY;
  return priceA - priceB || a.name.localeCompare(b.name);
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function announcedYear(robot: Robot): number | null {
  const year = Number.parseInt(robot.firstAnnounced, 10);
  return Number.isFinite(year) ? year : null;
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function nameList(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function checkedAt(robot: Robot, verify: ListConfig["verify"]): string {
  return robot.fieldMeta[verify]?.updatedAt ?? robot.lastUpdated;
}

export function isConfirmed(robot: Robot, verify: ListConfig["verify"]): boolean {
  if (verify === "price") return robot.priceStatus === "confirmed";
  return robot.fieldMeta.commercialStatus?.status === "confirmed";
}

/** Last confirmed priced history entry, skipping subscriptions like "$4.99/day". */
export function lastListedPrice(robot: Robot): string | null {
  const isHardwarePrice = (price: string) => parseUsdPrice(price) !== null && !price.includes("/");
  const entry = [...robot.priceHistory]
    .reverse()
    .find((item) => item.status === "confirmed" && isHardwarePrice(item.price));
  if (entry) return entry.price;
  if (robot.priceStatus === "confirmed" && isHardwarePrice(robot.price)) return robot.price;
  return null;
}

/** Year sales ended when a source states it; otherwise the year we last saw it discontinued. */
export function endYear(robot: Robot): { year: number; known: boolean } {
  if (robot.discontinuedAt) {
    return { year: Number.parseInt(robot.discontinuedAt, 10), known: true };
  }
  return { year: Number.parseInt(checkedAt(robot, "commercialStatus"), 10), known: false };
}

const UNRELEASED: CommercialStatus[] = ["coming_soon", "prototype", "waitlist"];

const LIST_CONFIGS: ListConfig[] = [
  {
    slug: "humanoid-robot-prices",
    title: "Humanoid Robot Prices {year}: Every Model Listed",
    h1: "Humanoid robot prices in {year}",
    description:
      "Every humanoid robot price in one table: confirmed order prices, estimates and models with no price yet. Rechecked against official sources.",
    eyebrow: "Price list",
    filter: (robot) => robot.type === "humanoid",
    sort: byPriceThenName,
    verify: "price",
    highlight: "price-distribution",
    columns: [
      {
        id: "price",
        label: "Price",
        numeric: true,
        render: (robot) =>
          priceOf(robot) === null
            ? { kind: "text", text: "Not announced", muted: true }
            : { kind: "text", text: robot.price },
      },
      {
        id: "priceBar",
        label: "Price bar",
        render: (robot, { rows }) => {
          const price = priceOf(robot);
          if (price === null) return { kind: "text", text: "—", muted: true };
          const prices = rows.map(priceOf).filter((value): value is number => value !== null);
          const min = Math.log10(Math.min(...prices));
          const max = Math.log10(Math.max(...prices));
          const value = max === min ? 1 : (Math.log10(price) - min) / (max - min);
          return { kind: "bar", value: 0.08 + value * 0.92, label: usd(price) };
        },
      },
      {
        id: "status",
        label: "Status",
        render: (robot) => ({ kind: "text", text: COMMERCIAL_STATUS_LABELS[robot.commercialStatus] }),
      },
    ],
    summary: (rows) => {
      const priced = rows.filter((robot) => priceOf(robot) !== null);
      const orderable = priced
        .filter((robot) => isBuyable(robot) && robot.priceStatus === "confirmed")
        .sort(byPriceThenName);
      const unpriced = rows.length - priced.length;
      const sentences = [
        `HomeBotRadar tracks ${plural(rows.length, "humanoid robot")}, and ${priced.length} of them have a price on record.`,
      ];
      if (orderable.length > 0) {
        const low = orderable[0];
        const high = orderable[orderable.length - 1];
        sentences.push(
          orderable.length === 1
            ? `${getRobotDisplayName(low)} is the only one you can order at a confirmed price, at ${low.price}.`
            : `Confirmed order prices run from ${low.price} for ${getRobotDisplayName(low)} to ${high.price} for ${getRobotDisplayName(high)}.`,
        );
      }
      if (unpriced > 0) {
        sentences.push(`${plural(unpriced, "model")} still ${unpriced === 1 ? "has" : "have"} no announced price.`);
      }
      return sentences;
    },
    stats: (rows) => {
      const prices = rows.map(priceOf).filter((value): value is number => value !== null);
      const mid = median(prices);
      return [
        { label: "Humanoids tracked", value: String(rows.length) },
        { label: "With a price", value: String(prices.length) },
        { label: "Median listed price", value: mid === null ? "—" : usd(mid) },
      ];
    },
    trailingGroup: { label: "Price not announced", test: (robot) => priceOf(robot) === null },
    relatedRankings: ["best-humanoid-robots"],
  },
  {
    slug: "cheapest-home-robots",
    title: "Cheapest Home Robots {year}: Confirmed Prices",
    h1: "The cheapest home robots you can buy in {year}",
    description:
      "Every home robot you can order today at a confirmed price, cheapest first, with how each compares to the median and where it ships.",
    eyebrow: "Price list",
    filter: (robot) => isBuyable(robot) && robot.priceStatus === "confirmed" && priceOf(robot) !== null,
    sort: byPriceThenName,
    verify: "price",
    highlight: "country-breakdown",
    columns: [
      {
        id: "price",
        label: "Price",
        numeric: true,
        render: (robot) => ({ kind: "text", text: robot.price }),
      },
      {
        id: "vsMedian",
        label: "vs median",
        numeric: true,
        render: (robot, { rows }) => {
          const price = priceOf(robot) ?? 0;
          const mid = median(rows.map(priceOf).filter((value): value is number => value !== null)) ?? price;
          const delta = mid === 0 ? 0 : (price - mid) / mid;
          const percent = Math.round(delta * 100);
          return {
            kind: "bar",
            value: Math.min(1, Math.abs(delta)),
            label: percent === 0 ? "At median" : `${percent > 0 ? "+" : ""}${percent}%`,
            tone: percent < 0 ? "positive" : percent > 0 ? "negative" : "neutral",
          };
        },
      },
      {
        id: "ships",
        label: "Ships to",
        render: (robot) => {
          const countries = robot.countriesAvailable;
          if (countries.length === 0) return { kind: "text", text: "Not listed", muted: true };
          if (countries.length <= 2) return { kind: "text", text: countries.join(", ") };
          return { kind: "text", text: `${countries.slice(0, 2).join(", ")} +${countries.length - 2}` };
        },
      },
    ],
    summary: (rows) => {
      const prices = rows.map(priceOf).filter((value): value is number => value !== null);
      const mid = median(prices);
      const sentences = [
        `${plural(rows.length, "home robot")} can be ordered today at a confirmed price.`,
      ];
      if (rows[0]) {
        sentences.push(`${getRobotDisplayName(rows[0])} is the cheapest at ${rows[0].price}.`);
      }
      if (mid !== null) {
        const under = prices.filter((price) => price < 500).length;
        sentences.push(`The median price is ${usd(mid)}, and ${under} of them cost less than $500.`);
      }
      return sentences;
    },
    stats: (rows) => {
      const prices = rows.map(priceOf).filter((value): value is number => value !== null);
      const mid = median(prices);
      return [
        { label: "Orderable robots", value: String(rows.length) },
        { label: "Lowest price", value: prices.length ? usd(Math.min(...prices)) : "—" },
        { label: "Median price", value: mid === null ? "—" : usd(mid) },
      ];
    },
    relatedRankings: ["best-home-robots-under-1000", "best-home-robots"],
  },
  {
    slug: "home-robots-coming-soon",
    title: "Upcoming Home Robots {year}: Expected Prices & Status",
    h1: "Home robots coming soon: {year} tracker",
    description:
      "Announced home robots you cannot buy yet: coming soon, prototype and waitlist models, when each was first shown and how long buyers have waited.",
    eyebrow: "Release tracker",
    filter: (robot) => UNRELEASED.includes(robot.commercialStatus),
    sort: (a, b) =>
      (announcedYear(a) ?? 9999) - (announcedYear(b) ?? 9999) || a.name.localeCompare(b.name),
    verify: "commercialStatus",
    highlight: "timeline",
    columns: [
      {
        id: "status",
        label: "Status",
        render: (robot) => ({ kind: "text", text: COMMERCIAL_STATUS_LABELS[robot.commercialStatus] }),
      },
      {
        id: "announced",
        label: "Announced",
        numeric: true,
        render: (robot) => ({ kind: "text", text: robot.firstAnnounced || "Unknown" }),
      },
      {
        id: "waiting",
        label: "Waiting",
        numeric: true,
        render: (robot) => {
          const year = announcedYear(robot);
          if (year === null) return { kind: "text", text: "—", muted: true };
          const years = Number(buildYear) - year;
          return { kind: "text", text: years < 1 ? "Under a year" : plural(years, "year") };
        },
      },
      {
        id: "expectedPrice",
        label: "Expected price",
        numeric: true,
        render: (robot) =>
          priceOf(robot) === null
            ? { kind: "text", text: "Not announced", muted: true }
            : { kind: "text", text: robot.price },
      },
    ],
    summary: (rows) => {
      const counts = UNRELEASED.map((status) => ({
        status,
        count: rows.filter((robot) => robot.commercialStatus === status).length,
      })).filter((item) => item.count > 0);
      const phrase: Record<string, (count: number) => string> = {
        coming_soon: (count) => `${count} coming soon`,
        prototype: (count) => plural(count, "prototype"),
        waitlist: (count) => `${count} on a waitlist`,
      };
      const breakdown = nameList(counts.map((item) => phrase[item.status](item.count)));
      const sentences = [
        `${plural(rows.length, "announced home robot")} cannot be bought yet: ${breakdown}.`,
      ];
      const oldest = rows[0];
      const oldestYear = oldest ? announcedYear(oldest) : null;
      if (oldest && oldestYear !== null) {
        sentences.push(
          `${getRobotDisplayName(oldest)} has waited longest, first shown in ${oldestYear}.`,
        );
      }
      const priced = rows.filter((robot) => priceOf(robot) !== null).length;
      sentences.push(`${priced} of ${rows.length} have an expected price on record.`);
      return sentences;
    },
    stats: (rows) => {
      const years = rows.map(announcedYear).filter((value): value is number => value !== null);
      const waits = years.map((year) => Number(buildYear) - year);
      const mid = median(waits);
      return [
        { label: "Not on sale yet", value: String(rows.length) },
        { label: "Oldest announcement", value: years.length ? String(Math.min(...years)) : "—" },
        { label: "Median wait", value: mid === null ? "—" : plural(Math.round(mid), "year") },
      ];
    },
    relatedRankings: ["best-humanoid-robots", "best-home-robots"],
  },
  {
    slug: "discontinued-home-robots",
    title: "Discontinued Home Robots: What Ended and When",
    h1: "Discontinued home robots",
    description:
      "Home robots that are no longer sold: when each launched, when sales ended, and the last price listed before it left the market.",
    eyebrow: "Archive",
    filter: (robot) => robot.commercialStatus === "discontinued",
    sort: (a, b) => endYear(b).year - endYear(a).year || a.name.localeCompare(b.name),
    verify: "commercialStatus",
    highlight: "lifespan",
    minRows: 4,
    columns: [
      {
        id: "onSale",
        label: "On sale",
        render: (robot, { rows }) => {
          const start = announcedYear(robot) ?? endYear(robot).year;
          const end = endYear(robot);
          const starts = rows.map((row) => announcedYear(row) ?? endYear(row).year);
          const ends = rows.map((row) => endYear(row).year);
          return {
            kind: "span",
            from: start,
            to: end.year,
            min: Math.min(...starts),
            max: Math.max(...ends),
            label: end.known ? `${start}–${end.year}` : `${start}–by ${end.year}`,
            open: !end.known,
          };
        },
      },
      {
        id: "lastListed",
        label: "Last listed price",
        numeric: true,
        render: (robot) => {
          const last = lastListedPrice(robot);
          return last
            ? { kind: "text", text: last }
            : { kind: "text", text: "None confirmed", muted: true };
        },
      },
    ],
    summary: (rows) => {
      const known = rows.filter((robot) => endYear(robot).known);
      const sentences = [
        `${plural(rows.length, "home robot")} in the catalog ${rows.length === 1 ? "is" : "are"} discontinued, and ${known.length} ${known.length === 1 ? "has" : "have"} a sourced end date.`,
      ];
      const oldest = [...rows]
        .filter((robot) => announcedYear(robot) !== null)
        .sort((a, b) => (announcedYear(a) ?? 0) - (announcedYear(b) ?? 0))[0];
      if (oldest) {
        sentences.push(
          `The oldest is ${getRobotDisplayName(oldest)}, first shown in ${announcedYear(oldest)}.`,
        );
      }
      const priced = rows.filter((robot) => lastListedPrice(robot) !== null).length;
      sentences.push(`${priced} of ${rows.length} had a confirmed price before sales ended.`);
      return sentences;
    },
    stats: (rows) => {
      const ends = rows.map((robot) => endYear(robot).year);
      return [
        { label: "Discontinued", value: String(rows.length) },
        { label: "Sourced end dates", value: String(rows.filter((robot) => endYear(robot).known).length) },
        { label: "Latest exit", value: ends.length ? String(Math.max(...ends)) : "—" },
      ];
    },
    relatedRankings: ["best-home-robots"],
  },
];

/** Throws at import so a bad config fails `next build`, not a visitor. */
function validateLists(configs: ListConfig[]): void {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const columnOwners = new Map<string, Set<string>>();

  for (const config of configs) {
    for (const column of config.columns) {
      const owners = columnOwners.get(column.id) ?? new Set<string>();
      owners.add(config.slug);
      columnOwners.set(column.id, owners);
    }
  }

  for (const config of configs) {
    const where = `lists: "${config.slug || "(no slug)"}"`;
    for (const field of ["slug", "title", "h1", "description", "eyebrow"] as const) {
      if (!config[field]?.trim()) errors.push(`${where} is missing ${field}`);
    }
    if (slugs.has(config.slug)) errors.push(`${where} duplicates another slug`);
    slugs.add(config.slug);
    if (!LIST_HIGHLIGHT_TYPES.includes(config.highlight)) {
      errors.push(`${where} has unknown highlight "${config.highlight}"`);
    }
    if (config.columns.some((column) => TEMPLATE_COLUMN_IDS.has(column.id))) {
      errors.push(`${where} redefines a template column (robot, check, lastChecked)`);
    }
    const unique = config.columns.filter((column) => columnOwners.get(column.id)?.size === 1);
    if (unique.length === 0) {
      errors.push(`${where} needs at least one column no other list has`);
    }
    for (const text of [config.title, config.h1, config.description]) {
      if (text.includes("—")) errors.push(`${where} uses an em dash in copy`);
    }

    const rows = getRobots().filter(config.filter).sort(config.sort);
    const summary = config.summary(rows);
    if (summary.length < 2) errors.push(`${where} summary needs at least 2 sentences`);
    if (summary.some((sentence) => !/[.!?]$/.test(sentence.trim()))) {
      errors.push(`${where} summary sentences must end with punctuation`);
    }
    if (!summary.some((sentence) => /\d/.test(sentence))) {
      errors.push(`${where} summary needs at least one number`);
    }
  }

  if (errors.length > 0) throw new Error(errors.join("\n"));
}

validateLists(LIST_CONFIGS);

const notesBySlug = new Map(
  (listNotes as ListNote[]).map((note) => [note.slug, note]),
);

function resolveList(config: ListConfig): ResolvedList {
  const rows = getRobots().filter(config.filter).sort(config.sort);
  const note = notesBySlug.get(config.slug) ?? null;
  const minRows = config.minRows ?? DEFAULT_MIN_ROWS;
  const blockers: string[] = [];
  if (rows.length < minRows) blockers.push(`${rows.length} rows, needs ${minRows}`);
  if (!note) blockers.push(`no editor note at data/lists/${config.slug}.md`);
  else if (note.wordCount < MIN_NOTE_WORDS) {
    blockers.push(`editor note has ${note.wordCount} words, needs ${MIN_NOTE_WORDS}`);
  }
  const lastModified = rows.reduce(
    (latest, robot) => (robot.lastUpdated > latest ? robot.lastUpdated : latest),
    "",
  );

  return {
    config,
    slug: config.slug,
    title: fillYear(config.title),
    h1: fillYear(config.h1),
    description: fillYear(config.description),
    rows,
    summary: config.summary(rows),
    stats: config.stats(rows),
    note,
    lastModified,
    published: blockers.length === 0,
    blockers,
  };
}

let resolved: ResolvedList[] | null = null;

/** Every configured list, published or not. Use `getPublishedLists` for pages. */
export function getAllLists(): ResolvedList[] {
  resolved ??= LIST_CONFIGS.map(resolveList);
  return resolved;
}

export function getPublishedLists(): ResolvedList[] {
  return getAllLists().filter((list) => list.published);
}

export function getListBySlug(slug: string): ResolvedList | undefined {
  return getPublishedLists().find((list) => list.slug === slug);
}

export function isListSlug(slug: string): boolean {
  return LIST_CONFIGS.some((config) => config.slug === slug);
}

export function listPath(slug: string): string {
  return `/lists/${slug}/`;
}

export function listCitation(list: ResolvedList, date: string): string {
  return `HomeBotRadar, '${list.title}', updated ${date}, ${siteConfig.url}${listPath(list.slug)}`;
}

export interface RobotListAppearance {
  list: ResolvedList;
  /** Null when the robot sits in the unranked trailing group. */
  position: number | null;
  total: number;
}

export function listsForRobot(slug: string): RobotListAppearance[] {
  return getPublishedLists().flatMap((list): RobotListAppearance[] => {
    const robot = list.rows.find((row) => row.slug === slug);
    if (!robot) return [];
    const group = list.config.trailingGroup;
    if (group?.test(robot)) return [{ list, position: null, total: list.rows.length }];
    const ranked = group ? list.rows.filter((row) => !group.test(row)) : list.rows;
    return [{ list, position: ranked.indexOf(robot) + 1, total: list.rows.length }];
  });
}
