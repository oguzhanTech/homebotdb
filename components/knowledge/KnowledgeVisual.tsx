import Link from "next/link";
import { uiCopy } from "@/config/ui-copy";
import { getRobotBySlug } from "@/lib/data/repository";
import { getPrimaryRobotImage } from "@/lib/robot-images";
import type { KnowledgeVisual as KnowledgeVisualKind } from "@/lib/knowledge";
import {
  COMMERCIAL_STATUS_LABELS,
  ROBOT_TYPE_LABELS,
  type Robot,
} from "@/types/robot";
import { RobotAvatarHoverPreview } from "@/components/robot/RobotAvatarHoverPreview";
import { KnowledgeCatalogTable } from "@/components/knowledge/KnowledgeCatalogTable";

function robotsFor(slugs: string[]): Robot[] {
  return slugs
    .map((slug) => getRobotBySlug(slug))
    .filter((robot) => robot !== undefined);
}

function KnowledgeCards({ slugs }: { slugs: string[] }) {
  const robots = robotsFor(slugs);
  if (robots.length === 0) return null;

  return (
    <figure className="mt-5">
      <figcaption className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue">
        {uiCopy.knowledge.cardsLabel}
      </figcaption>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {robots.map((robot) => (
          <Link
            key={robot.slug}
            href={`/robots/${robot.slug}`}
            className="flex cursor-pointer items-center gap-3 rounded-[18px] border border-line bg-white p-3 shadow-card hover:border-blue/30"
          >
            <span className="h-[120px] w-[120px] shrink-0 overflow-hidden rounded-xl border border-line bg-panel">
              <RobotAvatarHoverPreview
                name={robot.name}
                imageUrl={getPrimaryRobotImage(robot)}
                size="md"
                className="h-full w-full"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{robot.name}</span>
              <span className="block truncate text-[11px] text-muted">{robot.brand}</span>
              <span className="mt-2 inline-flex rounded-full bg-blue-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue">
                {COMMERCIAL_STATUS_LABELS[robot.commercialStatus]}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </figure>
  );
}

function KnowledgeFacts({ slugs }: { slugs: string[] }) {
  const robots = robotsFor(slugs);
  if (robots.length === 0) return null;

  return (
    <figure className="mt-5">
      <figcaption className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue">
        {uiCopy.knowledge.factsLabel}
      </figcaption>
      <div className="mt-2 grid gap-3">
        {robots.map((robot) => (
          <Link
            key={robot.slug}
            href={`/robots/${robot.slug}`}
            className="flex cursor-pointer flex-wrap items-center gap-3 rounded-[18px] border border-line bg-white px-3 py-3 shadow-card hover:border-blue/30 sm:gap-4 sm:px-4"
          >
            <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-panel">
              <RobotAvatarHoverPreview
                name={robot.name}
                imageUrl={getPrimaryRobotImage(robot)}
                size="sm"
                className="h-full w-full"
              />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink">{robot.name}</span>
              <span className="block text-[11px] text-muted">
                {ROBOT_TYPE_LABELS[robot.type]}
              </span>
            </span>
            <span className="grid shrink-0 grid-cols-2 gap-x-4 text-right">
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                  {uiCopy.knowledge.factHeight}
                </span>
                <span className="block font-mono text-sm font-semibold text-ink">{robot.height}</span>
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">
                  {uiCopy.knowledge.factWeight}
                </span>
                <span className="block font-mono text-sm font-semibold text-ink">{robot.weight}</span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </figure>
  );
}

function KnowledgePlaces({ slugs }: { slugs: string[] }) {
  const robots = robotsFor(slugs);
  if (robots.length === 0) return null;

  return (
    <figure className="mt-5">
      <figcaption className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue">
        {uiCopy.knowledge.placesLabel}
      </figcaption>
      <div className="mt-2 grid gap-3">
        {robots.map((robot) => {
          const countries = robot.countriesAvailable;
          const shown = countries.slice(0, 8);
          const extra = countries.length - shown.length;
          return (
            <div
              key={robot.slug}
              className="rounded-[18px] border border-line bg-white px-4 py-3 shadow-card"
            >
              <Link
                href={`/robots/${robot.slug}`}
                className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink hover:text-blue"
              >
                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-panel">
                  <RobotAvatarHoverPreview
                    name={robot.name}
                    imageUrl={getPrimaryRobotImage(robot)}
                    size="sm"
                    className="h-full w-full"
                  />
                </span>
                {robot.name}
              </Link>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {shown.length === 0 ? (
                  <span className="text-xs text-muted">{uiCopy.knowledge.placesEmpty}</span>
                ) : (
                  shown.map((country) => (
                    <span
                      key={country}
                      className="rounded-full border border-line bg-panel px-2.5 py-1 text-[11px] font-medium text-ink"
                    >
                      {country}
                    </span>
                  ))
                )}
                {extra > 0 ? (
                  <span className="rounded-full bg-blue-soft px-2.5 py-1 text-[11px] font-bold text-blue">
                    +{extra}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

export function KnowledgeVisual({
  visual,
  slugs,
}: {
  visual: KnowledgeVisualKind;
  slugs: string[];
}) {
  if (visual === "catalog") return <KnowledgeCatalogTable slugs={slugs} />;
  if (visual === "facts") return <KnowledgeFacts slugs={slugs} />;
  if (visual === "places") return <KnowledgePlaces slugs={slugs} />;
  return <KnowledgeCards slugs={slugs} />;
}
