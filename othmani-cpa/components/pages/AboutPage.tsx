import { pagesText } from "@/content/pages";
import { dict } from "@/content/ui";
import { personSchema } from "@/lib/schema";
import { site, type Lang } from "@/lib/site";
import { CtaBand, PageHeader } from "../blocks";
import { Icon } from "../Icon";
import { JsonLd } from "../JsonLd";
import { Commitments } from "../Commitments";
import { Shell } from "../Shell";
import { StatsBand } from "../StatsBand";

export function AboutPage({ lang }: { lang: Lang }) {
  const p = pagesText.about[lang];
  const t = dict(lang);
  return (
    <Shell lang={lang} routeKey="about">
      <JsonLd data={personSchema(lang)} />
      <PageHeader lang={lang} crumbs={[{ name: t.nav.about, key: "about" }]} title={p.h1} intro={<p>{p.intro}</p>} />
      <StatsBand lang={lang} />
      <section id="cabinet" className="section" aria-labelledby="about-zo">
        <div className="container-site grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,24rem)] lg:gap-20">
          <div className="reveal">
            <p className="eyebrow">{lang === "fr" ? "Notre cabinet" : "Our firm"}</p>
            <h2 id="about-zo" className="h2">{site.owner}, {site.ownerTitle[lang]}</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/90">
              {t.zouhaier.lines.map((l) => <p key={l}>{l}</p>)}
            </div>
          </div>
          <div className="reveal rounded-[1.75rem] border border-line bg-paper p-7 sm:p-8" data-delay="2">
            <h3 className="text-xl font-semibold">{p.credH2}</h3>
            <ul className="mt-5 space-y-3">
              {p.creds.map((c) => (
                <li key={c} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-white"><Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} /></span>
                  <span className="leading-relaxed">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <Commitments lang={lang} />
      <section id="valeurs" className="section" aria-labelledby="about-approach">
        <div className="container-site">
          <h2 id="about-approach" className="h2 reveal">{p.approachH2}</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {p.approach.map(([k, v], i) => (
              <li key={k} className="glass reveal rounded-[1.5rem] p-7" data-delay={String((i % 3) + 1)}>
                <span className="font-display text-sm font-semibold text-navy/60">0{i + 1}</span>
                <h3 className="mt-3 text-lg font-semibold">{k}</h3>
                <p className="mt-2 leading-relaxed text-muted">{v}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand lang={lang} />
    </Shell>
  );
}
