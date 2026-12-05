import { Suspense } from "react";
import { AnalyticsView } from "@/components/views/analytics";

// The view reads URL search params (filters, tabs), which needs a Suspense boundary.
export default function Page() {
  return (
    <Suspense>
      <AnalyticsView />
    </Suspense>
  );
}
