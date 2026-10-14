/**
 * Normalize a stored product image URL for rendering. Some scraped URLs are
 * protocol-relative ("//cdn…") or plain http; next.config only allows https
 * remotes (http would be mixed content anyway).
 */
export function productImageSrc(url: string): string {
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("http://")) return `https://${url.slice("http://".length)}`;
  return url;
}
