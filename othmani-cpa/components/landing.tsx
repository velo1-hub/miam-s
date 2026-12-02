import { concernImages, concernImagesReady } from "@/content/concernImages";
import Link from "next/link";
import { preload } from "react-dom";
import { concernsFor, type Concern } from "@/content/concerns";
import { homeText } from "@/content/home";
import { groupHref, serviceGroups } from "@/content/services";
import { landing } from "@/content/landing";
import { team } from "@/content/team";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { site, type Lang } from "@/lib/site";
import { SectionHead } from "./blocks";
import { CountUp } from "./CountUp";
import { HeroEnhance } from "./HeroEnhance";
import { Icon } from "./Icon";

/**
 * Page d'accueil « cinématique » : héros plein écran animé (diaporama, puis vidéo quand
 * site.heroVideo est renseigné), grandes cartes photo, bandeau de chiffres sur image, équipe.
 */

/**
 * Image d'arrière-plan du héros : sobre, liée au métier, tons bleutés, sans visage ni chiffre lisible.
 * Image générée (Higgsfield) : centre-ville de Montréal vu du mont Royal, le matin. Choisie par le client.
 * Pour la remplacer : déposer `hero-montreal-900.webp` et `hero-montreal-1920.webp` dans /public/images.
 * Pour une vidéo (10 à 20 s, sans son, moins de 5 Mo) : renseigner `site.heroVideo` ; l'image reste sur cellulaire.
 */


