import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { uiCopy } from "@/config/ui-copy";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { absolutePageUrl, pageUrlWithFragment } from "@/lib/site-url";
import { formatDate } from "@/lib/utils";
import { getListBySlug, getPublishedLists, listCitation, listPath } from "@/lib/lists";
import { getRankingBySlug } from "@/lib/rankings";
import { TopBar } from "@/components/layout/TopBar";
import { MarkdownContent } from "@/components/update/MarkdownContent";
import { ListTable } from "@/components/lists/ListTable";
import { ListHighlight } from "@/components/lists/ListHighlight";
import { CiteBox } from "@/components/lists/CiteBox";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedLists().map((list) => ({ slug: list.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const list = getListBySlug(slug);
  if (!list) return {};

  return buildPageMetadata({
    title: list.title,
    description: list.description,
    path: listPath(list.slug),
  });
}

const pillClass =
  "inline-flex cursor-pointer items-center rounded-full border border-line bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#4d5662] transition-colors hover:border-blue/30 hover:text-blue";

export default async function ListDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const list = getListBySlug(slug);
  if (!list) notFound();

  const pagePath = listPath(list.slug);
  const pageUrl = absolutePageUrl(pagePath);
  const updated = formatDate(list.lastModified);
  const otherLists = getPublishedLists().filter((item) => item.slug !== list.slug);
  const rankings = list.config.relatedRankings
    .map((rankingSlug) => getRankingBySlug(rankingSlug))
    .filter((ranking) => ranking !== undefined);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: siteConfig.name, path: "/" },
    { name: uiCopy.nav.lists, path: "/lists" },
    { name: list.h1, path: pagePath },
  ]);
  const datasetLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: list.title,
    description: list.description,
    url: pageUrl,
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    dateModified: list.lastModified,
    creator: { "@id": pageUrlWithFragment("/", "organization") },
    publisher: { "@id": pageUrlWithFragment("/", "organization") },
    variableMeasured: ["Robot", ...list.config.columns.map((column) => column.label), "Last checked"],
    keywords: ["home robots", list.h1],
  };
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: list.h1,
    numberOfItems: list.rows.length,
    itemListElement: list.rows.map((robot, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: robot.name,
      url: absolutePageUrl(`/robots/${robot.slug}`),
    })),
  };

  return (
    <main className="px-3.5 py-5 sm:px-7 sm:py-7">
      {[breadcrumbLd, datasetLd, itemListLd].map((ld) => (
        <script
          key={ld["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <TopBar />
      <article className="mx-auto max-w-5xl">
        <header className="relative overflow-hidden rounded-[26px] border border-line bg-white px-5 py-7 shadow-card sm:px-8 sm:py-9">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:28px_28px]"
            aria-hidden
          />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
              <Link href="/lists" className="cursor-pointer text-blue">
                {uiCopy.nav.lists}
              </Link>
              <span className="text-muted">/</span>
              <span className="text-muted">{list.config.eyebrow}</span>
            </div>
            <h1 className="mt-3 max-w-3xl text-3xl font-medium tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
              {list.h1}
            </h1>
            <p className="mt-3 text-sm text-muted">
              Updated <time dateTime={list.lastModified}>{updated}</time> · {list.rows.length} robots
            </p>
            <dl className="mt-6 grid gap-px overflow-hidden rounded-[18px] border border-line bg-line sm:grid-cols-3">
              {list.stats.map((stat) => (
                <div key={stat.label} className="bg-white px-4 py-4">
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-ink">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section aria-label="Summary" className="mx-auto mt-7 max-w-3xl">
          <MarkdownContent
            content={list.summary.join(" ")}
            className="news-prose max-w-none text-[17px]"
          />
        </section>

        <div className="mt-7">
          <ListHighlight list={list} />
        </div>

        <section aria-labelledby="table-heading" className="mt-8">
          <h2 id="table-heading" className="mb-3 text-xl font-semibold tracking-tight">
            The full list
          </h2>
          <ListTable list={list} />
        </section>

        {list.note ? (
          <section aria-labelledby="note-heading" className="mx-auto mt-10 max-w-3xl">
            <h2 id="note-heading" className="text-xl font-semibold tracking-tight">
              How to read this list
            </h2>
            <MarkdownContent content={list.note.content} className="news-prose mt-3 max-w-none" />
            <p className="mt-3 text-xs text-muted">
              Editor note reviewed <time dateTime={list.note.reviewedAt}>{formatDate(list.note.reviewedAt)}</time>
            </p>
          </section>
        ) : null}

        <section className="mx-auto mt-8 max-w-3xl rounded-[18px] border border-line bg-panel/82 p-5 text-sm leading-relaxed text-[#4d5662] shadow-card">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Method</h2>
          <p className="mt-2">
            Rows come straight from the HomeBotRadar catalog and update when a robot record changes. The
            badge shows whether the {list.config.verify === "price" ? "price" : "sales status"} was
            confirmed on an official source. Read{" "}
            <Link href="/method" className="cursor-pointer font-semibold text-blue hover:underline">
              how we check robots
            </Link>{" "}
            for the full rules.
          </p>
        </section>

        <div className="mx-auto mt-6 max-w-3xl">
          <CiteBox citation={listCitation(list, updated)} />
        </div>

        <nav aria-label="Related" className="mx-auto mt-8 max-w-3xl rounded-[18px] border border-line bg-panel-strong p-5 shadow-card">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">Keep going</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/lists" className={pillClass}>
              All lists
            </Link>
            {otherLists.map((item) => (
              <Link key={item.slug} href={listPath(item.slug)} className={pillClass}>
                {item.h1}
              </Link>
            ))}
            {rankings.map((ranking) => (
              <Link key={ranking.slug} href={`/rankings/${ranking.slug}`} className={pillClass}>
                {ranking.h1 ?? ranking.title}
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </main>
  );
}
