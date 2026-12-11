"use client";

import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useI18n } from "@/components/i18n/locale-provider";

interface InquirySuccessProps {
  onReset: () => void;
}

export function InquirySuccess({ onReset }: InquirySuccessProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4 py-8 text-center">
      <CheckCircle className="size-12 text-green-500" />
      <p className="text-lg font-medium">
        {t.form.thanks}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          {t.common.writeWhatsApp}
        </a>
        <Button variant="outline" size="lg" onClick={onReset}>
          {t.form.sendAnother}
        </Button>
      </div>
    </div>
  );
}
