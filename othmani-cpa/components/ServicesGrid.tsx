import Link from "next/link";
import { groupHref, serviceGroups, services, servicesText } from "@/content/services";
import { servicesPage } from "@/content/servicesPage";
import { href } from "@/lib/routes";
import type { Lang } from "@/lib/site";
import { SectionHead } from "./blocks";
import { Icon } from "./Icon";

/**
 * Les quatre familles de services du cabinet (page d'accueil), les mêmes que dans le menu et sur la
 * page Services : Certification · Services comptables et impartition · Fiscalité · Services conseils.
 * Grand écran : quatre cartes vitrées côte à côte, le détail se déploie au survol ou au clavier.
 * Cellulaire : une rangée qui défile horizontalement.
 */
const IMG: Record<string, string> = { certification: "certification", "services-comptables": "tenue-de-livres", fiscalite: "impots-particuliers", "services-conseils": "conseil-fiscal" };

export function ServicesGrid({ lang }: { lang: Lang }) {
  const t = servicesText[lang];
  const p = servicesPage[lang];
  const base = href("services", lang);
  const fr = lang === "fr";
  const detail: Record<string, { text: string; list: readonly string[] }> = {
    certification: { text: p.cert.d, list: p.cert.list.slice(0, 3) },
    "services-comptables": { text: p.acc.lead, list: fr ? ["Tenue de livres", "Paie et retenues à la source", "TPS et TVQ", "États financiers"] : ["Bookkeeping", "Payroll and source deductions", "GST and QST", "Financial statements"] },
    fiscalite: { text: fr ? "Vos impôts, préparés et défendus." : "Your taxes, prepared and defended.", list: fr ? ["Impôts des particuliers et des travailleurs autonomes", "Impôts des entreprises", "Vérifications et avis de nouvelle cotisation"] : ["Personal and self-employed taxes", "Corporate taxes", "Audits and notices of reassessment"] },
    "services-conseils": { text: p.advisory.d, list: p.advisory.list.slice(0, 4) },
  };
  return (
    <section id="services" className="section svc-section on-dark" aria-labelledby="services-title">
      <div className="container-site">
        <SectionHead
          id="services-title" eyebrow={t.eyebrow} title={t.homeH2} intro={fr ? "Quatre familles de services, une même équipe qui connaît l'ensemble de votre dossier." : "Four families of services, one team that knows your whole file."} dark
          action={<Link href={base} className="hero-ghost">{t.all} <Icon name="arrow" className="h-4 w-4" /></Link>}
        />
      </div>
      <div className="svc-wrap">
        <ul className="svc-row">
          {serviceGroups.map((g, i) => (
            <li key={g.id} className="svc-item">
              <Link href={groupHref(g.id, lang)} className="svc-card svc-card-tall on-dark group">
                <img src={`/images/service-${IMG[g.id]}.webp`} alt={services.find((x) => x.id === IMG[g.id])?.[lang].alt ?? g[lang]} width={880} height={520} loading="lazy" decoding="async" className="svc-img" />
                <span className="svc-veil" aria-hidden="true" />
                <span className="svc-num" aria-hidden="true">0{i + 1}</span>
                <span className="svc-glass">
                  <span className="flex items-center gap-3">
                    <span className="svc-ico"><Icon name={g.icon} className="h-[1.05rem] w-[1.05rem]" /></span>
                    <span className="svc-title">{g[lang]}</span>
                  </span>
                  <span className="svc-text">{detail[g.id].text}</span>
                  <span className="svc-list">
                    {detail[g.id].list.map((l) => <span key={l} className="svc-li">{l}</span>)}
                  </span>
                  <span className="svc-more">{fr ? "En savoir plus" : "Learn more"} <Icon name="arrow" className="h-4 w-4" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
