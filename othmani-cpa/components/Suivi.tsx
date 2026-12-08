"use client";
import { useEffect, useRef, useState } from "react";
import { site, type Lang } from "@/lib/site";
import { LogoMark } from "./Logo";

/**
 * Page de suivi d'un dossier, ouverte par un lien secret envoyé par le cabinet (aucune connexion).
 * Le jeton est dans le fragment de l'adresse (#…) : il n'est jamais envoyé au serveur du site.
 * La page ne montre que l'avancement : aucune note, aucun fichier.
 */
type Suivi = {
  client_name: string; title: string; kind: string; tax_year: number | null; status: string; next_step: string; due_date: string | null; updated_at: string;
  requests: { label: string; received: boolean }[];
  documents: { name: string; at: string; from: "client" | "cabinet" }[];
};

const STEPS = ["ouvert", "documents_attendus", "en_preparation", "en_revision", "a_signer", "transmis"] as const;
const LABEL: Record<string, { fr: string; en: string; frD: string; enD: string }> = {
  ouvert: { fr: "Dossier ouvert", en: "File opened", frD: "Votre dossier est ouvert au cabinet.", enD: "Your file is open at the firm." },
  documents_attendus: { fr: "Documents attendus", en: "Waiting for documents", frD: "Nous attendons vos documents pour commencer.", enD: "We are waiting for your documents to get started." },
  en_preparation: { fr: "En préparation", en: "In preparation", frD: "Nous préparons votre dossier.", enD: "We are preparing your file." },
  en_revision: { fr: "Révision par un CPA", en: "CPA review", frD: "Un CPA révise le travail avant de vous le présenter.", enD: "A CPA is reviewing the work before presenting it to you." },
  a_signer: { fr: "À signer", en: "Ready to sign", frD: "Votre dossier est prêt : il reste votre signature.", enD: "Your file is ready: only your signature is missing." },
  transmis: { fr: "Transmis", en: "Filed", frD: "Votre dossier a été transmis.", enD: "Your file has been filed." },
  ferme: { fr: "Dossier fermé", en: "File closed", frD: "Ce dossier est terminé et fermé.", enD: "This file is complete and closed." },
};
const KIND: Record<string, { fr: string; en: string }> = {
  impot_particulier: { fr: "Impôts personnels", en: "Personal taxes" }, travailleur_autonome: { fr: "Travailleur autonome", en: "Self-employed" },
  impot_societe: { fr: "Impôts de société", en: "Corporate taxes" }, taxes: { fr: "TPS / TVQ", en: "GST / QST" },
  etats_financiers: { fr: "États financiers", en: "Financial statements" }, tenue_de_livres: { fr: "Tenue de livres", en: "Bookkeeping" },
  lettre_fisc: { fr: "Lettre du fisc", en: "Tax letter" }, autre: { fr: "Autre mandat", en: "Other engagement" },
};
const date = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "fr" ? "fr-CA" : "en-CA", { day: "numeric", month: "long", year: "numeric", timeZone: iso.length === 10 ? "UTC" : "America/Montreal" }).format(new Date(iso));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function SuiviPage({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  const [state, setState] = useState<"loading" | "missing" | "error" | Suivi>("loading");
  const [hash, setHash] = useState("");
  const retry = useRef<() => void>(() => {});

  useEffect(() => {
    let turn = 0;
    const run = async () => {
      const mine = ++turn;
      const token = window.location.hash.replace(/^#/, "");
      setHash(window.location.hash);
      if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !url || !key) return setState("missing");
      setState("loading");
      // Appel direct, comme visiteur anonyme, avec un délai maximal : la page ne reste jamais bloquée.
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), 12000);
      let next: "missing" | "error" | Suivi = "error";
      try {
        const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/dossier_suivi`, {
          method: "POST", cache: "no-store", signal: stop.signal,
          headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ p_token: token }),
        });
        if (res.ok) {
          const data = (await res.json()) as Suivi | null;
          next = data && typeof data === "object" && typeof data.status === "string" ? { ...data, requests: data.requests ?? [], documents: data.documents ?? [] } : "missing";
        }
      } catch { /* réseau coupé ou délai dépassé : message d'erreur avec bouton Réessayer */ }
      clearTimeout(timer);
      if (mine === turn) setState(next);
    };
    retry.current = run;
    run();
    window.addEventListener("hashchange", run);
    return () => { turn = -1; window.removeEventListener("hashchange", run); };
  }, []);

  const other = fr ? `/en/file-status/${hash}` : `/suivi/${hash}`;
  return (
    <div className="suivi relative min-h-screen overflow-hidden bg-[#0b0c24] text-white">
      {/* Décor : halo et quadrillage discrets, purement visuels. */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60rem 32rem at 50% -8rem, rgba(86,191,220,.28), transparent 65%), radial-gradient(40rem 26rem at 100% 40%, rgba(74,76,170,.22), transparent 70%)" }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "44px 44px", maskImage: "linear-gradient(#000, transparent 70%)", WebkitMaskImage: "linear-gradient(#000, transparent 70%)" }} />
      <header className="relative border-b border-white/10 bg-white/[.03] backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-3.5">
          <a href={fr ? "/" : "/en/"} aria-label="Othmani CPA" className="flex items-center gap-3"><LogoMark className="h-8 w-auto" light /><span className="text-sm font-semibold tracking-wide text-white/90">Othmani CPA</span></a>
          <a href={other} className="rounded-full border border-white/20 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-white/10">{fr ? "English" : "Français"}</a>
        </div>
      </header>
      <main className="relative mx-auto w-full max-w-3xl px-4 py-6 sm:px-5 sm:py-10">
        {state === "loading" && (
          <div role="status" className="flex flex-col gap-4">
            <span className="sr-only">{fr ? "Chargement de votre suivi…" : "Loading your file status…"}</span>
            {[44, 64, 40].map((h) => <div key={h} aria-hidden className="animate-pulse rounded-3xl border border-white/10 bg-white/[.05] motion-reduce:animate-none" style={{ height: `${h * 4}px` }} />)}
          </div>
        )}
        {(state === "missing" || state === "error") && (
          <section className={GLASS}>
            <H as="h1" className="text-2xl">{state === "error" ? (fr ? "Le suivi ne peut pas être affiché pour l'instant" : "The status cannot be shown right now") : fr ? "Ce lien de suivi n'est plus valide" : "This status link is no longer valid"}</H>
            <p className="mt-3 leading-relaxed text-white/75">
              {state === "error"
                ? fr ? "Réessayez dans quelques minutes. Si le problème continue, communiquez avec le cabinet." : "Please try again in a few minutes. If the problem continues, contact the firm."
                : fr ? "Le lien est incomplet, ou le cabinet l'a remplacé. Demandez-nous un nouveau lien : nous vous le renverrons." : "The link is incomplete, or the firm has replaced it. Ask us for a new link and we will send it to you."}
            </p>
            {state === "error" && <p className="mt-5"><button type="button" onClick={() => retry.current()} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 font-semibold text-[#14153a] hover:bg-white/90 sm:w-auto">{fr ? "Réessayer" : "Try again"}</button></p>}
            <Contact fr={fr} />
          </section>
        )}
        {typeof state === "object" && <View s={state} lang={lang} />}
        <p className="mt-8 text-center text-xs text-white/45">Othmani CPA Inc. · {site.phone.display}</p>
      </main>
    </div>
  );
}

const GLASS = "rounded-3xl border border-white/10 bg-white/[.06] p-5 shadow-[0_20px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-md sm:p-7";
const SKY = "#56bfdc";
/** Titres en blanc : la feuille de style du site colore les titres en marine par défaut. */
function H({ as: Tag = "h2", className = "", children }: { as?: "h1" | "h2" | "h3"; className?: string; children: React.ReactNode }) {
  return <Tag className={`font-display font-semibold ${className}`} style={{ color: "#fff" }}>{children}</Tag>;
}
const LABEL_CLS = "text-[11px] font-semibold tracking-[.14em] text-white/55 uppercase";

function Contact({ fr }: { fr: boolean }) {
  return (
    <p className="mt-5 grid gap-3 sm:flex sm:flex-wrap">
      <a className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#56bfdc] px-6 font-semibold text-[#14153a] shadow-[0_10px_30px_-10px_rgba(86,191,220,.9)] hover:bg-[#6fcce5]" href={`tel:${site.phone.tel}`}>{fr ? "Appeler le" : "Call"} {site.phone.display}</a>
      <a className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-6 font-semibold text-white hover:bg-white/10" href={`mailto:${site.email}`}>{fr ? "Écrire au cabinet" : "Email the firm"}</a>
    </p>
  );
}

function View({ s, lang }: { s: Suivi; lang: Lang }) {
  const fr = lang === "fr";
  const closed = s.status === "ferme";
  const at = closed ? STEPS.length : Math.max(0, STEPS.indexOf(s.status as (typeof STEPS)[number]));
  const l = LABEL[s.status] ?? LABEL.ouvert;
  const waiting = s.requests.filter((r) => !r.received);
  const got = s.requests.filter((r) => r.received);
  // Avancement : l'étape en cours compte ; « Transmis » ou fermé = terminé.
  const stepNo = Math.min(at + 1, STEPS.length);
  const pct = closed || s.status === "transmis" ? 100 : Math.round((stepNo / STEPS.length) * 100);
  const R = 52, C = 2 * Math.PI * R;
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className={`${GLASS} relative overflow-hidden`}>
        <div aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${SKY}, transparent)` }} />
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="relative h-[108px] w-[108px] flex-none sm:h-32 sm:w-32" role="img" aria-label={fr ? `Avancement : ${pct} %` : `Progress: ${pct}%`}>
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="8" />
              <circle cx="60" cy="60" r={R} fill="none" stroke={SKY} strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} style={{ filter: "drop-shadow(0 0 6px rgba(86,191,220,.8))" }} />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-semibold sm:text-3xl">{pct}<span className="text-base text-white/60"> %</span></span>
              <span className="text-[11px] text-white/60">{fr ? `Étape ${stepNo} / ${STEPS.length}` : `Step ${stepNo} / ${STEPS.length}`}</span>
            </span>
          </div>
          <div className="min-w-0">
            <p className={LABEL_CLS} style={{ color: SKY }}>{fr ? "Suivi de votre dossier" : "Your file status"}</p>
            <H as="h1" className="mt-1.5 text-xl leading-snug break-words sm:text-3xl">{s.title}</H>
            <p className="mt-1 text-sm text-white/70">{s.client_name}</p>
            <p className="text-sm text-white/55">{(KIND[s.kind] ?? KIND.autre)[lang]}{s.tax_year ? ` · ${s.tax_year}` : ""}</p>
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
          <p className="inline-flex items-center gap-2.5 font-semibold">
            <span className="relative flex h-2.5 w-2.5">
              {!closed && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#56bfdc] opacity-70 motion-reduce:hidden" />}
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#56bfdc]" />
            </span>
            {l[lang]}
          </p>
          <p className="mt-1.5 leading-relaxed text-white/80">{fr ? l.frD : l.enD}</p>
        </div>
      </section>

      {(s.next_step || s.due_date) && (
        <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {s.next_step && <section className={`${GLASS} ${s.due_date && !closed ? "sm:col-span-2" : "sm:col-span-3"}`}><p className={LABEL_CLS}>{fr ? "Prochaine étape" : "Next step"}</p><p className="mt-2 leading-relaxed">{s.next_step}</p></section>}
          {s.due_date && !closed && <section className={`${GLASS} ${s.next_step ? "" : "sm:col-span-3"}`}><p className={LABEL_CLS}>{fr ? "Échéance" : "Deadline"}</p><p className="mt-2 font-display text-lg font-semibold">{date(s.due_date, lang)}</p></section>}
        </div>
      )}

      <section className={GLASS}>
        <H className="text-lg">{fr ? "Étapes" : "Steps"}</H>
        <ol className="mt-5 flex flex-col">
          {STEPS.map((k, i) => {
            const done = i < at, now = i === at;
            return (
              <li key={k} className="flex gap-4" aria-current={now ? "step" : undefined}>
                <span className="flex flex-col items-center">
                  <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[#56bfdc] text-[#14153a]" : now ? "border-2 border-[#56bfdc] bg-[#56bfdc]/15 text-white shadow-[0_0_18px_rgba(86,191,220,.75)]" : "border border-white/20 text-white/45"}`}>{done ? "✓" : i + 1}</span>
                  {i < STEPS.length - 1 && <span className={`my-1 w-0.5 flex-1 rounded ${done ? "bg-[#56bfdc]" : "bg-white/12"}`} style={{ minHeight: "18px" }} />}
                </span>
                <span className={`pt-1 pb-4 ${now ? "font-semibold text-white" : done ? "text-white/85" : "text-white/45"}`}>
                  {LABEL[k][lang]}
                  {now && <span className="ml-2 rounded-full bg-[#56bfdc]/20 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#8fdcf0]">{fr ? "En cours" : "Current"}</span>}
                  <span className="sr-only">{done ? (fr ? " (terminée)" : " (done)") : !now ? (fr ? " (à venir)" : " (upcoming)") : ""}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="border-t border-white/10 pt-4 text-sm text-white/55">{fr ? "Dernière mise à jour :" : "Last update:"} {date(s.updated_at, lang)}</p>
      </section>

      <section className={GLASS}>
        <div className="flex items-baseline justify-between gap-3">
          <H className="text-lg">Documents</H>
          {s.requests.length > 0 && <p className="text-sm text-white/65">{fr ? `${got.length} sur ${s.requests.length} reçus` : `${got.length} of ${s.requests.length} received`}</p>}
        </div>
        {s.requests.length > 0 && <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full" style={{ width: `${(got.length / s.requests.length) * 100}%`, background: `linear-gradient(90deg, #4a4caa, ${SKY})`, boxShadow: "0 0 12px rgba(86,191,220,.7)" }} /></div>}
        {s.requests.length === 0 && s.documents.length === 0 && <p className="mt-3 text-sm text-white/65">{fr ? "Aucun document à suivre pour l'instant." : "No documents to track yet."}</p>}
        {waiting.length > 0 && (
          <>
            <H as="h3" className="mt-5 text-sm"><span className="text-[#f5c96b]">{fr ? `À nous fournir (${waiting.length})` : `Still needed (${waiting.length})`}</span></H>
            <ul className="mt-2 flex flex-col gap-2">{waiting.map((r, i) => <li key={i} className="flex items-start gap-3 rounded-2xl border border-dashed border-[#f5c96b]/60 bg-[#f5c96b]/10 px-4 py-3"><span aria-hidden className="mt-0.5 h-4 w-4 flex-none rounded border border-[#f5c96b]" />{r.label}</li>)}</ul>
          </>
        )}
        {got.length > 0 && (
          <>
            <H as="h3" className="mt-5 text-sm">{fr ? `Reçus (${got.length})` : `Received (${got.length})`}</H>
            <ul className="mt-2 flex flex-col gap-2">{got.map((r, i) => <li key={i} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[.04] px-4 py-3 text-white/75"><span aria-hidden className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded bg-[#56bfdc] text-[10px] font-bold text-[#14153a]">✓</span>{r.label}</li>)}</ul>
          </>
        )}
        {s.documents.length > 0 && (
          <>
            <H as="h3" className="mt-5 text-sm">{fr ? `Fichiers au dossier (${s.documents.length})` : `Files on record (${s.documents.length})`}</H>
            <ul className="mt-1 divide-y divide-white/10">{s.documents.map((f, i) => <li key={i} className="py-3"><p className="font-medium break-words">{f.name}</p><p className="mt-0.5 text-xs text-white/55">{f.from === "client" ? (fr ? "Déposé par vous" : "Uploaded by you") : (fr ? "Ajouté par le cabinet" : "Added by the firm")} · {date(f.at, lang)}</p></li>)}</ul>
          </>
        )}
      </section>

      <section className={GLASS}>
        <H className="text-lg">{fr ? "Une question sur votre dossier ?" : "A question about your file?"}</H>
        <p className="mt-2 text-sm leading-relaxed text-white/65">{fr ? "Cette page montre seulement l'avancement : aucun document ne peut y être ouvert. Ce lien vous est personnel, ne le partagez pas." : "This page only shows progress: no document can be opened here. This link is personal, please do not share it."}</p>
        <Contact fr={fr} />
      </section>
    </div>
  );
}
