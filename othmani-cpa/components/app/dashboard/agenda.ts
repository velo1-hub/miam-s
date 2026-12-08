/**
 * Rendez-vous : la même logique sert au calendrier et à la carte « Rendez-vous » d'un dossier.
 * Un rendez-vous confirmé a une date et une heure (instant ISO, saisi à l'heure de Montréal), un responsable et une durée.
 */
import { supabase } from "@/lib/supabase";
import { site } from "@/lib/site";
import { RDV_MINUTES, isRdvConfirmed, parseRdv, type RdvFormat, type RdvRequest } from "@/lib/rdv";
import { OFFICE_HOURS, save, type Appointment, type Dossier } from "../shared";
import type { Lead } from "./common";
import { fmtMin, mtlISO, mtlParts, weekday } from "./caltime";

export const MODE_LABEL: Record<string, string> = { bureau: "Au bureau", telephone: "Par téléphone", video: "En visioconférence" };
export const MODES = ["bureau", "telephone", "video"] as const;
export const PART_LABEL: Record<string, string> = { matin: "le matin", apres_midi: "l'après-midi", indifferent: "peu importe le moment" };
/** Durées proposées, en minutes. La base accepte de 15 à 240 minutes. */
export const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240] as const;
export const durationOf = (a: Pick<Appointment, "duration_min">) => Math.min(240, Math.max(15, Math.round(Number(a.duration_min) || 30)));
export const OPEN_MIN = OFFICE_HOURS.open * 60;
export const CLOSE_MIN = OFFICE_HOURS.close * 60;
export const isOpenDay = (day: string) => (OFFICE_HOURS.days as readonly number[]).includes(weekday(day));
/** Vrai si la plage tient entièrement dans les heures d'ouverture du cabinet. */
export const inOfficeHours = (day: string, start: number, duration: number) => isOpenDay(day) && start >= OPEN_MIN && start + duration <= CLOSE_MIN;
export const OFF_HOURS_CONFIRM = "Hors des heures d'ouverture. Continuer ?";

const longDay = new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const fullDay = new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
/** « vendredi 20 novembre » ; avec l'année si `year`. */
export const dayText = (day: string, year = false) => (year ? fullDay : longDay).format(new Date(`${day}T00:00:00Z`));
/** « vendredi 20 novembre à 10 h » pour un instant enregistré. */
export const whenText = (iso: string) => { const p = mtlParts(iso); return `${dayText(p.day)} à ${fmtMin(p.min)}`; };

export type Booking = { day: string; min: number; assignee: string; duration: number; note: string };
/** Champs enregistrés quand le cabinet fixe un rendez-vous. Rien si la date ou l'heure ne sont pas valides. */
export function bookingPatch(b: Booking): Pick<Appointment, "status" | "confirmed_at" | "assignee" | "duration_min" | "staff_note"> | null {
  const at = Number.isFinite(b.min) ? mtlISO(b.day, b.min) : null;
  if (!at) return null;
  return { status: "confirme", confirmed_at: at, assignee: b.assignee.trim().slice(0, 200), duration_min: durationOf({ duration_min: b.duration }), staff_note: b.note.trim().slice(0, 300) };
}
/** Champs enregistrés quand un rendez-vous ou une demande est annulé. */
export const cancelPatch = (a: Appointment, note = ""): Partial<Appointment> => ({ status: "annule", confirmed_at: null, staff_note: note.trim().slice(0, 300) || a.staff_note });

export type SetAppointments = (f: (list: Appointment[]) => Appointment[]) => void;
/**
 * Modifie un rendez-vous : l'écran change tout de suite, revient en arrière si l'enregistrement échoue,
 * et « Annuler » rétablit tous les champs touchés (date, responsable, durée, note, état).
 */
export function patchAppointment(set: SetAppointments, a: Appointment, p: Partial<Appointment>, ok: string, undone?: string): Promise<boolean> {
  // Un rendez-vous chargé avant l'ajout du responsable et de la durée reprend les valeurs par défaut de la base.
  const blank: Partial<Record<keyof Appointment, unknown>> = { assignee: "", duration_min: 30, staff_note: "" };
  const back = Object.fromEntries(Object.keys(p).map((k) => [k, a[k as keyof Appointment] ?? blank[k as keyof Appointment] ?? null])) as Partial<Appointment>;
  const apply = (v: Partial<Appointment>) => set((l) => l.map((x) => (x.id === a.id ? { ...x, ...v } : x)));
  apply(p);
  return save(supabase().from("appointment_requests").update(p).eq("id", a.id), { ok, undo: undone ? () => { void patchAppointment(set, { ...a, ...p }, back, undone); } : undefined, rollback: () => apply(back) });
}
/** Crée un rendez-vous confirmé sans demande du client. « Annuler » le retire. */
export function addAppointment(set: SetAppointments, row: Appointment, ok: string): Promise<boolean> {
  const drop = () => set((l) => l.filter((x) => x.id !== row.id));
  set((l) => [...l, row]);
  const { created_at: _local, ...payload } = row;
  void _local;
  return save(supabase().from("appointment_requests").insert(payload), {
    ok, rollback: drop,
    undo: () => { drop(); void save(supabase().from("appointment_requests").delete().eq("id", row.id), { ok: "Rendez-vous retiré.", rollback: () => set((l) => [...l, row]) }); },
  });
}

/** État du calendrier, gardé par le tableau de bord : on retrouve le même jour en revenant d'un dossier. */
export type CalUi = { view: "mois" | "jour"; day: string; request: string | null };
export type OpenCalendar = (day: string, requestId?: string | null) => void;

