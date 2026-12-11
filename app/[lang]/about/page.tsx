import { createMetadata } from "@/lib/metadata";
import { toLocale, type Locale } from "@/lib/i18n/config";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { QuickInquiryForm } from "@/components/forms/quick-inquiry-form";

type Props = { params: Promise<{ lang: string }> };

const CONTENT: Record<
  Locale,
  {
    metaTitle: string;
    metaDescription: string;
    breadcrumb: string;
    title: string;
    paragraphs: string[];
    whyTitle: string;
    why: { title: string; text: string }[];
    ctaTitle: string;
    ctaText: string;
  }
> = {
  ru: {
    metaTitle: "О компании Baja — автодетали из США для пикапов и SUV",
    metaDescription:
      "Baja — импорт оригинальных запчастей и аксессуаров из США для пикапов и внедорожников. Прямые поставки от производителей в Казахстан и СНГ.",
    breadcrumb: "О компании",
    title: "О компании Baja",
    paragraphs: [
      "Baja — это специализированный магазин оригинальных автозапчастей и аксессуаров из США для пикапов и внедорожников. Мы работаем напрямую с ведущими американскими производителями и дистрибьюторами, обеспечивая нашим клиентам доступ к широчайшему ассортименту деталей для Ford, Toyota, Dodge, Chevrolet и других популярных марок.",
      "Наша компания была основана автоэнтузиастами, которые знают о пикапах и внедорожниках не понаслышке. Мы понимаем потребности владельцев таких автомобилей и помогаем подобрать именно те детали, которые нужны — будь то подвеска для Ford Raptor, светодиодная оптика для Toyota Tacoma или lift kit для Dodge Ram.",
      "Мы осуществляем прямые поставки от производителей, минуя посредников, что позволяет предлагать конкурентные цены. Доставка осуществляется по всему Казахстану и в страны СНГ. Среднее время доставки из США составляет 2–4 недели, а товары в наличии отправляются в течение 1–2 рабочих дней.",
      "Каждый товар проходит проверку на совместимость перед отправкой. Мы предоставляем гарантию производителя на все товары и обеспечиваем профессиональную консультацию на каждом этапе — от подбора запчасти до её установки.",
    ],
    whyTitle: "Почему мы",
    why: [
      { title: "Прямые поставки из США", text: "Работаем напрямую с производителями и официальными дистрибьюторами, без посредников." },
      { title: "Оригинальные запчасти", text: "Только оригинальные детали и лицензированные аксессуары от проверенных брендов." },
      { title: "Проверка совместимости", text: "Перед отправкой проверяем каждую деталь на совместимость с вашим автомобилем." },
      { title: "Гарантия и поддержка", text: "Гарантия производителя на все товары и профессиональная консультация по установке." },
    ],
    ctaTitle: "Остались вопросы?",
    ctaText: "Оставьте заявку, и мы свяжемся с вами в ближайшее время.",
  },
  kk: {
    metaTitle: "Baja компаниясы туралы — пикаптар мен SUV-ке арналған АҚШ автобөлшектері",
    metaDescription:
      "Baja — пикаптар мен жол талғамайтын көліктерге арналған түпнұсқа бөлшектер мен аксессуарларды АҚШ-тан импорттау. Өндірушілерден Қазақстан мен ТМД-ға тікелей жеткізу.",
    breadcrumb: "Компания туралы",
    title: "Baja компаниясы туралы",
    paragraphs: [
      "Baja — пикаптар мен жол талғамайтын көліктерге арналған АҚШ-тың түпнұсқа автобөлшектері мен аксессуарларының мамандандырылған дүкені. Біз жетекші американдық өндірушілермен және дистрибьюторлармен тікелей жұмыс істейміз, сондықтан клиенттерімізге Ford, Toyota, Dodge, Chevrolet және басқа да танымал маркаларға арналған бөлшектердің кең таңдауын ұсынамыз.",
      "Компанияны пикаптар мен жол талғамайтын көліктерді жақсы білетін автоэнтузиастар құрды. Біз осындай көлік иелерінің қажеттілігін түсінеміз және дәл керек бөлшекті таңдауға көмектесеміз — Ford Raptor-ға арналған аспа ма, Toyota Tacoma-ға арналған LED-оптика ма, әлде Dodge Ram-ға арналған lift kit пе.",
      "Біз делдалдарсыз, өндірушілерден тікелей жеткіземіз, сондықтан бағамыз бәсекеге қабілетті. Бүкіл Қазақстан мен ТМД елдеріне жеткіземіз. АҚШ-тан жеткізудің орташа мерзімі — 2–4 апта, ал қоймадағы тауарлар 1–2 жұмыс күні ішінде жөнелтіледі.",
      "Әр тауар жөнелтер алдында сәйкестікке тексеріледі. Барлық тауарларға өндірушінің кепілдігін береміз және бөлшекті таңдаудан бастап орнатуға дейін әр кезеңде кәсіби кеңес береміз.",
    ],
    whyTitle: "Неге біз",
    why: [
      { title: "АҚШ-тан тікелей жеткізу", text: "Өндірушілермен және ресми дистрибьюторлармен делдалсыз тікелей жұмыс істейміз." },
      { title: "Түпнұсқа бөлшектер", text: "Тек сенімді брендтердің түпнұсқа бөлшектері мен лицензиялы аксессуарлары." },
      { title: "Сәйкестікті тексеру", text: "Жөнелтер алдында әр бөлшекті көлігіңізге сәйкестігін тексереміз." },
      { title: "Кепілдік және қолдау", text: "Барлық тауарларға өндіруші кепілдігі және орнату бойынша кәсіби кеңес." },
    ],
    ctaTitle: "Сұрақтарыңыз қалды ма?",
    ctaText: "Өтінім қалдырыңыз, біз сізбен жақын арада байланысамыз.",
  },
  en: {
    metaTitle: "About Baja — US-made parts for pickups and SUVs",
    metaDescription:
      "Baja imports genuine US parts and accessories for pickups and SUVs, shipped directly from manufacturers to Kazakhstan and the CIS.",
    breadcrumb: "About us",
    title: "About Baja",
    paragraphs: [
      "Baja is a specialist store of genuine US-made parts and accessories for pickups and SUVs. We work directly with leading American manufacturers and distributors, giving our customers access to a wide range of parts for Ford, Toyota, Dodge, Chevrolet and other popular makes.",
      "The company was founded by enthusiasts who know pickups and off-road vehicles first-hand. We understand what owners of these vehicles need and help pick exactly the right parts — whether it is suspension for a Ford Raptor, LED lighting for a Toyota Tacoma or a lift kit for a Dodge Ram.",
      "We buy directly from manufacturers, with no middlemen, which keeps our prices competitive. We deliver across Kazakhstan and to the CIS. Delivery from the USA takes 2–4 weeks on average, and in-stock items ship within 1–2 business days.",
      "Every item is checked for fitment before it ships. All products carry the manufacturer's warranty, and we advise you at every step, from choosing the part to installing it.",
    ],
    whyTitle: "Why us",
    why: [
      { title: "Direct from the USA", text: "We work directly with manufacturers and authorised distributors, with no middlemen." },
      { title: "Genuine parts", text: "Only genuine parts and licensed accessories from trusted brands." },
      { title: "Fitment check", text: "Before shipping, we check that every part fits your vehicle." },
      { title: "Warranty and support", text: "Manufacturer's warranty on every product and expert installation advice." },
    ],
    ctaTitle: "Still have questions?",
    ctaText: "Leave a request and we will get back to you shortly.",
  },
};

