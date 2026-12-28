import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AdminFilterSelect } from "@/components/admin/admin-filter-select";
import { MobileSortBar } from "@/components/admin/mobile-sort-bar";
import { InquiriesTable } from "./inquiries-table";

type SearchParams = Promise<{
  status?: string;
  type?: string;
  sort?: string;
  order?: string;
}>;

const SORTABLE_FIELDS = new Set(["createdAt", "name", "status", "type"]);

async function getInquiries(
  statusFilter: string,
  typeFilter: string,
  sort: string,
  order: "asc" | "desc"
) {
  try {
    const where: Prisma.InquiryWhereInput = {};
    // Spam shows only under its own filter
    where.status = statusFilter || { not: "spam" };
    if (typeFilter) where.type = typeFilter;

    const orderBy: Prisma.InquiryOrderByWithRelationInput = SORTABLE_FIELDS.has(
      sort
    )
      ? { [sort]: order }
      : { createdAt: "desc" };

    return await prisma.inquiry.findMany({
      where,
      include: {
        product: { select: { name: true } },
        category: { select: { name: true } },
      },
      orderBy,
    });
  } catch {
    return null;
  }
}

const statusLabels: Record<string, string> = {
  new: "Новая",
  in_progress: "В работе",
  closed: "Закрыта",
  spam: "Спам",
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
  const typeFilter = params.type || "";
  const sort = params.sort || "createdAt";
  const order: "asc" | "desc" = params.order === "asc" ? "asc" : "desc";
  const inquiries = await getInquiries(statusFilter, typeFilter, sort, order);

  const basePill = new URLSearchParams();
  if (typeFilter) basePill.set("type", typeFilter);
  if (params.sort) basePill.set("sort", params.sort);
  if (params.order) basePill.set("order", params.order);
  const basePillQs = basePill.toString();
  const pillHref = (status: string) => {
    const p = new URLSearchParams(basePill);
    if (status) p.set("status", status);
    const qs = p.toString();
    return qs ? `/admin/inquiries?${qs}` : "/admin/inquiries";
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Заявки</h1>
      </div>

      {/* Status filter (pills) — horizontally scrollable on mobile */}
      <div className="mb-3 -mx-4 sm:mx-0 overflow-x-auto">
        <div className="flex gap-2 px-4 sm:px-0 whitespace-nowrap">
          <a
            href={
              basePillQs ? `/admin/inquiries?${basePillQs}` : "/admin/inquiries"
            }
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
              href={pillHref(value)}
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
      </div>

      {/* Type filter */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <AdminFilterSelect
          paramName="type"
          value={typeFilter}
          placeholder="Все типы"
          options={Object.entries(typeLabels).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </div>

      <div className="mb-4">
        <MobileSortBar
          defaultField="createdAt"
          fields={[
            { value: "createdAt", label: "Дата" },
            { value: "name", label: "Имя" },
            { value: "type", label: "Тип" },
            { value: "status", label: "Статус" },
          ]}
        />
      </div>

      {!inquiries && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          Не удалось загрузить заявки.
        </div>
      )}

      {inquiries && <InquiriesTable inquiries={inquiries} />}
    </div>
  );
}
