import Link from "next/link";
import { dict } from "@/content/ui";
import { buildDate, formatDate } from "@/lib/dates";
import { href } from "@/lib/routes";
import { portalHref, site, type Lang } from "@/lib/site";
import { Icon } from "./Icon";
import { ProfileDeadlines } from "./ProfileDeadlines";
import { ContactForm, ReminderForm } from "./forms";
import { MapEmbed } from "./MapEmbed";
import { AddressLines, EmailLink, PhoneLink } from "./ContactInfo";
import { SectionHead } from "./blocks";

/* 1. Héros ─────────────────────────────────────────────── */
export function Steps({ lang }: { lang: Lang }) {
  const t = dict(lang);
  return (
    <section className="section border-t border-line" aria-labelledby="steps-title">
      <div className="container-site">
        <SectionHead id="steps-title" eyebrow={t.pro.eyebrows.steps} title={t.steps.h2} intro={t.steps.intro} />
        <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Ligne de progression */}
          <span className="absolute top-6 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-navy/30 via-sky to-navy/30 md:block" aria-hidden="true" />
          {t.steps.items.map((s, i) => (
            <li key={s.t} className="reveal relative flex gap-5 md:flex-col md:items-center md:text-center" data-delay={String(i + 1)}>
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-navy/20 bg-white font-display text-lg font-semibold text-navy ring-8 ring-white">
                {i + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold md:mt-6">
                  <span className="sr-only">{lang === "fr" ? `Étape ${i + 1} : ` : `Step ${i + 1}: `}</span>
                  {s.t}
                </h3>
                <p className="mt-2 max-w-xs leading-relaxed text-muted md:mx-auto">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* 4. Pilote Fiscal ───────────────────────────────────────── */
function PhoneMock({ lang }: { lang: Lang }) {
  const t = dict(lang).portal;
  return (
    <figure role="img" aria-label={t.mockLabel} className="glass relative mx-auto w-[17.5rem] rounded-[2.6rem] p-3">
      <div className="overflow-hidden rounded-[2rem] border border-line bg-paper" aria-hidden="true">
        <div className="flex items-center justify-between bg-navy px-5 pt-7 pb-5 text-white">
          <div>
            <p className="text-[0.65rem] tracking-[0.18em] text-sky uppercase">Pilote Fiscal</p>
            <p className="mt-1 font-display text-lg font-semibold">{t.mockStatus}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"><Icon name="bell" className="h-5 w-5" /></span>
        </div>
        <div className="space-y-3 p-4">
          <div className="rounded-2xl border border-line bg-white p-4">
            <ol className="space-y-3">
              {t.mockSteps.map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-sm">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${i < 2 ? "bg-navy text-white" : i === 2 ? "border-2 border-sky bg-white" : "border border-line bg-white"}`}>
                    {i < 2 && <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.4} />}
                  </span>
                  <span className={i <= 2 ? "font-medium text-ink" : "text-muted"}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-navy/30 bg-white p-4 text-sm font-medium text-navy">
            <Icon name="upload" className="h-5 w-5" /> {t.mockUpload}
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4 text-sm text-ink">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky font-display text-xs font-semibold text-navy">OC</span>
            {t.mockMsg}
          </div>
        </div>
      </div>
    </figure>
  );
}

export function Portal({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const p = t.portal;
  return (
    <section id="pilote-fiscal" className="section mesh-dark on-dark relative overflow-hidden text-white" aria-labelledby="portal-title">
      <div className="container-site grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHead id="portal-title" eyebrow={t.pro.eyebrows.portal + " · Pilote Fiscal"} title={p.h2} intro={p.intro} dark />
          <ul className="mt-10 grid gap-3">
            {p.items.map((it, i) => (
              <li key={it.t} className="glass-dark reveal flex gap-4 rounded-2xl p-5" data-delay={String(i + 1)}>
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky text-navy">
                  <Icon name={["chart", "upload", "chat"][i]} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{it.t}</h3>
                  <p className="mt-1 leading-relaxed text-white/80">{it.d}</p>
                </div>
              </li>
            ))}
          </ul>
          <a href={portalHref(lang)} className="btn-light mt-9">{p.button} <Icon name="arrow" className="h-5 w-5" /></a>
        </div>
        <div className="reveal relative" data-delay="2">
          <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/30 blur-3xl" aria-hidden="true" />
          <div className="floaty relative py-6"><PhoneMock lang={lang} /></div>
        </div>
      </div>
    </section>
  );
}

/* 5. Dates ───────────────────────────────────────────────── */
export function Dates({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const d = t.dates;
  return (
    <section className="section relative overflow-hidden" aria-labelledby="dates-title">
      <div className="container-site">
        <SectionHead
          id="dates-title"
          eyebrow={t.pro.eyebrows.dates}
          title={d.h2}
          intro={d.intro}
          action={
            <Link href={href("calendar", lang)} className="btn glass text-navy hover:bg-white">
              {d.all} <Icon name="arrow" className="h-5 w-5" />
            </Link>
          }
        />
        {/* Version compacte (révision déc. 2026) : échéances et inscription aux rappels côte à côte sur ordinateur */}
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.65fr_1fr] lg:items-stretch">
          <div className="reveal"><ProfileDeadlines lang={lang} buildDate={buildDate()} /></div>
          <div className="reveal on-dark relative overflow-hidden rounded-[1.75rem] bg-navy p-6 text-white sm:p-7" data-delay="2">
            <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-sky/35 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <h3 className="flex items-center gap-3 text-xl font-semibold text-white"><Icon name="bell" /> {d.remind}</h3>
              <p className="mt-1.5 mb-5 text-white/85">{d.remindHelp}</p>
              <ReminderForm lang={lang} dark />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 6. Pourquoi nous ───────────────────────────────────────── */
export function ContactDetails({ lang, sub = "h3" }: { lang: Lang; sub?: "h2" | "h3" }) {
  const t = dict(lang).contact;
  const H = sub;
  const row = "flex gap-4";
  const ico = "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-navy";
  return (
    <div className="space-y-6">
      <div className={row}>
        <span className={ico}><Icon name="pin" className="h-5 w-5" /></span>
        <div><H className="font-display font-semibold">{t.address}</H><address className="mt-1 leading-relaxed text-muted not-italic"><AddressLines lang={lang} /></address></div>
      </div>
      <div className={row}>
        <span className={ico}><Icon name="clock" className="h-5 w-5" /></span>
        <div>
          <H className="font-display font-semibold">{t.hours}</H>
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted">
            {site.hoursLabel[lang].map(([d, h]) => (<div key={d} className="contents"><dt>{d}</dt><dd>{h}</dd></div>))}
          </dl>
        </div>
      </div>
      <div className={row}>
        <span className={ico}><Icon name="phone" className="h-5 w-5" /></span>
        <div><H className="font-display font-semibold">{t.phoneLabel}</H><p className="mt-1 text-muted"><PhoneLink lang={lang} className="font-medium text-navy underline-offset-4 hover:underline" /></p>
          <p className="mt-0.5 text-sm text-muted">{lang === "fr" ? "Cellulaire : " : "Mobile: "}<a href={`tel:${site.mobile.tel}`} className="font-medium text-navy underline-offset-4 hover:underline">{site.mobile.display}</a></p></div>
      </div>
      <div className={row}>
        <span className={ico}><Icon name="mail" className="h-5 w-5" /></span>
        <div><H className="font-display font-semibold">{t.emailLabel}</H><p className="mt-1 text-muted"><EmailLink lang={lang} className="font-medium text-navy underline-offset-4 hover:underline" /></p></div>
      </div>
    </div>
  );
}

export function ContactSection({ lang, headingLevel = 2, hideIntro = false, intro }: { lang: Lang; headingLevel?: 1 | 2; hideIntro?: boolean; intro?: string }) {
  const t = dict(lang).contact;
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <section id="contact" className="section mesh relative overflow-hidden" {...(hideIntro ? { "aria-label": t.h2 } : { "aria-labelledby": "contact-title" })}>
      <div className="container-site">
        {!hideIntro && <div className="reveal max-w-2xl">
          <p className="eyebrow">{dict(lang).pro.eyebrows.contact}</p>
          <H id="contact-title" className={headingLevel === 1 ? "text-4xl leading-tight font-semibold sm:text-5xl" : "h2"}>{t.h2}</H>
          <p className="lead mt-4">{intro ?? t.intro}</p>
          <Link href={href("booking", lang)} className="btn-primary mt-6">{dict(lang).cta.book} <Icon name="calendar" className="h-5 w-5" /></Link>
        </div>}
        <div className={`${hideIntro ? "" : "mt-12"} grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14`}>
          <div className="glass reveal relative rounded-[1.75rem] p-6 sm:p-9"><ContactForm lang={lang} /></div>
          <div className="reveal space-y-8" data-delay="2">
            <ContactDetails lang={lang} sub={headingLevel === 1 ? "h2" : "h3"} />
            <MapEmbed lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
