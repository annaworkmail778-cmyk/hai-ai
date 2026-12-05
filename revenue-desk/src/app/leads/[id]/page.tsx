import { LeadProfileView } from "@/components/views/lead-profile";

// Records live in the browser (localStorage), so the page resolves the id on the client and shows "not found" itself.
export default async function Page({ params }: PageProps<"/leads/[id]">) {
  const { id } = await params;
  return <LeadProfileView id={decodeURIComponent(id)} />;
}
