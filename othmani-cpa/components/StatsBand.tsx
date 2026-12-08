import { site, type Lang } from "@/lib/site";
import { CountUp } from "./CountUp";

/** Les trois chiffres du cabinet (mêmes valeurs que la page d'accueil : `site.stats`), en bande marine. */
export function StatsBand({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const items = [
    { to: site.stats.clients, k: fr ? "clients accompagnés" : "clients served" },
    { to: site.stats.businesses, k: fr ? "entreprises" : "businesses" },
    { to: site.stats.years, k: fr ? "ans d'expérience" : "years of experience" },
  ];
  return (
    <section className="on-dark bg-navy-950 py-12 text-white sm:py-16" aria-label={fr ? "Le cabinet en chiffres" : "The firm in figures"}>
      <ul className="container-site grid grid-cols-3 gap-3 sm:gap-5">
        {items.map((s, i) => (
          <li key={s.k} className="reveal border-l-2 border-sky pl-3 sm:pl-5" data-delay={String(i + 1)}>
            <span className="block font-display text-[1.7rem] leading-none font-semibold tracking-tight text-white sm:text-6xl"><CountUp to={s.to} lang={lang} suffix="+" /></span>
            <span className="mt-2 block text-[0.85rem] text-white/80 sm:text-lg">{s.k}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
