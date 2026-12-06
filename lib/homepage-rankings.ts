import type { RankingArticle } from "@/lib/rankings";

/** UTC day bucket so the homepage ranking strip rotates once per day. */
export function homepageRankingDayIndex(now = Date.now()): number {
  return Math.floor(now / 86_400_000);
}

/**
 * Rotate through the catalog and take `count` rankings for the homepage strip.
 * Order follows each article's `order`, then shifts by the UTC day.
 */
export function pickHomepageRankings(
  articles: RankingArticle[],
  count = 4,
  now = Date.now(),
): RankingArticle[] {
  if (articles.length === 0) return [];
  if (articles.length <= count) return articles;

  const ordered = [...articles].sort((a, b) => a.order - b.order);
  const start = homepageRankingDayIndex(now) % ordered.length;
  const picked: RankingArticle[] = [];

  for (let i = 0; i < ordered.length && picked.length < count; i += 1) {
    picked.push(ordered[(start + i) % ordered.length]);
  }

  return picked;
}