export async function generateMetadata({ params }: Props) {
  const locale = toLocale((await params).lang);
  const c = CONTENT[locale];
  return createMetadata({ title: c.metaTitle, description: c.metaDescription, path: "/about", locale });
}

export default async function AboutPage({ params }: Props) {
  const locale = toLocale((await params).lang);
  const c = CONTENT[locale];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Breadcrumbs items={[{ label: c.breadcrumb }]} currentPath="/about" locale={locale} />

      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">{c.title}</h1>

      <div className="prose prose-neutral max-w-none dark:prose-invert">
        {c.paragraphs.map((p, i) => (
          <p key={i}>{i === 0 ? <><strong>Baja</strong>{p.slice(4)}</> : p}</p>
        ))}
      </div>

      {/* Почему мы */}
      <section className="mt-12">
        <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">{c.whyTitle}</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {c.why.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-6">
              <h3 className="mb-2 font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Форма заявки */}
      <section className="mt-12 rounded-xl bg-muted/50 p-6 md:p-8">
        <h2 className="mb-4 text-xl font-bold">{c.ctaTitle}</h2>
        <p className="mb-6 text-muted-foreground">{c.ctaText}</p>
        <div className="max-w-md">
          <QuickInquiryForm />
        </div>
      </section>
    </div>
  );
}
