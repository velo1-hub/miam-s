"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { isRdvConfirmed, setRdvConfirmed } from "@/lib/rdv";
import { fmtDate } from "../shared";
import { MODE_LABEL, confirmMail, isPastReq, leadReq, reqMode, reqWhen, type OpenCalendar } from "./agenda";
import { Avatar, LEAD_FILTERS, LEAD_STATUS, SOURCE, SavedAt, chip, empty, isOpenLead, leadMatches, link, mailQuery, mailto, newId, panel, pill, smallBtn, telto, type Lead, type PatchLead } from "./common";

/** Refus d'un prospect : on fait confirmer, puis le message propose « Annuler » pendant quelques secondes. */
export function refuseLead(l: Lead, patch: PatchLead) {
  if (!window.confirm(`Refuser le prospect ${l.name} ?\nIl sera classé dans « Refusés ou fermés ». Rien n'est envoyé à cette personne.`)) return;
  const prev = l.status;
  patch(l.id, { status: "ferme" }, { ok: `${l.name} : prospect refusé.`, undo: () => { patch(l.id, { status: prev }, { ok: "Prospect rétabli." }); } });
}
/* ───────────── Demandes ───────────── */
export function LeadForm({ onAdd, onDone }: { onAdd: (l: Lead) => Promise<boolean>; onDone: () => void }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (!v("email") && !v("phone")) { setErr("Indiquez un courriel ou un téléphone."); return; }
    setErr(""); setBusy(true);
    const ok = await onAdd({ id: newId(), created_at: new Date().toISOString(), source: "telephone", lang: "fr", name: v("name"), email: v("email").toLowerCase() || null, phone: v("phone") || null, audience: v("audience"), topic: v("topic") || null, message: v("message"), status: "nouveau", notes: "" });
    setBusy(false);
    if (ok) onDone();
  };
  return (
    <form onSubmit={submit} className={`${panel} mb-4 space-y-4`}>
      <h2 className="font-display text-xl font-semibold text-navy">Nouveau prospect (appel, visite, référence)</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label htmlFor="nl-name" className="label">Nom</label><input id="nl-name" name="name" required maxLength={120} className="field" /></div>
        <div><label htmlFor="nl-email" className="label">Courriel</label><input id="nl-email" name="email" type="email" maxLength={200} className="field" /></div>
        <div><label htmlFor="nl-phone" className="label">Téléphone</label><input id="nl-phone" name="phone" type="tel" maxLength={40} className="field" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <div><label htmlFor="nl-aud" className="label">Pour</label><select id="nl-aud" name="audience" className="field"><option value="moi">Particulier</option><option value="entreprise">Entreprise</option></select></div>
        <div><label htmlFor="nl-topic" className="label">Sujet</label><input id="nl-topic" name="topic" maxLength={120} className="field" /></div>
      </div>
      <div><label htmlFor="nl-msg" className="label">Besoin</label><textarea id="nl-msg" name="message" rows={3} maxLength={4000} className="field resize-y" /></div>
      <button type="submit" disabled={busy} className="btn-primary min-h-11">{busy ? "Enregistrement…" : "Enregistrer"}</button>
      <p role="alert" className={err ? "rounded-xl bg-[#fff4e5] px-3 py-2 text-sm text-[#6b3d00]" : "sr-only"}>{err}</p>
    </form>
  );
}

