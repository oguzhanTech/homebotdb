import { siteConfig } from "@/config/site";
import { uiCopy } from "@/config/ui-copy";
import { buildPageMetadata } from "@/lib/seo";
import {
  getLatestUpdates,
  getNewsUpdates,
  getRobots,
} from "@/lib/data/repository";
import { getRankings } from "@/lib/rankings";
import { TopBar } from "@/components/layout/TopBar";
import { DashboardSpotlight } from "@/components/robot/DashboardSpotlight";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { SocialSignalSection } from "@/components/home/SocialSignalSection";
import { UpdatesSection, NewsSection } from "@/components/robot/UpdatesSection";
import { RankingsHome } from "@/components/rankings/RankingsHome";
import { ListsHome } from "@/components/lists/ListsHome";
import { getPublishedLists } from "@/lib/lists";
import { EmailAlertPlaceholder } from "@/components/marketing/EmailAlertPlaceholder";

export const metadata = buildPageMetadata({
  title: `${siteConfig.name} — ${siteConfig.tagline}`,
  description: siteConfig.description,
  path: "/",
  brand: false,
});

export default async function HomePage() {
  const robots = getRobots();
  const latestUpdates = getLatestUpdates(6);
  const newsUpdates = getNewsUpdates(4);
  const rankings = getRankings();

  return (
    <main className="min-w-0 px-3.5 py-5 sm:px-7 sm:py-7">
      <TopBar />

      <header className="mb-6">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
          {siteConfig.name}
        </h1>
        <p className="mt-1 text-sm text-muted">{siteConfig.tagline}</p>
      </header>

      <DashboardSpotlight robots={robots} />

      <HomeDashboard robots={robots} />

      <RankingsHome articles={rankings} />

      <ListsHome lists={getPublishedLists()} />

      <NewsSection updates={newsUpdates} />

      <UpdatesSection
        title={uiCopy.homepage.radarFeedEyebrow}
        heading={uiCopy.homepage.latestRobotUpdates}
        updates={latestUpdates}
      />

      {siteConfig.features.socialFeed ? <SocialSignalSection /> : null}

      {siteConfig.features.emailSubscription ? (
        <div className="mt-10">
          <EmailAlertPlaceholder />
        </div>
      ) : null}
    </main>
  );
}
