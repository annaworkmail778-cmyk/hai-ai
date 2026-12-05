import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand";
import { isLocale, localeMeta, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { HomeHero } from "@/components/home/HomeHero";
import { ProductShowcase } from "@/components/home/ProductShowcase";
import { HowAndWhy } from "@/components/home/HowAndWhy";
import { EditorialCTA } from "@/components/sections/EditorialCTA";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMetadata({
    locale: lang,
    path: "/",
    title: `${brand.companyName} — ${dict.meta.home.title}`,
    description: dict.meta.home.description,
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const contact = localePath(lang, "/contact");

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${brand.siteUrl}/#organization`,
      name: brand.companyName,
      url: brand.siteUrl,
      logo: `${brand.siteUrl}/icon`,
      description: brand.description[lang],
      email: brand.email,
      ...(brand.phone ? { telephone: brand.phone } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: brand.address.city.en,
        addressCountry: brand.address.country.en,
      },
      ...(brand.socialLinks.length ? { sameAs: brand.socialLinks.map((s) => s.href) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${brand.siteUrl}/#website`,
      name: brand.companyName,
      url: `${brand.siteUrl}${localePath(lang, "/")}`,
      inLanguage: localeMeta[lang].hreflang,
      publisher: { "@id": `${brand.siteUrl}/#organization` },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />

      <HomeHero locale={lang} />
      <ProductShowcase locale={lang} />
      <HowAndWhy locale={lang} />
      <EditorialCTA
        eyebrow={dict.cta.eyebrow}
        line1={dict.cta.line1}
        line2={dict.cta.line2}
        primary={dict.cta.primary}
        secondary={dict.cta.secondary}
        primaryHref={contact}
        secondaryHref={`mailto:${brand.email}`}
      />
    </>
  );
}
