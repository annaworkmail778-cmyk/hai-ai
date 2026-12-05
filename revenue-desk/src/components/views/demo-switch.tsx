"use client";
/* Turns presentation mode on (/demo) or off (/demo/exit), then opens the dashboard. See lib/presentation.ts. */
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import { startPresentation, stopPresentation } from "@/lib/presentation";
import { useDesk } from "@/lib/store";
import { Skeleton } from "../ui";

export function DemoSwitch({ on }: { on: boolean }) {
  const desk = useDesk();
  const { setLang } = useI18n();
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (on) {
      startPresentation();
      setLang("hy");
    } else {
      stopPresentation();
    }
    desk.resetDemo();
    router.replace("/");
  }, [on, desk, setLang, router]);
  return <Skeleton className="h-40 w-full" />;
}
