import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { pad2 } from "@/i18n/format";
import { products, productUi, type Product } from "@/content/products";
import { ButtonLink } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { BrowserFrame, PhoneFrame } from "./Frames";
import { LoopVideo } from "./LoopVideo";

function Block({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="shell py-(--section-y-sm)">
      <div className="grid gap-8 border-t border-rule pt-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label text-fg-mute">{pad2(index)}</p>
          <h2 className="mt-3 text-heading font-medium">{title}</h2>
        </div>
        <div className="lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

/** Portfolio page for one of the three systems (/work/<slug>). */
export function ProductPage({ product, locale }: { product: Product; locale: Locale }) {
  const t = productUi[locale];
  const c = product.copy[locale];
  const contact = localePath(locale, "/contact");
  const next = products[(products.indexOf(product) + 1) % products.length];

  return (
    <article data-theme="light" data-nav-theme="light" className="bg-bg text-fg">
      <header data-theme="dark" data-nav-theme="dark" className="bg-bg pt-[calc(var(--nav-h)+clamp(3rem,9vh,7rem))] pb-(--section-y-sm) text-fg">
        <div className="shell">
          <Link href={localePath(locale, "/work")} className="label inline-flex items-center gap-2 text-fg-mute hover:text-fg">
            <Arrow direction="left" className="size-3.5" />
            {t.backToWork}
          </Link>
          <Eyebrow className="mt-10">{c.industry}</Eyebrow>
          <RevealText as="h1" immediate className="mt-6 text-display-l font-medium">{c.name}</RevealText>
          <Reveal className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,40rem)_1fr] lg:items-end">
            <div>
              <p className="text-lead">{c.tagline}</p>
              <p className="mt-4 text-fg-mute">{c.summary}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <ButtonLink href={contact} variant="signal">{t.ctaDemo}</ButtonLink>
            </div>
          </Reveal>
          <p className="label mt-8 text-fg-mute">{t.status}</p>
          <Reveal className="mt-14">
            <div className="relative pb-[6%] pr-[9%]">
              <BrowserFrame>
                <LoopVideo src={product.video.src} poster={product.video.poster} label={`${c.name}: ${c.tagline}`} />
              </BrowserFrame>
              <PhoneFrame src={product.mobile} alt={`${c.name}, mobile`} className="absolute right-0 bottom-0 w-[19%] max-w-[200px]" />
            </div>
          </Reveal>
        </div>
      </header>

      <div className="pt-(--section-y-sm)">
        <Block index={1} title={t.problemsTitle}>
          <ul className="grid gap-6 md:grid-cols-3">
            {c.problems.map((x) => (
              <li key={x} className="border-l-2 border-signal pl-5 text-lead">
                {x}
              </li>
            ))}
          </ul>
        </Block>

        <Block index={2} title={t.featuresTitle}>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {c.features.map((f) => (
              <li key={f.title}>
                <Reveal>
                  <h3 className="text-title font-medium">{f.title}</h3>
                  <p className="mt-2 text-fg-mute">{f.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Block>

        <Block index={3} title={t.galleryTitle}>
          <div className="grid gap-8 md:grid-cols-2">
            {product.gallery.map((src, i) => (
              <figure key={src}>
                <Reveal>
                  <BrowserFrame dark={false}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={c.captions[i]} loading="lazy" decoding="async" />
                  </BrowserFrame>
                  <figcaption className="label mt-3 text-fg-mute">{c.captions[i]}</figcaption>
                </Reveal>
              </figure>
            ))}
          </div>
        </Block>

        <Block index={4} title={t.rolesTitle}>
          <ul className="flex flex-wrap gap-2">
            {c.roles.map((r) => (
              <li key={r} className="inline-flex h-10 items-center rounded-full border border-rule-strong px-5">
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-[70ch] border-t border-rule pt-6 text-small text-fg-mute">{t.honesty}</p>
        </Block>
      </div>

      <section data-theme="dark" data-nav-theme="dark" aria-label={t.pageCtaTitle} className="mt-(--section-y-sm) bg-bg py-(--section-y-sm) text-fg">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="text-display-m font-medium">{t.pageCtaTitle}</h2>
            <p className="mt-5 text-lead text-fg-mute">{t.pageCtaText}</p>
            <div className="mt-8">
              <ButtonLink href={contact} variant="signal">{t.ctaDemo}</ButtonLink>
            </div>
          </div>
          <Link
            href={localePath(locale, `/work/${next.slug}`)}
            className="group block rounded-[10px] border border-rule p-6 transition-colors hover:border-fg lg:col-span-4 lg:col-start-9"
          >
            <p className="label text-fg-mute">{t.nextProduct}</p>
            <p className="mt-3 flex items-center justify-between gap-4 text-title font-medium">
              {next.copy[locale].name}
              <Arrow className="transition-transform group-hover:translate-x-1.5" />
            </p>
            <p className="mt-1 text-small text-fg-mute">{next.copy[locale].industry}</p>
          </Link>
        </div>
      </section>
    </article>
  );
}
