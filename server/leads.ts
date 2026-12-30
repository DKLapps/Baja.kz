import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { spamReason, type SpamSignals } from "@/lib/inquiry-spam";

type LeadData = Omit<Prisma.InquiryUncheckedCreateInput, "status" | "phone" | "message"> & {
  phone: string;
  message?: string;
};

/** Saves a request: spam apart from new ones, but never dropped, so a mistake can be put right. */
export async function createLead(
  data: LeadData,
  signals: SpamSignals = {}
): Promise<{ id: string; isSpam: boolean }> {
  const isSpam = spamReason({ phone: data.phone, message: data.message, ...signals }) !== null;
  const { id } = await prisma.inquiry.create({
    data: { ...data, status: isSpam ? "spam" : "new" },
    select: { id: true },
  });
  return { id, isSpam };
}
