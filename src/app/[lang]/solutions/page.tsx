import { notFound, redirect } from "next/navigation";
import { isLocale, localePath } from "@/i18n/config";

/** Old page. The site now has no public price list; links keep working by redirecting. */
export default async function SolutionsRedirect({ params }: PageProps<"/[lang]/solutions">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  redirect(localePath(lang, "/work"));
}
