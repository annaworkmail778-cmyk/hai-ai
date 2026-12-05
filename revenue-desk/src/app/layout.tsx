import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/shell";
import { DeskProvider } from "@/lib/store";
// Fonts are self-hosted (public/fonts + fonts.css), so builds and pages never depend on remote font services.
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "RISEUP Revenue Desk", template: "%s · RISEUP Revenue Desk" },
  description: "RISEUP Revenue Desk: workspace for real estate agencies. Frontend prototype with fictional demo data; no backend.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f6f6f4" };

/** Shown until the browser has loaded the saved data and language (the app renders client-side only: no hydration mismatches). */
function Boot() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy="true">
      <div className="flex flex-col items-center gap-4">
        <span className="grid size-11 place-items-center rounded-xl bg-ink text-white shadow-card">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M5 18 12 6l7 12" fill="none" stroke="#f2651c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span className="h-1 w-28 overflow-hidden rounded-full bg-line"><span className="skeleton block h-full w-full rounded-full !bg-line-2" /></span>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hy">
      <body>
        <DeskProvider boot={<Boot />}>
          <AppShell>{children}</AppShell>
        </DeskProvider>
      </body>
    </html>
  );
}
