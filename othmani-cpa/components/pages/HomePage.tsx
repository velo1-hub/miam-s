import { businessSchema } from "@/lib/schema";
import { portalOn, type Lang } from "@/lib/site";
import { JsonLd } from "../JsonLd";
import { HomeFaq } from "../homeExtra";
import { ServicesGrid } from "../ServicesGrid";
import { LandingHero, Manifesto, Process, StatsBand, Ticker } from "../landing";
import { Commitments } from "../Commitments";
import { Shell } from "../Shell";
import { ContactSection, Dates, Portal } from "../home";
import { EconNews } from "../EconNews";
import { Security } from "../Security";

/**
 * Page d'accueil cinématique : héros plein écran (image sobre) → bandeau → les huit services → philosophie → étapes → chiffres sur photo → services → dates → équipe →
 * avis → FAQ → contact.
 */
export function HomePage({ lang }: { lang: Lang }) {
  return (
    <Shell lang={lang} routeKey="home" overlayHeader>
      <JsonLd data={businessSchema(lang)} />
      <LandingHero lang={lang} />
      <Ticker lang={lang} />
      <ServicesGrid lang={lang} />
      <Manifesto lang={lang} />
      <Commitments lang={lang} />
      <Process lang={lang} />
      {portalOn() && <Portal lang={lang} />}
      <StatsBand lang={lang} />
      <Security lang={lang} />
      <Dates lang={lang} />
      <EconNews lang={lang} />
      <HomeFaq lang={lang} />
      <ContactSection lang={lang} />
    </Shell>
  );
}
