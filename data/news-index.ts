/**
 * News slugs kept out of the Google index and sitemap.
 * Pages still render. Internal links stay followable.
 *
 * Rule of thumb: a story belongs here when it does not help a shopper
 * decide what they can buy, pre-order, or waitlist for the home.
 * Spectacle, medical/OR, factory-only, IPO/lawsuit theater stay out.
 *
 * Keep nvidia-isaac-gr00t-open-reference-robot indexed: platform stack,
 * not spectacle.
 */
export const NON_INDEXABLE_NEWS_SLUGS = [
  // Spectacle / sports / stunts
  "unitree-g1-pemba-chimborazo-summit-test",
  "deep-robotics-lynx-s10-arctic-ice-floes",
  "tiangong-ultra-100m-beijing-games-bolt",
  "unitree-humanoid-agt-2026-dance-audition",
  "rek-san-francisco-humanoid-robot-fighting-storefront",
  "saratov-syoma-store-robot-kicks-after-shove",
  "world-humanoid-robot-games-2026-beijing",
  "tsinghua-k1-robo-cup-hong-kong-whampoa",
  "atlas-world-cup-match-ball-delivery",
  "uss-walker-tienkung-quechua-speech",
  "mit-epfl-faav-puffin-robot-swim-fly",
  "kaist-stanford-swag-self-dressing-vine-robot",
  "norinco-humanoid-robot-soldier-zhuhai-airshow",
  // Medical or industrial-only
  "mashable-ucsd-humanoid-surgeon-visit",
  "ucsd-surgie-unitree-g1-teleoperated-surgery",
  "mir-dental-robot-intraoral-crown-drilling",
  "samsung-medical-center-humanoid-or-assistants",
  "gmo-air-humanoid-ambulance-tokyo",
  "galbot-xiao-gai-hong-kong-robot-convenience-store",
  "mitsubishi-motors-highlanders-kyoto-humanoid-production",
  "auar-home-building-robots-housing-crisis",
  // Finance or legal theater
  "agile-robots-chen-humanoid-market-4-trillion",
  "humanoid-robots-trillion-dollar-market-outlook",
  "citi-us-humanoid-10x-weekly-production",
  "hyundai-boston-dynamics-full-ownership-softbank-stake",
  "china-csrc-humanoid-ipo-window-guidance-unitree",
  "bot-company-airbnb-landlord-suit-san-francisco",
  "starship-asu-parking-attendant-lawsuit-trudy-perez",
] as const;

const nonIndexableSet = new Set<string>(NON_INDEXABLE_NEWS_SLUGS);

export function isNewsSlugIndexable(slug: string): boolean {
  return !nonIndexableSet.has(slug);
}
