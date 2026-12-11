import type { Metadata, Viewport } from "next";
import { fontSans } from "@/lib/fonts";
import { AdminShell } from "@/components/admin/admin-shell";
import "../globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { template: "%s | Baja admin", default: "Админ-панель | Baja" },
  robots: { index: false, follow: false },
};

// Root layout of the admin: the public site has its own (app/[lang]/layout.tsx)
// with <html lang> per locale, so the admin needs its own <html>/<body>.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className={`${fontSans.variable} antialiased`}>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
