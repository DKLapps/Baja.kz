"use server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateInquiryStatus(id: string, status: string) {
  await requireAdmin();

  try {
    await prisma.inquiry.update({
      where: { id },
      data: { status },
    });

    revalidatePath("/admin/inquiries");
    return { success: true };
  } catch {
    return { error: "Ошибка при обновлении статуса." };
  }
}
