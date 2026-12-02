import Link from "next/link";
import { concernByKey } from "@/content/concerns";
import { serviceGroups, services, servicesText } from "@/content/services";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { businessSchema } from "@/lib/schema";
import type { Lang } from "@/lib/site";
import { CtaBand, PageHeader } from "../blocks";
import { Icon } from "../Icon";
import { JsonLd } from "../JsonLd";
import { Shell } from "../Shell";

/** Page Services : chaque service présenté avec le texte fourni par le cabinet. */
export function ServicesPage({ lang }: { lang: Lang }) {
  const t = servicesText[lang];
  const d = dict(lang);
  return (
    <Shell lang={lang} routeKey="services">
      <JsonLd data={businessSchema(lang)} />
      <PageHeader lang={lang} crumbs={[{ name: d.nav.services, key: "services" }]} title={t.h1} intro={<p>{t.tagline}</p>}>
        <nav aria-label={t.h1} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {serviceGroups.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-navy hover:bg-white">
                  <Icon name={g.icon} className="h-4 w-4" /> {g[lang]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="container-site py-14 sm:py-20">
        <div className="mx-auto max-w-5xl space-y-14">
          {serviceGroups.map((g, gi) => (
            <section key={g.id} id={g.id === "certification" ? undefined : g.id} aria-labelledby={`${g.id}-group`} className="reveal">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-white"><Icon name={g.icon} className="h-6 w-6" /></span>
                <div>
                  <p className="font-display text-sm font-semibold tracking-[0.14em] text-navy/70" aria-hidden="true">0{gi + 1}</p>
                  <h2 id={`${g.id}-group`} className="text-3xl leading-tight font-semibold sm:text-4xl">{g[lang]}</h2>
                </div>
              </div>
              <div className={`mt-6 grid gap-5 ${g.items.length > 1 ? "md:grid-cols-2" : ""}`}>
                {services.filter((x) => g.items.includes(x.id)).map((s) => (
                  <article key={s.id} id={s.id} className="glass flex flex-col rounded-[1.5rem] p-7 sm:p-8">
                    <h3 className="text-xl leading-snug font-semibold sm:text-[1.35rem]">{s[lang].title}</h3>
                    <p className="mt-3 flex-1 leading-relaxed text-ink/90">{s[lang].text}</p>
                    {s.id === "demarrage-tps-tvq" && (
                      <div className="mt-5 rounded-2xl border border-sky/60 bg-sky-50 p-5">
                        <p className="font-display font-semibold text-navy">{t.thresholdTitle}</p>
                        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink/85">{t.thresholdText}</p>
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <Link href={href("booking", lang)} className="inline-flex items-center gap-1.5 font-semibold text-navy underline-offset-4 hover:underline">{d.cta.book} <Icon name="arrow" className="h-4 w-4" /></Link>
                      {s.more.length > 0 && (
                        <p className="text-sm text-muted">
                          {t.more}{lang === "fr" ? " : " : ": "}
                          {s.more.map((k, j2) => (
                            <span key={k}>{j2 > 0 && " · "}<Link href={href(k, lang)} className="font-medium text-navy underline underline-offset-4">{concernByKey(k)[lang].label}</Link></span>
                          ))}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <CtaBand lang={lang} title={t.ctaTitle} text={t.ctaText} />
    </Shell>
  );
}
