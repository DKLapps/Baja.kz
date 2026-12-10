import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { Analytics } from "@vercel/analytics/next";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      {/* Vercel Web Analytics (public pages only, admin stays out); enable "Web Analytics" in the Vercel project */}
      <Analytics />
    </>
  );
}
