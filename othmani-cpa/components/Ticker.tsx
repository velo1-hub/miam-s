import Link from "next/link";
import { groupHref, serviceGroups } from "@/content/services";
import { href } from "@/lib/routes";
import type { Lang } from "@/lib/site";
import { Icon } from "./Icon";

/**
 * Barre défilante des services, sous la bannière d'accueil (fond blanc, couleurs du logo).
 * Remise à la demande du client (déc. 2026), après son retrait dans la révision v3 du site.
 * Elle se met en pause au survol et reste fixe si l'utilisateur réduit les animations.
 */
export function Ticker({ lang }: { lang: Lang }) {
  const base = href("services", lang);
  const fr = lang === "fr";
  const extra: [string, string, string][] = fr
    ? [["tenue-de-livres", "layers", "Tenue de livres"], ["services-comptables", "receipt", "Paie"], ["services-comptables", "percent", "TPS et TVQ"], ["services-comptables", "chart", "États financiers"], ["impots-particuliers", "user", "Impôts des particuliers"], ["impots-entreprises", "building", "Impôts des entreprises"]]
    : [["tenue-de-livres", "layers", "Bookkeeping"], ["services-comptables", "receipt", "Payroll"], ["services-comptables", "percent", "GST and QST"], ["services-comptables", "chart", "Financial statements"], ["impots-particuliers", "user", "Personal taxes"], ["impots-entreprises", "building", "Corporate taxes"]];
  const items: [string, string, string][] = [...serviceGroups.map((g): [string, string, string] => [g.id, g.icon, g[lang]]), ...extra];
  const row = (hidden: boolean) => (
    <ul className="ticker-row flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map(([id, icon, label]) => (
        <li key={label} className="flex shrink-0 items-center gap-10">
          <Link href={id === "certification" ? groupHref(id, lang) : `${base}#${id}`} tabIndex={hidden ? -1 : undefined} className="flex items-center gap-3 font-display text-[1.05rem] font-semibold whitespace-nowrap text-navy transition-colors hover:text-navy-700">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky text-navy-950"><Icon name={icon} className="h-[1.05rem] w-[1.05rem]" /></span>
            {label}
          </Link>
          <svg viewBox="0 0 46 23" className="h-3 w-6 shrink-0 text-sky" fill="currentColor" aria-hidden="true"><path d="M0 23h20L46 0H26Z" /></svg>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ticker-bar relative overflow-hidden border-b border-line bg-white py-4" aria-label={fr ? "Nos services" : "Our services"} role="region">
      <div className="ticker flex w-max">{row(false)}{row(true)}</div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
    </div>
  );
}
