import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A quiet desktop-app window around a screenshot or a video (16:10). */
export function BrowserFrame({ children, className, dark = true }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[10px] shadow-[0_40px_120px_-30px_rgb(0_0_0/0.55)] ring-1",
        dark ? "bg-[#18181a] ring-white/10" : "bg-white ring-black/10",
        className,
      )}
    >
      <div className={cn("flex h-7 items-center gap-1.5 px-3 md:h-8", dark ? "bg-[#18181a]" : "bg-[#ecebe6]")} aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
      </div>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f6f6f4] [&>img]:size-full [&>img]:object-cover [&>img]:object-top [&>video]:size-full [&>video]:object-cover [&>video]:object-top">
        {children}
      </div>
    </div>
  );
}

/** A phone outline around a mobile screenshot (390×844). */
export function PhoneFrame({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={cn("rounded-[2.1rem] bg-[#111113] p-[7px] shadow-[0_40px_90px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" decoding="async" className="block aspect-[390/844] w-full rounded-[1.7rem] object-cover object-top" />
    </div>
  );
}
