"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { updateInquiryStatus } from "@/server/actions/admin/inquiries";

export function InquiryStatusSelect({
  inquiryId,
  currentStatus,
}: {
  inquiryId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setLoading(true);
    await updateInquiryStatus(inquiryId, e.target.value);
    setLoading(false);
    router.refresh();
  }

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      disabled={loading}
      className="rounded-md border border-input bg-background px-2 py-1 text-xs focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50"
    >
      <option value="new">Новая</option>
      <option value="in_progress">В работе</option>
      <option value="closed">Закрыта</option>
      <option value="spam">Спам</option>
    </select>
  );
}

type InquiryData = {
  id: string;
  name: string | null;
  phone: string | null;
  whatsapp: string | null;
  message: string | null;
  type: string;
  status: string;
  createdAt: Date;
  product?: { name: string } | null;
  category?: { name: string } | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  referrer: string | null;
  pageUrl: string | null;
};

export function InquiryDetailButton({ inquiry }: { inquiry: InquiryData }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
      >
        <Eye className="size-3.5" />
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="mx-4 w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-lg border border-border bg-card p-4 sm:p-6 text-card-foreground shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-lg font-semibold">Детали заявки</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Имя:</dt>
                <dd>{inquiry.name || "—"}</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Телефон:</dt>
                <dd>{inquiry.phone || "—"}</dd>
              </div>
              {inquiry.whatsapp && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">WhatsApp:</dt>
                  <dd>{inquiry.whatsapp}</dd>
                </div>
              )}
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Тип:</dt>
                <dd>{inquiry.type}</dd>
              </div>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Статус:</dt>
                <dd>{inquiry.status}</dd>
              </div>
              {inquiry.message && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Сообщение:</dt>
                  <dd className="flex-1">{inquiry.message}</dd>
                </div>
              )}
              {inquiry.product && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Товар:</dt>
                  <dd>{inquiry.product.name}</dd>
                </div>
              )}
              {inquiry.category && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Категория:</dt>
                  <dd>{inquiry.category.name}</dd>
                </div>
              )}
              {inquiry.pageUrl && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Страница:</dt>
                  <dd className="flex-1 break-all">{inquiry.pageUrl}</dd>
                </div>
              )}
              {(inquiry.utmSource || inquiry.utmMedium || inquiry.utmCampaign) && (
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                  <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">UTM:</dt>
                  <dd className="flex-1 break-all">
                    {[inquiry.utmSource, inquiry.utmMedium, inquiry.utmCampaign]
                      .filter(Boolean)
                      .join(" / ")}
                  </dd>
                </div>
              )}
              <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                <dt className="font-medium text-muted-foreground text-xs sm:text-sm sm:w-28 sm:shrink-0">Дата:</dt>
                <dd>
                  {new Date(inquiry.createdAt).toLocaleString("ru-RU")}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Закрыть
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
