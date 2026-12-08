import { RDV_DOCS, RDV_FIRST, RDV_FORMATS, RDV_LAST, RDV_TYPES, rdvHead, rdvSlot, rdvWish } from "@/lib/rdv";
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
  const min = m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
  if (min >= RDV_FIRST && min <= RDV_LAST && wd !== 0 && wd !== 6) return rdvSlot(day, min);
  return rdvWish(day, b.moment_souhaite === "matin" ? "matin" : b.moment_souhaite === "apres-midi" ? "apres_midi" : "indifferent");
}

/** Demande de rendez-vous en ligne : type, format et documents, à partir de listes fermées. */
const pick = <T extends Record<string, string>>(m: T, k: string | undefined) => (k && Object.hasOwn(m, k) ? m[k as keyof T] : "");

function booking(b: Record<string, string>) {
  if (b.type !== "rendez-vous") return null;
  const type = pick(RDV_TYPES, b.rdv_type) || RDV_TYPES.consultation;
  return { topic: `Rendez-vous : ${type}`, head: rdvHead(type, pick(RDV_FORMATS, b.rdv_format), pick(RDV_DOCS, b.rdv_documents)) };
}

/** Réception du formulaire de contact et des demandes de rendez-vous. */
export async function POST(req: Request) {
  if (foreignOrigin(req)) return Response.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (tooMany(req, 8)) return Response.json({ ok: false, code: "rate_limited" }, { status: 429 });
  const b = await readBody(req);
  if (b._gotcha) return Response.json({ ok: true }); // piège à robots : on ne dit rien
  if (b.consentement !== "oui") return Response.json({ ok: false, code: "consent_required" }, { status: 400 });
  const rdv = booking(b);
  // Le message est limité à 4 000 caractères à l'enregistrement : on raccourcit le texte du client, jamais la mention du rendez-vous.
  const head = rdv?.head ?? "", tail = wish(b);
  const text = (b.message ?? "").trim().slice(0, 4000 - head.length - tail.length);
  const r = await saveLead({ source: "contact", lang: b.langue, name: b.nom, email: b.courriel, phone: b.telephone, audience: b.pour, topic: rdv?.topic, message: head + text + tail });
  return Response.json({ ok: r.ok, code: r.ok ? undefined : r.code }, { status: r.ok ? 200 : errorStatus(r.code) });
}
