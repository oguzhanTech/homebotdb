import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { uiCopy } from "@/config/ui-copy";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getPublishedLists } from "@/lib/lists";
import { TopBar } from "@/components/layout/TopBar";
import { ListCard } from "@/components/lists/ListCard";

export const metadata: Metadata = buildPageMetadata({
  title: "Home Robot Data Lists: Prices, Releases & Exits",
  description:
    "Data tables built from the HomeBotRadar catalog: humanoid prices, the cheapest robots you can buy, upcoming releases and discontinued models.",
  path: "/lists",
});

export default function ListsPage() {
  const lists = getPublishedLists();
  const robots = new Set(lists.flatMap((list) => list.rows.map((robot) => robot.slug)));
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: siteConfig.name, path: "/" },
    { name: uiCopy.nav.lists, path: "/lists" },
  ]);

  return (
    <main className="px-3.5 py-5 sm:px-7 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <TopBar />
      <div className="mb-6 max-w-3xl">
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
          {uiCopy.nav.lists}
        </div>
        <h1 className="mt-1 text-3xl font-medium tracking-tight">Home robot data lists</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#565f6b]">
          Rankings pick a best. Lists just lay out the facts: every row comes from the catalog, every
          figure shows whether it was confirmed, and each table updates when a robot record changes.{" "}
          {lists.length} lists cover {robots.size} robots.
        </p>
      </div>
      <div className="grid items-stretch gap-3 sm:grid-cols-2">
        {lists.map((list) => (
          <ListCard key={list.slug} list={list} />
        ))}
      </div>
    </main>
  );
}
