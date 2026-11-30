"use client";
import Link from "next/link";
import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import { bookingText } from "@/content/sitePages";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import { site, type Lang } from "@/lib/site";

type Status = "idle" | "sending" | "ok" | "error" | "off";

/** Base de données branchée (variables Vercel) : les formulaires arrivent dans le tableau de bord du cabinet. */
const backend = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function submit(e: FormEvent<HTMLFormElement>, setStatus: (s: Status) => void, api: string) {
  e.preventDefault();
  const form = e.currentTarget;
  const endpoint = backend ? api : site.formEndpoint;
  if (!endpoint) { setStatus("off"); return; }
  setStatus("sending");
  try {
    const res = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(String(res.status));
    form.reset();
    setStatus("ok");
  } catch {
    setStatus("error");
  }
}

function StatusMsg({ status, lang }: { status: Status; lang: Lang }) {
  const t = dict(lang).contact;
  const text = status === "ok" ? t.ok : status === "error" ? t.error : status === "off" ? t.notConfigured : "";
  return (
    <p role="status" aria-live="polite" className={text ? `mt-4 rounded-2xl px-4 py-3 text-sm ${status === "ok" ? "bg-sky-50 text-navy" : "bg-[#fff4e5] text-[#6b3d00]"}` : "sr-only"}>
      {text}
    </p>
  );
}

