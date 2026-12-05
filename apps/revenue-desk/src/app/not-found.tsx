"use client";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <EmptyState icon="search" title={t.states.notFoundTitle} text={t.states.notFoundText} action={<ButtonLink href="/" variant="primary">{t.states.toDashboard}</ButtonLink>} />
    </Card>
  );
}
