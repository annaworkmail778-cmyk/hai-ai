import { ReelView } from "@/components/views/reel";

// Records live in the browser (localStorage), so the page resolves the id on the client.
export default async function Page({ params }: PageProps<"/properties/[id]/reel">) {
  const { id } = await params;
  return <ReelView id={decodeURIComponent(id)} />;
}
