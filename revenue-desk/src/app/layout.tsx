import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/shell";
import { DeskProvider } from "@/lib/store";
// Fonts are self-hosted (public/fonts + fonts.css), as in business-os, so builds don't depend on Google Fonts.
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RISEUP Revenue Desk · Prototype", template: "%s · RISEUP Revenue Desk" },
  description: "UI/UX prototype of RISEUP Revenue Desk. Fictional company, demo data only; no backend.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f5f6f8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DeskProvider>
          <AppShell>{children}</AppShell>
        </DeskProvider>
      </body>
    </html>
  );
}
