import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadPageView } from "@/components/views/lead-page";
import { leadById } from "@/lib/demo/data";

export async function generateMetadata({ params }: PageProps<"/leads/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: leadById(id)?.name ?? "Lead" };
}

export default async function Page({ params }: PageProps<"/leads/[id]">) {
  const { id } = await params;
  if (!leadById(id)) notFound();
  return <LeadPageView id={id} />;
}
