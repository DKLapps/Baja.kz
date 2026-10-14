"use client";

import { useState, useTransition } from "react";
import { submitQuickInquiry } from "@/server/actions/inquiry";
import { trackInquirySubmit } from "@/lib/analytics";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { InquirySuccess } from "./inquiry-success";

type FieldErrors = Partial<Record<"name" | "phone" | "message", string>>;

/**
 * Plain form + Server Action. The server validates with quickInquirySchema;
 * the client only mirrors its two rules, so zod and react-hook-form
 * (~75 KB gzip) are not shipped to the home/about/contacts pages.
 */
function validate(formData: FormData): FieldErrors {
  const errors: FieldErrors = {};
  if (String(formData.get("name") ?? "").trim().length < 2) errors.name = "Введите имя";
  if (String(formData.get("phone") ?? "").trim().length < 10) errors.phone = "Введите номер телефона";
  return errors;
}

export function QuickInquiryForm() {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const clientErrors = validate(formData);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    startTransition(async () => {
      const result = await submitQuickInquiry(formData);
      if (result.success) {
        trackInquirySubmit("quick");
        form.reset();
        setSubmitted(true);
        return;
      }
      if (result.errors) {
        setErrors(
          Object.fromEntries(
            Object.entries(result.errors).map(([field, messages]) => [field, messages?.[0]])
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
        <Label htmlFor="quick-name">Имя</Label>
        <Input
          id="quick-name"
          placeholder="Ваше имя"
          name="name"
          autoComplete="name"
          aria-invalid={!!errors.name}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quick-phone">Телефон / WhatsApp</Label>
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
        <Label htmlFor="quick-message">Сообщение</Label>
        <Textarea
          id="quick-message"
          name="message"
          placeholder="Опишите, что вам нужно..."
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
      >
        {isSubmitting ? "Отправка..." : "Отправить заявку"}
      </Button>
    </form>
  );
}