/* ───────────── Héros plein écran ───────────── */
export function LandingHero({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const L = landing[lang];
  const fr = lang === "fr";
  preload("/images/hero-montreal-1920.webp", { as: "image", fetchPriority: "high", media: "(min-width: 768px)" });
  preload("/images/hero-montreal-900.webp", { as: "image", fetchPriority: "high", media: "(max-width: 767px)" });
  return (
    <section id="hero-track" className="relative bg-navy-950" aria-labelledby="hero-title">
      <div className="on-dark relative flex min-h-[86svh] flex-col overflow-hidden">
        {/* Médias : diaporama animé ; la vidéo vient se poser par-dessus quand elle est configurée */}
        <div id="hero-media" className="kb absolute inset-0">
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/hero-montreal-900.webp" />
            <img src="/images/hero-montreal-1920.webp" alt={t.hero.imgAlt} width={1920} height={1080} fetchPriority="high" loading="eager" decoding="async" />
          </picture>
        </div>
        {/* Voile marine : lisibilité du texte (contraste AA) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f1424]/88 via-[#0f1424]/55 to-[#0f1424]/15" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1424]/60 via-transparent to-[#0f1424]/45" aria-hidden="true" />

        <div className="container-site relative grid flex-1 items-center gap-10 pt-28 pb-10 lg:grid-cols-[1.15fr_minmax(0,25rem)] lg:gap-14 lg:pt-32 lg:pb-14">
          <div>
            <p className="flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] text-sky uppercase">
              <span className="h-0.5 w-8 rounded bg-sky" aria-hidden="true" /> {L.eyebrow}
            </p>
            <h1 id="hero-title" className="mt-6 text-[2.4rem] leading-[1.06] font-semibold tracking-[-0.02em] text-white sm:text-5xl xl:text-[3.6rem]">
              {(() => { const i = t.hero.h1.lastIndexOf(", "); return i < 0 ? t.hero.h1 : <>{t.hero.h1.slice(0, i + 1)} <span className="text-sky">{t.hero.h1.slice(i + 2)}</span></>; })()}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">{t.hero.sub}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={href("booking", lang)} className="hero-cta whitespace-nowrap">
                {t.cta.book} <span className="hero-cta-ico"><Icon name="arrow" className="h-4 w-4" /></span>
              </Link>
              <a href="#services" className="hero-ghost whitespace-nowrap">
                {fr ? "Nos services" : "Our services"} <Icon name="arrow" className="h-4 w-4 rotate-90" />
              </a>
            </div>
          </div>

          {/* Panneau vitré : accès rapides et chiffres clés */}
          <aside className="hero-panel glass-dark rounded-[1.75rem] p-5 sm:p-6" aria-label={fr ? "Accès rapides" : "Quick links"}>
            <p className="px-1 text-xs font-semibold tracking-[0.14em] text-white/90 uppercase">{fr ? "Comment pouvons-nous vous aider ?" : "How can we help?"}</p>
            <ul className="mt-3 grid gap-2">
              {serviceGroups.map((s) => (
                <li key={s.id}>
                  <Link href={groupHref(s.id, lang)} className="hero-row group">
                    <span className="hero-row-ico"><Icon name={s.icon} className="h-[1.05rem] w-[1.05rem]" /></span>
                    <span className="flex-1 font-display text-[0.98rem] leading-snug font-semibold text-white">{s[lang]}</span>
                    <Icon name="arrow" className="h-4 w-4 shrink-0 text-white/60 transition-transform group-hover:translate-x-1 group-hover:text-sky" />
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid grid-cols-2 gap-2 border-t border-white/15 pt-4">
              <li className="hero-stat">
                <span className="block font-display text-3xl font-semibold text-white"><CountUp to={site.stats.clients} lang={lang} suffix="+" /></span>
                <span className="mt-0.5 block text-sm text-white/80">{fr ? "clients accompagnés" : "clients served"}</span>
              </li>
              <li className="hero-stat">
                <span className="block font-display text-3xl font-semibold text-white"><CountUp to={site.stats.businesses} lang={lang} suffix="+" /></span>
                <span className="mt-0.5 block text-sm text-white/80">{fr ? "entreprises" : "businesses"}</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
      <HeroEnhance mediaId="hero-media" />
    </section>
  );
}

/* ───────────── Bandeau défilant ───────────── */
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
    <div className="ticker-bar relative overflow-hidden border-b border-line bg-white py-4" aria-label={lang === "fr" ? "Nos services" : "Our services"} role="region">
      <div className="ticker flex w-max">{row(false)}{row(true)}</div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
    </div>
  );
}

/* ───────────── Les deux portes, en grandes cartes photo ───────────── */
function MediaDoor({ lang, title, lead, img, alt, items, hub, delay, pos = "object-center" }: { lang: Lang; title: string; lead: string; img: string; alt: string; items: Concern[]; hub: string; delay: string; pos?: string }) {
  return (
    <article className="media-card on-dark reveal relative flex flex-col overflow-hidden rounded-[2rem] bg-navy-950" data-delay={delay}>
      <div className="relative h-64 overflow-hidden sm:h-[22rem]">
        <img src={img} alt={alt} width={900} height={1124} loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover ${pos}`} />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950 to-transparent" aria-hidden="true" />
      </div>
      <div className="relative flex-1 p-5 pt-2 sm:p-7 sm:pt-3">
        <h3 className="text-4xl font-semibold text-white sm:text-5xl">
          <Link href={hub} className="underline-offset-8 hover:underline">{title}</Link>
        </h3>
        <p className="mt-3 max-w-md text-lg text-white/85">{lead}</p>
        <ul className="mt-6 grid gap-2">
          {items.map((c) => (
            <li key={c.key}>
              <Link href={href(c.key, lang)} className="glass-dark group flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors hover:bg-white/15">
                {concernImagesReady && concernImages[c.key] ? (
                  <img src={concernImages[c.key]!.src.replace(".webp", "-s.webp")} alt={concernImages[c.key]![lang]} width={160} height={200} loading="lazy" decoding="async" className="h-20 w-16 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-sky"><Icon name={c.icon} className="h-5 w-5" /></span>
                )}
                <span className="flex-1">
                  <span className="block font-display text-lg font-semibold text-white">{c[lang].label}</span>
                  <span className="block text-sm leading-snug text-white/75">{c[lang].teaser}</span>
                </span>
                <Icon name="arrow" className="h-5 w-5 shrink-0 text-white/70 transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function MediaDoors({ lang }: { lang: Lang }) {
  const b = landing[lang].bento;
  const fr = lang === "fr";
  return (
    <section id="preoccupations" className="section" aria-labelledby="doors-title">
      <div className="container-site">
        <SectionHead id="doors-title" eyebrow={b.eyebrow} title={b.h2} intro={b.intro} />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <MediaDoor
            lang={lang} title={b.me} delay="1" hub={href("individuals", lang)} items={concernsFor("individuals")}
            lead={fr ? "Vos impôts, vos lettres, vos grands projets de vie." : "Your taxes, your letters, your big life plans."}
            img="/images/consultation-1070.webp" pos="object-[40%_52%]"
            alt={fr ? "Un CPA explique un dossier à un client, assis à une table" : "A CPA explains a file to a client, seated at a table"}
          />
          <MediaDoor
            lang={lang} title={b.biz} delay="2" hub={href("businesses", lang)} items={concernsFor("businesses")}
            lead={fr ? "Du démarrage au groupe de sociétés." : "From start-up to a group of companies."}
            img="/images/porte-entreprises.webp"
            alt={fr ? "Commerces en brique et terrasse de café sur un boulevard de Montréal" : "Brick storefronts and a café terrace on a Montreal boulevard"}
          />
        </div>
      </div>
    </section>
  );
}

/* ───────────── Philosophie : image + texte ───────────── */
export function Manifesto({ lang }: { lang: Lang }) {
  const m = landing[lang].manifesto;
  const fr = lang === "fr";
  return (
    <section className="section mesh overflow-hidden" aria-labelledby="manifesto-title">
      <div className="container-site grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="reveal relative">
          <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky/40 to-navy/10 blur-2xl" aria-hidden="true" />
          <div className="media-card relative overflow-hidden rounded-[2rem]">
            <img
              src="/images/bureau-1070.webp"
              srcSet="/images/bureau-700.webp 700w, /images/bureau-1070.webp 1070w"
              sizes="(max-width: 1023px) 92vw, 44vw"
              alt={fr ? "Bureau moderne et lumineux, avec de grandes fenêtres" : "Bright modern office with large windows"}
              width={1070} height={1338} loading="lazy" decoding="async"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <ol className="relative mt-3 grid grid-cols-3 gap-3 rounded-2xl border border-line bg-white p-4 sm:absolute sm:inset-x-6 sm:bottom-6 sm:mt-0 sm:gap-4 sm:border-white/80 sm:bg-white/90 sm:p-5 sm:backdrop-blur-xl">
            {m.points.map((p, i) => (
              <li key={p.t}>
                <span className="font-display text-xs font-semibold text-navy/70">0{i + 1}</span>
                <span className="block font-display font-semibold text-navy">{p.t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="eyebrow reveal">{m.eyebrow}</p>
          <h2 id="manifesto-title" className="reveal text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-5xl lg:text-[3.4rem]">{m.big}</h2>
          <div className="reveal mt-8 space-y-5 text-lg leading-relaxed text-ink/85" data-delay="1">
            {m.text.map((p) => <p key={p}>{p}</p>)}
          </div>
          <Link href={href("about", lang)} className="btn-primary reveal mt-9" data-delay="2">{fr ? "Découvrir le cabinet" : "Discover the firm"} <Icon name="arrow" className="h-5 w-5" /></Link>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Comment ça marche ───────────── */
export function Process({ lang }: { lang: Lang }) {
  const P = landing[lang].process;
  const t = dict(lang);
  const h = homeText[lang];
  const icons = ["chat", "upload", "check"];
  return (
    <section className="section" aria-labelledby="process-title">
      <div className="container-site">
        <SectionHead id="process-title" eyebrow={P.eyebrow} title={P.h2} intro={P.intro} />
        <ol className="mt-12 grid gap-5 lg:grid-cols-3">
          {t.steps.items.map((s, i) => (
            <li key={s.t} className="reveal flex flex-col rounded-[2rem] border border-line bg-white p-7 sm:p-8" data-delay={String(i + 1)}>
              <div className="flex items-center justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white"><Icon name={icons[i]} className="h-6 w-6" /></span>
                <span className="font-display text-6xl font-semibold text-navy/55" aria-hidden="true">0{i + 1}</span>
              </div>
              <h3 className="mt-7 text-2xl font-semibold">
                <span className="sr-only">{lang === "fr" ? `Étape ${i + 1} : ` : `Step ${i + 1}: `}</span>
                {s.t}
              </h3>
              <p className="mt-3 leading-relaxed text-muted">{s.d}</p>
              <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-[0.95rem]">
                {h.meeting.steps[i].list.map((l) => (
                  <li key={l} className="flex items-start gap-2.5"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-navy" strokeWidth={2.4} />{l}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {h.commitments.items.map((c, i) => (
            <li key={c.t} className="reveal rounded-2xl bg-paper p-6" data-delay={String((i % 3) + 1)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-navy"><Icon name={c.icon} className="h-5 w-5" /></span>
              <p className="mt-4 font-display text-lg font-semibold text-navy">{c.t}</p>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{c.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── Bandeau de chiffres sur photo ───────────── */
export function StatsBand({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const t = dict(lang);
  return (
    <section className="on-dark relative overflow-hidden bg-navy-950 py-24 text-white sm:py-32" aria-labelledby="stats-title">
      <img src="/images/montreal-1600.webp" srcSet="/images/montreal-900.webp 900w, /images/montreal-1600.webp 1600w" sizes="100vw" alt={fr ? "Centre-ville de Montréal au crépuscule" : "Downtown Montreal at dusk"} width={1600} height={895} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/45" aria-hidden="true" />
      <div className="container-site relative">
        <p className="eyebrow reveal text-sky">{fr ? "Othmani CPA en chiffres" : "Othmani CPA in numbers"}</p>
        <h2 id="stats-title" className="reveal max-w-4xl text-[2.2rem] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-6xl">
          {fr ? "De Saint-Léonard à tout le Canada." : "From Saint-Léonard to all of Canada."}
        </h2>
        <ul className="mt-14 grid gap-5 sm:grid-cols-3">
          {[
            { v: <CountUp to={site.stats.clients} lang={lang} suffix="+" />, k: fr ? "clients accompagnés" : "clients served", d: fr ? "Particuliers, familles et entreprises" : "Individuals, families and businesses" },
            { v: <CountUp to={site.stats.businesses} lang={lang} suffix="+" />, k: fr ? "entreprises" : "businesses", d: fr ? "Travailleurs autonomes, PME et groupes de sociétés" : "Self-employed, SMEs and groups of companies" },
            { v: "2", k: fr ? "langues de service" : "service languages", d: fr ? "Français et anglais, au bureau ou à distance" : "French and English, in person or remotely" },
          ].map((s, i) => (
            <li key={s.k} className="glass-dark reveal rounded-[1.75rem] p-7 sm:p-8" data-delay={String(i + 1)}>
              <span className="block font-display text-6xl font-semibold tracking-tight text-white sm:text-7xl">{s.v}</span>
              <span className="mt-3 block font-display text-xl font-semibold text-sky">{s.k}</span>
              <span className="mt-1 block text-white/80">{s.d}</span>
            </li>
          ))}
        </ul>
        <Link href={href("contact", lang)} className="btn-light reveal mt-10">{t.cta.talk} <Icon name="arrow" className="h-5 w-5" /></Link>
      </div>
    </section>
  );
}

/* ───────────── L'équipe (noms et titres, sans photo) ───────────── */
export function TeamShowcase({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const fr = lang === "fr";
  return (
    <section className="on-dark mesh-dark relative overflow-hidden py-24 text-white sm:py-32" aria-labelledby="team-home-title">
      <div className="container-site grid gap-14 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-20">
        <div>
          <p className="eyebrow reveal text-sky">{fr ? "L'équipe" : "The team"}</p>
          <h2 id="team-home-title" className="reveal text-[2.2rem] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-5xl">{fr ? "Les personnes derrière votre dossier." : "The people behind your file."}</h2>
          <div className="reveal mt-7 space-y-4 text-lg leading-relaxed text-white/80" data-delay="1">
            {t.zouhaier.lines.map((l) => <p key={l}>{l}</p>)}
          </div>
          <ul className="reveal mt-8 flex flex-wrap gap-2" data-delay="2">
            {t.pro.creds.map((c) => (
              <li key={c} className="glass-dark inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white">
                <Icon name="check" className="h-4 w-4 text-sky" strokeWidth={2.4} /> {c}
              </li>
            ))}
          </ul>
          <Link href={href("about", lang)} className="btn-light reveal mt-9" data-delay="2">{t.zouhaier.more} <Icon name="arrow" className="h-5 w-5" /></Link>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {team.map((m, i) => (
            <li key={m.id} className="glass-dark reveal rounded-[2rem] p-7 sm:p-8" data-delay={String(i + 1)}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 font-display text-lg font-semibold text-sky" aria-hidden="true">{m.name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase()}</span>
              <h3 className="mt-6 font-display text-2xl font-semibold text-white">{m.name}</h3>
              <p className="text-sky">{m[lang].role}</p>
              <p className="mt-3 leading-relaxed text-white/80">{m[lang].text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
