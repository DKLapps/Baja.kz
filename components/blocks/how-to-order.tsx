import { Search, MessageSquare, PackageCheck } from "lucide-react";

const STEPS = [
  {
    number: 1,
    icon: Search,
    title: "Выберите товар",
    description: "Найдите нужную деталь в каталоге или напишите нам",
  },
  {
    number: 2,
    icon: MessageSquare,
    title: "Оставьте заявку",
    description: "Заполните форму или напишите в WhatsApp",
  },
  {
    number: 3,
    icon: PackageCheck,
    title: "Получите доставку",
    description: "Мы доставим товар из США прямо к вам",
  },
];

export function HowToOrder() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Как заказать
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-6">
          {STEPS.map((step: typeof STEPS[number]) => (
            <div
              key={step.number}
              className="relative rounded-xl border border-border bg-card p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                  {step.number}
                </span>
                <step.icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="text-base font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
