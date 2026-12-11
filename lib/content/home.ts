import type { Locale } from "@/lib/i18n/config";

type Faq = { question: string; answer: string };

/** Home page FAQ (components/blocks/faq-section.tsx). */
export const HOME_FAQ: Record<Locale, { title: string; items: Faq[] }> = {
  ru: {
    title: "Часто задаваемые вопросы",
    items: [
      {
        question: "Как сделать заказ?",
        answer:
          "Напишите нам в WhatsApp с карточки товара или оставьте заявку на сайте — менеджер уточнит модель и год автомобиля, проверит совместимость и пришлёт итоговую стоимость с доставкой.",
      },
      {
        question: "Сколько стоит доставка?",
        answer:
          "Стоимость доставки зависит от веса и габаритов товара. Доставка по Казахстану осуществляется транспортными компаниями, по Алматы возможен самовывоз. Точную стоимость мы рассчитаем после оформления заказа.",
      },
      {
        question: "Как проверить совместимость детали?",
        answer:
          "На странице каждого товара указаны совместимые модели автомобилей и годы выпуска. Если вы не уверены в совместимости, напишите нам — мы проверим по VIN-коду или характеристикам вашего автомобиля.",
      },
      {
        question: "Какие сроки доставки?",
        answer:
          "Товары в наличии отправляем в течение 1–2 рабочих дней. Товары под заказ из США доставляются за 2–4 недели в зависимости от наличия у поставщика.",
      },
      {
        question: "Есть ли гарантия?",
        answer:
          "Да, на все товары распространяется гарантия производителя. Сроки гарантии зависят от бренда и типа товара. Подробности указаны в карточке каждого продукта.",
      },
      {
        question: "Как связаться с вами?",
        answer:
          "Самый быстрый способ — написать нам в WhatsApp. Также можно оставить заявку на сайте или написать на info@baja.kz. Мы работаем Пн–Пт 9:00–18:00, Сб 10:00–15:00.",
      },
    ],
  },
  kk: {
    title: "Жиі қойылатын сұрақтар",
    items: [
      {
        question: "Тапсырысты қалай беруге болады?",
        answer:
          "Тауар бетінен WhatsApp-қа жазыңыз немесе сайтта өтінім қалдырыңыз — менеджер көліктің моделі мен шыққан жылын нақтылап, сәйкестігін тексереді және жеткізуімен қоса түпкілікті бағасын жібереді.",
      },
      {
        question: "Жеткізу қанша тұрады?",
        answer:
          "Жеткізу құны тауардың салмағы мен өлшеміне байланысты. Қазақстан бойынша тасымалдау компаниялары жеткізеді, Алматыда өзіңіз алып кетуге болады. Нақты құнын тапсырыс рәсімделгеннен кейін есептейміз.",
      },
      {
        question: "Бөлшектің сәйкестігін қалай тексеруге болады?",
        answer:
          "Әр тауардың бетінде сәйкес келетін көлік модельдері мен шыққан жылдары көрсетілген. Сәйкестігіне сенімді болмасаңыз, бізге жазыңыз — VIN-код немесе көлігіңіздің сипаттамалары бойынша тексереміз.",
      },
      {
        question: "Жеткізу мерзімі қандай?",
        answer:
          "Қоймада бар тауарларды 1–2 жұмыс күні ішінде жөнелтеміз. АҚШ-тан тапсырыспен әкелінетін тауарлар жеткізушідегі қолжетімділікке қарай 2–4 аптада жетеді.",
      },
      {
        question: "Кепілдік бар ма?",
        answer:
          "Иә, барлық тауарларға өндірушінің кепілдігі беріледі. Кепілдік мерзімі бренд пен тауар түріне байланысты. Толығырақ әр өнімнің бетінде көрсетілген.",
      },
      {
        question: "Сізбен қалай байланысуға болады?",
        answer:
          "Ең жылдам жолы — WhatsApp-қа жазу. Сондай-ақ сайтта өтінім қалдыруға немесе info@baja.kz поштасына жазуға болады. Жұмыс уақыты: Дс–Жм 9:00–18:00, Сб 10:00–15:00.",
      },
    ],
  },
  en: {
    title: "Frequently asked questions",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Message us on WhatsApp from a product page or leave a request on the site. A manager will confirm your vehicle model and year, check fitment and send the final price including delivery.",
      },
      {
        question: "How much is delivery?",
        answer:
          "Delivery cost depends on the weight and size of the item. Across Kazakhstan we ship with courier and freight companies; in Almaty you can also pick up. We calculate the exact cost once the order is placed.",
      },
      {
        question: "How do I check that a part fits?",
        answer:
          "Every product page lists the compatible vehicle models and model years. If you are not sure, message us and we will check by VIN or by your vehicle's specs.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "In-stock items ship within 1–2 business days. Items ordered from the USA arrive in 2–4 weeks, depending on supplier availability.",
      },
      {
        question: "Is there a warranty?",
        answer:
          "Yes, every product is covered by the manufacturer's warranty. Its length depends on the brand and type of product; details are on each product page.",
      },
      {
        question: "How can I contact you?",
        answer:
          "The fastest way is WhatsApp. You can also leave a request on the site or email info@baja.kz. We work Mon–Fri 9:00–18:00, Sat 10:00–15:00 (Almaty time).",
      },
    ],
  },
};

