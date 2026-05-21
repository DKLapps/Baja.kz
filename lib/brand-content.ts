/**
 * Optional promotional video per product brand (YouTube video ID).
 *
 * There is no video column on ProductBrand, so brand videos are configured here.
 * Add the YouTube video ID (the part after `v=` or after `youtu.be/`) to enable
 * the video section on /brand/{slug}. Brands without an entry simply omit it.
 *
 * Example: fox: "dQw4w9WgXcQ"
 */
export const BRAND_VIDEOS: Record<string, string> = {};

export function getBrandVideo(slug: string): string | null {
  return BRAND_VIDEOS[slug] ?? null;
}

/** Official logo files under /public/images/brands. `invert` = white logo, flip for light chip. */
export const BRAND_LOGOS: Record<string, { file: string; invert?: boolean }> = {
  fox: { file: "fox.png" },
  "king-shocks": { file: "king-shocks.png" },
  "baja-designs": { file: "baja-designs.png" },
  "rigid-industries": { file: "rigid-industries.png", invert: true },
  rotopax: { file: "rotopax.png" },
  maxtrax: { file: "maxtrax.png" },
  "factor-55": { file: "factor-55.jpg" },
};

export function getBrandLogo(slug: string): { file: string; invert?: boolean } | null {
  return BRAND_LOGOS[slug] ?? null;
}
