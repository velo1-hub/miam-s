import Link from "next/link";
import { concernsFor } from "@/content/concerns";
import { portalScreen } from "@/content/menu";
import { insightsText } from "@/content/sitePages";
import { dict } from "@/content/ui";
import { buildDate } from "@/lib/dates";
import { href } from "@/lib/routes";
import { portalHref, portalOn, type Lang } from "@/lib/site";
import { CtaBand, PageHeader, SectionHead } from "../blocks";
import { DeadlineList } from "../DeadlineList";
import { EconNews } from "../EconNews";
import { Icon } from "../Icon";
import { Shell } from "../Shell";

/** Perspectives : actualités, articles par thème, technologie et calendrier fiscal. */
export function InsightsPage({ lang }: { lang: Lang }) {
  const t = insightsText[lang];
  const d = dict(lang);
  const jump = [
    ["actualites", t.themes.news, "globe"],
    ["particuliers", t.themes.individuals.h2, "user"],
    ["pme", t.themes.sme.h2, "briefcase"],
    ["technologie", t.themes.tech.h2, "laptop"],
    ["calendrier", t.themes.calendar.h2, "calendar"],
  ] as const;
  const theme = (id: string, x: { h2: string; intro: string }, audience: "individuals" | "businesses", n: string, tinted: boolean) => (
    <section id={id} className={`section ${tinted ? "mesh" : ""}`} aria-labelledby={`${id}-title`}>
      <div className="container-site">
        <SectionHead
          id={`${id}-title`} eyebrow={n} title={x.h2} intro={x.intro}
          action={<Link href={href(audience, lang)} className="btn-secondary">{t.all} <Icon name="arrow" className="h-4 w-4" /></Link>}
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {concernsFor(audience).map((c, i) => (
            <li key={c.key} className="reveal" data-delay={String((i % 2) + 1)}>
              <Link href={href(c.key, lang)} className="group flex h-full flex-col rounded-[1.75rem] border border-line bg-white p-7 transition-transform hover:-translate-y-1">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-navy"><Icon name={c.icon} className="h-5 w-5" /></span>
                <h3 className="mt-5 text-xl leading-snug font-semibold">{c[lang].h1}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted">{c[lang].teaser}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-semibold text-navy">{t.read} <Icon name="arrow" className="h-5 w-5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
  return (
    <Shell lang={lang} routeKey="insights">
      <PageHeader lang={lang} crumbs={[{ name: d.nav.insights, key: "insights" }]} title={t.h1} intro={<p>{t.tagline}</p>}>
        <nav aria-label={t.h1} className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {jump.map(([id, label, icon]) => (
              <li key={id}>
                <a href={`#${id}`} className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-navy hover:bg-white"><Icon name={icon} className="h-4 w-4" /> {label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <EconNews lang={lang} />
      {theme("particuliers", t.themes.individuals, "individuals", "02", true)}
      {theme("pme", t.themes.sme, "businesses", "03", false)}

      <section id="technologie" className="section mesh" aria-labelledby="technologie-title">
        <div className="container-site">
          <SectionHead id="technologie-title" eyebrow="04" title={t.themes.tech.h2} intro={t.themes.tech.intro} />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {t.tech.map((x, i) => (
              <li key={x.t} className="glass reveal rounded-[1.5rem] p-7" data-delay={String(i + 1)}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white"><Icon name={["upload", "check", "shield"][i]} className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{x.t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{x.d}</p>
              </li>
            ))}
          </ul>
          {portalOn() && <a href={portalScreen(portalHref(lang), "documents")} className="btn-primary reveal mt-8">{t.techCta} <Icon name="arrow" className="h-5 w-5" /></a>}
        </div>
      </section>

      <section id="calendrier" className="section" aria-labelledby="calendrier-title">
        <div className="container-site">
          <SectionHead
            id="calendrier-title" eyebrow="05" title={t.themes.calendar.h2} intro={t.themes.calendar.intro}
            action={<Link href={href("calendar", lang)} className="btn-secondary">{t.themes.calendar.link} <Icon name="arrow" className="h-4 w-4" /></Link>}
          />
          <div className="mt-10"><DeadlineList lang={lang} buildDate={buildDate()} limit={4} variant="rows" /></div>
        </div>
      </section>

      <p className="container-site text-sm leading-relaxed text-muted">{t.note}</p>
      <CtaBand lang={lang} />
    </Shell>
  );
}
