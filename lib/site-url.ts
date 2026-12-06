import { siteConfig } from "@/config/site";

function siteOrigin(): string {
  return siteConfig.url.replace(/\/$/, "");
}

/** Absolute URL for static assets (images, icons). No trailing slash. */
export function absoluteAssetUrl(path: string): string {
  if (path.startsWith("http")) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteOrigin()}${normalizedPath}`;
}

/**
 * Absolute page URL with a trailing slash.
 * Matches `trailingSlash: true` and live canonicals / sitemap locs.
 */
export function absolutePageUrl(path: string = "/"): string {
  if (path.startsWith("http")) {
    const parsed = new URL(path);
    if (!parsed.pathname.endsWith("/")) {
      parsed.pathname = `${parsed.pathname}/`;
    }
    return parsed.toString();
  }
  if (!path || path === "/") return `${siteOrigin()}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const withoutTrailing = normalized.replace(/\/+$/, "");
  return `${siteOrigin()}${withoutTrailing}/`;
}

export function pageUrlWithFragment(path: string, fragment: string): string {
  return `${absolutePageUrl(path)}#${fragment}`;
}
