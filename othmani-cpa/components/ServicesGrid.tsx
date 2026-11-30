import Link from "next/link";
import { services, servicesText } from "@/content/services";
import { href } from "@/lib/routes";
import type { Lang } from "@/lib/site";
import { SectionHead } from "./blocks";
import { Icon } from "./Icon";

/** Les huit services du cabinet, avec leur texte (page d'accueil). */
export function ServicesGrid({ lang }: { lang: Lang }) {
  const t = servicesText[lang];
  const base = href("services", lang);
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="container-site">
        <SectionHead
          id="services-title" eyebrow={t.eyebrow} title={t.homeH2} intro={t.homeIntro}
          action={<Link href={base} className="btn-secondary">{t.all} <Icon name="arrow" className="h-4 w-4" /></Link>}
        />
        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.id} className="reveal" data-delay={String((i % 2) + 1)}>
              <article className="flex h-full flex-col rounded-[1.75rem] border border-line bg-white p-7 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white"><Icon name={s.icon} className="h-5 w-5" /></span>
                <h3 className="mt-5 text-xl leading-snug font-semibold">
                  <Link href={`${base}#${s.id}`} className="underline-offset-4 hover:underline">{s[lang].title}</Link>
                </h3>
                <p className="mt-3 leading-relaxed text-ink/85">{s[lang].text}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
