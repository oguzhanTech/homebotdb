import rankingArticles from "@/data/rankings.generated.json";
import {
  getRobots,
  isIndexableCompareSlug,
} from "@/lib/data/repository";
import type { Robot } from "@/types/robot";

export type RankingListKey =
  | "buyable"
  | "humanoid"
  | "pets"
  | "elder"
  | "desktop500"
  | "apartment"
  | "companion"
  | "assistant"
  | "under1000"
  | "mobile";

export interface RankingFaq {
  q: string;
  a: string;
}

export interface RankingArticle {
  title: string;
  /** On-page heading when it should differ from the SEO `title`. */
  h1?: string;
  slug: string;
  description: string;
  summary: string;
  publishedAt: string;
  updatedAt: string;
  list: RankingListKey;
  order: number;
  compareSlugs: string[];
  faqs: RankingFaq[];
  content: string;
}

interface RankingSource extends RankingArticle {
  /** Replaces `title` in November and December. */
  holidayTitle?: string;
  /** Appended to the first paragraph in November and December. */
  holidayIntro?: string;
}

/** Pages are static, so year and season only move on a new build (see README). */
const buildDate = new Date();
const isHolidaySeason = buildDate.getMonth() >= 10;

function formatNameList(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "none";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * Catalog-driven tokens for ranking copy, so intros stay true when prices move.
 * "Buyable" means Buy Now or Pre-order with a confirmed price.
 */
function rankingTokens(list: RankingListKey): Record<string, string> {
  const robots = robotsForRanking(list);
  const buyable = robots
    .filter(
      (robot) =>
        isBuyable(robot) &&
        robot.priceStatus === "confirmed" &&
        parseUsdPrice(robot.price) !== null,
    )
    .sort(byPrice);
  const cheapest = buyable[0];
  const priciest = buyable[buyable.length - 1];

  return {
    year: String(buildDate.getFullYear()),
    count: String(robots.length),
    cheapestBuyable: cheapest ? `${cheapest.name} at ${cheapest.price}` : "none",
    priciestBuyable: priciest ? `${priciest.name} at ${priciest.price}` : "none",
    unpricedNames: formatNameList(
      robots.filter((robot) => !hasAnnouncedPrice(robot)).map((robot) => robot.name),
    ),
  };
}

function fillTokens(text: string, tokens: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (token, key: string) => tokens[key] ?? token);
}

function resolveRanking({
  holidayTitle,
  holidayIntro,
  ...article
}: RankingSource): RankingArticle {
  const tokens = rankingTokens(article.list);
  const fill = (text: string) => fillTokens(text, tokens);
  const title = isHolidaySeason && holidayTitle ? holidayTitle : article.title;
  const content =
    isHolidaySeason && holidayIntro
      ? article.content.replace(/\n\n|$/, (breakAfterIntro) => ` ${holidayIntro}${breakAfterIntro}`)
      : article.content;

  return {
    ...article,
    title: fill(title),
    ...(article.h1 ? { h1: fill(article.h1) } : {}),
    description: fill(article.description),
    summary: fill(article.summary),
    faqs: article.faqs.map((faq) => ({ q: fill(faq.q), a: fill(faq.a) })),
    content: fill(content),
  };
}

let resolvedArticles: RankingArticle[] | null = null;

/** Resolved on first use: tokens read the catalog through `robotsForRanking`. */
function getArticles(): RankingArticle[] {
  resolvedArticles ??= (rankingArticles as RankingSource[]).map(resolveRanking);
  return resolvedArticles;
}

export function getRankings(): RankingArticle[] {
  return [...getArticles()].sort((a, b) => a.order - b.order);
}

export function getRankingBySlug(slug: string): RankingArticle | undefined {
  return getArticles().find((article) => article.slug === slug);
}

export function parseUsdPrice(price: string): number | null {
  const match = price.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  if (!match) return null;
  const value = Number(match[0]);
  return Number.isFinite(value) ? value : null;
}

function byScore(a: Robot, b: Robot): number {
  const total = (robot: Robot) => robot.readinessScore + robot.realityScore;
  return (
    total(b) - total(a) ||
    b.readinessScore - a.readinessScore ||
    a.name.localeCompare(b.name)
  );
}

/** False for "TBA", "Unknown", and other prices with no figure. */
export function hasAnnouncedPrice(robot: Robot): boolean {
  return parseUsdPrice(robot.price) !== null;
}

/** Lowest figure first; a range sorts by its starting number. Unpriced rows go last. */
function byPrice(a: Robot, b: Robot): number {
  const priceA = parseUsdPrice(a.price) ?? Number.POSITIVE_INFINITY;
  const priceB = parseUsdPrice(b.price) ?? Number.POSITIVE_INFINITY;
  return priceA - priceB || a.name.localeCompare(b.name);
}

export function isBuyable(robot: Robot): boolean {
  return (
    robot.commercialStatus === "buy_now" ||
    robot.commercialStatus === "pre_order"
  );
}

const APARTMENT_EXCLUDED = new Set(["stretch-4", "isaac-1"]);

function isDesktopUnder500(robot: Robot): boolean {
  if (robot.type !== "desktop" || !isBuyable(robot)) return false;
  if (robot.priceStatus !== "confirmed") return false;
  const price = parseUsdPrice(robot.price);
  return price !== null && price < 500;
}

export function robotsForRanking(list: RankingListKey): Robot[] {
  const robots = getRobots();

  if (list === "humanoid") {
    return robots.filter((robot) => robot.type === "humanoid").sort(byScore);
  }

  if (list === "pets") {
    return robots
      .filter((robot) => robot.type === "zoomorphic" || robot.slug === "vector-2")
      .sort(byScore);
  }

  if (list === "elder") {
    return robots
      .filter((robot) => robot.primaryTask === "elder_care")
      .sort(byScore);
  }

  if (list === "desktop500") {
    return robots.filter(isDesktopUnder500).sort(byScore);
  }

  if (list === "apartment") {
    return robots
      .filter(
        (robot) =>
          isBuyable(robot) &&
          robot.type !== "humanoid" &&
          !APARTMENT_EXCLUDED.has(robot.slug),
      )
      .sort(byScore);
  }

  if (list === "companion") {
    return robots
      .filter((robot) => robot.primaryTask === "conversation")
      .sort(byScore);
  }

  if (list === "assistant") {
    return robots
      .filter((robot) => robot.primaryTask === "home_assistant")
      .sort(byScore);
  }

  if (list === "under1000") {
    return robots
      .filter((robot) => {
        if (!isBuyable(robot) || robot.priceStatus !== "confirmed") return false;
        const price = parseUsdPrice(robot.price);
        return price !== null && price < 1000;
      })
      .sort(byScore);
  }

  if (list === "mobile") {
    return robots.filter((robot) => robot.type === "mobile").sort(byScore);
  }

  return robots.filter(isBuyable).sort(byScore);
}

export function indexableCompareSlugs(slugs: string[]): string[] {
  return slugs.filter((slug) => isIndexableCompareSlug(slug));
}

export function rankingCategoryPath(list: RankingListKey): string | null {
  if (list === "humanoid") return "/robots/humanoid";
  if (list === "pets") return "/robots/zoomorphic";
  if (list === "elder") return "/robots/elder-care";
  if (list === "desktop500") return "/robots/desktop";
  if (list === "companion") return "/robots/conversation";
  if (list === "assistant") return "/robots/home-assistant";
  if (list === "under1000") return null;
  return "/robots";
}
