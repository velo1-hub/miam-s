import { security } from "@/content/security";
import type { Lang } from "@/lib/site";
import { CtaBand, PageHeader } from "../blocks";
import { SecurityDetail } from "../Security";
import { Shell } from "../Shell";

/** Page Sécurité et confidentialité (révision déc. 2026) : le détail retiré de l'accueil. */
export function SecurityPage({ lang }: { lang: Lang }) {
  const s = security[lang];
  return (
    <Shell lang={lang} routeKey="security" overlayHeader>
      <PageHeader lang={lang} crumbs={[{ name: s.eyebrow, key: "security" }]} eyebrow={s.eyebrow} title={s.h2} intro={s.intro} />
      <SecurityDetail lang={lang} />
      <CtaBand lang={lang} />
    </Shell>
  );
}
