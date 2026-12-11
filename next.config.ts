import type { NextConfig } from "next";
import mergedProducts from "./scripts/data/merged-products.json";

const nextConfig: NextConfig = {
  images: {
    // Product photos are hot-linked from manufacturer sites (see CLAUDE.md).
    // HTTPS only: plain-http sources are mixed content and were the same files
    // as their https twins.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/avif", "image/webp"],
    // Manufacturer images rarely change; keep optimized variants for 30 days
    // instead of re-fetching them from slow US origins.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Largest layout slot is ~700px CSS (gallery/model hero) → 1400px @2x.
    // Dropping 2048/3840 stops generating multi-MB variants nobody needs.
    deviceSizes: [640, 750, 828, 1080, 1200, 1400],
    imageSizes: [96, 128, 256, 384],
  },
  // Resolve <title>/<meta>/canonical before streaming for every client, not
  // only for Next's built-in bot list (it lacks e.g. TelegramBot, which builds
  // the link previews customers share). Pages are ISR-cached, so it is free.
  htmlLimitedBots: /.*/,
  // Russian is the default language and keeps its unprefixed URLs: /catalog
  // is served by app/[lang] as /ru/catalog. Kazakh and English live under
  // /kk/… and /en/…. afterFiles runs after static files and app routes
  // (sitemap.xml, robots.txt, icon.svg, api, admin) but before [lang].
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/", destination: "/ru" },
        {
          source: "/:path((?!kk(?:/|$)|en(?:/|$)|ru(?:/|$)|admin(?:/|$)|api/|_next/|_vercel/).+)",
          destination: "/ru/:path",
        },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // /ru/… is only the internal path of the Russian pages
      { source: "/ru", destination: "/", permanent: true },
      { source: "/ru/:path*", destination: "/:path*", permanent: true },
      // The project's default Vercel domain serves the production site too;
      // Google picked it over www.baja.kz as a canonical
      {
        source: "/:path*",
        has: [{ type: "host", value: "auto-parts4x4.vercel.app" }],
        destination: "https://www.baja.kz/:path*",
        permanent: true,
      },
      // Old URL patterns that were published in sitemap.xml
      { source: "/catalog/:slug", destination: "/product/:slug", permanent: true },
      { source: "/models/:model", destination: "/:model", permanent: true },
      { source: "/models/:model/:category", destination: "/:model/:category", permanent: true },
      // Copies of a product the old sheet listed several times
      // (scripts/merge-duplicate-products.ts unpublishes them)
      ...Object.entries(mergedProducts).flatMap(([kept, copies]) =>
        copies.map((copy) => ({ source: `/product/${copy}`, destination: `/product/${kept}`, permanent: true }))
      ),
    ];
  },
};

export default nextConfig;
