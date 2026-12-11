import type { Robot } from "@/types/robot";

/** Corporate noise stripped when checking whether the model name already carries the brand. */
const BRAND_NOISE_TOKENS = new Set([
  "ai",
  "robotics",
  "robot",
  "robots",
  "tech",
  "technologies",
  "technology",
  "industries",
  "industry",
  "heavy",
  "company",
  "co",
  "inc",
  "ltd",
  "llc",
  "corp",
  "corporation",
  "group",
  "labs",
  "lab",
  "systems",
  "smart",
]);

const COUNTRY_SHORT: Record<string, string> = {
  "United States": "the US",
  "United Kingdom": "the UK",
  Japan: "Japan",
  China: "China",
  Germany: "Germany",
  France: "France",
  Canada: "Canada",
};

/** Google truncates meta descriptions past roughly this many characters. */
const MAX_DESCRIPTION_LENGTH = 155;

function brandTokensForOverlap(brand: string): string[] {
  return brand
    .split(/[\s/]+/)
    .map((token) => token.replace(/[^a-zA-Z0-9]/g, "").toLowerCase())
    .filter((token) => token.length > 0 && !BRAND_NOISE_TOKENS.has(token));
}

/**
 * Shopper-facing name for titles and meta: add brand only when the model
 * string does not already carry a meaningful brand token.
 */
export function getRobotDisplayName(
  robot: Pick<Robot, "name" | "brand">,
): string {
  const name = robot.name.trim();
  const brand = robot.brand.trim();
  if (!brand) return name;

  const nameLower = name.toLowerCase();
  const brandLower = brand.toLowerCase();

  if (nameLower.includes(brandLower)) return name;

  const tokens = brandTokensForOverlap(brand);
  if (
    tokens.some(
      (token) =>
        nameLower === token ||
        nameLower.startsWith(`${token} `) ||
        nameLower.includes(` ${token} `) ||
        nameLower.endsWith(` ${token}`) ||
        nameLower.startsWith(token),
    )
  ) {
    return name;
  }

  return `${brand} ${name}`;
}

/** Name people search for on Google; falls back to the brand-aware display name. */
export function getRobotSearchName(
  robot: Pick<Robot, "name" | "brand" | "searchName">,
): string {
  return robot.searchName?.trim() || getRobotDisplayName(robot);
}

type RobotSeoFields = Pick<
  Robot,
  | "name"
  | "brand"
  | "searchName"
  | "price"
  | "commercialStatus"
  | "countriesAvailable"
  | "readinessScore"
>;

/** Titles are baked in at build time, so the year only rolls over on redeploy. */
export function currentYear(): number {
  return new Date().getFullYear();
}

/** "$279", "$74,500+", "$20,000-$30,000" count; "TBA", "Unknown" do not. */
function getListedPrice(robot: Pick<Robot, "price">): string | undefined {
  const price = robot.price.trim();
  return /\d/.test(price) ? price : undefined;
}

/** First two or three sale countries, e.g. "the US, Japan, and the UK". */
function formatCountries(countries: string[]): string | undefined {
  const hasGlobal = countries.some((country) => /global/i.test(country));
  const labels = countries
    .filter((country) => !/global/i.test(country))
    .map((country) => COUNTRY_SHORT[country] ?? country);

  const shown = labels.length > 3 ? labels.slice(0, 2) : labels;
  if (labels.length > 3) shown.push("more");
  else if (hasGlobal) shown.push("other countries");

  if (shown.length === 0) return undefined;
  if (shown.length === 1) return shown[0];
  if (shown.length === 2) return `${shown[0]} and ${shown[1]}`;
  return `${shown.slice(0, -1).join(", ")}, and ${shown[shown.length - 1]}`;
}

export function buildRobotSeoTitle(robot: RobotSeoFields): string {
  const name = getRobotSearchName(robot);
  const price = getListedPrice(robot);
  const year = currentYear();
  const fallback = `${name} Price, Specs & Availability (${year})`;

  switch (robot.commercialStatus) {
    case "buy_now":
      return price
        ? `${name} Price: ${price} (${year}) – Specs & Where to Buy`
        : fallback;
    case "pre_order":
      return price
        ? `${name} Price: ${price} Pre-Order – Ship Date & Specs`
        : fallback;
    case "coming_soon":
    case "prototype":
    case "waitlist":
      return `${name} Price & Release Date: Can You Buy One?`;
    case "limited":
      return price ? `${name} Price: ${price} – Who Can Buy It (${year})` : fallback;
    case "discontinued":
      return `${name} Discontinued: Can You Still Buy One? (${year})`;
    case "unknown":
    default:
      return fallback;
  }
}

/** First candidate that fits; later candidates drop optional detail. */
function fitDescription(candidates: string[]): string {
  const fit = candidates.find(
    (candidate) => candidate.length <= MAX_DESCRIPTION_LENGTH,
  );
  if (fit) return fit;

  const shortest = candidates[candidates.length - 1];
  const cut = shortest.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * SERP description from catalog fields. Profile JSON-LD keeps shortDescription.
 */
export function buildRobotSeoDescription(robot: RobotSeoFields): string {
  const name = getRobotSearchName(robot);
  const price = getListedPrice(robot);
  const countries = formatCountries(robot.countriesAvailable);
  const inCountries = countries ? ` in ${countries}` : "";
  const readiness = `Readiness ${robot.readinessScore}/100.`;

  switch (robot.commercialStatus) {
    case "buy_now": {
      const lead = price
        ? `${name} costs ${price} and is on sale now`
        : `${name} is on sale now`;
      const closer = "Full specs, price history and where to buy.";
      return fitDescription([
        `${lead}${inCountries}. ${readiness} ${closer}`,
        `${lead}. ${readiness} ${closer}`,
        `${lead}. ${closer}`,
      ]);
    }
    case "pre_order": {
      const lead = price
        ? `${name} is up for pre-order at ${price}.`
        : `${name} is up for pre-order.`;
      return fitDescription([
        `${lead} Ship date, deposit, specs and how it compares to other home robots.`,
        `${lead} Ship date, deposit and specs.`,
      ]);
    }
    case "limited": {
      const lead = price
        ? `${name} costs ${price} and is sold in limited numbers`
        : `${name} is sold in limited numbers`;
      const closer = "Who can buy it, full specs and what to order instead.";
      return fitDescription([
        `${lead}${inCountries}. ${closer}`,
        `${lead}. ${closer}`,
      ]);
    }
    case "coming_soon":
    case "prototype":
    case "waitlist":
      return fitDescription([
        `${name} is not on sale yet. Expected price, release timing, and what you can buy instead today.`,
        `${name} is not on sale yet. Expected price and release timing.`,
      ]);
    case "discontinued":
      return fitDescription([
        `${name} is discontinued. What happened, whether you can still buy one, and the best alternatives in ${currentYear()}.`,
        `${name} is discontinued. Whether you can still buy one, and the best alternatives.`,
      ]);
    case "unknown":
    default:
      return fitDescription([
        `${name} price, specs and availability. ${readiness} What is confirmed and what is still unknown.`,
        `${name} price, specs and availability. ${readiness}`,
      ]);
  }
}
