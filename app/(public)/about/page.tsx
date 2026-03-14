import { createMetadata } from "@/lib/metadata";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { QuickInquiryForm } from "@/components/forms/quick-inquiry-form";

export const metadata = createMetadata({
  title: "О компании AutoParts4x4 — автодетали из США для пикапов и SUV",
  description:
    "AutoParts4x4 — импорт оригинальных запчастей и аксессуаров из США для пикапов и внедорожников. Прямые поставки от производителей в Казахстан и СНГ.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: "О компании" }]} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
        О компании AutoParts4x4
      </h1>

      <div className="prose prose-neutral max-w-none dark:prose-invert">
        <p>
          <strong>AutoParts4x4</strong> — это специализированный магазин
          оригинальных автозапчастей и аксессуаров из США для пикапов и
          внедорожников. Мы работаем напрямую с ведущими американскими
          производителями и дистрибьюторами, обеспечивая нашим клиентам доступ к
          широчайшему ассортименту деталей для Ford, Toyota, Dodge, Chevrolet и
          других популярных марок.
        </p>

        <p>
          Наша компания была основана автоэнтузиастами, которые знают о пикапах и
          внедорожниках не понаслышке. Мы понимаем потребности владельцев таких
          автомобилей и помогаем подобрать именно те детали, которые нужны — будь
          то подвеска для Ford Raptor, светодиодная оптика для Toyota Tacoma или
          lift kit для Dodge Ram.
        </p>

        <p>
          Мы осуществляем прямые поставки от производителей, минуя посредников,
          что позволяет предлагать конкурентные цены. Доставка осуществляется по
          всему Казахстану и в страны СНГ. Среднее время доставки из США
          составляет 2–4 недели, а товары в наличии отправляются в течение 1–2
          рабочих дней.
        </p>

        <p>
          Каждый товар проходит проверку на совместимость перед отправкой. Мы
          предоставляем гарантию производителя на все товары и обеспечиваем
          профессиональную консультацию на каждом этапе — от подбора запчасти до
          её установки.
        </p>
      </div>

      {/* Почему мы */}
      <section className="mt-12">
        <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">
          Почему мы
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {[
            {
              title: "Прямые поставки из США",
              text: "Работаем напрямую с производителями и официальными дистрибьюторами, без посредников.",
            },
            {
              title: "Оригинальные запчасти",
              text: "Только оригинальные детали и лицензированные аксессуары от проверенных брендов.",
            },
            {
              title: "Проверка совместимости",
              text: "Перед отправкой проверяем каждую деталь на совместимость с вашим автомобилем.",
            },
            {
              title: "Гарантия и поддержка",
              text: "Гарантия производителя на все товары и профессиональная консультация по установке.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="mb-2 font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Форма заявки */}
      <section className="mt-12 rounded-xl bg-muted/50 p-6 md:p-8">
        <h2 className="mb-4 text-xl font-bold">Остались вопросы?</h2>
        <p className="mb-6 text-muted-foreground">
          Оставьте заявку, и мы свяжемся с вами в ближайшее время.
        </p>
        <div className="max-w-md">
          <QuickInquiryForm />
        </div>
      </section>
    </div>
  );
}
