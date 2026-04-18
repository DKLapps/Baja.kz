import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { InquiryStatusSelect, InquiryDetailButton } from "./inquiry-actions";

type SearchParams = Promise<{ status?: string }>;

async function getInquiries(statusFilter?: string) {
  try {
    const where = statusFilter ? { status: statusFilter } : {};
    return await prisma.inquiry.findMany({
      where,
      include: {
        product: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return null;
  }
}

const statusLabels: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  closed: "Закрыта",
};

const typeLabels: Record<string, string> = {
  quick: "Быстрая",
  vehicle_request: "Запрос по авто",
  product_inquiry: "По товару",
};

export default async function AdminInquiriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const statusFilter = params.status || "";
  const inquiries = await getInquiries(statusFilter || undefined);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Заявки</h1>
      </div>

      {/* Status Filter */}
      <div className="mb-4 flex gap-2">
        <a
          href="/admin/inquiries"
          className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
            !statusFilter
              ? "bg-primary text-primary-foreground font-medium"
              : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          Все
        </a>
        {Object.entries(statusLabels).map(([value, label]) => (
          <a
            key={value}
            href={`/admin/inquiries?status=${value}`}
            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
              statusFilter === value
                ? "bg-primary text-primary-foreground font-medium"
                : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      {!inquiries && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить заявки.
        </div>
      )}

      {inquiries && (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Имя</th>
                <th className="px-4 py-3">Телефон</th>
                <th className="px-4 py-3">Тип</th>
                <th className="px-4 py-3">Товар</th>
                <th className="px-4 py-3">Статус</th>
                <th className="px-4 py-3">Дата</th>
                <th className="px-4 py-3">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inquiries.map((inq: typeof inquiries[number]) => (
                <tr key={inq.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">
                    {inq.name || "—"}
                  </td>
                  <td className="px-4 py-3">{inq.phone || "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">
                      {typeLabels[inq.type] || inq.type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {inq.product?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <InquiryStatusSelect
                      inquiryId={inq.id}
                      currentStatus={inq.status}
                    />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(inq.createdAt).toLocaleDateString("ru-RU")}
                  </td>
                  <td className="px-4 py-3">
                    <InquiryDetailButton inquiry={inq} />
                  </td>
                </tr>
              ))}
              {inquiries.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    Заявки не найдены
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
