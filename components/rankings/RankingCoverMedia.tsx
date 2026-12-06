import { getPrimaryRobotImage } from "@/lib/robot-images";
import type { RankingCover } from "@/lib/ranking-covers";
import type { Robot } from "@/types/robot";
import { cn } from "@/lib/utils";

interface RankingCoverMediaProps {
  cover?: RankingCover;
  leadRobot: Robot;
  /** Card vs detail hero sizing. */
  size?: "card" | "hero";
  className?: string;
  /** When true, fill the parent instead of enforcing aspect ratio. */
  fill?: boolean;
}

export function RankingCoverMedia({
  cover,
  leadRobot,
  size = "card",
  className,
  fill = false,
}: RankingCoverMediaProps) {
  const robotSrc = getPrimaryRobotImage(leadRobot);
  const isHero = size === "hero";
  const aspect = cover?.aspect ?? "16/9";

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#ebe7e0]",
        !fill && (aspect === "4/3" ? "aspect-[4/3]" : "aspect-[16/9]"),
        fill && "absolute inset-0",
        isHero && !fill ? "rounded-[22px] border border-line shadow-card" : null,
        className,
      )}
    >
      {cover ? (
        <img
          src={cover.backgroundSrc}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
      ) : (
        <div
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_0%,#f4f1eb_0%,#e4dfd6_55%,#d5cfc4_100%)]"
          aria-hidden
        />
      )}
      {/* Soft floor vignette so the cutout reads as sitting in the room */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/[0.16] to-transparent"
        aria-hidden
      />
      {robotSrc ? (
        <img
          src={robotSrc}
          alt=""
          className={cn(
            "absolute bottom-0 right-[4%] object-contain object-bottom drop-shadow-[0_14px_22px_rgba(20,24,32,0.32)]",
            isHero
              ? "h-[58%] max-w-[40%] sm:right-[7%]"
              : "h-[68%] max-w-[50%]",
          )}
          draggable={false}
        />
      ) : null}
    </div>
  );
}
