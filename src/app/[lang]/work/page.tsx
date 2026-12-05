import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pad2 } from "@/i18n/format";
import { capabilityOrder } from "@/config/navigation";
import { getProjects } from "@/content/projects";
import { projectContent } from "@/content/localize";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { ProjectVisual } from "@/components/portfolio/ProjectVisual";
import { WorkExplorer, type WorkItem } from "@/components/portfolio/WorkExplorer";
import { DemoPoster } from "@/components/demos/DemoStage";
import Link from "next/link";
import { products, productUi } from "@/content/products";
import { BrowserFrame } from "@/components/products/Frames";
import { Reveal } from "@/components/motion/Reveal";
import { Arrow } from "@/components/ui/Arrow";

export async function generateMetadata({ params }: PageProps<"/[lang]/work">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  return pageMetadata({ locale: lang, path: "/work", title: dict.meta.work.title, description: dict.meta.work.description });
}

export default async function WorkPage({ params }: PageProps<"/[lang]/work">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.work;
  const ui = productUi[lang];
  // The old real-estate concept is replaced by Revenue Desk above.
  const projects = getProjects().filter((p) => p.slug !== "real-estate-sales-platform");

  const filters = capabilityOrder
    .filter((id) => projects.some((p) => p.capabilities.includes(id)))
    .map((id) => ({ id, label: dict.capabilities.items[id].name }));

  const items: WorkItem[] = projects.map((project, i) => {
    const c = projectContent(project, lang);
    return {
      slug: project.slug,
      href: localePath(lang, `/work/${project.slug}`),
      capabilities: project.capabilities,
      card: <ProjectCard project={project} index={i} locale={lang} dict={dict} />,
      preview: project.demo ? (
        <DemoPoster id={project.demo} locale={lang} />
      ) : (
        <ProjectVisual visual={project.coverImage} locale={lang} sizes="25rem" />
      ),
      row: {
        index: pad2(i + 1),
        title: c.title,
        industry: c.industry,
        type: c.projectType,
        year: project.year,
        concept: project.status === "concept" ? dict.common.concept : undefined,
      },
    };
  });

  return (
    <div data-theme="light" data-nav-theme="light" className="min-h-screen bg-bg text-fg">
      <PageHeader eyebrow={ui.productsEyebrow} title={ui.workTitle} intro={ui.workIntro} />
      <section aria-label={ui.productsTitle} className="shell pb-(--section-y)">
        <ul className="grid gap-10 md:grid-cols-3 md:gap-6">
          {products.map((p, i) => {
            const c = p.copy[lang];
            return (
              <li key={p.id}>
                <Reveal>
                  <Link href={localePath(lang, `/work/${p.slug}`)} className="group block">
                    <BrowserFrame dark={false} className="transition-transform duration-500 group-hover:-translate-y-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.gallery[0]} alt={c.captions[0]} loading={i === 0 ? "eager" : "lazy"} />
                    </BrowserFrame>
                    <p className="label mt-5 flex gap-3 text-fg-mute">
                      <span className="text-fg">{pad2(i + 1)}</span>
                      {c.industry}
                    </p>
                    <h2 className="mt-2 flex items-center justify-between gap-4 text-title font-medium">
                      {c.name}
                      <Arrow className="transition-transform group-hover:translate-x-1.5" />
                    </h2>
                    <p className="mt-2 text-fg-mute">{c.tagline}</p>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
        <p className="label mt-8 text-fg-mute">{ui.status}</p>
      </section>
      <section id="other" aria-label={ui.otherProjects} className="shell scroll-mt-24 pb-(--section-y)">
        <h2 className="border-t border-rule pt-10 text-heading font-medium">{ui.otherProjects}</h2>
        <div className="mt-10">
          <WorkExplorer
            items={items}
            filters={filters}
            labels={{ filterLabel: t.filterLabel, all: t.all, views: t.views, columns: t.columns, empty: t.empty }}
          />
        </div>
        <p className="mt-24 max-w-[62ch] border-t border-rule pt-6 text-small text-fg-mute">{t.conceptNotice}</p>
      </section>
    </div>
  );
}
