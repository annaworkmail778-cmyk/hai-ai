import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { pad2 } from "@/i18n/format";
import { products, productUi } from "@/content/products";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal, RevealText } from "@/components/motion/Reveal";
import { BrowserFrame, PhoneFrame } from "@/components/products/Frames";
import { LoopVideo } from "@/components/products/LoopVideo";

/** The three systems, one row each: live tour on one side, what it does on the other. */
export function ProductShowcase({ locale }: { locale: Locale }) {
  const t = productUi[locale];
  return (
    <section id="products" data-theme="light" data-nav-theme="light" aria-labelledby="products-title" className="scroll-mt-20 bg-bg py-(--section-y) text-fg">
      <div className="shell">
        <Eyebrow>{t.productsEyebrow}</Eyebrow>
        <RevealText as="h2" id="products-title" className="mt-6 max-w-[18ch] text-display-m font-medium">
          {t.productsTitle}
        </RevealText>

        <ol className="mt-16 space-y-24 md:mt-24 md:space-y-36">
          {products.map((p, i) => {
            const c = p.copy[locale];
            const flip = i % 2 === 1;
            return (
              <li key={p.id} id={p.id} className="scroll-mt-28 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                <Reveal className={cn("relative lg:col-span-7", flip && "lg:order-2")}>
                  <div className="relative pb-[8%] pr-[10%]">
                    <BrowserFrame>
                      <LoopVideo src={p.video.src} poster={p.video.poster} label={`${c.name}: ${c.tagline}`} />
                    </BrowserFrame>
                    <PhoneFrame src={p.mobile} alt={`${c.name}, mobile`} className="absolute right-0 bottom-0 w-[22%] max-w-[170px]" />
                  </div>
                </Reveal>
                <Reveal className={cn("lg:col-span-5", flip && "lg:order-1")}>
                  <p className="label flex items-center gap-3 text-fg-mute">
                    <span className="text-fg">{pad2(i + 1)}</span>
                    <span>{c.industry}</span>
                  </p>
                  <h3 className="mt-5 text-heading font-medium">{c.name}</h3>
                  <p className="mt-3 text-lead">{c.tagline}</p>
                  <p className="mt-5 text-fg-mute">{c.summary}</p>
                  <ul className="mt-7 grid gap-x-6 gap-y-3 border-t border-rule pt-6 sm:grid-cols-2">
                    {c.highlights.map((h) => (
                      <li key={h} className="flex gap-3 text-small">
                        <span aria-hidden="true" className="mt-[0.6em] inline-block size-1.5 shrink-0 bg-signal" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="label mt-7 text-fg-mute">{t.status}</p>
                  <div className="mt-6">
                    <ButtonLink href={localePath(locale, `/work/${p.slug}`)} size="md">{t.viewProject}</ButtonLink>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
