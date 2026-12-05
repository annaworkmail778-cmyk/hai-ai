import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import { pad2 } from "@/i18n/format";
import { productUi } from "@/content/products";
import { ArrowLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal, RevealText } from "@/components/motion/Reveal";

/** How a project runs (3 steps) and why us (4 points), on one dark band. */
export function HowAndWhy({ locale }: { locale: Locale }) {
  const t = productUi[locale];
  return (
    <section data-theme="dark" data-nav-theme="dark" aria-labelledby="how-title" className="bg-bg py-(--section-y) text-fg">
      <div className="shell">
        <Eyebrow>{t.howEyebrow}</Eyebrow>
        <RevealText as="h2" id="how-title" className="mt-6 max-w-[20ch] text-display-m font-medium">{t.howTitle}</RevealText>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-[10px] bg-rule md:grid-cols-3">
          {t.how.map((s, i) => (
            <li key={s.title} className="bg-bg p-8 md:p-10">
              <Reveal>
                <span className="label text-signal">{pad2(i + 1)}</span>
                <h3 className="mt-6 text-title font-medium">{s.title}</h3>
                <p className="mt-3 text-fg-mute">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-(--section-y-sm)">
          <Eyebrow>{t.whyEyebrow}</Eyebrow>
          <RevealText as="h2" className="mt-6 max-w-[20ch] text-display-m font-medium">{t.whyTitle}</RevealText>
          <ul className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {t.why.map((w) => (
              <li key={w.title} className="border-t border-rule pt-6">
                <Reveal>
                  <h3 className="text-title font-medium">{w.title}</h3>
                  <p className="mt-3 text-fg-mute">{w.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="mt-(--section-y-sm) grid gap-6 rounded-[10px] border border-rule p-8 md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div>
            <p className="label text-fg-mute">{t.otherEyebrow}</p>
            <h3 className="mt-3 text-title font-medium">{t.otherTitle}</h3>
            <p className="mt-3 max-w-[60ch] text-fg-mute">{t.otherText}</p>
          </div>
          <ArrowLink href={`${localePath(locale, "/work")}#other`}>{t.otherLink}</ArrowLink>
        </Reveal>
      </div>
    </section>
  );
}
