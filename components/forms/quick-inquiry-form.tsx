"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { submitQuickInquiry } from "@/server/actions/inquiry";
import { trackInquirySubmit } from "@/lib/analytics";
import { ELAPSED_FIELD, TRAP_FIELD } from "@/lib/inquiry-spam";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { InquirySuccess } from "./inquiry-success";
import { useI18n } from "@/components/i18n/locale-provider";
import type { Dictionary } from "@/lib/i18n/dictionaries/ru";

type FieldErrors = Partial<Record<"name" | "phone" | "message", string>>;

/**
 * Plain form + Server Action. The server validates with quickInquirySchema;
 * the client only mirrors its two rules, so zod and react-hook-form
 * (~75 KB gzip) are not shipped to the home/about/contacts pages.
 */
function validate(formData: FormData, t: Dictionary["form"]): FieldErrors {
  const errors: FieldErrors = {};
  if (String(formData.get("name") ?? "").trim().length < 2) errors.name = t.nameRequired;
  if (String(formData.get("phone") ?? "").trim().length < 10) errors.phone = t.phoneRequired;
  return errors;
}

export function QuickInquiryForm() {
  const { t: dict } = useI18n();
  const t = dict.form;
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, startTransition] = useTransition();
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    if (!submitted) shownAt.current = performance.now();
  }, [submitted]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const clientErrors = validate(formData, t);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;
    if (shownAt.current !== null) {
      formData.set(ELAPSED_FIELD, String(Math.round(performance.now() - shownAt.current)));
    }

    startTransition(async () => {
      const result = await submitQuickInquiry(formData);
      if (result.success) {
        trackInquirySubmit("quick");
        form.reset();
        setSubmitted(true);
        return;
      }
      if (result.errors) {
        // server messages are Russian; show ours for the fields it rejected
        const own: FieldErrors = { name: t.nameRequired, phone: t.phoneRequired };
        setErrors(
          Object.fromEntries(
            Object.entries(result.errors).map(([field, messages]) => [field, own[field as keyof FieldErrors] ?? messages?.[0]])
          ) as FieldErrors
        );
      }
    });
  }

  if (submitted) {
    return <InquirySuccess onReset={() => setSubmitted(false)} />;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="quick-name">{t.name}</Label>
        <Input
          id="quick-name"
          placeholder={t.namePlaceholder}
          name="name"
          autoComplete="name"
          aria-invalid={!!errors.name}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quick-phone">{t.phone}</Label>
        <Input
          id="quick-phone"
          type="tel"
          placeholder="+7 (___) ___-__-__"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          aria-invalid={!!errors.phone}
        />
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quick-message">{t.message}</Label>
        <Textarea
          id="quick-message"
          name="message"
          placeholder={t.messagePlaceholder}
        />
      </div>

      {/* For bots only (lib/inquiry-spam.ts): out of sight, of the tab order and of screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <input type="text" name={TRAP_FIELD} tabIndex={-1} autoComplete="off" />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
      >
        {isSubmitting ? t.sending : t.submit}
      </Button>
    </form>
  );
}
