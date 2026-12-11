import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getPrimaryRobotImage } from "@/lib/robot-images";
import { getEditorById } from "@/lib/editors";
import { getAbsoluteUpdateCoverImage, getUpdateCoverImage } from "@/lib/update-images";
import { getUpdatePublicPath } from "@/lib/update-paths";
import type { Robot } from "@/types/robot";
import type { Update } from "@/types/update";
import { isNewsUpdate } from "@/types/update";
import type { Comment, CommentTarget } from "@/types/comment";
import { commentPermalink } from "@/lib/comment-permalink";
import { groupCommentsByThread } from "@/lib/data/comments";
import {
  buildRobotSeoDescription,
  buildRobotSeoTitle,
  currentYear,
  getRobotSearchName,
} from "@/lib/robot-seo";
import {
  absoluteAssetUrl,
  absolutePageUrl,
  pageUrlWithFragment,
} from "@/lib/site-url";

export { absoluteAssetUrl, absolutePageUrl } from "@/lib/site-url";
export {
  buildRobotSeoDescription,
  buildRobotSeoTitle,
  getRobotDisplayName,
} from "@/lib/robot-seo";

function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function canonicalPath(path: string = ""): string {
  if (!path || path === "/") return "/";
  return path.startsWith("/") ? path : `/${path}`;
}

const MAX_TITLE_LENGTH = 60;

/** Appends " | HomeBotRadar" only when the result still fits Google's ~60-char title. */
export function withBrand(title: string): string {
  const branded = `${title} | ${siteConfig.name}`;
  return branded.length <= MAX_TITLE_LENGTH ? branded : title;
}