export function LeadCard({ l, focused, patch, onCreateDossier, onCalendar }: { l: Lead; focused: boolean; patch: PatchLead; onCreateDossier: (l: Lead) => void; onCalendar: OpenCalendar }) {
  const [saved, setSaved] = useState<Date | null>(null);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => { if (focused) { ref.current?.scrollIntoView({ block: "center" }); ref.current?.focus(); } }, [focused]);
  const setStatus = (status: string) => {
    const prev = l.status;
    patch(l.id, { status }, { ok: `${l.name} : ${LEAD_STATUS[status] ?? status}`, undo: () => { patch(l.id, { status: prev }, { ok: "Statut rétabli." }); } });
  };
  const addEmail = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = String(new FormData(e.currentTarget).get("email") ?? "").trim().toLowerCase();
    if (v) patch(l.id, { email: v }, { ok: "Courriel ajouté." });
  };
  const open = isOpenLead(l);
  // Demande de rendez-vous faite sur le site : le jour et l'heure choisis sont dans le message.
  const rdv = leadReq(l);
  const past = rdv ? isPastReq(rdv) : false;
  const mail = rdv && l.email ? confirmMail(l, rdv) : null;
  const mode = rdv ? reqMode(rdv) : null;
  const confirmed = rdv ? isRdvConfirmed(l.notes, rdv) : false;
  const setConfirmed = (on: boolean) => { if (rdv) void patch(l.id, { notes: setRdvConfirmed(l.notes, rdv, on) }, { ok: on ? `Rendez-vous de ${l.name} noté comme confirmé. Il apparaît ainsi au calendrier.` : "Confirmation retirée.", undo: () => { void patch(l.id, { notes: l.notes }, { ok: "Notes rétablies." }); } }); };
  const who = l.audience === "entreprise" ? "Entreprise" : l.audience === "moi" ? "Particulier" : null;
  return (
    <li ref={ref} tabIndex={-1} className={`${panel} ${focused ? "border-navy ring-2 ring-navy" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={l.name} className="h-11 w-11 text-sm" />
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-ink">{l.name}</h2>
            <p className="mt-0.5 text-sm text-muted">Reçu le {fmtDate(l.created_at, "fr", true)} · {l.lang.toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`st-${l.id}`}>Statut du prospect {l.name}</label>
          <select id={`st-${l.id}`} value={l.status} onChange={(e) => setStatus(e.target.value)} className="field min-h-11 w-auto py-1.5 text-sm">
            {Object.entries(LEAD_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap gap-1.5">
        {who && <span className={`${pill} bg-[#eef0f6] text-ink`}>{who}</span>}
        <span className={`${pill} ${l.source === "clara" ? "bg-sky-100 text-navy" : "bg-[#eef0f6] text-ink"}`}>Source : {SOURCE[l.source] ?? l.source}</span>
        {l.topic && <span className={`${pill} bg-sky-100 text-navy`}>{l.topic}</span>}
      </p>
      {rdv && (
        <div data-rdv={rdv.day} data-confirmed={confirmed || undefined} className={`mt-4 rounded-xl border px-3.5 py-3 ${past ? "border-line bg-[#f4f5fa]" : confirmed ? "border-[#2e7d46] bg-[#eef8f1]" : "border-[#b45309] bg-[#fff4e5]"}`}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink">
            <span className="pf-eyebrow">Rendez-vous demandé sur le site</span>
            {past ? <span className={`${pill} bg-[#eef0f6] text-ink`}>Date passée</span> : confirmed ? <span className={`${pill} bg-white text-[#174326]`}>Confirmé par le cabinet</span> : open && <span className={`${pill} bg-white text-[#6b3d00]`}>À confirmer</span>}
          </p>
          <p className="mt-1 font-display text-lg font-semibold text-ink first-letter:uppercase">{reqWhen(rdv)}{rdv.min !== null && <span className="font-sans text-sm font-normal text-ink/80"> · 30 minutes</span>}</p>
          <p className="mt-0.5 text-sm text-ink/80">{[rdv.type, mode && MODE_LABEL[mode], rdv.docs && rdv.docs[0].toUpperCase() + rdv.docs.slice(1)].filter(Boolean).join(" · ")}</p>
          {open && (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => onCalendar(rdv.day)} className={smallBtn}>Voir ce jour dans le calendrier</button>
                {mail && !past && <a href={mailto(l.email!, mailQuery(mail.subject, mail.body))} className={smallBtn}>Préparer le courriel de confirmation</a>}
                {!past && (confirmed ? <button type="button" onClick={() => setConfirmed(false)} className={smallBtn}>Retirer la confirmation</button> : <button type="button" onClick={() => setConfirmed(true)} className={smallBtn}>Noter comme confirmé</button>)}
              </div>
              <p className="mt-2 text-xs text-ink/80">{past ? "Cette date est passée : proposez un autre moment à cette personne." : confirmed ? "Noté comme confirmé dans les notes internes : la plage apparaît comme prise au calendrier du cabinet. Le site, lui, ne bloque pas cette plage pour les autres visiteurs." : "Rien n'est confirmé tant que vous ne l'avez pas fait. Vérifiez d'abord le calendrier : le site ne bloque pas les plages déjà prises. Une fois la personne avisée, notez le rendez-vous comme confirmé : pas besoin d'ouvrir un dossier pour une première rencontre."}{mail && !past && !confirmed && " Le courriel s'ouvre dans votre messagerie, dans la langue du prospect ; vous le relisez et l'envoyez vous-même."}</p>
            </>
          )}
        </div>
      )}
      <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div>
          <dt className="pf-eyebrow">Besoin</dt>
          <dd className="mt-1 leading-relaxed whitespace-pre-line text-ink">{(rdv ? rdv.body : l.message) || l.topic || "Aucun détail fourni."}</dd>
        </div>
        <div>
          <dt className="pf-eyebrow">Contact</dt>
          <dd className="mt-1 flex flex-col items-start gap-1 text-sm">
            {l.email && <a href={mailto(l.email)} className={`${link} break-all`}>{l.email}</a>}
            {l.phone && <a href={telto(l.phone)} className={link}>{l.phone}</a>}
            {!l.email && !l.phone && <span className="text-muted">Aucune coordonnée.</span>}
          </dd>
        </div>
      </dl>
      <label htmlFor={`n-${l.id}`} className="label mt-4">Notes internes</label>
      <textarea key={l.notes} id={`n-${l.id}`} defaultValue={l.notes} rows={2} maxLength={4000} className="field resize-y" onBlur={async (e) => { if (e.target.value !== l.notes && (await patch(l.id, { notes: e.target.value }))) setSaved(new Date()); }} />
      <SavedAt at={saved} />
      {!l.email && open && (
        <form onSubmit={addEmail} className="mb-3 flex flex-wrap items-end gap-2">
          <div className="min-w-0 flex-1 sm:max-w-xs">
            <label htmlFor={`em-${l.id}`} className="label">Courriel du client</label>
            <input id={`em-${l.id}`} name="email" type="email" required maxLength={200} autoCapitalize="none" className="field min-h-11 py-2" />
          </div>
          <button type="submit" className={smallBtn}>Ajouter le courriel</button>
        </form>
      )}
      {open ? (
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <button type="button" onClick={() => refuseLead(l, patch)} className="btn-secondary min-h-11 px-5 py-2 text-sm !text-[#a3261f]">Refuser</button>
          <button type="button" disabled={!l.email} aria-describedby={l.email ? undefined : `emh-${l.id}`} onClick={() => onCreateDossier(l)} className="btn-primary min-h-11 px-5 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60">Accepter</button>
          <p id={`emh-${l.id}`} className="basis-full text-sm text-muted">{l.email ? `Accepter ouvre la création du dossier : vous relisez le courriel avant de confirmer.${rdv && !past ? " Si cette personne devient cliente, la demande reste affichée dans le calendrier, où vous réservez la plage pour son dossier." : ""}` : "Ajoutez un courriel pour accepter ce prospect et ouvrir son dossier."}</p>
        </div>
      ) : (
        <p className="mt-2 border-t border-line pt-4 text-sm text-muted">{l.status === "client" ? "Prospect accepté : son dossier est ouvert." : "Prospect refusé ou fermé. Changez son statut pour le rouvrir."}</p>
      )}
    </li>
  );
}