/** Formulaire de contact court. Fonctionne sans JavaScript si un point de réception est configuré. */
export function ContactForm({ lang }: { lang: Lang }) {
  const t = dict(lang).contact;
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const req = <span className="text-[#a3261f]" aria-hidden="true"> *</span>;
  return (
    <form action={site.formEndpoint || undefined} method="post" onSubmit={(e) => submit(e, setStatus, "/api/lead/")} className="space-y-5" noValidate={false}>
      <input type="hidden" name="_subject" value={lang === "fr" ? "Nouveau message du site" : "New website message"} />
      <input type="hidden" name="langue" value={lang} />
      {/* Piège à robots : laissé vide par les humains */}
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Site web<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-n`} className="label">{t.name}{req}</label>
          <input id={`${id}-n`} name="nom" required autoComplete="name" className="field" />
          <p className="field-error">{lang === "fr" ? "Indiquez votre nom." : "Please enter your name."}</p>
        </div>
        <div>
          <label htmlFor={`${id}-e`} className="label">{t.email}{req}</label>
          <input id={`${id}-e`} name="courriel" type="email" required autoComplete="email" className="field" />
          <p className="field-error">{lang === "fr" ? "Entrez un courriel valide, ex. nom@exemple.ca" : "Enter a valid email, e.g. name@example.ca"}</p>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-p`} className="label">{t.phone}</label>
          <input id={`${id}-p`} name="telephone" type="tel" autoComplete="tel" className="field" />
        </div>
        <fieldset>
          <legend className="label">{t.for}</legend>
          <div className="flex gap-2">
            {[["moi", t.forMe], ["entreprise", t.forBiz]].map(([v, l], i) => (
              <label key={v} className="flex min-h-12 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-[#8a8ea3] px-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-sky-50">
                <input type="radio" name="pour" value={v} defaultChecked={i === 0} className="h-4 w-4 accent-navy" /> {l}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <fieldset className="rounded-2xl border border-line p-4">
        <legend className="px-1 text-sm font-semibold text-ink">{lang === "fr" ? "Vous souhaitez un rendez-vous ? (facultatif)" : "Would you like an appointment? (optional)"}</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-d`} className="label">{lang === "fr" ? "Jour souhaité" : "Preferred day"}</label>
            <input id={`${id}-d`} name="jour_souhaite" type="date" className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-t`} className="label">{lang === "fr" ? "Moment de la journée" : "Time of day"}</label>
            <select id={`${id}-t`} name="moment_souhaite" defaultValue="" className="field">
              <option value="">{lang === "fr" ? "Peu importe" : "No preference"}</option>
              <option value="matin">{lang === "fr" ? "Le matin" : "Morning"}</option>
              <option value="apres-midi">{lang === "fr" ? "L'après-midi" : "Afternoon"}</option>
            </select>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted">{lang === "fr" ? "C'est un souhait : un membre du cabinet vous confirmera le moment exact." : "This is a preference: a member of the firm will confirm the exact time."}</p>
      </fieldset>
      <div>
        <label htmlFor={`${id}-m`} className="label">{t.message}{req}</label>
        <textarea id={`${id}-m`} name="message" required rows={4} aria-describedby={`${id}-mh`} className="field resize-y" maxLength={2000} />
        <p className="field-error">{lang === "fr" ? "Dites-nous en quelques mots ce qui vous préoccupe." : "Tell us in a few words what's on your mind."}</p>
        <p id={`${id}-mh`} className="mt-1.5 text-sm text-muted">{t.messageHelp}</p>
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
        <input type="checkbox" name="consentement" value="oui" required className="mt-1 h-5 w-5 shrink-0 accent-navy" />
        <span>
          {t.consent} <Link href={href("privacy", lang)} className="font-medium text-navy underline underline-offset-4">{t.privacyLink}</Link>.{req}
        </span>
      </label>
      <button type="submit" disabled={status === "sending"} className="btn-primary w-full sm:w-auto">
        {status === "sending" ? t.sending : t.submit}
      </button>
      <StatusMsg status={status} lang={lang} />
    </form>
  );
}

/** Inscription aux rappels fiscaux (consentement explicite, Loi 25 et LCAP). */
export function ReminderForm({ lang, dark = false }: { lang: Lang; dark?: boolean }) {
  const t = dict(lang).dates;
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  return (
    <form action={site.formEndpoint || undefined} method="post" onSubmit={(e) => submit(e, setStatus, "/api/reminder/")}>
      <input type="hidden" name="_subject" value={lang === "fr" ? "Inscription aux rappels fiscaux" : "Tax reminder sign-up"} />
      <input type="hidden" name="type" value="rappel" />
      <input type="hidden" name="langue" value={lang} />
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Site web<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>
      <label htmlFor={`${id}-e`} className={`label ${dark ? "text-white" : ""}`}>{t.email}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id={`${id}-e`} name="courriel" type="email" required autoComplete="email" className="field flex-1" />
        <button type="submit" disabled={status === "sending"} className={dark ? "btn-light" : "btn-primary"}>{t.submit}</button>
      </div>
      <label className={`mt-3 flex items-start gap-3 text-sm leading-relaxed ${dark ? "text-white/90" : "text-muted"}`}>
        <input type="checkbox" name="consentement" value="oui" required className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
        <span>{t.consent}</span>
      </label>
      <StatusMsg status={status} lang={lang} />
    </form>
  );
}

/**
 * Demande de rendez-vous en ligne : type, format, court questionnaire et moment souhaité.
 * La demande arrive dans le tableau de bord du cabinet, qui confirme la date et l'heure.
 */
export function BookingForm({ lang }: { lang: Lang }) {
  const t = dict(lang).contact;
  const b = bookingText[lang];
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const req = <span className="text-[#a3261f]" aria-hidden="true"> *</span>;
  // Jour souhaité : à partir d'aujourd'hui, du lundi au vendredi (heures du cabinet)
  const [minDay, setMinDay] = useState<string | undefined>(undefined);
  useEffect(() => {
    const d = new Date();
    setMinDay(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }, []);
  const checkDay = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.currentTarget.value;
    const wd = v ? new Date(`${v}T12:00:00`).getDay() : 1;
    e.currentTarget.setCustomValidity(wd === 0 || wd === 6 ? b.weekend : "");
    if (wd === 0 || wd === 6) e.currentTarget.reportValidity();
  };
  const pill = "flex min-h-12 flex-1 cursor-pointer items-center gap-2 rounded-xl border border-[#8a8ea3] px-3 text-sm has-[:checked]:border-navy has-[:checked]:bg-sky-50";
  if (status === "ok") {
    return <p role="status" className="rounded-2xl bg-sky-50 px-5 py-6 text-lg leading-relaxed text-navy">{b.ok}</p>;
  }
  return (
    <form action={site.formEndpoint || undefined} method="post" onSubmit={(e) => submit(e, setStatus, "/api/lead/")} className="space-y-6">
      <input type="hidden" name="_subject" value={lang === "fr" ? "Demande de rendez-vous" : "Appointment request"} />
      <input type="hidden" name="langue" value={lang} />
      <input type="hidden" name="type" value="rendez-vous" />
      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Site web<input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>

      <fieldset>
        <legend className="label">{b.typeLegend}{req}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {b.types.map((x, i) => (
            <label key={x.v} className="flex cursor-pointer flex-col rounded-2xl border border-[#8a8ea3] p-4 has-[:checked]:border-navy has-[:checked]:bg-sky-50">
              <span className="flex items-center gap-2 font-semibold text-ink"><input type="radio" name="rdv_type" value={x.v} defaultChecked={i === 0} className="h-4 w-4 accent-navy" /> {x.t}</span>
              <span className="mt-1.5 text-sm leading-snug text-muted">{x.d}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <fieldset>
          <legend className="label">{b.formatLegend}</legend>
          <div className="flex flex-wrap gap-2">
            {b.formats.map(([v, l], i) => (
              <label key={v} className={pill}><input type="radio" name="rdv_format" value={v} defaultChecked={i === 0} className="h-4 w-4 accent-navy" /> {l}</label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label">{b.whoLegend}</legend>
          <div className="flex flex-wrap gap-2">
            {b.who.map(([v, l], i) => (
              <label key={v} className={pill}><input type="radio" name="pour" value={v} defaultChecked={i === 0} className="h-4 w-4 accent-navy" /> {l}</label>
            ))}
          </div>
        </fieldset>
      </div>

      <div>
        <label htmlFor={`${id}-m`} className="label">{b.need}{req}</label>
        <textarea id={`${id}-m`} name="message" required rows={3} aria-describedby={`${id}-mh`} className="field resize-y" maxLength={1500} />
        <p id={`${id}-mh`} className="mt-1.5 text-sm text-muted">{b.needHelp}</p>
      </div>

      <fieldset>
        <legend className="label">{b.docsLegend}</legend>
        <div className="flex flex-wrap gap-2">
          {b.docs.map(([v, l], i) => (
            <label key={v} className={`${pill} sm:flex-none sm:px-5`}><input type="radio" name="rdv_documents" value={v} defaultChecked={i === 1} className="h-4 w-4 accent-navy" /> {l}</label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-d`} className="label">{b.day}</label>
          <input id={`${id}-d`} name="jour_souhaite" type="date" min={minDay} onChange={checkDay} aria-describedby={`${id}-wn`} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-t`} className="label">{b.part}</label>
          <select id={`${id}-t`} name="moment_souhaite" defaultValue="" className="field">
            {b.parts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <p id={`${id}-wn`} className="text-sm text-muted sm:col-span-2">{b.wishNote}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-n`} className="label">{t.name}{req}</label>
          <input id={`${id}-n`} name="nom" required autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-e`} className="label">{t.email}{req}</label>
          <input id={`${id}-e`} name="courriel" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-p`} className="label">{t.phone}</label>
          <input id={`${id}-p`} name="telephone" type="tel" autoComplete="tel" className="field" />
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
        <input type="checkbox" name="consentement" value="oui" required className="mt-1 h-5 w-5 shrink-0 accent-navy" />
        <span>
          {t.consent} <Link href={href("privacy", lang)} className="font-medium text-navy underline underline-offset-4">{t.privacyLink}</Link>.{req}
        </span>
      </label>
      <button type="submit" disabled={status === "sending"} className="btn-primary w-full sm:w-auto">
        {status === "sending" ? t.sending : b.submit}
      </button>
      <StatusMsg status={status} lang={lang} />
    </form>
  );
}
