import { Suspense } from "react";
import { PropertiesView } from "@/components/views/properties";

// The view reads URL search params (filters, tabs), which needs a Suspense boundary.
export default function Page() {
  return (
    <Suspense>
      <PropertiesView />
    </Suspense>
  );
}
