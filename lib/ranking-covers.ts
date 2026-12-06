/**
 * Optional lifestyle covers for ranking cards and detail heroes.
 * Background is a still plate; the lead robot is composited in the UI from
 * the live ranking list so the product cutout stays catalog-accurate.
 */
export interface RankingCover {
  /** Background plate under /public */
  backgroundSrc: string;
  /** 16:9 reads best on cards; detail can go wider. */
  aspect: "16/9" | "4/3";
}

export const RANKING_COVERS: Partial<Record<string, RankingCover>> = {
  "best-home-robots": {
    backgroundSrc: "/images/rankings/best-home-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-humanoid-robots": {
    backgroundSrc: "/images/rankings/best-humanoid-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-robot-pets": {
    backgroundSrc: "/images/rankings/best-robot-pets-bg.jpg",
    aspect: "16/9",
  },
  "cheapest-home-robots": {
    backgroundSrc: "/images/rankings/cheapest-home-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-elder-care-robots": {
    backgroundSrc: "/images/rankings/best-elder-care-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-desktop-robots-under-500": {
    backgroundSrc: "/images/rankings/best-desktop-robots-under-500-bg.jpg",
    aspect: "16/9",
  },
  "home-robots-coming-soon": {
    backgroundSrc: "/images/rankings/home-robots-coming-soon-bg.jpg",
    aspect: "16/9",
  },
  "best-apartment-home-robots": {
    backgroundSrc: "/images/rankings/best-apartment-home-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-companion-robots": {
    backgroundSrc: "/images/rankings/best-companion-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-home-assistant-robots": {
    backgroundSrc: "/images/rankings/best-home-assistant-robots-bg.jpg",
    aspect: "16/9",
  },
  "best-home-robots-under-1000": {
    backgroundSrc: "/images/rankings/best-home-robots-under-1000-bg.jpg",
    aspect: "16/9",
  },
  "best-wheeled-home-robots": {
    backgroundSrc: "/images/rankings/best-wheeled-home-robots-bg.jpg",
    aspect: "16/9",
  },
};

export function getRankingCover(slug: string): RankingCover | undefined {
  return RANKING_COVERS[slug];
}
