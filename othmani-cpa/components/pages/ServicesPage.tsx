import Link from "next/link";
import { concernByKey } from "@/content/concerns";
import { services, servicesText } from "@/content/services";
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
            {services.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-navy hover:bg-white">
                  <Icon name={s.icon} className="h-4 w-4" /> {s[lang].menu}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="container-site py-16 sm:py-20">
        <div className="mx-auto max-w-4xl divide-y divide-line">
          {services.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="reveal grid gap-5 py-10 first:pt-0 sm:grid-cols-[4.5rem_1fr] sm:gap-8 sm:py-12">
              <div className="flex items-start gap-4 sm:flex-col">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white"><Icon name={s.icon} className="h-6 w-6" /></span>
                <span className="font-display text-sm font-semibold text-navy/85" aria-hidden="true">0{i + 1}</span>
              </div>
              <div>
                <h2 id={`${s.id}-title`} className="text-2xl leading-tight font-semibold sm:text-[1.9rem]">{s[lang].title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-ink/90">{s[lang].text}</p>
                {s.id === "demarrage-tps-tvq" && (
                  <div className="mt-6 rounded-2xl border border-sky/60 bg-sky-50 p-5 sm:p-6">
                    <p className="font-display text-lg font-semibold text-navy">{t.thresholdTitle}</p>
                    <p className="mt-1.5 leading-relaxed text-ink/85">{t.thresholdText}</p>
                    <Link href={href("booking", lang)} className="btn-primary mt-4 min-h-11">{d.cta.book} <Icon name="arrow" className="h-4 w-4" /></Link>
                  </div>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Link href={href("booking", lang)} className="inline-flex items-center gap-1.5 font-semibold text-navy underline-offset-4 hover:underline">{d.cta.book} <Icon name="arrow" className="h-4 w-4" /></Link>
                  {s.more.length > 0 && (
                    <p className="text-sm text-muted">
                      {t.more}{lang === "fr" ? " : " : ": "}
                      {s.more.map((k, j) => (
                        <span key={k}>{j > 0 && " · "}<Link href={href(k, lang)} className="font-medium text-navy underline underline-offset-4">{concernByKey(k)[lang].label}</Link></span>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
      <CtaBand lang={lang} title={t.ctaTitle} text={t.ctaText} />
    </Shell>
  );
}
