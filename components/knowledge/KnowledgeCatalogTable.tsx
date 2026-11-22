import Link from "next/link";
import { uiCopy } from "@/config/ui-copy";
import { getRobotBySlug } from "@/lib/data/repository";
import { getPrimaryRobotImage } from "@/lib/robot-images";
import { COMMERCIAL_STATUS_LABELS } from "@/types/robot";
import { RobotAvatarHoverPreview } from "@/components/robot/RobotAvatarHoverPreview";

export function KnowledgeCatalogTable({ slugs }: { slugs: string[] }) {
  const robots = slugs
    .map((slug) => getRobotBySlug(slug))
    .filter((robot) => robot !== undefined);

  if (robots.length === 0) return null;

  return (
    <figure className="mt-5 overflow-hidden rounded-[18px] border border-line bg-white shadow-card">
      <figcaption className="border-b border-line px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-blue sm:px-5">
        {uiCopy.knowledge.catalogTable}
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              <th className="px-4 py-2 font-bold sm:px-5">{uiCopy.knowledge.robotsInAnswer}</th>
              <th className="px-3 py-2 font-bold">{uiCopy.knowledge.catalogPrice}</th>
              <th className="px-4 py-2 font-bold sm:px-5">{uiCopy.knowledge.catalogStatus}</th>
            </tr>
          </thead>
          <tbody>
            {robots.map((robot) => (
              <tr key={robot.slug} className="border-b border-line last:border-b-0">
                <td className="px-4 py-2.5 sm:px-5">
                  <Link
                    href={`/robots/${robot.slug}`}
                    className="flex cursor-pointer items-center gap-3 hover:text-blue"
                  >
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-panel">
                      <RobotAvatarHoverPreview
                        name={robot.name}
                        imageUrl={getPrimaryRobotImage(robot)}
                        size="sm"
                        className="h-full w-full"
                      />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">{robot.name}</span>
                      <span className="block text-[11px] text-muted">{robot.brand}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-2.5 font-mono text-base font-semibold tracking-tight text-ink">
                  {robot.price}
                </td>
                <td className="px-4 py-2.5 sm:px-5">
                  <span className="inline-flex rounded-full bg-blue-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue">
                    {COMMERCIAL_STATUS_LABELS[robot.commercialStatus]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-line px-4 py-2.5 text-xs leading-relaxed text-muted sm:px-5">
        {uiCopy.knowledge.catalogNote}
      </p>
    </figure>
  );
}
