import type { Metadata } from "next";
import { AdvertisingView } from "@/components/views/advertising";

export const metadata: Metadata = { title: "Advertising Results" };

export default function Page() {
  return <AdvertisingView />;
}
