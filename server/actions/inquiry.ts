"use server";

import { prisma } from "@/lib/prisma";
import {
  quickInquirySchema,
  vehicleRequestSchema,
  productInquirySchema,
} from "@/lib/validations/inquiry";

type ActionResult = {
  success: boolean;
  errors?: Record<string, string[]>;
};

export async function submitQuickInquiry(
  formData: FormData
): Promise<ActionResult> {
  const parsed = quickInquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await prisma.inquiry.create({
    data: {
      type: "quick",
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
      status: "new",
    },
  });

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

  await prisma.inquiry.create({
    data: {
      type: "vehicle_request",
      name: parsed.data.name,
      phone: parsed.data.phone,
      brandId: parsed.data.brandId || null,
      modelId: parsed.data.modelId || null,
      year: parsed.data.year || null,
      categoryId: parsed.data.categoryId || null,
      message: parsed.data.comment,
      status: "new",
    },
  });

  return { success: true };
}

export async function submitProductInquiry(
  formData: FormData
): Promise<ActionResult> {
  const parsed = productInquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  await prisma.inquiry.create({
    data: {
      type: "product_inquiry",
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
      productId: parsed.data.productId,
      pageUrl: parsed.data.pageUrl,
      utmSource: parsed.data.utmSource,
      utmMedium: parsed.data.utmMedium,
      utmCampaign: parsed.data.utmCampaign,
      status: "new",
    },
  });

  return { success: true };
}
