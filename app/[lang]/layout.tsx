import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { DEFAULT_OG_IMAGE } from "@/lib/metadata";
import { fontSans } from "@/lib/fonts";
import { LOCALES, OG_LOCALE, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { LeadTracking } from "@/components/analytics/lead-tracking";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import "../globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// ru is served at the unprefixed URLs (next.config.ts rewrites them to /ru/…)
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: `%s | ${SITE_NAME}`,
      default: `${SITE_NAME} — ${t.meta.defaultTitle}`,
    },
    description: t.meta.siteDescription,
    openGraph: {
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      type: "website",
      images: [{ ...DEFAULT_OG_IMAGE, alt: t.meta.ogImageAlt }],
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
}

/**
 * Root layout of the public site, one per language: <html lang> must differ
 * between /, /kk and /en. The admin has its own root layout.
 */
export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang}>
      <body className={`${fontSans.variable} antialiased`}>
        <GoogleAnalytics />
        <MetaPixel />
        {(process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID) && <LeadTracking />}
        <LocaleProvider locale={lang} dict={dict}>
          <Header locale={lang} />
          <main>{children}</main>
          <Footer locale={lang} />
          <WhatsAppButton locale={lang} />
        </LocaleProvider>
        {/* Vercel Web Analytics (public pages only, admin stays out); enable "Web Analytics" in the Vercel project */}
        <Analytics />
        {/* Real-user Core Web Vitals; enable "Speed Insights" in the Vercel project */}
        <SpeedInsights />
      </body>
    </html>
  );
}
