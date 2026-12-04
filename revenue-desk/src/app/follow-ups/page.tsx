import type { Metadata } from "next";
import { FollowUpsView } from "@/components/views/follow-ups";

export const metadata: Metadata = { title: "Follow-ups" };

export default function Page() {
  return <FollowUpsView />;
}
