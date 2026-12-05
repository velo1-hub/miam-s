import { errorStatus, foreignOrigin, readBody, tooMany, saveLead } from "@/lib/backend";

export const dynamic = "force-dynamic";

/** Souhait de rendez-vous du formulaire : ajouté au message, jamais confirmé automatiquement. */
function wish(b: Record<string, string>) {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(b.jour_souhaite ?? "") ? b.jour_souhaite : "";
  if (!day) return "";
  // Un jour passé (à un jour près, selon le fuseau) ou impossible n'est pas retenu
  const t = Date.parse(`${day}T12:00:00Z`);
  if (Number.isNaN(t) || t < Date.now() - 36 * 3600_000) return "";
  // Plage de 30 minutes entre 9 h et 16 h 30, un jour de semaine ; sinon on retombe sur l'ancien « moment de la journée »
  const wd = new Date(t).getUTCDay();
  const m = /^(\d{2}):(00|30)$/.exec(b.heure_souhaitee ?? "");
  if (m && Number(m[1]) >= 9 && Number(m[1]) <= 16 && wd !== 0 && wd !== 6) {
    return `\n\n[Rendez-vous demandé : ${day} à ${Number(m[1])} h${m[2] === "30" ? " 30" : ""} (30 minutes, heure de Montréal). À confirmer par le cabinet.]`;
  }
  const part = b.moment_souhaite === "matin" ? "le matin" : b.moment_souhaite === "apres-midi" ? "l'après-midi" : "peu importe le moment";
  return `\n\n[Rendez-vous souhaité : ${day}, ${part}. À confirmer par le cabinet.]`;
}

/** Demande de rendez-vous en ligne : type, format et documents, à partir de listes fermées. */
const RDV = {
  type: { consultation: "Consultation initiale (30 min)", declaration: "Rencontre pour la déclaration de revenus", suivi: "Suivi d'entreprise" },
  format: { personne: "en personne", telephone: "au téléphone", visio: "en visioconférence" },
  docs: { oui: "documents prêts", partie: "documents prêts en partie", non: "documents pas encore prêts" },
} as const;
const pick = <T extends Record<string, string>>(m: T, k: string | undefined) => (k && Object.hasOwn(m, k) ? m[k as keyof T] : "");

function booking(b: Record<string, string>) {
  if (b.type !== "rendez-vous") return null;
  const type = pick(RDV.type, b.rdv_type) || RDV.type.consultation;
  const bits = [pick(RDV.format, b.rdv_format), pick(RDV.docs, b.rdv_documents)].filter(Boolean).join(", ");
  return { topic: `Rendez-vous : ${type}`, head: `[Demande de rendez-vous : ${type}${bits ? `, ${bits}` : ""}.]\n\n` };
}

/** Réception du formulaire de contact et des demandes de rendez-vous. */
export async function POST(req: Request) {
  if (foreignOrigin(req)) return Response.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (tooMany(req, 8)) return Response.json({ ok: false, code: "rate_limited" }, { status: 429 });
  const b = await readBody(req);
  if (b._gotcha) return Response.json({ ok: true }); // piège à robots : on ne dit rien
  if (b.consentement !== "oui") return Response.json({ ok: false, code: "consent_required" }, { status: 400 });
  const rdv = booking(b);
  const r = await saveLead({ source: "contact", lang: b.langue, name: b.nom, email: b.courriel, phone: b.telephone, audience: b.pour, topic: rdv?.topic, message: (rdv?.head ?? "") + b.message + wish(b) });
  return Response.json({ ok: r.ok, code: r.ok ? undefined : r.code }, { status: r.ok ? 200 : errorStatus(r.code) });
}
