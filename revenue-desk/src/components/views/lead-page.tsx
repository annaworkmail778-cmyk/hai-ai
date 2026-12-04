"use client";
import Link from "next/link";
import { project } from "@/lib/demo/data";
import { t } from "@/lib/i18n";
import { useDesk } from "@/lib/store";
import { PreviewGate } from "../controls";
import { Icon } from "../icons";
import { LeadDetail, LeadNotFound, StatusMenu } from "../lead";
import { PageHeader, SlaBadge } from "../ui";

export function LeadPageView({ id }: { id: string }) {
  const { leads } = useDesk();
  const lead = leads.find((l) => l.id === id);
  return (
    <>
      <Link href="/leads" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">
        <Icon name="chevronLeft" size={15} />
        {t.nav.leads}
      </Link>
      <PreviewGate cards={2}>
        {!lead ? (
          <LeadNotFound />
        ) : (
          <>
            <PageHeader
              title={lead.name}
              sub={<span className="tnum">{lead.id} · {project(lead.project).name} · {lead.interest}</span>}
              actions={<><SlaBadge lead={lead} /><StatusMenu lead={lead} /></>}
            />
            <LeadDetail lead={lead} variant="page" />
          </>
        )}
      </PreviewGate>
    </>
  );
}
