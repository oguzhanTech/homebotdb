import Link from "next/link";
import { siteConfig } from "@/config/site";
import { uiCopy } from "@/config/ui-copy";
import { buildPageMetadata } from "@/lib/seo";
import { absolutePageUrl, pageUrlWithFragment } from "@/lib/site-url";
import { TopBar } from "@/components/layout/TopBar";

const copy = uiCopy.method;

export const metadata = buildPageMetadata({
  title: `${copy.pageTitle} — ${siteConfig.name}`,
  description: copy.pageDescription,
  path: "/method",
});

export default function MethodPage() {
  const methodUrl = absolutePageUrl("/method");

  const methodJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": methodUrl,
    name: copy.pageTitle,
    url: methodUrl,
    description: copy.pageDescription,
    isPartOf: {
      "@id": pageUrlWithFragment("/", "website"),
    },
    publisher: {
      "@id": pageUrlWithFragment("/", "organization"),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(methodJsonLd) }}
      />
      <main className="min-w-0 px-3.5 py-5 sm:px-7 sm:py-7">
        <TopBar />

        <article className="relative mx-auto mt-4 max-w-3xl">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-6 -top-4 h-56 rounded-[28px] bg-[radial-gradient(ellipse_at_20%_0%,rgba(18,100,255,0.14),transparent_55%),radial-gradient(ellipse_at_90%_20%,rgba(8,11,18,0.05),transparent_45%)] sm:-inset-x-10"
          />

          <header className="relative">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {siteConfig.name}
            </div>
            <h1 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
              {copy.pageTitle}
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#4d5662]">
              {copy.lead}
            </p>
          </header>

          <section className="relative mt-12" aria-labelledby="method-what">
            <h2
              id="method-what"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.whatHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.whatBody1}</p>
              <p>{copy.whatBody2}</p>
            </div>
          </section>

          <section
            className="relative mt-12"
            aria-labelledby="method-readiness"
          >
            <h2
              id="method-readiness"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.readinessHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.readinessBody1}</p>
              <p>{copy.readinessBody2}</p>
              <p>{copy.readinessBody3}</p>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line/80 text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-2 pr-3 font-bold">
                      {copy.readinessBandProfile}
                    </th>
                    <th className="py-2 pr-3 font-bold">
                      {copy.readinessBandReadiness}
                    </th>
                    <th className="py-2 font-bold">
                      {copy.readinessBandReality}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {copy.readinessBands.map((band) => (
                    <tr
                      key={band.profile}
                      className="border-b border-line/60 text-[15px] text-[#565f6b]"
                    >
                      <td className="py-2.5 pr-3">{band.profile}</td>
                      <td className="py-2.5 pr-3 tabular-nums text-ink">
                        {band.readiness}
                      </td>
                      <td className="py-2.5 tabular-nums text-ink">
                        {band.reality}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section
            className="relative mt-12"
            aria-labelledby="method-freshness"
          >
            <h2
              id="method-freshness"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.freshnessHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.freshnessBody1}</p>
              <p>{copy.freshnessBody2}</p>
              <p>{copy.freshnessBody3}</p>
              <p className="rounded-lg border border-line/80 bg-[#f7f8fa] px-3.5 py-3 font-mono text-[13px] text-ink">
                {copy.freshnessFormula}
              </p>
            </div>
          </section>

          <section
            className="relative mt-12"
            aria-labelledby="method-confidence"
          >
            <h2
              id="method-confidence"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.confidenceHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.confidenceBody1}</p>
              <p>{copy.confidenceBody2}</p>
              <p>{copy.confidenceBody3}</p>
              <p className="rounded-lg border border-line/80 bg-[#f7f8fa] px-3.5 py-3 font-mono text-[13px] text-ink">
                {copy.confidenceFormula}
              </p>
            </div>
          </section>

          <section className="relative mt-12" aria-labelledby="method-sources">
            <h2
              id="method-sources"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.sourcesHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.sourcesBody1}</p>
              <p>{copy.sourcesBody2}</p>
            </div>
          </section>

          <section
            className="mt-12 border-t border-line/80 pt-10"
            aria-labelledby="method-related"
          >
            <h2
              id="method-related"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.relatedHeading}
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-wider text-blue">
              <Link href="/about" className="cursor-pointer hover:text-ink">
                {copy.relatedAbout}
              </Link>
              <Link href="/robots" className="cursor-pointer hover:text-ink">
                {copy.relatedRobots}
              </Link>
              <Link href="/compare" className="cursor-pointer hover:text-ink">
                {copy.relatedCompare}
              </Link>
            </div>
          </section>
        </article>
      </main>
    </>
  );
}
