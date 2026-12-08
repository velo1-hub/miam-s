import { concernImages, concernImagesReady } from "@/content/concernImages";
import Link from "next/link";
import { preload } from "react-dom";
import { concernsFor, type Concern } from "@/content/concerns";
import { landing } from "@/content/landing";
import { team } from "@/content/team";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { portalOn, site, type Lang } from "@/lib/site";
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
 * Image fournie par le client : l'immeuble du 8065, boul. Viau, au coucher du soleil.
 * Pour la remplacer : déposer `hero-cabinet-sm.webp` et `hero-cabinet-lg.webp` dans /public/images.
 * Pour une vidéo (10 à 20 s, sans son, moins de 5 Mo) : renseigner `site.heroVideo` ; l'image reste sur cellulaire.
 */


/* ───────────── Héros plein écran ───────────── */
export function LandingHero({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const L = landing[lang];
  const fr = lang === "fr";
  preload("/images/hero-cabinet-lg.webp", { as: "image", fetchPriority: "high", media: "(min-width: 768px)" });
  preload("/images/hero-cabinet-sm.webp", { as: "image", fetchPriority: "high", media: "(max-width: 767px)" });
  return (
    <section id="hero-track" className="relative bg-navy-950" aria-labelledby="hero-title">
      <div className="on-dark relative flex min-h-[86svh] flex-col overflow-hidden">
        {/* Médias : diaporama animé ; la vidéo vient se poser par-dessus quand elle est configurée */}
        <div id="hero-media" className="kb absolute inset-0">
          <picture>
            <source media="(max-width: 767px)" srcSet="/images/hero-cabinet-sm.webp" />
            <img src="/images/hero-cabinet-lg.webp" alt={t.hero.imgAlt} width={1672} height={941} fetchPriority="high" loading="eager" decoding="async" />
          </picture>
        </div>
        {/* Voile marine : lisibilité du texte (contraste AA) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f1424]/72 via-[#0f1424]/28 via-55% to-transparent lg:hidden" aria-hidden="true" />
        <div className="absolute inset-0 hidden bg-gradient-to-l from-[#0f1424]/78 via-[#0f1424]/45 via-50% to-transparent lg:block" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1424]/25 via-transparent to-[#0f1424]/35" aria-hidden="true" />

        <div className="container-site relative flex flex-1 items-center lg:justify-end pt-28 pb-10 lg:pt-32 lg:pb-14">
          <div className="hero-copy max-w-3xl lg:max-w-[40rem]">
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
            {/* Preuve des « outils performants » : seulement les outils offerts aujourd'hui (le portail s'ajoute quand il est en ligne) */}
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-[0.92rem] text-white/85" aria-label={fr ? "Nos outils" : "Our tools"}>
              {(portalOn() ? L.toolsPortal : L.tools).map((x) => (
                <li key={x.t} className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sky"><Icon name={x.icon} className="h-3.5 w-3.5" /></span>
                  {x.t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <HeroEnhance mediaId="hero-media" />
    </section>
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

/* ───────────── Notre approche + Comment ça marche (une seule section) ───────────── */
/**
 * Révision déc. 2026 : le texte « boîte à chaussures » suivi des trois étapes corrigées.
 * Les points « On écoute / On explique / On s'en occupe » sont fusionnés dans ces étapes.
 */
export function Approach({ lang }: { lang: Lang }) {
  const m = landing[lang].manifesto;
  const P = landing[lang].process;
  const fr = lang === "fr";
  const portal = portalOn();
  const icons = ["chat", "upload", "check"];
  return (
    <section id="approche" className="section mesh overflow-hidden" aria-labelledby="manifesto-title">
      <div className="container-site">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow reveal">{m.eyebrow}</p>
            <h2 id="manifesto-title" className="reveal text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-5xl">{m.big}</h2>
            <div className="reveal mt-7 space-y-5 text-lg leading-relaxed text-ink/85" data-delay="1">
              {m.text.map((p) => <p key={p}>{p}</p>)}
            </div>
            <Link href={href("about", lang)} className="reveal mt-7 inline-flex items-center gap-2 font-semibold text-navy underline-offset-4 hover:underline" data-delay="2">{fr ? "Découvrir le cabinet" : "Discover the firm"} <Icon name="arrow" className="h-5 w-5" /></Link>
          </div>
          <div className="reveal relative hidden lg:block">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky/40 to-navy/10 blur-2xl" aria-hidden="true" />
            <div className="media-card relative overflow-hidden rounded-[2rem]">
              <img
                src="/images/bureau-1070.webp"
                srcSet="/images/bureau-700.webp 700w, /images/bureau-1070.webp 1070w"
                sizes="40vw"
                alt={fr ? "Bureau moderne et lumineux, avec de grandes fenêtres" : "Bright modern office with large windows"}
                width={1070} height={1338} loading="lazy" decoding="async"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 sm:mt-20">
          <p className="eyebrow reveal">{P.eyebrow}</p>
          <h3 id="process-title" className="reveal text-[1.75rem] leading-tight font-semibold sm:text-4xl">{P.h2}</h3>
          <ol className="mt-8 grid gap-5 lg:grid-cols-3" aria-labelledby="process-title">
            {P.steps.map((s, i) => (
              <li key={s.t} className="reveal flex flex-col rounded-[2rem] border border-line bg-white p-7 sm:p-8" data-delay={String(i + 1)}>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white"><Icon name={icons[i]} className="h-5 w-5" /></span>
                  <span className="font-display text-5xl font-semibold text-navy/55" aria-hidden="true">0{i + 1}</span>
                </div>
                <h4 className="mt-6 text-xl font-semibold sm:text-2xl">
                  <span className="sr-only">{fr ? `Étape ${i + 1} : ` : `Step ${i + 1}: `}</span>
                  {s.t}
                </h4>
                <p className="mt-3 leading-relaxed text-muted">{portal && s.dPortal ? s.dPortal : s.d}</p>
                <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[0.95rem]">
                  {s.list.map((l) => (
                    <li key={l} className="flex items-start gap-2.5"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-navy" strokeWidth={2.4} />{l}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Pourquoi Othmani CPA : engagements + chiffres, une seule fois ───────────── */
export function WhyUs({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const t = dict(lang);
  const W = landing[lang].why;
  const portal = portalOn();
  return (
    <section id="pourquoi" className="on-dark relative overflow-hidden bg-navy-950 py-20 text-white sm:py-28" aria-labelledby="why-title">
      <img src="/images/montreal-1600.webp" srcSet="/images/montreal-900.webp 900w, /images/montreal-1600.webp 1600w" sizes="100vw" alt={fr ? "Centre-ville de Montréal au crépuscule" : "Downtown Montreal at dusk"} width={1600} height={895} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/55" aria-hidden="true" />
      <div className="container-site relative">
        <p className="eyebrow reveal text-sky">{W.eyebrow}</p>
        <h2 id="why-title" className="reveal max-w-4xl text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-5xl">{W.h2}</h2>
        <ul className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
          {[
            { v: <CountUp to={site.stats.clients} lang={lang} suffix="+" />, k: fr ? "clients accompagnés" : "clients served" },
            { v: <CountUp to={site.stats.businesses} lang={lang} suffix="+" />, k: fr ? "entreprises" : "businesses" },
            { v: <CountUp to={site.stats.years} lang={lang} suffix="+" />, k: fr ? "ans d'expérience" : "years of experience" },
          ].map((s, i) => (
            <li key={s.k} className="reveal border-l-2 border-sky pl-3 sm:pl-5" data-delay={String(i + 1)}>
              <span className="block font-display text-[1.7rem] leading-none font-semibold tracking-tight text-white sm:text-6xl">{s.v}</span>
              <span className="mt-2 block text-[0.85rem] text-white/80 sm:text-lg">{s.k}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {W.items.map((c, i) => (
            <li key={c.t} className="glass-dark reveal rounded-[1.5rem] p-6" data-delay={String((i % 3) + 1)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky text-navy"><Icon name={c.icon} className="h-5 w-5" /></span>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{c.t}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-white/80">{portal && c.dPortal ? c.dPortal : c.d}</p>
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
