import Link from "next/link";
import { certificationPage } from "@/content/certificationPage";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { faqSchema } from "@/lib/schema";
import { site, type Lang } from "@/lib/site";
import { Faq } from "../blocks";
import { Breadcrumbs } from "../Breadcrumbs";
import { CertLevels } from "../CertLevels";
import { Icon } from "../Icon";
import { JsonLd } from "../JsonLd";
import { Shell } from "../Shell";

const Check = () => (
  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky text-navy-950"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.8} /></span>
);

/** Page Certification, d'après la page d'aperçu approuvée par le cabinet (voir content/certificationPage.ts). */
export function CertificationPage({ lang }: { lang: Lang }) {
  const t = certificationPage[lang];
  const d = dict(lang);
  const book = href("booking", lang);
  return (
    <Shell lang={lang} routeKey="certification" overlayHeader>
      <JsonLd data={faqSchema([...t.faq.items])} />

      <section className="on-dark relative overflow-hidden bg-navy-950" aria-labelledby="cert-h1">
        <div className="kb absolute inset-0"><img src="/images/certification-1600.webp" srcSet="/images/certification-900.webp 900w, /images/certification-1600.webp 1600w" sizes="100vw" alt={t.heroAlt} width={1600} height={900} fetchPriority="high" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/35" aria-hidden="true" />
        <div className="container-site relative pt-36 pb-16 sm:pt-44 sm:pb-24">
          <div className="crumbs-dark"><Breadcrumbs lang={lang} items={[{ name: d.nav.services, key: "services" }, { name: t.eyebrow, key: "certification" }]} /></div>
          <p className="mt-8 flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] text-sky uppercase"><span className="h-0.5 w-8 rounded bg-sky" aria-hidden="true" /> {t.eyebrow}</p>
          <h1 id="cert-h1" className="mt-4 max-w-4xl text-[2.5rem] leading-[1.05] font-semibold text-white sm:text-6xl">{t.h1[0]} <span className="text-sky">{t.h1[1]}</span></h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={book} className="hero-cta whitespace-nowrap">{t.book} <span className="hero-cta-ico"><Icon name="arrow" className="h-4 w-4" /></span></Link>
            <a href="#niveaux" className="hero-ghost whitespace-nowrap">{t.compare}</a>
          </div>
        </div>
      </section>

      <section id="niveaux" className="section" aria-labelledby="levels-h2">
        <div className="container-site">
          <div className="reveal mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">{t.levels.eyebrow}</p>
            <h2 id="levels-h2" className="h2">{t.levels.h2}</h2>
            <p className="lead mt-4">{t.levels.lead}</p>
          </div>
          <CertLevels lang={lang} />
        </div>
      </section>

      <section className="section mesh" aria-label={`${t.who.t} · ${t.ask.t}`}>
        <div className="container-site grid gap-5 lg:grid-cols-2">
          {([[t.who, "user"], [t.ask, "receipt"]] as const).map(([x, icon], i) => (
            <article key={x.t} className="glass reveal rounded-[1.75rem] p-7 sm:p-9" data-delay={String(i + 1)}>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white"><Icon name={icon} className="h-5 w-5" /></span>
              <h2 className="mt-5 text-2xl font-semibold">{x.t}</h2>
              {"d" in x && <p className="mt-3 leading-relaxed text-ink/90">{x.d}</p>}
              <ul className="mt-5 space-y-3">
                {x.list.map((l) => <li key={l} className="flex items-start gap-3 leading-relaxed"><Check /> <span>{l}</span></li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="cert-faq-h2">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
          <div className="reveal">
            <p className="eyebrow">{t.faq.eyebrow}</p>
            <h2 id="cert-faq-h2" className="h2">{t.faq.h2}</h2>
          </div>
          <Faq items={[...t.faq.items]} title={t.faq.h2} id="cert-faq" hideTitle />
        </div>
      </section>

      <section className="container-site pb-20 sm:pb-28" aria-labelledby="cert-cta">
        <div className="reveal on-dark mesh-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 id="cert-cta" className="text-3xl font-semibold text-white sm:text-4xl">{t.cta.h2}</h2>
              <p className="mt-3 text-lg text-white/85">{t.cta.d}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href={book} className="hero-cta whitespace-nowrap">{t.book} <span className="hero-cta-ico"><Icon name="arrow" className="h-4 w-4" /></span></Link>
              <a href={`tel:${site.phone.tel}`} className="hero-ghost whitespace-nowrap"><Icon name="phone" className="h-4 w-4" /> {site.phone.display}</a>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
