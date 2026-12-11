"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/** Plain, serializable robot facts for the chart hover card. Built on the server. */
export interface ChartRobotInfo {
  slug: string;
  name: string;
  brand: string;
  image?: string;
  status: string;
  price: string;
  priceConfirmed: boolean;
  readiness: number;
  reality: number;
  blurb: string;
  /** One list-specific fact, e.g. "First shown 2018" or "156 cm". */
  fact?: { label: string; value: string };
}

const CARD_WIDTH = 288;
const GAP = 10;
const VIEWPORT_PAD = 10;
const HIDE_DELAY_MS = 120;

function ScoreMeter({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">{label}</span>
        <span className="font-mono text-[11px] font-bold text-ink">{value}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue to-blue/60"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

function HoverCard({
  info,
  anchor,
  onEnter,
  onLeave,
}: {
  info: ChartRobotInfo;
  anchor: DOMRect;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const height = card.offsetHeight;
    let left = anchor.left + anchor.width / 2 - CARD_WIDTH / 2;
    left = Math.max(VIEWPORT_PAD, Math.min(left, window.innerWidth - VIEWPORT_PAD - CARD_WIDTH));
    let top = anchor.top - GAP - height;
    if (top < VIEWPORT_PAD) top = anchor.bottom + GAP;
    setPos({ top, left });
  }, [anchor]);

  return (
    <div
      ref={cardRef}
      role="tooltip"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{
        position: "fixed",
        top: pos?.top ?? -9999,
        left: pos?.left ?? -9999,
        width: CARD_WIDTH,
        zIndex: 200,
        visibility: pos ? "visible" : "hidden",
      }}
      className="animate-[chart-card-in_140ms_ease-out] overflow-hidden rounded-[18px] border border-line bg-white text-left shadow-[0_18px_50px_rgba(8,11,18,0.18)]"
    >
      <div className="flex gap-3 p-3.5">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-line bg-[#f6f7f9]">
          {info.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={info.image} alt="" className="h-full w-full object-contain" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{info.brand}</div>
          <div className="truncate text-[15px] font-semibold leading-tight text-ink">{info.name}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-md border border-blue/35 bg-blue-soft px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-blue">
              {info.status}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px border-y border-line bg-line">
        <div className="bg-white px-3.5 py-2.5">
          <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Price</div>
          <div className="mt-0.5 break-words font-mono text-[13px] font-bold leading-snug text-ink">{info.price}</div>
          <div className={info.priceConfirmed ? "text-[10px] font-semibold text-blue" : "text-[10px] text-muted"}>
            {info.priceConfirmed ? "Confirmed" : "Unconfirmed"}
          </div>
        </div>
        <div className="bg-white px-3.5 py-2.5">
          {info.fact ? (
            <>
              <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">{info.fact.label}</div>
              <div className="mt-0.5 truncate font-mono text-[13px] font-bold text-ink">{info.fact.value}</div>
            </>
          ) : (
            <>
              <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">Combined</div>
              <div className="mt-0.5 font-mono text-[13px] font-bold text-ink">{info.readiness + info.reality}</div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2 px-3.5 pt-3">
        <ScoreMeter label="Readiness" value={info.readiness} />
        <ScoreMeter label="Reality" value={info.reality} />
      </div>

      {info.blurb ? (
        <p className="line-clamp-2 px-3.5 pt-2.5 text-xs leading-relaxed text-[#565f6b]">{info.blurb}</p>
      ) : null}

      <div className="px-3.5 pb-3.5 pt-2.5">
        <Link
          href={`/robots/${info.slug}`}
          className="inline-flex cursor-pointer items-center text-[11px] font-bold uppercase tracking-wider text-blue hover:underline"
        >
          Open robot page →
        </Link>
      </div>
    </div>
  );
}

function useHoverCard() {
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
  }, []);

  const show = useCallback(
    (element: Element) => {
      cancelHide();
      setAnchor(element.getBoundingClientRect());
    },
    [cancelHide],
  );

  const scheduleHide = useCallback(() => {
    cancelHide();
    hideTimer.current = setTimeout(() => setAnchor(null), HIDE_DELAY_MS);
  }, [cancelHide]);

  useEffect(() => {
    if (!anchor) return;
    const hide = () => setAnchor(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [anchor]);

  useEffect(() => cancelHide, [cancelHide]);

  return { anchor, show, scheduleHide, cancelHide };
}

function Portal({
  info,
  anchor,
  onEnter,
  onLeave,
}: {
  info: ChartRobotInfo;
  anchor: DOMRect | null;
  onEnter: () => void;
  onLeave: () => void;
}) {
  if (!anchor || typeof document === "undefined") return null;
  return createPortal(
    <HoverCard info={info} anchor={anchor} onEnter={onEnter} onLeave={onLeave} />,
    document.body,
  );
}

/** Wraps SVG chart content (a label, a dot, a bar) that should open the robot card. */
export function SvgRobotHover({ info, children }: { info: ChartRobotInfo; children: React.ReactNode }) {
  const { anchor, show, scheduleHide, cancelHide } = useHoverCard();
  return (
    <>
      <a
        href={`/robots/${info.slug}`}
        aria-label={`${info.name} by ${info.brand}`}
        className="cursor-pointer [&_text]:transition-colors hover:[&_text]:fill-blue focus:outline-none focus-visible:[&_text]:fill-blue"
        onMouseEnter={(event) => show(event.currentTarget)}
        onMouseLeave={scheduleHide}
        onFocus={(event) => show(event.currentTarget)}
        onBlur={scheduleHide}
      >
        {children}
      </a>
      <Portal info={info} anchor={anchor} onEnter={cancelHide} onLeave={scheduleHide} />
    </>
  );
}

/** Same card for HTML chart labels (country list, silhouettes). */
export function HtmlRobotHover({
  info,
  children,
  className,
}: {
  info: ChartRobotInfo;
  children: React.ReactNode;
  className?: string;
}) {
  const { anchor, show, scheduleHide, cancelHide } = useHoverCard();
  return (
    <>
      <Link
        href={`/robots/${info.slug}`}
        className={className}
        onMouseEnter={(event) => show(event.currentTarget)}
        onMouseLeave={scheduleHide}
        onFocus={(event) => show(event.currentTarget)}
        onBlur={scheduleHide}
      >
        {children}
      </Link>
      <Portal info={info} anchor={anchor} onEnter={cancelHide} onLeave={scheduleHide} />
    </>
  );
}
