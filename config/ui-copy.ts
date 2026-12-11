export const uiCopy = {
  nav: {
    commandCenter: "Command Center",
    robots: "Robots",
    rankings: "Rankings",
    lists: "Lists",
    answers: "Robopedia",
    compare: "Compare",
    radarFeed: "Radar Feed",
    news: "News",
    robotMatchmaker: "Robot Matchmaker",
  },
  navIcons: {
    commandCenter: "⌂",
    robots: "◉",
    rankings: "▣",
    lists: "☰",
    answers: "◇",
    compare: "✣",
    radarFeed: "◎",
    news: "✎",
    robotMatchmaker: "◈",
    tracked: "♥",
  },
  knowledge: {
    summary: "Summary",
    conclusion: "Conclusion",
    generatingAnswer: "Generating answer…",
    sources: "Sources",
    robotsInAnswer: "Robots in this answer",
    catalogTable: "Catalog",
    catalogPrice: "Price",
    catalogStatus: "Status",
    catalogNote:
      "Price and status come from the catalog row. They change with the robot data, not with this page.",
    cardsLabel: "Robots",
    factsLabel: "Build",
    factHeight: "Height",
    factWeight: "Weight",
    placesLabel: "Listed in",
    placesEmpty: "No country on this row",
  },
  /** Browse-by-mission hub icons — distinct from navIcons so cards read by task, not nav slot. */
  categoryMissionIcons: {
    humanoid: "⬭",
    homeAssistant: "⊞",
    elderCare: "⊚",
    conversation: "∿",
    zoomorphic: "⊙",
    desktop: "▭",
  },
  sidebar: {
    freshnessScore: "Data Freshness",
    lastSignal: "Last Signal",
  },
  homepage: {
    commandCenter: "Command Center",
    newsEyebrow: "News",
    latestRobotNews: "Latest Robot News",
    rankingsEyebrow: "Rankings",
    rankingsHeading: "Robot rankings",
    listsEyebrow: "Lists",
    listsHeading: "Data lists from the catalog",
    radarFeedEyebrow: "Radar Feed",
    latestRobotUpdates: "Latest Robot Updates",
    stayOnRadar: "Stay on Radar",
    viewFullProfile: "View Full Profile",
    dashboard: {
      browseByMission: "Browse by mission",
      popularToday: "Popular today",
      latestAdded: "Latest added robots",
      latestComments: "Latest comments",
      openFullMatrix: "Open full matrix",
      noCommentsYet:
        "No recent comments yet. Be the first to share your thoughts on a robot profile.",
      browseRobots: "Browse robots",
      unitsTracked: (count: number) => `${count} units tracked`,
      addedOn: "Added",
      onRobot: "on",
      onStory: "on story",
    },
    socialFeed: {
      eyebrow: "On X",
      heading: "Social feed",
      homeLead:
        "Hand-picked posts from robot makers on X, with video. Open the full feed for embeds and robot links.",
      viewAll: "View all feeds",
      viewRobot: "View robot",
      readStory: "Read story",
      compare: "Compare",
      openPost: "Open on X",
      loadingPost: "Loading post…",
      footerNote:
        "Posts load from X when cards scroll into view. Robot and story links below each post are on HomeBotRadar.",
      pageTitle: "Social feed on X",
      pageLead:
        "Hand-picked posts from robot makers on X, with video. Each card links to robot profiles, news, and compare on HomeBotRadar.",
      subscribeEyebrow: "Also subscribe",
      subscribeLead:
        "X cards stay on this page. For article RSS, use News and Radar Feed:",
      newsRss: "News RSS",
      updatesRss: "Radar Feed RSS",
      browseNews: "Browse news",
      browseUpdates: "Browse Radar Feed",
    },
  },
  about: {
    pageTitle: "About HomeBotRadar",
    pageDescription:
      "Who builds HomeBotRadar, how we track home robots you can actually buy, how rankings stay independent, and how to send a correction.",
    lead: "We track home and companion robots you can really order and bring home. Specs, prices, readiness, and checkout status in one place.",
    teamHeading: "Who we are",
    teamLead:
      "Three editors keep the catalog, news, and Radar Feed current. Each person owns a clear beat.",
    whyHeading: "Why this site exists",
    whyBody1:
      "Most robot coverage stops at the demo. We care about the next step: can you buy it, pre-order it, or are you still waiting on a waitlist?",
    whyBody2:
      "HomeBotRadar is a reference for shoppers and watchers who want plain facts on home humanoids, pets, desk companions, and care robots.",
    dataHeading: "How we gather data",
    dataBody1:
      "We start with manufacturer product pages, order sheets, and official press notes. Then we check what secondary reporting repeats and what the store still shows.",
    dataBody2:
      "Prices and availability move. When a shop sticker disagrees with our catalog row, we keep the catalog figure on the page and say what the official page shows until we verify a change.",
    independenceHeading: "Independence",
    independenceBody1:
      "There is no sponsored ranking. List order comes from catalog rules: readiness plus reality on best lists, confirmed price on the cheap list.",
    independenceBody2:
      "Brands do not pay for placement. Affiliate links, when present, do not move scores or sort order.",
    correctionsHeading: "Corrections",
    correctionsBodyBefore: "See a wrong price, status, or spec? Email",
    correctionsBodyAfter:
      ". We aim to fix verified errors within two business days and note the change in the Radar Feed when the catalog row moves.",
    contactHeading: "Contact",
    contactBody: "Questions, corrections, and press notes go to",
    footerLabel: "About",
    methodLinkLabel: "Method",
    methodLinkBefore: "How we score robots is on the ",
    methodLinkAfter: " page.",
  },
  method: {
    pageTitle: "How we score robots",
    pageDescription:
      "How HomeBotRadar sets Readiness, Reality, Data Freshness, and Confidence. Editorial bands plus the runtime formulas we use on every catalog row.",
    lead: "Four scores sit on every robot profile. Two are editorial judgment with a published band. Two are computed from the catalog row each time the site builds. This page is the public contract for all four.",
    whatHeading: "What we score",
    whatBody1:
      "Readiness and Reality are set by editors in the catalog. Data Freshness and Confidence are calculated at load time from field coverage, how recently the row was updated, field confirmation status, and linked sources.",
    whatBody2:
      "None of these scores is a buy recommendation. They help you compare how buyable, how proven, how complete, and how well-sourced a row looks today.",
    readinessHeading: "Readiness and Reality",
    readinessBody1:
      "Readiness (0–100) asks: can a home buyer realistically get and use this soon? We weigh commercial status, confirmed specs, regional availability, and product maturity.",
    readinessBody2:
      "Reality (0–100) asks: how much is verified home use versus demo or hype? We penalize unconfirmed specs, heavy cloud lock-in, teleop-only demos, and missing ship dates.",
    readinessBody3:
      "These are editorial scores, not a black-box model. Editors aim for readiness at or above reality unless marketing clearly outruns shipping proof. Typical bands:",
    readinessBands: [
      {
        profile: "Shipping consumer product, strong docs",
        readiness: "88–91",
        reality: "82–88",
      },
      {
        profile: "Pre-order with official price and specs",
        readiness: "85–89",
        reality: "74–82",
      },
      {
        profile: "Buy now but service caveats",
        readiness: "75–82",
        reality: "60–68",
      },
      {
        profile: "Prototype or sparse confirmed fields",
        readiness: "70–76",
        reality: "58–70",
      },
      {
        profile: "Announcement-heavy, few home proofs",
        readiness: "70–74",
        reality: "55–60",
      },
    ],
    readinessBandProfile: "Profile",
    readinessBandReadiness: "Readiness",
    readinessBandReality: "Reality",
    freshnessHeading: "Data Freshness",
    freshnessBody1:
      "Data Freshness is computed for every robot. It blends how complete the row is with how recently editors touched it.",
    freshnessBody2:
      "Completeness is the share of 19 tracked fields that have a value: price, battery life, charge time, height, weight, speed, payload, sensors, processor, connectivity, readiness, reality, commercial status, availability status, countries, first announced, long description, videos, and source URLs. Empty strings and empty lists do not count.",
    freshnessBody3:
      "Recency comes from lastUpdated. Within 30 days scores 100. Within 90 days scores 75. Within 180 days scores 50. Within 365 days scores 25. Older than a year scores 10. Missing or invalid dates score 0.",
    freshnessFormula:
      "Freshness = round(completeness × 0.4 + recency × 0.6)",
    confidenceHeading: "Confidence",
    confidenceBody1:
      "Confidence measures how much of the row is marked confirmed in field metadata, then adds a small bonus for official source links.",
    confidenceBody2:
      "Confirmed ratio is confirmed fieldMeta entries divided by all fieldMeta entries, as a percent. If fieldMeta is empty, the ratio defaults to 50.",
    confidenceBody3:
      "Source bonus is 10 points per source URL, capped at 30. The final score cannot exceed 100.",
    confidenceFormula:
      "Confidence = min(round(confirmedRatio × 0.7 + sourceBonus), 100)",
    sourcesHeading: "Sources and limits",
    sourcesBody1:
      "We prefer manufacturer product pages, order sheets, and official press notes. Authorized stores come next. Tech press is context, not the sole source for price, size, battery, or commercial status.",
    sourcesBody2:
      "Conflicting numbers stay Unknown or unconfirmed until an official page settles them. Estimates are labeled. Scores update when the catalog row updates. They are not financial or purchase advice.",
    relatedHeading: "Related",
    relatedAbout: "About",
    relatedRobots: "Robots",
    relatedCompare: "Compare",
  },
  matrix: {
    showDiscontinued: "Show discontinued robots",
    showBuyNowOnly: "For sale only",
    windowEyebrow: "Matrix scan",
    prevWindow: "Prev scan",
    nextWindow: "Next scan",
    unitsRange: (start: number, end: number, total: number) =>
      `Units ${String(start).padStart(2, "0")}–${String(end).padStart(2, "0")} of ${total}`,
    windowLabel: (page: number, pageCount: number) =>
      `Scan ${String(page).padStart(2, "0")}/${String(pageCount).padStart(2, "0")}`,
  },
  robot: {
    tabs: {
      overview: "Overview",
      capabilities: "Capabilities",
      techSpecs: "Tech Specs",
      ecosystem: "Ecosystem",
      availability: "Availability",
      signalHistory: "Signal History",
      fieldReports: "Reviews",
    },
    trackRobot: "Track Robot",
    tracking: "Tracking",
    addToCompare: "Add to Compare",
    inCompare: "In Compare",
    relatedRobots: "Related Robots",
    appearsIn: "Appears in",
    robotSignals: "Robot Signals",
    news: "News",
  },
  scores: {
    readinessScore: "Readiness Score",
    readinessScoreHint:
      "How close a home buyer is to getting and using this soon. Editorial score; see Method.",
    realityScore: "Reality Score",
    realityScoreHint:
      "How verified home use is versus demo or hype. Editorial score; see Method.",
    marketStatus: "Market Status",
    freshnessScore: "Data Freshness",
    confidenceScore: "Confidence Score",
    lastSignal: "Last Signal",
  },
  comments: {
    submitLabel: "Post comment",
    submitFieldReport: "Submit Field Report",
    emptyPrompt: "Be the first to share a question or hands-on note.",
    usernamePlaceholder: "How should your name appear?",
  },
  updates: {
    pageTitle: "Robot Updates",
    readUpdate: "Read update",
    readStory: "Read story",
    viewAll: "View all",
    noUpdatesYet: "No updates yet.",
    noNewsYet: "No news yet.",
    noDataUpdatesForRobot: "No data updates for this robot.",
    noNewsForRobot: "No news for this robot.",
    was: "Was",
    now: "Now",
  },
  consent: {
    dialogLabel: "Cookie consent",
    prompt: "We use cookies to run the site, measure visits, and show ads.",
    policyLink: "Cookie Policy",
    accept: "Accept",
    manage: "Manage",
    preferencesTitle: "Cookie preferences",
    preferencesLead: "Optional cookies are on. Turn off any you do not want, then confirm.",
    essential: "Essential cookies",
    essentialDetail: "Required for the site to work, including your cookie choice.",
    analytics: "Analytics cookies",
    analyticsDetail: "Help us understand how visitors use the site.",
    advertising: "Advertising cookies",
    advertisingDetail: "Support ads through Google AdSense.",
    confirm: "Confirm choice",
    back: "Back",
    settings: "Cookie settings",
  },
  compare: {
    eyebrow: "Compare",
    sections: {
      performance: "Performance",
      specs: "Specs",
      availability: "Availability",
      intelligence: "Intelligence",
    },
    verdict: {
      title: "Quick verdict",
      headline: (leader: string, wins: number, total: number) =>
        `${leader} leads on ${wins} of ${total} comparable rows`,
      noComparableRows: "No clear leader on comparable numeric rows in this matchup.",
      rowCountNote:
        "The lead is a count of published spec rows, not an in-home test.",
      leadsBadge: (count: number) => `Leads ${count}`,
    },
    chooseGuide: {
      title: "Who should choose which?",
      choosePrefix: "Choose",
      chooseSuffix: "if…",
      scoreboardEyebrow: "Scoreboard",
      winsLine: (count: number) => `wins ${count}`,
    },
    table: {
      specColumn: "Spec",
      footer: (count: number) =>
        `Green cells mark the stronger value in each row across ${count} robots.`,
    },
  },
  tracked: {
    eyebrow: "Tracked",
    pageTitle: "Your tracked robots",
    pageLead:
      "Robots you mark with Track Robot on any profile. Saved in this browser only.",
    emptyTitle: "No robots on your radar yet",
    emptyLead:
      "Open any robot profile and tap Track Robot. Your list stays on this device.",
    browseRobots: "Browse robots",
    clearAll: "Clear all",
    localNote:
      "Tracked robots are stored locally in your browser. Clearing site data removes them.",
    viewProfile: "View profile",
    untrack: "Untrack",
  },
  search: {
    ariaLabel: "Search robots, news, and radar feed",
    sectionNewsAndRadar: "News & Radar Feed",
    compareRobots: "Compare robots",
    trackedRobots: "Tracked robots",
  },
  links: {
    robotCatalog: "Robot catalog",
    exploreMore: "Explore more",
    featuredRobot: "Featured robot",
    compareSideBySide: "Compare side by side",
    relatedRobots: "Related robots",
    moreOnSite: "More on HomeBotRadar",
  },
} as const;
