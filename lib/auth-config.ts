// Shared by lib/auth.ts (Node runtime) and middleware.ts (Edge runtime) —
// keep this file free of Node-only imports.
//
// Dev defaults apply only outside production. In production a missing
// ADMIN_PASSWORD or JWT secret disables admin auth entirely instead of
// falling back to the publicly documented defaults.

const DEV_ADMIN_EMAIL = "admin@baja.kz";
const DEV_ADMIN_PASSWORD = "admin123";
const DEV_JWT_SECRET = "dev-only-insecure-admin-jwt-secret";

const isProduction = process.env.NODE_ENV === "production";

export const ADMIN_SESSION_COOKIE = "admin-session";

export function getAdminCredentials(): { email: string; password: string } | null {
  const password =
    process.env.ADMIN_PASSWORD || (isProduction ? undefined : DEV_ADMIN_PASSWORD);
  if (!password) return null;
  return { email: process.env.ADMIN_EMAIL || DEV_ADMIN_EMAIL, password };
}

export function getJwtSecret(): Uint8Array | null {
  const secret =
    process.env.ADMIN_JWT_SECRET ||
    process.env.REVALIDATE_SECRET ||
    (isProduction ? undefined : DEV_JWT_SECRET);
  return secret ? new TextEncoder().encode(secret) : null;
}
