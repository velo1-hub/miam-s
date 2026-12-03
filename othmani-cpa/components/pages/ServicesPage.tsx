import Link from "next/link";
import { concernByKey } from "@/content/concerns";
import { services } from "@/content/services";
import { servicesPage } from "@/content/servicesPage";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { businessSchema } from "@/lib/schema";
import { site, type Lang } from "@/lib/site";
import { Breadcrumbs } from "../Breadcrumbs";
import { Icon } from "../Icon";
import { JsonLd } from "../JsonLd";
import { Shell } from "../Shell";
import { StatsBand } from "../StatsBand";

const Check = () => (
  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky text-navy-950"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.8} /></span>
);

/** Page Services, d'après la page d'aperçu approuvée par le cabinet (voir content/servicesPage.ts). */
export function ServicesPage({ lang }: { lang: Lang }) {
  const t = servicesPage[lang];
  const d = dict(lang);
  const book = href("booking", lang);
  const taxIds = ["impots-particuliers", "impots-entreprises", "verifications"];
  return (
    <Shell lang={lang} routeKey="services" overlayHeader>
      <JsonLd data={businessSchema(lang)} />

      {/* Bannière courte */}
      <section className="on-dark relative overflow-hidden bg-navy-950" aria-labelledby="srv-h1">
        <div className="kb absolute inset-0"><img src="/images/montreal-1600.webp" srcSet="/images/montreal-900.webp 900w, /images/montreal-1600.webp 1600w" sizes="100vw" alt={t.heroAlt} width={1600} height={895} fetchPriority="high" /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/40" aria-hidden="true" />
        <div className="container-site relative pt-36 pb-16 sm:pt-44 sm:pb-20">
          <div className="crumbs-dark"><Breadcrumbs lang={lang} items={[{ name: d.nav.services, key: "services" }]} /></div>
          <p className="mt-8 flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] text-sky uppercase"><span className="h-0.5 w-8 rounded bg-sky" aria-hidden="true" /> {t.eyebrow}</p>
          <h1 id="srv-h1" className="mt-4 max-w-3xl text-[2.6rem] leading-[1.05] font-semibold text-white sm:text-6xl">{t.h1[0]} <span className="text-sky">{t.h1[1]}</span></h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={book} className="hero-cta whitespace-nowrap">{t.book} <span className="hero-cta-ico"><Icon name="arrow" className="h-4 w-4" /></span></Link>
            <Link href={href("contact", lang)} className="hero-ghost whitespace-nowrap">{t.write}</Link>
          </div>
        </div>
      </section>
      <StatsBand lang={lang} />

      {/* Comptabilité et impartition */}
      <section id="services-comptables" className="section" aria-labelledby="acc-h2">
        <span id="tenue-de-livres" /><span id="demarrage-tps-tvq" />
        <div className="container-site grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="reveal">
            <p className="eyebrow">{t.acc.eyebrow}</p>
            <h2 id="acc-h2" className="text-3xl leading-tight font-semibold sm:text-[2.6rem]">{t.acc.h2}</h2>
            <p className="lead mt-5">{t.acc.lead}</p>
            <Link href={book} className="btn-primary mt-8">{t.book} <Icon name="arrow" className="h-5 w-5" /></Link>
          </div>
          <div className="glass reveal rounded-[1.75rem] p-7 sm:p-9" data-delay="2">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white"><Icon name="layers" className="h-5 w-5" /></span>
            <h3 className="mt-5 text-xl font-semibold">{t.acc.included}</h3>
            <ul className="mt-5 space-y-3.5">
              {t.acc.list.map((l) => <li key={l} className="flex items-start gap-3 leading-relaxed"><Check /> <span>{l}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Où et comment */}
      <section className="section mesh" aria-labelledby="where-h2">
        <div className="container-site">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">{t.where.eyebrow}</p>
            <h2 id="where-h2" className="h2">{t.where.h2}</h2>
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {t.where.items.map((x, i) => (
              <li key={x.t} className="glass reveal flex items-start gap-4 rounded-[1.5rem] p-7" data-delay={String(i + 1)}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white"><Icon name={["building", "pin", "laptop"][i]} className="h-5 w-5" /></span>
                <div>
                  <h3 className="text-lg font-semibold">{x.t}</h3>
                  <p className="mt-1.5 leading-relaxed text-muted">{x.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Certification et services-conseils */}
      <section className="section" aria-label={`${t.cert.t} · ${t.advisory.t}`}>
        <div className="container-site grid gap-5 lg:grid-cols-2">
          {([["certification", "badge", t.cert, href("certification", lang)], ["services-conseils", "chart", t.advisory, book]] as const).map(([id, icon, x, to], i) => (
            <article key={id} id={id} className="glass reveal flex flex-col rounded-[1.75rem] p-7 sm:p-9" data-delay={String(i + 1)}>
              {id === "services-conseils" && <><span id="conseil-fiscal" /><span id="accompagnement" /></>}
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white"><Icon name={icon} className="h-5 w-5" /></span>
              <h2 className="mt-5 text-2xl font-semibold">{x.t}</h2>
              <p className="mt-3 leading-relaxed text-ink/90">{x.d}</p>
              <ul className="mt-5 flex-1 space-y-3">
                {x.list.map((l) => <li key={l} className="flex items-start gap-3 leading-relaxed"><Check /> <span>{l}</span></li>)}
              </ul>
              <Link href={to} className="mt-7 inline-flex items-center gap-2 font-semibold text-navy underline-offset-4 hover:underline">{x.link} <Icon name="arrow" className="h-5 w-5" /></Link>
            </article>
          ))}
        </div>
      </section>

      {/* Fiscalité */}
      <section id="fiscalite" className="section mesh" aria-labelledby="tax-h2">
        <div className="container-site">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">{t.tax.eyebrow}</p>
            <h2 id="tax-h2" className="h2">{t.tax.h2}</h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {services.filter((s) => taxIds.includes(s.id)).map((s, i) => (
              <article key={s.id} id={s.id} className="glass reveal flex flex-col rounded-[1.5rem] p-7" data-delay={String(i + 1)}>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white"><Icon name={s.icon} className="h-5 w-5" /></span>
                <h3 className="mt-5 text-xl leading-snug font-semibold">{s[lang].title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-ink/90">{s[lang].text}</p>
                {s.more.length > 0 && (
                  <p className="mt-5 text-sm text-muted">
                    {s.more.map((k, j) => <span key={k}>{j > 0 && " · "}<Link href={href(k, lang)} className="font-medium text-navy underline underline-offset-4">{concernByKey(k)[lang].label}</Link></span>)}
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Notre clientèle */}
      <section className="section" aria-labelledby="clients-h2">
        <div className="container-site">
          <div className="reveal mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">{t.clients.eyebrow}</p>
            <h2 id="clients-h2" className="h2">{t.clients.h2}</h2>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {t.clients.items.map((x, i) => (
              <li key={x.t} className="glass reveal flex items-center gap-4 rounded-[1.25rem] p-5" data-delay={String((i % 3) + 1)}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-white"><Icon name={["briefcase", "globe", "home", "building", "badge", "user"][i]} className="h-5 w-5" /></span>
                <div>
                  <p className="font-display text-lg font-semibold text-navy">{x.t}</p>
                  <p className="text-[0.95rem] leading-snug text-muted">{x.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Appel */}
      <section className="container-site pb-20 sm:pb-28" aria-labelledby="srv-cta">
        <div className="reveal on-dark mesh-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 id="srv-cta" className="text-3xl font-semibold text-white sm:text-4xl">{t.cta.h2}</h2>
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
