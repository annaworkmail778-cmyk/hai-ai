import type { Metadata } from "next";
import { ResponseView } from "@/components/views/response";

export const metadata: Metadata = { title: "Response Performance" };

export default function Page() {
  return <ResponseView />;
}
