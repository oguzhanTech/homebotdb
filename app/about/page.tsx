import Link from "next/link";
import { siteConfig } from "@/config/site";
import { legalConfig } from "@/config/legal";
import { uiCopy } from "@/config/ui-copy";
import { buildPageMetadata } from "@/lib/seo";
import { getEditors } from "@/lib/editors";
import {
  absoluteAssetUrl,
  absolutePageUrl,
  pageUrlWithFragment,
} from "@/lib/site-url";
import { TopBar } from "@/components/layout/TopBar";
import { AboutTeam } from "@/components/about/AboutTeam";

const copy = uiCopy.about;

export const metadata = buildPageMetadata({
  title: `${copy.pageTitle} — ${siteConfig.name}`,
  description: copy.pageDescription,
  path: "/about",
});

export default function AboutPage() {
  const editors = getEditors();
  const contactHref = `mailto:${legalConfig.contactEmail}`;
  const aboutUrl = absolutePageUrl("/about");

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": aboutUrl,
    name: copy.pageTitle,
    url: aboutUrl,
    description: copy.pageDescription,
    isPartOf: {
      "@id": pageUrlWithFragment("/", "website"),
    },
    publisher: {
      "@id": pageUrlWithFragment("/", "organization"),
    },
    mainEntity: {
      "@id": pageUrlWithFragment("/", "organization"),
      employee: editors.map((editor) => ({
        "@type": "Person",
        name: editor.name,
        jobTitle: editor.role,
        image: absoluteAssetUrl(editor.avatar),
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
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

          <section className="relative mt-12" aria-labelledby="about-team">
            <h2
              id="about-team"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.teamHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#565f6b]">
              {copy.teamLead}
            </p>
            <AboutTeam editors={editors} />
          </section>

          <section className="mt-12" aria-labelledby="about-why">
            <h2
              id="about-why"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.whyHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.whyBody1}</p>
              <p>{copy.whyBody2}</p>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="about-data">
            <h2
              id="about-data"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.dataHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.dataBody1}</p>
              <p>{copy.dataBody2}</p>
              <p>
                {copy.methodLinkBefore}
                <Link
                  href="/method"
                  className="cursor-pointer font-medium text-blue hover:text-ink"
                >
                  {copy.methodLinkLabel}
                </Link>
                {copy.methodLinkAfter}
              </p>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="about-independence">
            <h2
              id="about-independence"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.independenceHeading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#565f6b]">
              <p>{copy.independenceBody1}</p>
              <p>{copy.independenceBody2}</p>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="about-corrections">
            <h2
              id="about-corrections"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.correctionsHeading}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#565f6b]">
              {copy.correctionsBodyBefore}{" "}
              <a
                href={contactHref}
                className="cursor-pointer font-medium text-blue hover:text-ink"
              >
                {legalConfig.contactEmail}
              </a>
              {copy.correctionsBodyAfter}
            </p>
          </section>

          <section className="mt-12 border-t border-line/80 pt-10" aria-labelledby="about-contact">
            <h2
              id="about-contact"
              className="text-xl font-semibold tracking-tight text-ink"
            >
              {copy.contactHeading}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#565f6b]">
              {copy.contactBody}{" "}
              <a
                href={contactHref}
                className="cursor-pointer font-medium text-blue hover:text-ink"
              >
                {legalConfig.contactEmail}
              </a>
              .
            </p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-wider text-blue">
              <Link href="/method" className="cursor-pointer hover:text-ink">
                Method
              </Link>
              <Link href="/privacy" className="cursor-pointer hover:text-ink">
                Privacy
              </Link>
              <Link href="/terms" className="cursor-pointer hover:text-ink">
                Terms
              </Link>
              <Link href="/cookies" className="cursor-pointer hover:text-ink">
                Cookies
              </Link>
            </div>
          </section>
        </article>
      </main>
    </>
  );
}
