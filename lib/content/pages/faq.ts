import type { Locale } from "@/lib/i18n/config";

type Faq = { question: string; answer: string };

export const FAQ_PAGE: Record<Locale, { metaTitle: string; metaDescription: string; title: string; items: Faq[] }> = {
  ru: {
    metaTitle: "Часто задаваемые вопросы — Baja",
    metaDescription:
      "Ответы на частые вопросы о заказе, доставке, оплате, гарантии и совместимости автозапчастей из США. Baja.",
    title: "Часто задаваемые вопросы",
    items: [
      {
        question: "Как сделать заказ?",
        answer:
          "Вы можете оформить заказ через наш сайт, добавив товар в корзину и заполнив форму заявки. Также можно написать нам в WhatsApp или позвонить — мы поможем подобрать нужную деталь и оформим заказ за вас.",
      },
      {
        question: "Все ли товары оригинальные?",
        answer:
          "Да, мы работаем только с оригинальными запчастями и лицензированными аксессуарами от проверенных брендов. Каждый товар закупается напрямую у производителя или официального дистрибьютора в США.",
      },
      {
        question: "Какие сроки доставки из США?",
        answer:
          "Среднее время доставки из США составляет 2–4 недели. Товары в наличии на складе в Алматы отправляются в течение 1–2 рабочих дней. Крупногабаритные грузы могут доставляться 3–5 недель.",
      },
      {
        question: "Сколько стоит доставка?",
        answer:
          "Стоимость доставки зависит от веса и габаритов товара, а также адреса доставки. Точную стоимость мы рассчитаем после оформления заказа. Доставка крупных заказов может быть бесплатной.",
      },
      {
        question: "Как проверить совместимость детали с моим автомобилем?",
        answer:
          "На странице каждого товара указаны совместимые модели автомобилей и годы выпуска. Если вы не уверены в совместимости, напишите нам — мы проверим по VIN-коду или характеристикам вашего автомобиля.",
      },
      {
        question: "Какие способы оплаты доступны?",
        answer:
          "Мы принимаем оплату банковским переводом и картами Visa/Mastercard. Для товаров под заказ из США может потребоваться предоплата 50–100%. Подробнее на странице «Оплата».",
      },
      {
        question: "Есть ли гарантия на товары?",
        answer:
          "Да, на все товары распространяется гарантия производителя. Сроки гарантии зависят от типа товара и бренда — от 6 до 36 месяцев. Подробности указаны в карточке каждого товара и на странице «Гарантия».",
      },
      {
        question: "Можно ли вернуть товар?",
        answer:
          "Да, возврат товара надлежащего качества возможен в течение 14 дней с момента получения при сохранении оригинальной упаковки и отсутствии следов использования. При обнаружении заводского брака — возврат или замена за наш счёт.",
      },
      {
        question: "Доставляете ли вы в другие страны СНГ?",
        answer:
          "Да, мы осуществляем доставку в Россию, Кыргызстан, Узбекистан и другие страны СНГ. Сроки и стоимость доставки рассчитываются индивидуально — свяжитесь с нами для уточнения.",
      },
      {
        question: "Можно ли заказать деталь, которой нет на сайте?",
        answer:
          "Да, мы можем найти и заказать практически любую деталь или аксессуар для пикапов и внедорожников из США. Опишите, что вам нужно, через форму заявки или WhatsApp, и мы сообщим о наличии и стоимости.",
      },
      {
        question: "Помогаете ли вы с установкой деталей?",
        answer:
          "Мы не предоставляем услуги установки, однако можем порекомендовать проверенные СТО в вашем городе. Также к каждому товару прилагается инструкция по установке от производителя.",
      },
      {
        question: "Как связаться с вами?",
        answer:
          "Самый быстрый способ — написать нам в WhatsApp. Также вы можете оставить заявку на сайте или отправить письмо на info@baja.kz. Мы работаем Пн–Пт 9:00–18:00, Сб 10:00–15:00.",
      },
    ],
  },
  kk: {
    metaTitle: "Жиі қойылатын сұрақтар — Baja",
    metaDescription:
      "АҚШ автобөлшектеріне тапсырыс беру, жеткізу, төлем, кепілдік және сәйкестік туралы жиі қойылатын сұрақтарға жауаптар. Baja.",
    title: "Жиі қойылатын сұрақтар",
    items: [
      {
        question: "Тапсырысты қалай беруге болады?",
        answer:
          "Тапсырысты сайт арқылы беруге болады: тауарды таңдап, өтінім формасын толтырыңыз. Сондай-ақ WhatsApp-қа жазуға немесе қоңырау шалуға болады — керек бөлшекті таңдауға көмектесіп, тапсырысты өзіміз рәсімдейміз.",
      },
      {
        question: "Барлық тауар түпнұсқа ма?",
        answer:
          "Иә, біз тек сенімді брендтердің түпнұсқа бөлшектерімен және лицензиялы аксессуарларымен жұмыс істейміз. Әр тауар АҚШ-тағы өндірушіден немесе ресми дистрибьютордан тікелей сатып алынады.",
      },
      {
        question: "АҚШ-тан жеткізу мерзімі қандай?",
        answer:
          "АҚШ-тан жеткізудің орташа мерзімі — 2–4 апта. Алматыдағы қоймада бар тауарлар 1–2 жұмыс күні ішінде жөнелтіледі. Ірі көлемді жүктер 3–5 аптада жетуі мүмкін.",
      },
      {
        question: "Жеткізу қанша тұрады?",
        answer:
          "Жеткізу құны тауардың салмағы мен өлшеміне және мекенжайға байланысты. Нақты құнын тапсырыс рәсімделгеннен кейін есептейміз. Ірі тапсырыстарды тегін жеткізуіміз мүмкін.",
      },
      {
        question: "Бөлшектің көлігіме сәйкестігін қалай тексеруге болады?",
        answer:
          "Әр тауардың бетінде сәйкес келетін көлік модельдері мен шыққан жылдары көрсетілген. Сенімді болмасаңыз, бізге жазыңыз — VIN-код немесе көлігіңіздің сипаттамалары бойынша тексереміз.",
      },
      {
        question: "Қандай төлем тәсілдері бар?",
        answer:
          "Банктік аударыммен және Visa/Mastercard карталарымен төлем қабылдаймыз. АҚШ-тан тапсырыспен әкелінетін тауарларға 50–100% алдын ала төлем қажет болуы мүмкін. Толығырақ «Төлем» бетінде.",
      },
      {
        question: "Тауарларға кепілдік бар ма?",
        answer:
          "Иә, барлық тауарға өндірушінің кепілдігі беріледі. Кепілдік мерзімі тауар түрі мен брендке қарай 6 айдан 36 айға дейін. Толығырақ әр тауардың бетінде және «Кепілдік» бетінде.",
      },
      {
        question: "Тауарды қайтаруға бола ма?",
        answer:
          "Иә, сапасы тиісті тауарды алған күннен бастап 14 күн ішінде түпнұсқа қаптамасы сақталып, пайдалану іздері болмаса қайтаруға болады. Зауыттық ақау табылса — біздің есебімізден қайтару немесе ауыстыру.",
      },
      {
        question: "ТМД-ның басқа елдеріне жеткізесіздер ме?",
        answer:
          "Иә, Ресейге, Қырғызстанға, Өзбекстанға және ТМД-ның басқа елдеріне жеткіземіз. Мерзімі мен құны жеке есептеледі — нақтылау үшін бізге хабарласыңыз.",
      },
      {
        question: "Сайтта жоқ бөлшекке тапсырыс беруге бола ма?",
        answer:
          "Иә, пикаптар мен жол талғамайтын көліктерге арналған кез келген дерлік бөлшекті немесе аксессуарды АҚШ-тан тауып, әкеле аламыз. Не керек екенін өтінім формасы немесе WhatsApp арқылы сипаттаңыз — бар-жоғын және бағасын хабарлаймыз.",
      },
      {
        question: "Бөлшектерді орнатуға көмектесесіздер ме?",
        answer:
          "Орнату қызметін көрсетпейміз, бірақ қалаңыздағы сенімді СТО-ларды ұсына аламыз. Сондай-ақ әр тауарға өндірушінің орнату нұсқаулығы беріледі.",
      },
      {
        question: "Сізбен қалай байланысуға болады?",
        answer:
          "Ең жылдам жолы — WhatsApp-қа жазу. Сондай-ақ сайтта өтінім қалдыруға немесе info@baja.kz поштасына хат жіберуге болады. Жұмыс уақыты: Дс–Жм 9:00–18:00, Сб 10:00–15:00.",
      },
    ],
  },
  en: {
    metaTitle: "Frequently asked questions — Baja",
    metaDescription:
      "Answers to common questions about ordering, delivery, payment, warranty and fitment of US auto parts. Baja.",
    title: "Frequently asked questions",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "You can order on our site by choosing a product and filling in the request form. You can also message us on WhatsApp or call — we will help you find the right part and place the order for you.",
      },
      {
        question: "Are all products genuine?",
        answer:
          "Yes. We sell only genuine parts and licensed accessories from trusted brands. Every item is bought directly from the manufacturer or an authorised distributor in the USA.",
      },
      {
        question: "How long does delivery from the USA take?",
        answer:
          "Delivery from the USA takes 2–4 weeks on average. Items in stock at our Almaty warehouse ship within 1–2 business days. Oversized items can take 3–5 weeks.",
      },
      {
        question: "How much is delivery?",
        answer:
          "Delivery cost depends on the item's weight and size and on the delivery address. We calculate the exact cost once the order is placed. Delivery of large orders may be free.",
      },
      {
        question: "How do I check that a part fits my vehicle?",
        answer:
          "Every product page lists the compatible vehicle models and model years. If you are not sure, message us and we will check by VIN or by your vehicle's specs.",
      },
      {
        question: "What payment methods are available?",
        answer:
          "We accept bank transfers and Visa/Mastercard cards. Items ordered from the USA may require a 50–100% prepayment. See the \"Payment\" page for details.",
      },
      {
        question: "Do products come with a warranty?",
        answer:
          "Yes, every product carries the manufacturer's warranty. Its length depends on the type of product and the brand — from 6 to 36 months. Details are on each product page and on the \"Warranty\" page.",
      },
      {
        question: "Can I return a product?",
        answer:
          "Yes. Products in good condition can be returned within 14 days of receipt, in their original packaging and with no signs of use. If there is a manufacturing defect, we return or replace it at our expense.",
      },
      {
        question: "Do you deliver to other CIS countries?",
        answer:
          "Yes, we deliver to Russia, Kyrgyzstan, Uzbekistan and other CIS countries. Delivery time and cost are calculated individually — contact us for details.",
      },
      {
        question: "Can I order a part that is not on the site?",
        answer:
          "Yes. We can find and order almost any US part or accessory for pickups and SUVs. Describe what you need through the request form or WhatsApp, and we will tell you about availability and price.",
      },
      {
        question: "Do you help with installation?",
        answer:
          "We don't install parts, but we can recommend trusted workshops in your city. Every product also comes with the manufacturer's installation instructions.",
      },
      {
        question: "How can I contact you?",
        answer:
          "The fastest way is WhatsApp. You can also leave a request on the site or email info@baja.kz. We work Mon–Fri 9:00–18:00, Sat 10:00–15:00 (Almaty time).",
      },
    ],
  },
};
