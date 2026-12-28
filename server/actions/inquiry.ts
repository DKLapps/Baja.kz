"use server";

import { after } from "next/server";
import { readSpamSignals } from "@/lib/inquiry-spam";
import { notifyNewLead } from "@/lib/lead-notification";
import { createLead } from "@/server/leads";
import {
  quickInquirySchema,
  vehicleRequestSchema,
  productInquirySchema,
} from "@/lib/validations/inquiry";

type ActionResult = {
  success: boolean;
  errors?: Record<string, string[]>;
};

/**
 * Saves the request and tells the owner about it, unless it is spam. The sender gets the same
 * answer either way, so a bot does not learn that it was caught.
 */
async function acceptLead(data: Parameters<typeof createLead>[0], formData: FormData) {
  const { isSpam } = await createLead(data, readSpamSignals(formData));
  if (!isSpam) after(notifyNewLead);
}

export async function submitQuickInquiry(
  formData: FormData
): Promise<ActionResult> {
  const parsed = quickInquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await acceptLead(
    {
      type: "quick",
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
    },
    formData
  );

  return { success: true };
}

export async function submitVehicleRequest(
  formData: FormData
): Promise<ActionResult> {
  const raw = Object.fromEntries(formData);
  const parsed = vehicleRequestSchema.safeParse({
    ...raw,
    year: raw.year ? Number(raw.year) : undefined,
  });
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await acceptLead(
    {
      type: "vehicle_request",
      name: parsed.data.name,
      phone: parsed.data.phone,
      brandId: parsed.data.brandId || null,
      modelId: parsed.data.modelId || null,
      year: parsed.data.year || null,
      categoryId: parsed.data.categoryId || null,
      message: parsed.data.comment,
    },
    formData
  );

  return { success: true };
}

export async function submitProductInquiry(
  formData: FormData
): Promise<ActionResult> {
  const parsed = productInquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await acceptLead(
    {
      type: "product_inquiry",
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
      productId: parsed.data.productId,
      pageUrl: parsed.data.pageUrl,
      utmSource: parsed.data.utmSource,
      utmMedium: parsed.data.utmMedium,
      utmCampaign: parsed.data.utmCampaign,
    },
    formData
  );

  return { success: true };
}
