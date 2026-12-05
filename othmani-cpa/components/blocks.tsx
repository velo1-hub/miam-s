import Link from "next/link";
import type { ReactNode } from "react";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import type { Crumb } from "@/lib/schema";
import type { Lang } from "@/lib/site";
import { Breadcrumbs } from "./Breadcrumbs";
import { Icon } from "./Icon";

/** Photo d'arrière-plan des pages intérieures, selon la page (dernier élément du fil d'Ariane). */
const PAGE_IMG: Partial<Record<string, string>> = {
  about: "about", careers: "careers", booking: "booking", insights: "insights", calendar: "calendar",
  individuals: "individuals", businesses: "businesses", privacy: "privacy", contact: "booking",
};

const PAGE_ALT: Record<string, { fr: string; en: string }> = {
  about: { fr: "Bureau de direction lumineux, avec vue sur la ville", en: "Bright executive office with a city view" },
  careers: { fr: "Salle de réunion lumineuse, longue table en bois", en: "Bright meeting room with a long wooden table" },
  booking: { fr: "Hall d'accueil épuré, comptoir en bois clair", en: "Clean reception hall with a light wood counter" },
  insights: { fr: "Graphique tracé sur papier, stylo et règle", en: "A chart drawn on paper, with a pen and ruler" },
  calendar: { fr: "Bureau vu de haut : ordinateur portable, carnet et café", en: "Desk seen from above: laptop, notepad and coffee" },
  individuals: { fr: "Calculatrice et documents fiscaux", en: "Calculator and tax documents" },
  businesses: { fr: "Tours de bureaux vitrées vues du sol", en: "Glass office towers seen from the ground" },
  article: { fr: "Mains sur le clavier d'un ordinateur portable", en: "Hands typing on a laptop keyboard" },
  privacy: { fr: "Bureau moderne et lumineux, avec de grandes fenêtres", en: "Bright modern office with large windows" },
};

/**
 * En-tête des pages intérieures : photo d'arrière-plan sous un voile marine, avec un mouvement lent
 * (grand écran seulement ; image fixe sur cellulaire ou si l'utilisateur réduit les animations).
 */
export function PageHeader({ lang, crumbs, eyebrow, title, intro, children }: { lang: Lang; crumbs: Crumb[]; eyebrow?: string; title: string; intro?: ReactNode; children?: ReactNode }) {
  const last = crumbs[crumbs.length - 1]?.key ?? "";
  const first = crumbs[0]?.key ?? "";
  const img = PAGE_IMG[last] ?? (crumbs.length > 1 ? (first === "businesses" ? "businesses" : "article") : "privacy");
  return (
    <div className="page-hero on-dark relative overflow-hidden bg-navy-950">
      <div className="kb absolute inset-0"><img src={`/images/page-${img}.webp`} alt={PAGE_ALT[img]?.[lang] ?? PAGE_ALT.privacy[lang]} width={1600} height={800} fetchPriority="high" decoding="async" /></div>
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/78 to-navy-950/45" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-navy-950/40" aria-hidden="true" />
      <div className="container-site relative pt-32 pb-12 sm:pt-40 sm:pb-16">
        <div className="crumbs-dark"><Breadcrumbs lang={lang} items={crumbs} /></div>
        {eyebrow && <p className="mt-8 flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] text-sky uppercase"><span className="h-0.5 w-8 rounded bg-sky" aria-hidden="true" /> {eyebrow}</p>}
        <h1 className={`${eyebrow ? "mt-4" : "mt-8"} max-w-3xl text-[2.1rem] leading-[1.1] font-semibold text-white sm:text-5xl`}>{title}</h1>
        {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{intro}</div>}
        {children}
      </div>
    </div>
  );
}

export function CtaBand({ lang, title, text }: { lang: Lang; title?: string; text?: string }) {
  const t = dict(lang);
  return (
    <section className="container-site py-16 sm:py-20" aria-labelledby="cta-band-title">
      <div className="reveal on-dark mesh-dark relative overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-12 sm:py-14">
        <div className="absolute -top-20 left-1/3 h-64 w-64 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
        <svg className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-80 text-sky/25" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          <circle cx="100" cy="100" r="99" stroke="currentColor" /><circle cx="100" cy="100" r="66" stroke="currentColor" />
        </svg>
        <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 id="cta-band-title" className="text-3xl font-semibold text-white">{title ?? t.concern.ctaTitle}</h2>
            <p className="mt-3 text-lg text-white/85">{text ?? t.concern.ctaText}</p>
          </div>
          <Link href={href("booking", lang)} className="btn-light shrink-0">{t.cta.book} <Icon name="arrow" className="h-5 w-5" /></Link>
        </div>
      </div>
    </section>
  );
}

export function Faq({ items, title, id = "faq", hideTitle = false }: { items: { q: string; a: string }[]; title: string; id?: string; hideTitle?: boolean }) {
  const Tag = hideTitle ? "div" : "section";
  return (
    <Tag id={id} {...(hideTitle ? {} : { "aria-labelledby": `${id}-title` })} className={hideTitle ? "" : "mt-16"}>
      {!hideTitle && <h2 id={`${id}-title`} className="h2">{title}</h2>}
      <div className={hideTitle ? "" : "mt-8"}><div className="divide-y divide-line overflow-hidden rounded-[1.5rem] border border-line">
        {items.map((f, i) => (
          <details key={f.q} className="group bg-white open:bg-paper" open={i === 0}>
            <summary className="flex cursor-pointer items-center justify-between gap-6 px-5 py-5 sm:px-7">
              <h3 className="font-display text-lg leading-snug font-semibold">{f.q}</h3>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-navy transition-transform group-open:rotate-45" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
              </span>
            </summary>
            <p className="px-5 pb-6 leading-relaxed text-ink/90 sm:px-7">{f.a}</p>
          </details>
        ))}
      </div>
      </div>
    </Tag>
  );
}

/** En-tête de section uniforme : surtitre, titre, introduction et action facultative. */
export function SectionHead({ id, eyebrow, title, intro, action, dark = false, center = false }: { id: string; eyebrow: string; title: string; intro?: string; action?: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={`reveal flex flex-col gap-6 md:flex-row md:items-end ${center ? "md:justify-center text-center" : "md:justify-between"}`}>
      <div className={`max-w-2xl ${center ? "mx-auto" : ""}`}>
        <p className={`eyebrow ${dark ? "text-sky" : ""} ${center ? "justify-center" : ""}`}>{eyebrow}</p>
        <h2 id={id} className={`h2 ${dark ? "text-white" : ""}`}>{title}</h2>
        {intro && <p className={`mt-4 text-lg leading-relaxed ${dark ? "text-white/80" : "text-muted"}`}>{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
