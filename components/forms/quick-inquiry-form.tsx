"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { quickInquirySchema, type QuickInquiry } from "@/lib/validations/inquiry";
import { submitQuickInquiry } from "@/server/actions/inquiry";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { InquirySuccess } from "./inquiry-success";

export function QuickInquiryForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<QuickInquiry>({
    resolver: zodResolver(quickInquirySchema),
  });

  async function onSubmit(data: QuickInquiry) {
    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("phone", data.phone);
    if (data.message) formData.set("message", data.message);

    const result = await submitQuickInquiry(formData);

    if (result.success) {
      setSubmitted(true);
      return;
    }

    if (result.errors) {
      for (const [field, messages] of Object.entries(result.errors)) {
        if (messages?.[0]) {
          setError(field as keyof QuickInquiry, { message: messages[0] });
        }
      }
    }
  }

  if (submitted) {
    return (
      <InquirySuccess
        onReset={() => {
          reset();
          setSubmitted(false);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="quick-name">Имя</Label>
        <Input
          id="quick-name"
          placeholder="Ваше имя"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quick-phone">Телефон / WhatsApp</Label>
        <Input
          id="quick-phone"
          type="tel"
          placeholder="+7 (___) ___-__-__"
          aria-invalid={!!errors.phone}
          {...register("phone")}
        />
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="quick-message">Сообщение</Label>
        <Textarea
          id="quick-message"
          placeholder="Опишите, что вам нужно..."
          {...register("message")}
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
