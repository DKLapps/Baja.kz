import { z } from "zod";

export const quickInquirySchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  message: z.string().optional(),
});

export const vehicleRequestSchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  brandId: z.string().optional(),
  modelId: z.string().optional(),
  year: z.coerce.number().min(1990).max(2027).optional(),
  categoryId: z.string().optional(),
  comment: z.string().optional(),
});

export const productInquirySchema = z.object({
  name: z.string().min(2, "Введите имя"),
  phone: z.string().min(10, "Введите номер телефона"),
  message: z.string().optional(),
  productId: z.string(),
  pageUrl: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
});

export type QuickInquiry = z.infer<typeof quickInquirySchema>;
export type VehicleRequest = z.infer<typeof vehicleRequestSchema>;
export type ProductInquiry = z.infer<typeof productInquirySchema>;