/* ───────────── Demandes de rendez-vous faites sur le site ───────────── */
/**
 * Une demande faite sur le site arrive comme un prospect : le jour et l'heure choisis sont dans son message.
 * Elle n'est jamais confirmée d'office : le cabinet vérifie son calendrier, puis confirme lui-même.
 * `dossier` : dossier ouvert à partir de ce prospect, quand il a été accepté.
 */
export type WebReq = { l: Lead; r: RdvRequest; past: boolean; dossier: Dossier | null; /** Confirmée par le cabinet pour un prospect sans dossier (ligne dans ses notes). */ confirmed: boolean };
const FORMAT_MODE: Record<RdvFormat, Appointment["mode"]> = { personne: "bureau", telephone: "telephone", visio: "video" };
export const reqMode = (r: RdvRequest): Appointment["mode"] | null => (r.format ? FORMAT_MODE[r.format] : null);
/** Fin de la plage demandée, en minutes ; sans heure précise, la demande couvre le matin, l'après-midi ou la journée. */
export const reqSpan = (r: RdvRequest): { start: number; end: number } =>
  r.min !== null ? { start: r.min, end: r.min + RDV_MINUTES } : r.part === "matin" ? { start: OPEN_MIN, end: 12 * 60 } : r.part === "apres_midi" ? { start: 12 * 60, end: CLOSE_MIN } : { start: OPEN_MIN, end: CLOSE_MIN };
/** « 10 h 30 », « le matin » ou « heure à convenir ». */
export const reqTime = (r: RdvRequest) => (r.min !== null ? fmtMin(r.min) : r.part && r.part !== "indifferent" ? PART_LABEL[r.part] : "heure à convenir");
/** « mardi 12 janvier à 10 h 30 ». */
export const reqWhen = (r: RdvRequest) => `${dayText(r.day)}${r.min !== null ? ` à ${fmtMin(r.min)}` : r.part && r.part !== "indifferent" ? `, ${PART_LABEL[r.part]}` : ""}`;
export const isPastReq = (r: RdvRequest) => { const now = mtlParts(Date.now()); return r.day < now.day || (r.day === now.day && r.min !== null && r.min < now.min); };
/** Demande de rendez-vous d'un prospect, s'il en a fait une sur le site. */
export const leadReq = (l: Lead): RdvRequest | null => parseRdv(l.message);
/**
 * Demandes du site encore à traiter, la plus proche d'abord : celles des prospects ouverts, et celles des prospects
 * acceptés dont le dossier n'a encore aucun rendez-vous (`booked` : dossiers qui en ont déjà un, confirmé ou demandé).
 */
export function webRequests(leads: Lead[], dossiers: Dossier[], booked: ReadonlySet<string> | null): WebReq[] {
  const byLead = new Map<string, Dossier>();
  for (const d of dossiers) if (d.lead_id && d.status !== "ferme") byLead.set(d.lead_id, d);
  const out: WebReq[] = [];
  for (const l of leads) {
    if (l.status === "ferme") continue;
    const r = leadReq(l);
    if (!r) continue;
    const dossier = byLead.get(l.id) ?? null;
    const past = isPastReq(r);
    if (l.status === "client") {
      // Prospect accepté : la demande reste visible tant que son dossier n'a pas de rendez-vous et que la date n'est pas passée.
      if (!dossier || !booked || booked.has(dossier.id) || past) continue;
    }
    const confirmed = l.status !== "client" && isRdvConfirmed(l.notes, r);
    // Une rencontre confirmée et passée n'a plus rien à faire au calendrier.
    if (confirmed && past) continue;
    out.push({ l, r, past, dossier, confirmed });
  }
  return out.sort((a, b) => a.r.day.localeCompare(b.r.day) || (a.r.min ?? 0) - (b.r.min ?? 0) || a.l.id.localeCompare(b.l.id));
}

const enDay = new Intl.DateTimeFormat("en-CA", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
const enTime = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, "0")} ${min < 720 ? "a.m." : "p.m."}`;
/**
 * Courriel de confirmation préparé pour la messagerie du cabinet (lien mailto), dans la langue du prospect.
 * Rien n'est envoyé d'ici : la personne du cabinet relit le texte, puis l'envoie elle-même.
 */
export function confirmMail(l: Lead, r: RdvRequest): { subject: string; body: string } | null {
  if (r.min === null) return null;
  const en = l.lang === "en";
  const mode = reqMode(r) ?? "bureau";
  const where = en
    ? { bureau: `at our office, ${site.address.streetEn}, ${site.address.city}`, telephone: `by phone: we will call you${l.phone ? ` at ${l.phone}` : ""}`, video: "by video call: we will send you the link beforehand" }[mode]
    : { bureau: `à nos bureaux, ${site.address.street}, ${site.address.city}`, telephone: `par téléphone : nous vous appellerons${l.phone ? ` au ${l.phone}` : ""}`, video: "en visioconférence : nous vous enverrons le lien avant la rencontre" }[mode];
  return en
    ? { subject: `Your appointment with ${site.name}`, body: `Hello ${l.name},\n\nWe are pleased to confirm your appointment on ${enDay.format(new Date(`${r.day}T00:00:00Z`))} at ${enTime(r.min)} (30 minutes, Montréal time), ${where}.\n\nIf you can no longer make it, please reply to this email or call us at ${site.phone.display}.\n\n${site.name}` }
    : { subject: `Votre rendez-vous chez ${site.name}`, body: `Bonjour ${l.name},\n\nNous avons le plaisir de confirmer votre rendez-vous du ${dayText(r.day)} à ${fmtMin(r.min)} (30 minutes, heure de Montréal), ${where}.\n\nEn cas d'empêchement, répondez à ce courriel ou appelez-nous au ${site.phone.display}.\n\n${site.name}` };
}
