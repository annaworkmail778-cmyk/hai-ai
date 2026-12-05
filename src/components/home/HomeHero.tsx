import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { products, productUi } from "@/content/products";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { RevealText, Reveal } from "@/components/motion/Reveal";
import { BrowserFrame, PhoneFrame } from "@/components/products/Frames";

/** Homepage hero: who we are in one sentence, two actions, and the three systems in view. */
export function HomeHero({ locale }: { locale: Locale }) {
  const t = productUi[locale];
  const [main, hotel, restaurant] = products;
  return (
    <section data-theme="dark" data-nav-theme="dark" aria-labelledby="hero-title" className="relative overflow-hidden bg-bg pt-36 pb-(--section-y-sm) text-fg md:pt-44">
      <div className="shell">
        <Eyebrow>{t.heroEyebrow}</Eyebrow>
        <h1 id="hero-title" className="mt-8 max-w-[22ch] text-display-l font-medium">
          <RevealText as="span" immediate className="block">{t.heroTitle[0]}</RevealText>
          <RevealText as="span" immediate delay={0.12} className="block text-fg-mute">{t.heroTitle[1]}</RevealText>
        </h1>
        <Reveal className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,34rem)_1fr] lg:items-end">
          <p className="text-lead text-fg-mute">{t.heroText}</p>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink href={localePath(locale, "/contact")} variant="signal">{t.ctaDemo}</ButtonLink>
            <ButtonLink href="#products" variant="outline" arrow="down">{t.ctaWork}</ButtonLink>
          </div>
        </Reveal>
        <ul className="mt-12 flex flex-wrap gap-2" aria-label={t.productsTitle}>
          {products.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`} className="label inline-flex h-9 items-center rounded-full border border-rule-strong px-4 text-fg transition-colors hover:border-fg">
                {p.copy[locale].industry}
              </a>
            </li>
          ))}
        </ul>

        <Reveal className="relative mt-16 md:mt-24">
          <div className="relative mx-auto max-w-[1180px] pb-[12%] md:pr-[14%]">
            <BrowserFrame>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={main.gallery[0]} alt={main.copy[locale].captions[0]} fetchPriority="high" />
            </BrowserFrame>
            <BrowserFrame className="absolute right-0 bottom-0 hidden w-[44%] md:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hotel.gallery[0]} alt={hotel.copy[locale].captions[0]} loading="lazy" />
            </BrowserFrame>
            <PhoneFrame
              src={restaurant.mobile}
              alt={restaurant.copy[locale].name}
              className="absolute bottom-0 left-[4%] w-[26%] max-w-[190px] md:left-[-2%] md:w-[15%]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
