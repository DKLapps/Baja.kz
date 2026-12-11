import type { Locale } from "@/lib/i18n/config";
import type { StaticPageContent } from "@/components/blocks/static-page";

export const PAGE: Record<Locale, StaticPageContent> = {
  ru: {
    metaTitle: "Оплата — способы оплаты заказа в Baja",
    metaDescription:
      "Способы оплаты заказов в Baja: банковский перевод, оплата картой. Безопасные и удобные способы оплаты автозапчастей из США.",
    title: "Оплата",
    body: `## Способы оплаты

Мы предлагаем несколько удобных способов оплаты заказа. Выберите наиболее подходящий для вас вариант.

### Банковский перевод

Оплата по реквизитам юридического лица. Подходит для физических и юридических лиц. После оформления заказа мы выставим счёт с реквизитами. Заказ отправляется после поступления оплаты на наш расчётный счёт.

### Оплата картой

Принимаем оплату картами Visa и Mastercard. Оплата осуществляется через защищённый платёжный шлюз. Все данные карт обрабатываются в зашифрованном виде и не хранятся на нашем сервере.

## Порядок оплаты

1. **Оформление заказа** — выберите товары на сайте или оставьте заявку. Менеджер подтвердит наличие и итоговую стоимость с учётом доставки.
2. **Выставление счёта** — после подтверждения заказа мы выставим счёт на оплату выбранным способом.
3. **Оплата** — произведите оплату удобным способом.
4. **Подтверждение** — после получения оплаты мы подтверждаем заказ и начинаем комплектацию.
5. **Отправка** — товар отправляется в согласованные сроки.

## Важная информация

- Все цены на сайте указаны в тенге (KZT) и включают стоимость товара без учёта доставки.
- Для товаров под заказ из США может потребоваться предоплата в размере 50–100% от стоимости товара.
- При отмене заказа до отправки товара из США — возврат средств в полном объёме.
- Мы предоставляем все необходимые документы: чеки, накладные, счета-фактуры.
`,
  },
  kk: {
    metaTitle: "Төлем — Baja-да тапсырысты төлеу тәсілдері",
    metaDescription:
      "Baja-да тапсырысты төлеу тәсілдері: банктік аударым, картамен төлеу. АҚШ автобөлшектері үшін қауіпсіз әрі ыңғайлы төлем.",
    title: "Төлем",
    body: `## Төлем тәсілдері

Тапсырысты төлеудің бірнеше ыңғайлы тәсілін ұсынамыз. Өзіңізге қолайлысын таңдаңыз.

### Банктік аударым

Заңды тұлғаның деректемелері бойынша төлем. Жеке және заңды тұлғаларға жарайды. Тапсырыс рәсімделгеннен кейін деректемелері бар шот жібереміз. Тапсырыс төлем есепшотымызға түскеннен кейін жөнелтіледі.

### Картамен төлеу

Visa және Mastercard карталарымен төлем қабылдаймыз. Төлем қорғалған төлем шлюзі арқылы жүргізіледі. Карта деректері шифрланған түрде өңделеді және біздің серверде сақталмайды.

## Төлеу тәртібі

1. **Тапсырыс беру** — сайттан тауар таңдаңыз немесе өтінім қалдырыңыз. Менеджер қолжетімділігін және жеткізуімен қоса түпкілікті бағасын растайды.
2. **Шот жіберу** — тапсырыс расталғаннан кейін таңдалған тәсілмен төлеуге шот жібереміз.
3. **Төлем** — ыңғайлы тәсілмен төлеңіз.
4. **Растау** — төлем түскен соң тапсырысты растап, жинақтауды бастаймыз.
5. **Жөнелту** — тауар келісілген мерзімде жөнелтіледі.

## Маңызды ақпарат

- Сайттағы барлық баға теңгемен (KZT) көрсетілген және жеткізусіз тауар құнын қамтиды.
- АҚШ-тан тапсырыспен әкелінетін тауарлар үшін құнының 50–100% мөлшерінде алдын ала төлем қажет болуы мүмкін.
- Тауар АҚШ-тан жөнелтілгенге дейін тапсырыстан бас тартсаңыз, ақша толық қайтарылады.
- Барлық қажетті құжаттарды береміз: чектер, жүкқұжаттар, шот-фактуралар.
`,
  },
  en: {
    metaTitle: "Payment — how to pay for your Baja order",
    metaDescription:
      "Ways to pay for a Baja order: bank transfer or card. Safe, convenient payment for US auto parts.",
    title: "Payment",
    body: `## Payment methods

We offer several convenient ways to pay. Choose the one that suits you best.

### Bank transfer

Payment to our company bank account, for individuals and businesses alike. Once the order is confirmed, we send you an invoice with our bank details. The order ships after the payment reaches our account.

### Card payment

We accept Visa and Mastercard through a secure payment gateway. Card details are processed encrypted and are never stored on our server.

## How payment works

1. **Order** — choose products on the site or leave a request. A manager confirms availability and the final price including delivery.
2. **Invoice** — once the order is confirmed, we issue an invoice for the payment method you chose.
3. **Payment** — pay by the method that suits you.
4. **Confirmation** — when the payment arrives, we confirm the order and start preparing it.
5. **Shipping** — the order ships within the agreed time.

## Good to know

- All prices on the site are in tenge (KZT) and cover the product only, without delivery.
- Items ordered from the USA may require a prepayment of 50–100% of their price.
- If you cancel before the item ships from the USA, you get a full refund.
- We provide all the paperwork you need: receipts, delivery notes and invoices.
`,
  },
};
