const FAQ_ITEMS = [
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
];

export function FaqSection() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Часто задаваемые вопросы
        </h2>
        <div className="mt-8 space-y-3">
          {FAQ_ITEMS.map((item: typeof FAQ_ITEMS[number]) => (
            <details
              key={item.question}
              className="group rounded-xl border border-border bg-card"
            >
              <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                {item.question}
                <svg
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19.5 8.25-7.5 7.5-7.5-7.5"
                  />
                </svg>
              </summary>
              <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
