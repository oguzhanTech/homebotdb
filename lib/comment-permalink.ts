import { absolutePageUrl } from "@/lib/site-url";

export function commentPermalink(pagePath: string, commentId: string): string {
  return `${absolutePageUrl(pagePath)}#comment-${commentId}`;
}
