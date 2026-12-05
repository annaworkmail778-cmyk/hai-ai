import { Suspense } from "react";
import { LeadsView } from "@/components/views/leads";

// The view reads URL search params (filters, tabs), which needs a Suspense boundary.
export default function Page() {
  return (
    <Suspense>
      <LeadsView />
    </Suspense>
  );
}
