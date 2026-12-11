import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { legalConfig } from "@/config/legal";
import { parseCompareSlug } from "@/lib/compare";
import {
  getAllCategorySlugs,
  getCategoryLockedFilters,
  getRobotCategoryBySlug,
} from "@/lib/robot-categories";
import {
  filterRobots,
  getDataUpdates,
  getIndexableComparePairs,
  getNewsUpdates,
  getRobots,
} from "@/lib/data/repository";
import { isNewsSlugIndexable } from "@/data/news-index";
import { getRankings } from "@/lib/rankings";
import { getPublishedLists, listPath } from "@/lib/lists";
import {
  getKnowledgeAnswers,
  getKnowledgeCategoriesWithAnswers,
} from "@/lib/knowledge";

function dayStamp(day: string): Date | undefined {
  const parsed = new Date(`${day}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function isoStamp(iso: string): Date | undefined {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function latestDate(...dates: Array<Date | undefined>): Date | undefined {
  let latest: Date | undefined;
  for (const date of dates) {
    if (!date) continue;
    if (!latest || date > latest) latest = date;
  }
  return latest;
}

function latestFromIso(values: string[]): Date | undefined {
  return latestDate(...values.map((value) => isoStamp(value)));
}

function latestRobotDay(days: string[]): Date | undefined {
  return latestDate(...days.map((day) => dayStamp(day)));
}

/** Absolute URL matching `trailingSlash: true` and live canonicals. */
function sitemapUrl(path: string = "/"): string {
  const base = siteConfig.url.replace(/\/$/, "");
  if (!path || path === "/") return `${base}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized.endsWith("/") ? normalized : `${normalized}/`}`;
}

function entry(
  path: string,
  lastModified: Date | undefined,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
): MetadataRoute.Sitemap[number] {
  return {
    url: sitemapUrl(path),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const robots = getRobots();
  const robotsBySlug = new Map(robots.map((robot) => [robot.slug, robot]));
  const rankings = getRankings();
  const lists = getPublishedLists();
  const knowledgeAnswers = getKnowledgeAnswers();
  const newsUpdates = getNewsUpdates();
  const dataUpdates = getDataUpdates();
  const indexableCompares = getIndexableComparePairs();

  const robotsModified = latestRobotDay(robots.map((robot) => robot.lastUpdated));
  const rankingsModified = latestFromIso(rankings.map((article) => article.updatedAt));
  const listsModified = latestRobotDay(lists.map((list) => list.lastModified));
  const knowledgeModified = latestFromIso(
    knowledgeAnswers.map((answer) => answer.updatedAt),
  );
  const newsModified = latestFromIso(
    newsUpdates.map((update) => update.updatedAt || update.createdAt),
  );
  const updatesModified = latestFromIso(
    dataUpdates.map((update) => update.updatedAt || update.createdAt),
  );
  const compareModified = latestRobotDay(
    indexableCompares.flatMap((slug) =>
      parseCompareSlug(slug)
        .map((part) => robotsBySlug.get(part)?.lastUpdated)
        .filter((day): day is string => Boolean(day)),
    ),
  );
  const homeModified = latestDate(
    robotsModified,
    rankingsModified,
    knowledgeModified,
    newsModified,
    updatesModified,
  );
  const legalModified = isoStamp(legalConfig.lastUpdatedAt);

  const staticRoutes: MetadataRoute.Sitemap = [
    entry("/", homeModified, "daily", 1),
    entry("/robots", robotsModified, "daily", 0.95),
    entry("/rankings", rankingsModified, "weekly", 0.9),
    ...(lists.length > 0 ? [entry("/lists", listsModified, "weekly", 0.9)] : []),
    entry("/knowledge", knowledgeModified, "weekly", 0.85),
    entry("/compare", compareModified, "weekly", 0.8),
    entry("/updates", updatesModified, "daily", 0.9),
    entry("/news", newsModified, "daily", 0.85),
    // Wizard has no editorial timestamp; omit lastModified rather than invent one.
    entry("/wizard", undefined, "monthly", 0.5),
    entry("/about", isoStamp("2026-12-06T18:50:00.000Z"), "monthly", 0.65),
    entry("/method", isoStamp("2026-12-06T21:00:00.000Z"), "monthly", 0.65),
    entry("/privacy", legalModified, "yearly", 0.3),
    entry("/cookies", legalModified, "yearly", 0.3),
    entry("/terms", legalModified, "yearly", 0.3),
  ];

  const robotRoutes = robots.map((robot) =>
    entry(`/robots/${robot.slug}`, dayStamp(robot.lastUpdated), "weekly", 0.9),
  );

  const categoryRoutes = getAllCategorySlugs().map((slug) => {
    const category = getRobotCategoryBySlug(slug);
    const locked = category ? getCategoryLockedFilters(category) : {};
    const categoryRobots = filterRobots({
      ...locked,
      includeDiscontinued: true,
    });
    return entry(
      `/robots/${slug}`,
      latestRobotDay(categoryRobots.map((robot) => robot.lastUpdated)),
      "weekly",
      0.85,
    );
  });

  const newsRoutes = newsUpdates
    .filter((update) => isNewsSlugIndexable(update.slug))
    .map((update) =>
      entry(
        `/news/${update.slug}`,
        isoStamp(update.updatedAt || update.createdAt),
        "weekly",
        0.75,
      ),
    );

  const compareRoutes = indexableCompares.map((slug) => {
    const stamps = parseCompareSlug(slug)
      .map((part) => robotsBySlug.get(part)?.lastUpdated)
      .filter((day): day is string => Boolean(day));
    return entry(`/compare/${slug}`, latestRobotDay(stamps), "weekly", 0.75);
  });

  const rankingRoutes = rankings.map((article) =>
    entry(`/rankings/${article.slug}`, isoStamp(article.updatedAt), "weekly", 0.85),
  );

  const listRoutes = lists.map((list) =>
    entry(listPath(list.slug), dayStamp(list.lastModified), "weekly", 0.85),
  );

  const knowledgeCategoryRoutes = getKnowledgeCategoriesWithAnswers().map(
    (category) => {
      const stamps = knowledgeAnswers
        .filter((answer) => answer.category === category.slug)
        .map((answer) => answer.updatedAt);
      return entry(
        `/knowledge/${category.slug}`,
        latestFromIso(stamps),
        "weekly",
        0.8,
      );
    },
  );

  const knowledgeRoutes = knowledgeAnswers.map((answer) =>
    entry(
      `/knowledge/${answer.slug}`,
      isoStamp(answer.updatedAt),
      "weekly",
      0.8,
    ),
  );

  return [
    ...staticRoutes,
    ...robotRoutes,
    ...categoryRoutes,
    ...rankingRoutes,
    ...listRoutes,
    ...knowledgeCategoryRoutes,
    ...knowledgeRoutes,
    ...newsRoutes,
    ...compareRoutes,
  ];
}
