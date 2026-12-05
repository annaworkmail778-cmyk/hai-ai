import { Suspense } from "react";
import { ViewingsView } from "@/components/views/viewings";

// The view reads URL search params (filters, tabs), which needs a Suspense boundary.
export default function Page() {
  return (
    <Suspense>
      <ViewingsView />
    </Suspense>
  );
}
