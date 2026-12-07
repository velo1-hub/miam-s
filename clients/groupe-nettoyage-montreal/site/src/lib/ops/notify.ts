import { sendEmail } from "@/lib/email";
import type { Client, Invoice, Issue, Quote, Site, Visit } from "@/lib/db/types";
import { BIZ } from "@/content/business";
import { fmtDate, money } from "./core";

const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? BIZ.url;
const portal = (c: Client) => `${site()}/portail/${c.portal_token}`;
const wrap = (title: string, body: string) => `<div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:auto;color:#1b2238"><h2 style="font-weight:600">${title}</h2>${body}<p style="margin-top:28px;font-size:13px;color:#6b7280">${BIZ.name} · ${BIZ.phoneDisplay} · ${BIZ.email}</p></div>`;

export async function emailVisitReport(c: Client, s: Site, v: Visit, footer?: string | null) {
  const done = v.tasks.filter((t) => t.done).length;
  const photos = v.photos.slice(0, 12).map((p) => `<a href="${p.url.startsWith("http") ? p.url : site() + p.url}"><img src="${p.url.startsWith("http") ? p.url : site() + p.url}" alt="" width="180" style="border-radius:8px;margin:4px"/></a>`).join("");
  await sendEmail(c.email, `Rapport de passage · ${s.name} · ${fmtDate(v.date)}`, wrap(`Passage du ${fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })}`,
    `<p><strong>${s.name}</strong><br>${s.address}<br>${v.start}–${v.end}</p><p>${done} / ${v.tasks.length} tâches cochées.</p><ul>${v.tasks.map((t) => `<li>${t.done ? "✔" : "✖"} ${t.label}</li>`).join("")}</ul>${v.notes ? `<p><em>${v.notes}</em></p>` : ""}<div>${photos}</div><p><a href="${portal(c)}">Voir tous vos rapports et factures</a></p><p style="font-size:13px">${footer ?? ""}</p>`));
}
export async function emailVisitReminder(c: Client, s: Site, v: Visit) {
  await sendEmail(c.email, `Rappel · passage demain à ${s.name}`, wrap("Passage prévu demain", `<p>${s.name}, ${s.address}<br>${fmtDate(v.date, { weekday: "long", day: "numeric", month: "long" })} de ${v.start} à ${v.end}.</p><p>Un empêchement? Répondez à ce courriel ou appelez le ${BIZ.phoneDisplay}.</p>`));
}
export async function emailQuote(c: Client, q: Quote, s: Site) {
  await sendEmail(c.email, `Soumission ${q.number} · ${s.name}`, wrap(`Votre soumission ${q.number}`, `<p>Bonjour ${c.contact_name},</p><p>Voici notre soumission pour <strong>${s.name}</strong> : ${q.frequency_label}, ${money(q.per_visit)} par passage, soit ${money(q.monthly)} par mois avant taxes. Valable jusqu'au ${fmtDate(q.valid_until, { day: "numeric", month: "long", year: "numeric" })}.</p><ul>${q.tasks.map((t) => `<li>${t}</li>`).join("")}</ul><p>${q.notes ?? ""}</p><p><a href="${portal(c)}">Consulter et accepter en ligne</a> ou répondez simplement à ce courriel.</p>`));
}
export async function emailInvoice(c: Client, i: Invoice) {
  await sendEmail(c.billing_email || c.email, `Facture ${i.number} · ${money(i.total)}`, wrap(`Facture ${i.number}`, `<p>Période du ${fmtDate(i.period_start)} au ${fmtDate(i.period_end)}.</p><table style="width:100%;font-size:14px">${i.lines.map((l) => `<tr><td>${l.label}</td><td style="text-align:right">${money(l.amount)}</td></tr>`).join("")}<tr><td>Sous-total</td><td style="text-align:right">${money(i.subtotal)}</td></tr><tr><td>TPS</td><td style="text-align:right">${money(i.gst)}</td></tr><tr><td>TVQ</td><td style="text-align:right">${money(i.qst)}</td></tr><tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${money(i.total)}</strong></td></tr></table><p>Échéance : ${fmtDate(i.due_date, { day: "numeric", month: "long", year: "numeric" })}.</p><p><a href="${portal(c)}">Voir la facture dans votre portail</a></p>`));
}
export async function emailIssueAck(c: Client, issue: Issue) {
  await sendEmail(c.email, `Bien reçu · ${issue.title}`, wrap("Nous nous en occupons", `<p>Votre signalement « ${issue.title} » est pris en charge. Conformément à notre garantie, nous revenons corriger sans frais dans les 24 heures.</p><p><a href="${portal(c)}">Suivre dans votre portail</a></p>`));
}
export async function emailIssueToOwner(issue: Issue, c: Client) {
  await sendEmail(process.env.OWNER_NOTIFY_EMAIL ?? BIZ.email, `[Problème] ${c.name} · ${issue.title}`, wrap("Nouveau problème signalé", `<p>${c.name} · ${issue.title}</p><p>${issue.description ?? ""}</p><p>À corriger avant le ${new Date(issue.due_at).toLocaleString("fr-CA", { timeZone: "America/Toronto" })}.</p><p><a href="${site()}/admin/problemes">Ouvrir dans la gestion</a></p>`));
}
