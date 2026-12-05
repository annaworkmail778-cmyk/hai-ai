import { PropertyDetailView } from "@/components/views/properties";

// Records live in the browser (localStorage), so the page resolves the id on the client and shows "not found" itself.
export default async function Page({ params }: PageProps<"/properties/[id]">) {
  const { id } = await params;
  return <PropertyDetailView id={decodeURIComponent(id)} />;
}
