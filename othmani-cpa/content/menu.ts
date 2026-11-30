import { services } from "@/content/services";
import { href, type RouteKey } from "@/lib/routes";
import type { Lang } from "@/lib/site";

/**
 * Menu principal demandé par le cabinet (rapport du 17 novembre 2026) :
 * À propos de nous · Services · Perspectives · Carrières · Nous contacter.
 */
export type MenuItem = {
  key: RouteKey;
  label: string;
  /** Phrase d'accroche du grand menu déroulant. */
  tagline?: string;
  children?: { label: string; href: string }[];
};

export function menu(lang: Lang): MenuItem[] {
  const fr = lang === "fr";
  const about = href("about", lang);
  const insights = href("insights", lang);
  const srv = href("services", lang);
  return [
    {
      key: "about",
      label: fr ? "À propos de nous" : "About us",
      tagline: fr ? "Un cabinet de CPA montréalais, rigoureux et humain." : "A Montreal CPA firm, rigorous and human.",
      children: [
        { label: fr ? "Notre cabinet" : "Our firm", href: `${about}#cabinet` },
        { label: fr ? "Notre équipe" : "Our team", href: `${about}#equipe` },
        { label: fr ? "Nos valeurs" : "Our values", href: `${about}#valeurs` },
      ],
    },
    {
      key: "services",
      label: "Services",
      tagline: fr
        ? "De la tenue de livres à l'audit : un seul cabinet pour vos chiffres, vos impôts et vos décisions."
        : "From bookkeeping to audit: one firm for your numbers, your taxes and your decisions.",
      children: services.map((s) => ({ label: s[lang].menu, href: `${srv}#${s.id}` })),
    },
    {
      key: "insights",
      label: fr ? "Perspectives" : "Insights",
      tagline: fr
        ? "Analyses, nouveautés fiscales et conseils pratiques pour prendre de meilleures décisions financières."
        : "Analysis, tax news and practical advice to help you make better financial decisions.",
      children: [
        { label: fr ? "Actualités fiscales" : "Tax news", href: `${insights}#actualites` },
        { label: fr ? "Particuliers et familles" : "Individuals and families", href: `${insights}#particuliers` },
        { label: fr ? "PME et entrepreneurs" : "SMEs and entrepreneurs", href: `${insights}#pme` },
        { label: fr ? "Technologie et automatisation" : "Technology and automation", href: `${insights}#technologie` },
        { label: fr ? "Calendrier fiscal" : "Tax calendar", href: href("calendar", lang) },
      ],
    },
    { key: "careers", label: fr ? "Carrières" : "Careers" },
    { key: "contact", label: fr ? "Nous contacter" : "Contact us" },
  ];
}

/** Lien direct vers l'écran de dépôt de documents (ou de paiement) du portail client. */
export const portalScreen = (base: string, screen: "documents" | "paiement") => `${base}${base.includes("?") ? "&" : "?"}ecran=${screen}`;
