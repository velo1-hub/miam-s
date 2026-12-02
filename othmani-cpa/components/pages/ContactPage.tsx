import { dict } from "@/content/ui";
import { businessSchema } from "@/lib/schema";
import type { Lang } from "@/lib/site";
import { CtaBand, PageHeader } from "../blocks";
import { JsonLd } from "../JsonLd";
import { Shell } from "../Shell";
import { ContactSection } from "../home";

export function ContactPage({ lang }: { lang: Lang }) {
  const t = dict(lang);
  return (
    <Shell lang={lang} routeKey="contact">
      <JsonLd data={businessSchema(lang)} />
      <PageHeader lang={lang} crumbs={[{ name: t.nav.contact, key: "contact" }]} title={t.contact.h2} intro={<p>{t.contact.intro}</p>} />
      <ContactSection lang={lang} headingLevel={2} hideIntro />
      <CtaBand lang={lang} title={lang === "fr" ? "Vous préférez une rencontre ?" : "Would you rather meet?"} text={lang === "fr" ? "Demandez un rendez-vous en ligne : en personne, au téléphone ou en visioconférence." : "Request an appointment online: in person, by phone or by video call."} />
    </Shell>
  );
}
