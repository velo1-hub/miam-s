import Link from "next/link";
import { services, servicesText } from "@/content/services";
import { href } from "@/lib/routes";
import type { Lang } from "@/lib/site";
import { SectionHead } from "./blocks";
import { Icon } from "./Icon";

/**
 * Les huit services du cabinet (page d'accueil) : huit cartes vitrées côte à côte.
 * Grand écran : quatre par rangée, le texte se déploie au survol ou au clavier.
 * Cellulaire : une rangée qui défile horizontalement, pour ne pas allonger la page.
 */
export function ServicesGrid({ lang }: { lang: Lang }) {
  const t = servicesText[lang];
  const base = href("services", lang);
  return (
    <section id="services" className="section svc-section on-dark" aria-labelledby="services-title">
      <div className="container-site">
        <SectionHead
          id="services-title" eyebrow={t.eyebrow} title={t.homeH2} intro={t.homeIntro} dark
          action={<Link href={base} className="hero-ghost">{t.all} <Icon name="arrow" className="h-4 w-4" /></Link>}
        />
      </div>
      <div className="svc-wrap">
        <ul className="svc-row">
          {services.map((s, i) => (
            <li key={s.id} className="svc-item">
              <Link href={`${base}#${s.id}`} className="svc-card on-dark group">
                <img src={`/images/service-${s.id}.webp`} alt={s[lang].alt} width={880} height={520} loading="lazy" decoding="async" className="svc-img" />
                <span className="svc-veil" aria-hidden="true" />
                <span className="svc-num" aria-hidden="true">0{i + 1}</span>
                <span className="svc-glass">
                  <span className="flex items-center gap-3">
                    <span className="svc-ico"><Icon name={s.icon} className="h-[1.05rem] w-[1.05rem]" /></span>
                    <span className="svc-title">{s[lang].title}</span>
                  </span>
                  <span className="svc-text">{s[lang].text}</span>
                  <span className="svc-more">{lang === "fr" ? "En savoir plus" : "Learn more"} <Icon name="arrow" className="h-4 w-4" /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
