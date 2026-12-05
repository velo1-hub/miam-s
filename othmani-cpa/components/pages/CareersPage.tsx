import Link from "next/link";
import { careersText } from "@/content/sitePages";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { site, type Lang } from "@/lib/site";
import { PageHeader } from "../blocks";
import { StatsBand } from "../StatsBand";
import { Icon } from "../Icon";
import { Shell } from "../Shell";

/** Carrières : présentation du cabinet comme employeur et candidature par courriel (aucun poste inventé). */
export function CareersPage({ lang }: { lang: Lang }) {
  const t = careersText[lang];
  const d = dict(lang);
  const icons = ["layers", "user", "laptop", "globe"];
  return (
    <Shell lang={lang} routeKey="careers">
      <PageHeader lang={lang} crumbs={[{ name: d.nav.careers, key: "careers" }]} eyebrow={d.nav.careers} title={t.h1} intro={<p>{t.intro}</p>} />
      <StatsBand lang={lang} />
      <section className="section" aria-labelledby="careers-why">
        <div className="container-site">
          <h2 id="careers-why" className="h2 reveal">{t.whyH2}</h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.why.map((x, i) => (
              <li key={x.t} className="reveal rounded-[1.5rem] border border-line bg-white p-7" data-delay={String((i % 3) + 1)}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-navy"><Icon name={icons[i]} className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{x.t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{x.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="container-site pb-20 sm:pb-28" aria-labelledby="careers-apply">
        <div className="reveal on-dark mesh-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="relative max-w-2xl">
            <h2 id="careers-apply" className="text-3xl font-semibold text-white">{t.applyH2}</h2>
            <p className="mt-3 text-lg leading-relaxed text-white/85">{t.apply}</p>
            <a href={`mailto:${site.email}?subject=${encodeURIComponent(`${t.subject} · ${site.name}`)}`} className="btn-light mt-7"><Icon name="mail" className="h-5 w-5" /> {t.applyCta}</a>
            <p className="mt-6 text-sm leading-relaxed text-white/75">
              {t.privacy} <Link href={href("privacy", lang)} className="font-medium text-white underline underline-offset-4">{d.footer.privacy}</Link>
            </p>
          </div>
        </div>
      </section>
    </Shell>
  );
}
