import { businessSchema } from "@/lib/schema";
import { portalOn, type Lang } from "@/lib/site";
import { JsonLd } from "../JsonLd";
import { HomeFaq } from "../homeExtra";
import { ServicesGrid } from "../ServicesGrid";
import { Approach, LandingHero, WhyUs } from "../landing";
import { Ticker } from "../Ticker";
import { Shell } from "../Shell";
import { ContactSection, Dates, Portal } from "../home";
import { SecurityShort } from "../Security";

/**
 * Page d'accueil allégée (révision du site, déc. 2026) : 8 sections, chaque service, chiffre et engagement une seule fois.
 * 1. Bannière (slogan, boutons, ligne d'outils) → 2. Services → 3. Notre approche + Comment ça marche →
 * 4. Pourquoi Othmani CPA (engagements + chiffres) → 5. Sécurité (courte, lien vers /securite/) →
 * 6. Échéances → 7. FAQ → 8. Contact.
 * Le fil d'actualités économiques est sur la page Perspectives. L'espace client s'ajoute quand il est en ligne.
 */
export function HomePage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} routeKey="home" overlayHeader>
      <JsonLd data={businessSchema(lang)} />
      <LandingHero lang={lang} />
      <Ticker lang={lang} />
      <ServicesGrid lang={lang} />
      <Approach lang={lang} />
      <WhyUs lang={lang} />
      {portalOn() && <Portal lang={lang} />}
      <SecurityShort lang={lang} />
      <Dates lang={lang} />
      <HomeFaq lang={lang} />
      <ContactSection
        lang={lang}
        intro={lang === "fr" ? "Une question, un document, une lettre de l'impôt ? Écrivez-nous ou prenez rendez-vous." : "A question, a document, a letter from the tax authorities? Write to us or book a meeting."}
      />
    </Shell>
  );
}
