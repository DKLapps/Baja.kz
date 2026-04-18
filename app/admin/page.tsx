import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Eye, MessageSquare, Bell } from "lucide-react";

async function getStats() {
  try {
    const [totalProducts, publishedProducts, totalInquiries, newInquiries] =
      await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { isPublished: true } }),
        prisma.inquiry.count(),
        prisma.inquiry.count({ where: { status: "new" } }),
      ]);
    return { totalProducts, publishedProducts, totalInquiries, newInquiries };
  } catch {
    return null;
  }
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const cards = stats
    ? [
        {
          title: "Всего товаров",
          value: stats.totalProducts,
          icon: Package,
        },
        {
          title: "Опубликовано",
          value: stats.publishedProducts,
          icon: Eye,
        },
        {
          title: "Всего заявок",
          value: stats.totalInquiries,
          icon: MessageSquare,
        },
        {
          title: "Новых заявок",
          value: stats.newInquiries,
          icon: Bell,
        },
      ]
    : null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Дашборд</h1>

      {!stats && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось подключиться к базе данных. Проверьте настройки подключения.
        </div>
      )}

      {cards && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <card.icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{card.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
