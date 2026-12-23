import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import {
  ADMIN_SESSION_COOKIE,
  getAdminCredentials,
  getJwtSecret,
} from "@/lib/auth-config";

// Hash first so both buffers have equal length — timingSafeEqual throws on
// a length mismatch, and an early length check would leak the length.
function safeEqual(a: string, b: string) {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

export async function verifyCredentials(email: string, password: string) {
  const credentials = getAdminCredentials();
  if (!credentials || !getJwtSecret()) {
    console.error(
      "[auth] Admin login disabled: ADMIN_PASSWORD and ADMIN_JWT_SECRET must be set in production"
    );
    return false;
  }
  const emailOk = safeEqual(email ?? "", credentials.email);
  const passwordOk = safeEqual(password ?? "", credentials.password);
  return emailOk && passwordOk;
}

export async function createSession() {
  const secret = getJwtSecret();
  if (!secret) throw new Error("Admin JWT secret is not configured");

  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret);

  (await cookies()).set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function validateSession() {
  const secret = getJwtSecret();
  if (!secret) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, secret, { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}

/**
 * First line of every admin Server Action and admin route handler. Call it
 * outside try/catch: redirect() works by throwing.
 */
export async function requireAdmin() {
  if (!(await validateSession())) redirect("/admin/login");
}

export async function logout() {
  (await cookies()).delete(ADMIN_SESSION_COOKIE);
}
