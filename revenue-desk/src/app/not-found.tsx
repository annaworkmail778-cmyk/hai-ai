import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <Card className="mx-auto mt-10 max-w-lg">
      <EmptyState icon="search" title={t.states.notFoundTitle} text={t.states.notFoundText} action={<ButtonLink href="/" variant="primary">{t.nav.overview}</ButtonLink>} />
    </Card>
  );
}