export function Leads({ leads, filter, setFilter, focusId, patch, onAdd, onCreateDossier, onCalendar }: {
  leads: Lead[]; filter: string; setFilter: (f: string) => void; focusId: string | null; patch: PatchLead; onAdd: (l: Lead) => Promise<boolean>; onCreateDossier: (l: Lead) => void; onCalendar: OpenCalendar;
}) {
  const [adding, setAdding] = useState(false);
  const shown = leads.filter((l) => leadMatches(l, filter) || l.id === focusId);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {LEAD_FILTERS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} className={chip}>{l} ({leads.filter((x) => leadMatches(x, k)).length})</button>
        ))}
        <button type="button" onClick={() => setAdding((a) => !a)} className={`${adding ? "btn-secondary" : "btn-primary"} ml-auto min-h-11 px-4 py-2 text-sm`}>{adding ? "Fermer le formulaire" : "Ajouter un prospect"}</button>
      </div>
      {adding && <LeadForm onAdd={onAdd} onDone={() => setAdding(false)} />}
      {shown.length === 0 ? <p className={empty}>Aucun prospect dans cette vue.</p> : (
        <ul className="space-y-4">
          {shown.map((l) => <LeadCard key={l.id} l={l} focused={l.id === focusId} patch={patch} onCreateDossier={onCreateDossier} onCalendar={onCalendar} />)}
        </ul>
      )}
    </div>
  );
}
