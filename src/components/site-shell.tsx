import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { V2AnnouncementBar } from "@/components/v2-announcement-bar";
import { NewsletterSheetHost } from "@/components/newsletter-reach";
import { WhatsAppButton } from "@/components/whatsapp-button";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <V2AnnouncementBar />
      <SiteHeader />
      <main className="flex-1 pt-2">{children}</main>
      <SiteFooter />
      <NewsletterSheetHost />
      <WhatsAppButton />
    </div>
  );
}
