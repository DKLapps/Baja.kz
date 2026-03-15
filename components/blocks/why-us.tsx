import { Shield, Truck, Headset, Clock } from "lucide-react";

const VALUE_PROPS = [
  {
    icon: Shield,
    title: "Оригинальные бренды",
    description: "Только проверенные производители из США",
  },
  {
    icon: Truck,
    title: "Доставка из США",
    description: "Прямые поставки без посредников",
  },
  {
    icon: Headset,
    title: "Подбор по модели",
    description: "Поможем выбрать совместимые детали",
  },
  {
    icon: Clock,
    title: "Быстрая обработка",
    description: "Ответим на заявку в течение часа",
  },
];

export function WhyUs() {
  return (
    <section className="bg-muted/50 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Почему AutoParts4x4
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {VALUE_PROPS.map((item: typeof VALUE_PROPS[number]) => (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-card p-5 md:p-6"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <item.icon className="size-5" />
              </div>
              <h3 className="mt-4 text-sm font-semibold md:text-base">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground md:text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
