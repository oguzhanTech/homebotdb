import type { PrimaryTask, RobotType } from "@/types/robot";
import { uiCopy } from "@/config/ui-copy";
import { filterRobots } from "@/lib/data/repository";

export interface RobotCategoryHub {
  slug: string;
  title: string;
  /** Search-facing `<title>`; the on-page heading keeps `title`. */
  seoTitle?: string;
  /** List pages linked above the category table. */
  listSlugs?: string[];
  description: string;
  icon: string;
  filterType: "type" | "task";
  filterValue: RobotType | PrimaryTask;
}

export const ROBOT_CATEGORY_HUBS: RobotCategoryHub[] = [
  {
    slug: "humanoid",
    title: "Humanoid Robots",
    seoTitle: "Humanoid Robots for the Home: All Models & Prices",
    listSlugs: ["humanoid-robot-prices"],
    description: "Bipedal home and companion robots with arms and mobility.",
    icon: uiCopy.categoryMissionIcons.humanoid,
    filterType: "type",
    filterValue: "humanoid",
  },
  {
    slug: "home-assistant",
    title: "Home Assistant Robots",
    seoTitle: "Home Assistant Robots: Prices & Availability",
    description: "Robots built for daily help, presence, and household tasks.",
    icon: uiCopy.categoryMissionIcons.homeAssistant,
    filterType: "task",
    filterValue: "home_assistant",
  },
  {
    slug: "elder-care",
    title: "Elder Care Robots",
    seoTitle: "Elder Care Robots: Companions for Seniors Compared",
    description: "Companions and assistants focused on aging in place.",
    icon: uiCopy.categoryMissionIcons.elderCare,
    filterType: "task",
    filterValue: "elder_care",
  },
  {
    slug: "conversation",
    title: "Conversation Robots",
    seoTitle: "AI Companion Robots That Talk: All Models Compared",
    description: "Social bots tuned for chat, memory, and emotional presence.",
    icon: uiCopy.categoryMissionIcons.conversation,
    filterType: "task",
    filterValue: "conversation",
  },
  {
    slug: "zoomorphic",
    title: "Robot Pets & Animal-like Companions",
    seoTitle: "Robot Pets: Every AI Robot Dog, Cat & Companion",
    description:
      "Robot pets and animal-like companions you can compare by price, readiness, and availability.",
    icon: uiCopy.categoryMissionIcons.zoomorphic,
    filterType: "type",
    filterValue: "zoomorphic",
  },
  {
    slug: "desktop",
    title: "Desktop Robots",
    seoTitle: "AI Desk Robots: Every Desktop Companion Compared",
    description: "Tabletop assistants, kits, and compact desk companions.",
    icon: uiCopy.categoryMissionIcons.desktop,
    filterType: "type",
    filterValue: "desktop",
  },
];

const categoryBySlug = new Map(
  ROBOT_CATEGORY_HUBS.map((category) => [category.slug, category]),
);

export function getRobotCategoryBySlug(
  slug: string,
): RobotCategoryHub | undefined {
  return categoryBySlug.get(slug);
}

export function getAllCategorySlugs(): string[] {
  return ROBOT_CATEGORY_HUBS.map((category) => category.slug);
}

export function isCategorySlug(slug: string): boolean {
  return categoryBySlug.has(slug);
}

export function getCategoryRobotCount(category: RobotCategoryHub): number {
  if (category.filterType === "type") {
    return filterRobots({ type: category.filterValue as RobotType }).length;
  }
  return filterRobots({
    primaryTask: category.filterValue as PrimaryTask,
  }).length;
}

export function getCategoryLockedFilters(
  category: RobotCategoryHub,
): { type?: RobotType; primaryTask?: PrimaryTask } {
  if (category.filterType === "type") {
    return { type: category.filterValue as RobotType };
  }
  return { primaryTask: category.filterValue as PrimaryTask };
}

export function getCategorySearchParams(
  category: RobotCategoryHub,
): Record<string, string> {
  if (category.filterType === "type") {
    return { type: category.filterValue };
  }
  return { task: category.filterValue };
}
