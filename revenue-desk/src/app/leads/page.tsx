import type { Metadata } from "next";
import { Suspense } from "react";
import { CardSkeleton } from "@/components/ui";
import { LeadsView } from "@/components/views/leads";

export const metadata: Metadata = { title: "Leads" };

// LeadsView reads its filters from the URL (useSearchParams), so it sits inside a Suspense boundary.
export default function Page() {
  return (
    <Suspense fallback={<CardSkeleton rows={8} />}>
      <LeadsView />
    </Suspense>
  );
}
