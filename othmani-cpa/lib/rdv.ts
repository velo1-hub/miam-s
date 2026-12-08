/**
 * Demande de rendez-vous faite sur le site : elle voyage dans le message du prospect, entre crochets.
 * Ce module écrit ces mentions (réception du formulaire) et les relit (tableau de bord), pour que les deux
 * côtés restent d'accord. Le libellé ne doit pas changer : des demandes déjà reçues l'utilisent.
 * Rien ici ne confirme un rendez-vous : c'est toujours le cabinet qui confirme.
 */
export const RDV_TYPES = { consultation: "Consultation initiale (30 min)", declaration: "Rencontre pour la déclaration de revenus", suivi: "Suivi d'entreprise" } as const;
export const RDV_FORMATS = { personne: "en personne", telephone: "au téléphone", visio: "en visioconférence" } as const;
export const RDV_DOCS = { oui: "documents prêts", partie: "documents prêts en partie", non: "documents pas encore prêts" } as const;
export type RdvFormat = keyof typeof RDV_FORMATS;
export type RdvPart = "matin" | "apres_midi" | "indifferent";
const PARTS: Record<RdvPart, string> = { matin: "le matin", apres_midi: "l'après-midi", indifferent: "peu importe le moment" };

/** Première heure et dernière heure de début proposées en ligne, en minutes ; plages de 30 minutes. */
export const RDV_FIRST = 9 * 60;
export const RDV_LAST = 16 * 60 + 30;
export const RDV_MINUTES = 30;

const isDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00Z`));
const hourText = (min: number) => `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, "0")}` : ""}`;

/** Jour d'aujourd'hui à Montréal (AAAA-MM-JJ). */
export const mtlToday = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montreal" }).format(now);
/**
 * Plage acceptée pour une demande en ligne : un jour de semaine à venir (pas le jour même),
 * début entre 9 h et 16 h 30, à l'heure ou à la demie. Renvoie la raison du refus, ou rien si tout va bien.
 */
export function slotProblem(day: string, min: number, now = new Date()): "jour" | "passe" | "weekend" | "heure" | null {
  if (!isDay(day)) return "jour";
  if (day <= mtlToday(now)) return "passe";
  const wd = new Date(`${day}T12:00:00Z`).getUTCDay();
  if (wd === 0 || wd === 6) return "weekend";
  if (!Number.isInteger(min) || min < RDV_FIRST || min > RDV_LAST || min % RDV_MINUTES !== 0) return "heure";
  return null;
}
/** Les prochains jours ouvrables, pour que Clara ne se trompe pas de date. */
export function nextBusinessDays(count: number, now = new Date()): string[] {
  const out: string[] = [];
  const d = new Date(`${mtlToday(now)}T12:00:00Z`);
  while (out.length < count) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/** En-tête du message : type de rencontre, format et état des documents. */
export function rdvHead(type: string, format = "", docs = ""): string {
  const bits = [format, docs].filter(Boolean).join(", ");
  return `[Demande de rendez-vous : ${type}${bits ? `, ${bits}` : ""}.]\n\n`;
}
/** Mention de fin de message : jour et heure demandés (plage de 30 minutes), à l'heure de Montréal. */
export const rdvSlot = (day: string, min: number) => `\n\n[Rendez-vous demandé : ${day} à ${hourText(min)} (30 minutes, heure de Montréal). À confirmer par le cabinet.]`;
/** Ancienne mention de fin de message : jour et moment de la journée. */
export const rdvWish = (day: string, part: RdvPart) => `\n\n[Rendez-vous souhaité : ${day}, ${PARTS[part]}. À confirmer par le cabinet.]`;

export type RdvRequest = {
  /** Jour demandé (AAAA-MM-JJ). */
  day: string;
  /** Heure de début en minutes depuis minuit, à Montréal ; `null` si seul un moment de la journée a été indiqué. */
  min: number | null;
  part: RdvPart | null;
  /** Type de rencontre, tel qu'écrit dans l'en-tête ; vide s'il manque. */
  type: string;
  format: RdvFormat | null;
  docs: string;
  /** Le message du client, sans les mentions entre crochets. */
  body: string;
};

const SLOT_RE = /\n*\[Rendez-vous demandé : (\d{4}-\d{2}-\d{2}) à (\d{1,2}) h(?: (\d{2}))? \(30 minutes, heure de Montréal\)\. À confirmer par le cabinet\.\]\s*$/;
const WISH_RE = /\n*\[Rendez-vous souhaité : (\d{4}-\d{2}-\d{2}), (le matin|l'après-midi|peu importe le moment)\. À confirmer par le cabinet\.\]\s*$/;
const HEAD_RE = /^\[Demande de rendez-vous : ([^\]\n]*)\.\]\n*/;

/**
 * Relit la demande de rendez-vous d'un message. La mention doit terminer le message : c'est le site qui l'y ajoute,
 * et un texte semblable tapé par le client au milieu de son message ne compte pas.
 */
export function parseRdv(message: string | null | undefined): RdvRequest | null {
  const text = message ?? "";
  let day = "", min: number | null = null, part: RdvPart | null = null, rest = text;
  const s = SLOT_RE.exec(text);
  if (s) {
    const m = Number(s[2]) * 60 + Number(s[3] ?? 0);
    if (!isDay(s[1]) || m < 0 || m >= 1440 || Number(s[3] ?? 0) >= 60) return null;
    day = s[1]; min = m; rest = text.slice(0, s.index);
  } else {
    const w = WISH_RE.exec(text);
    if (!w || !isDay(w[1])) return null;
    day = w[1]; rest = text.slice(0, w.index);
    part = (Object.keys(PARTS) as RdvPart[]).find((k) => PARTS[k] === w[2]) ?? "indifferent";
  }
  let type = "", format: RdvFormat | null = null, docs = "";
  const h = HEAD_RE.exec(rest);
  if (h) {
    rest = rest.slice(h[0].length);
    let inner = h[1];
    // On retire d'abord les éléments connus de la fin : le type lui-même peut contenir une virgule.
    for (const d of Object.values(RDV_DOCS)) if (inner.endsWith(`, ${d}`)) { docs = d; inner = inner.slice(0, -d.length - 2); break; }
    for (const k of Object.keys(RDV_FORMATS) as RdvFormat[]) if (inner.endsWith(`, ${RDV_FORMATS[k]}`)) { format = k; inner = inner.slice(0, -RDV_FORMATS[k].length - 2); break; }
    type = inner.trim();
  }
  return { day, min, part, type, format, docs, body: rest.trim() };
}

/**
 * Confirmation notée par le cabinet pour un prospect qui n'a pas encore de dossier : une ligne dans ses notes internes.
 * Le client ne voit jamais ces notes. Retirer la ligne retire la confirmation.
 */
export const rdvConfirmLine = (r: Pick<RdvRequest, "day" | "min">) => `[Rendez-vous confirmé par le cabinet : ${r.day}${r.min !== null ? ` à ${hourText(r.min)}` : ""}]`;
export const isRdvConfirmed = (notes: string | null | undefined, r: Pick<RdvRequest, "day" | "min">) => (notes ?? "").includes(rdvConfirmLine(r));
export const setRdvConfirmed = (notes: string | null | undefined, r: Pick<RdvRequest, "day" | "min">, on: boolean) => {
  const line = rdvConfirmLine(r), rest = (notes ?? "").split(line).join("").replace(/^\s+/, "");
  return (on ? `${line}${rest ? `\n${rest}` : ""}` : rest).slice(0, 4000);
};
