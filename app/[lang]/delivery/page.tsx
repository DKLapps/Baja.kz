import { toLocale } from "@/lib/i18n/config";
import { StaticPage, staticPageMetadata } from "@/components/blocks/static-page";
import { PAGE } from "@/lib/content/pages/delivery";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = toLocale((await params).lang);
  return staticPageMetadata(PAGE[locale], "/delivery", locale);
}

export default async function Page({ params }: Props) {
  const locale = toLocale((await params).lang);
  return <StaticPage content={PAGE[locale]} path="/delivery" locale={locale} />;
}
