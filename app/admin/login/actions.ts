"use server";

import { verifyCredentials, createSession } from "@/lib/auth";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const valid = await verifyCredentials(email, password);
  if (!valid) {
    return { error: "Неверный email или пароль" };
  }

  await createSession();
  return { success: true };
}