/** Closing SEO text on the home page (components/blocks/seo-text-block.tsx). */
export const HOME_SEO_TEXT: Record<Locale, string[]> = {
  ru: [
    "Baja — интернет-магазин автодеталей и тюнинга из США для пикапов и внедорожников в Казахстане. Мы специализируемся на подвеске, освещении и снаряжении для бездорожья для Toyota Tacoma, 4Runner, Land Cruiser и Tundra, Ford F-150, Raptor, Bronco и Ranger, Jeep Wrangler и Gladiator, Ram 1500, Chevrolet Silverado и GMC Sierra.",
    "В каталоге — оригинальная продукция ведущих американских брендов: подвеска FOX, King Shocks, ICON и Bilstein, LED-свет Baja Designs, Rigid Industries, KC HiLiTES и Diode Dynamics, снаряжение для бездорожья MAXTRAX, Factor 55 и канистры RotopaX.",
    "Осуществляем доставку по всему Казахстану и странам СНГ. Наши специалисты помогут подобрать совместимые детали по модели и году выпуска вашего автомобиля. Оставьте заявку на сайте или напишите нам в WhatsApp — мы ответим в течение часа.",
  ],
  kk: [
    "Baja — Қазақстандағы пикаптар мен жол талғамайтын көліктерге арналған АҚШ-тан әкелінетін автобөлшектер мен тюнинг интернет-дүкені. Біз Toyota Tacoma, 4Runner, Land Cruiser және Tundra, Ford F-150, Raptor, Bronco және Ranger, Jeep Wrangler және Gladiator, Ram 1500, Chevrolet Silverado және GMC Sierra көліктеріне арналған аспаға, жарыққа және жолсыз жерге арналған жабдыққа маманданамыз.",
    "Каталогта жетекші американдық брендтердің түпнұсқа өнімдері бар: FOX, King Shocks, ICON және Bilstein аспасы, Baja Designs, Rigid Industries, KC HiLiTES және Diode Dynamics LED-жарығы, MAXTRAX, Factor 55 жабдықтары және RotopaX канистрлері.",
    "Бүкіл Қазақстан мен ТМД елдеріне жеткіземіз. Мамандарымыз көлігіңіздің моделі мен шыққан жылы бойынша сәйкес бөлшектерді таңдауға көмектеседі. Сайтта өтінім қалдырыңыз немесе WhatsApp-қа жазыңыз — бір сағат ішінде жауап береміз.",
  ],
  en: [
    "Baja is an online store of US-made off-road parts and upgrades for pickups and SUVs in Kazakhstan. We specialise in suspension, lighting and overland gear for the Toyota Tacoma, 4Runner, Land Cruiser and Tundra, Ford F-150, Raptor, Bronco and Ranger, Jeep Wrangler and Gladiator, Ram 1500, Chevrolet Silverado and GMC Sierra.",
    "The catalog carries genuine products from leading American brands: FOX, King Shocks, ICON and Bilstein suspension, Baja Designs, Rigid Industries, KC HiLiTES and Diode Dynamics LED lighting, MAXTRAX and Factor 55 recovery gear, and RotopaX fuel and water packs.",
    "We deliver across Kazakhstan and the CIS. Our team helps you pick compatible parts by your vehicle's model and year. Leave a request on the site or message us on WhatsApp — we reply within an hour.",
  ],
};
