import { createMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { QuickInquiryForm } from "@/components/forms/quick-inquiry-form";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { toLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = toLocale((await params).lang);
  const t = getDictionary(locale).contacts;
  return createMetadata({ title: t.metaTitle, description: t.metaDescription, path: "/contacts", locale });
}

export default async function ContactsPage({ params }: Props) {
  const locale = toLocale((await params).lang);
  const dict = getDictionary(locale);
  const t = dict.contacts;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: t.title }]} currentPath="/contacts" locale={locale} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
        {t.title}
      </h1>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Контактная информация */}
        <div className="space-y-6">
          <div>
            <h2 className="mb-4 text-xl font-semibold">{t.contactUs}</h2>
            <p className="text-muted-foreground">
              {t.intro}
            </p>
          </div>

          <div className="space-y-4">
            {/* WhatsApp */}
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                <svg
                  className="size-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div>
                <p className="font-medium">WhatsApp</p>
                <a
                  href={getWhatsAppUrl(dict.common.whatsappGreeting)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-accent hover:underline"
                >
                  {dict.common.writeWhatsApp}
                </a>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                <svg
                  className="size-5 text-accent"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium">Email</p>
                <a
                  href="mailto:info@baja.kz"
                  className="text-sm text-accent hover:underline"
                >
                  info@baja.kz
                </a>
              </div>
            </div>

            {/* Режим работы */}
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                <svg
                  className="size-5 text-accent"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium">{t.hours}</p>
                <p className="text-sm text-muted-foreground">
                  {t.weekdays}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t.saturday}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t.sunday}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Форма */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-4 text-xl font-semibold">{t.writeUs}</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            {t.formText}
          </p>
          <QuickInquiryForm />
        </div>
      </div>
    </div>
  );
}