export function buildPageMetadata({
  title,
  description,
  path = "",
  image,
  authors,
  brand = true,
}: {
  title: string;
  description: string;
  path?: string;
  image?: string;
  authors?: { name: string }[];
  /** Homepage passes false: its title already leads with the site name. */
  brand?: boolean;
}): Metadata {
  const pagePath = canonicalPath(path);
  const ogImage = image ?? siteConfig.defaultOgImage;

  return {
    title: brand ? withBrand(title) : title,
    description,
    ...(authors ? { authors } : {}),
    alternates: { canonical: pagePath },
    openGraph: {
      title,
      description,
      url: pagePath,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildRobotMetadata(robot: Robot): Metadata {
  return buildPageMetadata({
    title: buildRobotSeoTitle(robot),
    description: buildRobotSeoDescription(robot),
    path: `/robots/${robot.slug}`,
    image: getPrimaryRobotImage(robot) || siteConfig.defaultOgImage,
  });
}

function buildCompareTitle(names: string): string {
  const year = currentYear();
  const full = `${names}: Which Should You Buy? (${year})`;
  return full.length <= MAX_TITLE_LENGTH ? full : `${names} (${year})`;
}

export function buildCompareMetadata(
  robots: Robot[],
  options?: { indexable?: boolean },
): Metadata {
  const names = robots.map(getRobotSearchName).join(" vs ");
  const metadata = buildPageMetadata({
    title: buildCompareTitle(names),
    description: `${names} side by side: price, availability, specs and scores. See which one fits your home.`,
    path: `/compare/${robots.map((r) => r.slug).sort().join("-vs-")}`,
  });

  if (options?.indexable === false) {
    return {
      ...metadata,
      robots: { index: false, follow: true },
    };
  }

  return metadata;
}

export function buildCompareFaqJsonLd(robots: Robot[], answer: string) {
  const names = robots.map((r) => r.name).join(" or ");
  const pagePath = `/compare/${robots.map((r) => r.slug).sort().join("-vs-")}`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `How do the published specs compare for ${names}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: answer,
        },
      },
    ],
    url: absolutePageUrl(pagePath),
  };
}

export function buildUpdateMetadata(
  update: Update,
  options?: { indexable?: boolean },
): Metadata {
  const author = getEditorById(update.authorId);
  const image = getUpdateCoverImage(update)
    ? getAbsoluteUpdateCoverImage(update)
    : undefined;

  const metadata = buildPageMetadata({
    title: update.title,
    description: update.summary,
    path: getUpdatePublicPath(update),
    authors: [{ name: author.name }],
    image,
  });

  if (options?.indexable === false) {
    return {
      ...metadata,
      robots: { index: false, follow: true },
    };
  }

  return metadata;
}

/**
 * Catalog profile JSON-LD. HomeBotRadar is a reference database, not a storefront:
 * no Product / Offer markup (avoids merchant-listing and product-snippet seller rules).
 * Visible prices stay in the HTML catalog only.
 */
export function buildRobotJsonLd(robot: Robot) {
  const pagePath = `/robots/${robot.slug}`;
  const pageUrl = absolutePageUrl(pagePath);
  return {
    "@context": "https://schema.org",
    "@type": "Thing",
    "@id": pageUrlWithFragment(pagePath, "robot"),
    name: robot.name,
    description: robot.shortDescription,
    brand: { "@type": "Brand", name: robot.brand },
    image: getPrimaryRobotImage(robot)
      ? absoluteAssetUrl(getPrimaryRobotImage(robot)!)
      : undefined,
    url: pageUrl,
  };
}

export function buildNewsArticleJsonLd(update: Update) {
  const author = getEditorById(update.authorId);
  const pagePath = getUpdatePublicPath(update);
  const pageUrl = absolutePageUrl(pagePath);
  const imageUrl = getAbsoluteUpdateCoverImage(update);
  const articleBody = markdownToPlainText(
    `${update.summary}\n\n${update.content}`,
  );

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": pageUrlWithFragment(pagePath, "article"),
    headline: update.title,
    description: update.summary,
    articleBody,
    datePublished: update.createdAt,
    dateModified: update.updatedAt,
    author: {
      "@type": "Person",
      name: author.name,
    },
    image: [imageUrl],
    publisher: {
      "@id": pageUrlWithFragment("/", "organization"),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    url: pageUrl,
    isAccessibleForFree: true,
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolutePageUrl(item.path),
    })),
  };
}

export function buildOrganizationJsonLd() {
  const homeUrl = absolutePageUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": pageUrlWithFragment("/", "organization"),
    name: siteConfig.name,
    alternateName: [...siteConfig.organization.alternateName],
    url: homeUrl,
    logo: {
      "@type": "ImageObject",
      url: absoluteAssetUrl(siteConfig.organization.logo),
    },
    sameAs: [...siteConfig.organization.sameAs],
  };
}

export function buildWebsiteJsonLd() {
  const homeUrl = absolutePageUrl("/");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": pageUrlWithFragment("/", "website"),
    name: siteConfig.name,
    url: homeUrl,
    description: siteConfig.description,
    publisher: {
      "@id": pageUrlWithFragment("/", "organization"),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absolutePageUrl("/robots")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

function commentAuthorUrl(comment: Comment): string {
  // No public profile pages yet. Editors point at About; guests at the site home.
  return comment.isAdmin
    ? absolutePageUrl("/about")
    : absolutePageUrl("/");
}

type CommentJsonLdNode = {
  "@type": "Comment";
  "@id": string;
  url: string;
  text: string;
  datePublished: string;
  author: {
    "@type": "Person";
    name: string;
    url: string;
    affiliation?: {
      "@type": "Organization";
      name: string;
      url: string;
    };
  };
  comment?: CommentJsonLdNode[];
};

function buildCommentJsonLdNode(
  comment: Comment,
  pagePath: string,
  nestedComments: CommentJsonLdNode[] = [],
): CommentJsonLdNode {
  const url = commentPermalink(pagePath, comment.id);
  return {
    "@type": "Comment",
    "@id": url,
    url,
    text: comment.body,
    datePublished: comment.createdAt,
    author: {
      "@type": "Person",
      name: comment.authorName,
      url: commentAuthorUrl(comment),
      ...(comment.isAdmin
        ? {
            affiliation: {
              "@type": "Organization",
              name: siteConfig.name,
              url: absolutePageUrl("/"),
            },
          }
        : {}),
    },
    ...(nestedComments.length > 0 ? { comment: nestedComments } : {}),
  };
}

export function buildDiscussionJsonLd({
  target,
  pagePath,
  pageTitle,
  pageDescription,
  comments,
}: {
  target: CommentTarget;
  pagePath: string;
  pageTitle: string;
  pageDescription: string;
  comments: Comment[];
}) {
  if (comments.length === 0) return null;

  const { topLevel, repliesByParent } = groupCommentsByThread(comments);

  const discussionComments = topLevel.map((comment) => {
    const replies = repliesByParent.get(comment.id) ?? [];
    return buildCommentJsonLdNode(
      comment,
      pagePath,
      replies.map((reply) => buildCommentJsonLdNode(reply, pagePath)),
    );
  });

  const datePublished = comments.reduce(
    (earliest, comment) =>
      comment.createdAt < earliest ? comment.createdAt : earliest,
    comments[0].createdAt,
  );

  const aboutId =
    target.type === "robot"
      ? pageUrlWithFragment(pagePath, "robot")
      : pageUrlWithFragment(pagePath, "article");

  return {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: `Comments on ${pageTitle}`,
    text: pageDescription.trim() || pageTitle,
    description: pageDescription,
    datePublished,
    author: {
      "@type": "Organization",
      "@id": pageUrlWithFragment("/", "organization"),
      name: siteConfig.name,
      url: absolutePageUrl("/"),
    },
    url: pageUrlWithFragment(pagePath, "comments"),
    about: {
      "@id": aboutId,
    },
    comment: discussionComments,
  };
}
