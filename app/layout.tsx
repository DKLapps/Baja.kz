import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from "@/lib/constants";
import { DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { LeadTracking } from "@/components/analytics/lead-tracking";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s | ${SITE_NAME}`,
    default: `${SITE_NAME} — Автодетали из США в Казахстане`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    locale: "ru_KZ",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  // Search Console / Yandex.Webmaster ownership tokens (optional env vars).
  // Rendered on the server, so no NEXT_PUBLIC_ prefix is needed; the other
  // names are what production / older docs used.
  verification: {
    google:
      process.env.GOOGLE_SITE_VERIFICATION ||
      process.env.NEXT_GOOGLE_SITE_VERIFICATION ||
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      undefined,
    yandex:
      process.env.YANDEX_VERIFICATION || process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${montserrat.variable} antialiased`}>
        <GoogleAnalytics />
        <MetaPixel />
        {(process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID) && <LeadTracking />}
        {children}
        {/* Real-user Core Web Vitals; enable "Speed Insights" in the Vercel project */}
        <SpeedInsights />
      </body>
    </html>
  );
}
