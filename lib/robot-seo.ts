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

export function buildRobotSeoTitle(robot: Pick<Robot, "name" | "brand">): string {
  const year = new Date().getUTCFullYear();
  return `${getRobotDisplayName(robot)} Price, Specs & Availability (${year})`;
}

function hasUsablePrice(robot: Pick<Robot, "price">): boolean {
  const price = robot.price.trim();
  if (!price) return false;
  const lower = price.toLowerCase();
  return lower !== "unknown" && lower !== "n/a" && lower !== "tba";
}

function formatRegionPhrase(
  countries: string[],
): string | undefined {
  if (countries.length === 0) return undefined;

  const shortLabels = countries.map(
    (country) => COUNTRY_SHORT[country] ?? country,
  );

  if (shortLabels.length === 1) return ` in ${shortLabels[0]}`;
  if (shortLabels.length === 2) {
    return ` in ${shortLabels[0]} and ${shortLabels[1]}`;
  }
  return ` in ${shortLabels[0]}, ${shortLabels[1]}, and more`;
}

function availabilityClause(
  robot: Pick<Robot, "commercialStatus" | "countriesAvailable">,
): string {
  const region = formatRegionPhrase(robot.countriesAvailable);

  switch (robot.commercialStatus) {
    case "buy_now":
      return region
        ? `and is available to buy now${region}`
        : "and is available to buy now";
    case "pre_order":
      return region
        ? `and is available to pre-order${region}`
        : "and is available to pre-order";
    case "waitlist":
      return region
        ? `and is on a waitlist${region}`
        : "and is on a waitlist";
    case "coming_soon":
      return "and is coming soon";
    case "prototype":
      return "and is still a prototype";
    case "limited":
      return region
        ? `and has limited availability${region}`
        : "and has limited availability";
    case "discontinued":
      return "and is discontinued";
    case "unknown":
    default:
      return "with availability still unconfirmed";
  }
}

function priceClause(
  robot: Pick<Robot, "price" | "priceStatus" | "commercialStatus">,
): string | undefined {
  if (!hasUsablePrice(robot)) return undefined;

  if (robot.commercialStatus === "discontinued") {
    return `Last listed price was ${robot.price}`;
  }

  if (robot.priceStatus === "estimate" || robot.priceStatus === "coming_soon") {
    return `is estimated at ${robot.price}`;
  }

  if (robot.priceStatus === "unknown") return undefined;

  return `costs ${robot.price}`;
}

/**
 * SERP description from catalog fields. Profile JSON-LD keeps shortDescription.
 */
export function buildRobotSeoDescription(
  robot: Pick<
    Robot,
    | "name"
    | "brand"
    | "price"
    | "priceStatus"
    | "commercialStatus"
    | "countriesAvailable"
    | "readinessScore"
  >,
): string {
  const display = getRobotDisplayName(robot);
  const price = priceClause(robot);
  const availability = availabilityClause(robot);
  const readiness = `Readiness ${robot.readinessScore}/100.`;
  const closer = "Specs, price history, and where to buy.";

  if (robot.commercialStatus === "discontinued") {
    if (price) {
      return `${display} is discontinued. ${price}. ${readiness} ${closer}`;
    }
    return `${display} is discontinued. ${readiness} ${closer}`;
  }

  if (price?.startsWith("costs ") || price?.startsWith("is estimated ")) {
    // "Sony aibo costs $X and is available…" / "Tesla Optimus Gen 2 is estimated at $X and is coming soon."
    return `${display} ${price} ${availability}. ${readiness} ${closer}`;
  }

  if (price?.startsWith("Last listed")) {
    return `${display} ${availability}. ${price}. ${readiness} ${closer}`;
  }

  // No usable price: lead with display + availability only.
  if (availability.startsWith("and ")) {
    return `${display} ${availability.slice(4)}. ${readiness} ${closer}`;
  }
  if (availability.startsWith("with ")) {
    return `${display} ${availability}. ${readiness} ${closer}`;
  }

  return `${display} ${availability}. ${readiness} ${closer}`;
}
