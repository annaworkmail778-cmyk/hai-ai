"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { Card, ErrorState } from "@/components/ui";

export default function Error({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <ErrorState onRetry={() => unstable_retry()} />
    </Card>
  );
}
