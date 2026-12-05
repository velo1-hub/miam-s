import Link from "next/link";
import { concernByKey } from "@/content/concerns";
import { taxesPage } from "@/content/taxesPage";
import { buildDate } from "@/lib/dates";
import { href } from "@/lib/routes";
import { faqSchema } from "@/lib/schema";
import { site, type Lang } from "@/lib/site";
import { Faq } from "../blocks";
import { Breadcrumbs } from "../Breadcrumbs";
import { Icon } from "../Icon";
import { JsonLd } from "../JsonLd";
import { ProfileDeadlines } from "../ProfileDeadlines";
import { Shell } from "../Shell";
import { TaxCountdown } from "../TaxCountdown";
import { DocChecklist } from "../tools/DocChecklist";

/** Page Impôts des particuliers, d'après la page d'aperçu approuvée par le cabinet (voir content/taxesPage.ts). */
export function TaxesPage({ lang }: { lang: Lang }) {
  const t = taxesPage[lang];
  const book = href("booking", lang);
  return (
    <Shell lang={lang} routeKey="taxes">
      <JsonLd data={faqSchema([...t.faq.items])} />

      <section className="on-dark relative overflow-hidden bg-navy-950" aria-labelledby="tax-h1">
        <div className="kb absolute inset-0"><img src="/images/page-individuals.webp" alt={lang === "fr" ? "Calculatrice et documents fiscaux" : "Calculator and tax documents"} width={1600} height={800} fetchPriority="high" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45" aria-hidden="true" />
        <div className="container-site relative pt-36 pb-16 sm:pt-44 sm:pb-20">
          <div className="crumbs-dark"><Breadcrumbs lang={lang} items={[{ name: t.nav, key: "taxes" }]} /></div>
          <p className="mt-8 flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] text-sky uppercase"><span className="h-0.5 w-8 rounded bg-sky" aria-hidden="true" /> {t.eyebrow}</p>
          <h1 id="tax-h1" className="mt-4 max-w-4xl text-[2.4rem] leading-[1.06] font-semibold text-white sm:text-6xl">{t.h1[0]} <span className="text-sky">{t.h1[1]}</span></h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={book} className="hero-cta whitespace-nowrap">{t.book} <span className="hero-cta-ico"><Icon name="arrow" className="h-4 w-4" /></span></Link>
            <a href="#documents" className="hero-ghost whitespace-nowrap">{t.list}</a>
          </div>
          <TaxCountdown lang={lang} buildDate={buildDate()} />
        </div>
      </section>

      <section id="documents" className="section" aria-labelledby="docs-h2">
        <div className="container-site">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">{t.docs.eyebrow}</p>
            <h2 id="docs-h2" className="h2">{t.docs.h2}</h2>
            <p className="lead mt-4">{t.docs.lead}</p>
          </div>
          <div className="mt-10"><DocChecklist lang={lang} preset={["employee"]} /></div>
        </div>
      </section>

      <section className="section mesh" aria-labelledby="dates-h2">
        <div className="container-site">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">{t.dates.eyebrow}</p>
            <h2 id="dates-h2" className="h2">{t.dates.h2}</h2>
            <p className="lead mt-4">{t.dates.lead}</p>
          </div>
          <div className="reveal mt-10"><ProfileDeadlines lang={lang} buildDate={buildDate()} /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="tax-faq-h2">
        <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
          <div className="reveal">
            <p className="eyebrow">{t.faq.eyebrow}</p>
            <h2 id="tax-faq-h2" className="h2">{t.faq.h2}</h2>
            <p className="mt-6 text-sm font-semibold tracking-wide text-navy/80 uppercase">{t.more}</p>
            <ul className="mt-3 space-y-2">
              {(["personalTaxes", "selfEmployed", "taxLetter"] as const).map((k) => (
                <li key={k}><Link href={href(k, lang)} className="inline-flex items-center gap-2 font-medium text-navy underline underline-offset-4">{concernByKey(k)[lang].label} <Icon name="arrow" className="h-4 w-4" /></Link></li>
              ))}
            </ul>
          </div>
          <Faq items={[...t.faq.items]} title={t.faq.h2} id="tax-faq" hideTitle />
        </div>
      </section>

      <section className="container-site pb-20 sm:pb-28" aria-labelledby="tax-cta">
        <div className="reveal on-dark mesh-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 id="tax-cta" className="text-3xl font-semibold text-white sm:text-4xl">{t.cta.h2}</h2>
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
