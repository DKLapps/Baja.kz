"use client";

import { Badge } from "@/components/ui/badge";
import {
  InquiryStatusSelect,
  InquiryDetailButton,
} from "./inquiry-actions";
import { SortableHeader } from "@/components/admin/sortable-header";

type Inquiry = {
  id: string;
  name: string | null;
  phone: string | null;
  whatsapp: string | null;
  message: string | null;
  type: string;
  status: string;
  createdAt: Date;
  product: { name: string } | null;
  category: { name: string } | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  referrer: string | null;
  pageUrl: string | null;
};

const typeLabels: Record<string, string> = {
  quick: "Быстрая",
  vehicle_request: "Запрос по авто",
  product_inquiry: "По товару",
};

export function InquiriesTable({ inquiries }: { inquiries: Inquiry[] }) {
  const fmt = (d: Date) => new Date(d).toLocaleDateString("ru-RU");

  return (
    <>
      {/* Mobile — cards */}
      <div className="md:hidden space-y-2">
        {inquiries.length === 0 && (
          <div className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">
            Заявки не найдены
          </div>
        )}
        {inquiries.map((inq) => (
          <div key={inq.id} className="rounded-lg border bg-card p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">
                  {inq.name || "Без имени"}
                </div>
                {inq.phone && (
                  <a
                    href={`tel:${inq.phone}`}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    {inq.phone}
                  </a>
                )}
              </div>
              <InquiryDetailButton inquiry={inq} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-[11px]">
                {typeLabels[inq.type] || inq.type}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {fmt(inq.createdAt)}
              </span>
            </div>
            {inq.product?.name && (
              <div className="text-xs text-muted-foreground truncate">
                {inq.product.name}
              </div>
            )}
            <InquiryStatusSelect
              inquiryId={inq.id}
              currentStatus={inq.status}
            />
          </div>
        ))}
      </div>

      {/* Desktop — table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3">
                <SortableHeader field="name" label="Имя" />
              </th>
              <th className="px-4 py-3 uppercase">Телефон</th>
              <th className="px-4 py-3">
                <SortableHeader field="type" label="Тип" />
              </th>
              <th className="px-4 py-3 uppercase">Товар</th>
              <th className="px-4 py-3">
                <SortableHeader field="status" label="Статус" />
              </th>
              <th className="px-4 py-3">
                <SortableHeader field="createdAt" label="Дата" />
              </th>
              <th className="px-4 py-3 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {inquiries.map((inq) => (
              <tr key={inq.id} className="hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{inq.name || "—"}</td>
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
                  {fmt(inq.createdAt)}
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
    </>
  );
}
