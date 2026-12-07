import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, fmtDate, fmtDateTime, getSettings, money, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Field, Input, PageHeader } from "@/components/admin/ui";
import { ActionButton, SubmitButton } from "@/components/admin/client";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { acceptQuoteForm, declineQuote, saveQuoteForm, sendQuote } from "../../actions";

export const dynamic = "force-dynamic";

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB(); const q = await db.table("quotes").get(id); if (!q) notFound();
  const m = await maps(db); const set = await getSettings(db); const client = m.client[q.client_id]; const site = m.site[q.site_id];
  const editable = q.status === "draft" || q.status === "sent";
  return (
    <>
      <PageHeader back={{ href: "/admin/soumissions", label: "Soumissions" }} eyebrow={`${q.number} · créée le ${fmtDate(q.created_at, { day: "numeric", month: "long", year: "numeric" })}`} title={`${client?.name ?? ""} · ${site?.name ?? ""}`} sub={`${q.frequency_label} · ${money(q.per_visit)} par passage · ${money(q.monthly)} / mois avant taxes`}
        actions={<>
          <Badge status={q.status} />
          <Link href={`/admin/soumissions/${id}/imprimer`} className="btn btn-ghost !min-h-[42px] !py-2" target="_blank">Document PDF</Link>
          {client && <Link href={`/admin/clients/${client.id}`} className="btn btn-ghost !min-h-[42px] !py-2">Fiche client</Link>}
          {(q.status === "draft" || q.status === "sent") && <ActionButton action={sendQuote.bind(null, id)} className="btn btn-dark" confirm={q.status === "sent" ? "Renvoyer la soumission au client?" : undefined}>{q.status === "sent" ? "Renvoyer" : "Envoyer au client"}</ActionButton>}
          {q.status === "accepted" && q.contract_id && <Link href={`/admin/contrats/${q.contract_id}`} className="btn btn-primary !min-h-[42px] !py-2">Voir l'entente</Link>}
        </>} />
      {editable && (
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <Card title="Accepter au nom du client">
            <form action={acceptQuoteForm} className="flex flex-wrap items-end gap-3"><input type="hidden" name="id" value={id} /><Field label="Premier passage le"><Input type="date" name="start_date" defaultValue={addDays(todayISO(), 1)} /></Field><SubmitButton>Accepter et créer l'entente</SubmitButton></form>
            <p className="mt-2 text-[12.5px] text-ink-500">Crée l'entente, active le client, marque la demande gagnée et planifie les 8 premières semaines.</p>
          </Card>
          <Card title="Refus">
            <div className="flex flex-wrap gap-2">{["Prix", "Autre fournisseur choisi", "Projet reporté", "Sans réponse"].map((r) => <ActionButton key={r} action={declineQuote.bind(null, id, r)} className="chip" confirm={`Marquer refusée (${r})?`}>{r}</ActionButton>)}</div>
            <p className="mt-2 text-[12.5px] text-ink-500">Marque aussi la demande comme perdue avec la raison, pour vos statistiques.</p>
          </Card>
        </div>
      )}
      {q.sent_at && <p className="mb-4 text-[13px] text-ink-500">Envoyée le {fmtDateTime(q.sent_at)}{q.accepted_at ? ` · acceptée le ${fmtDateTime(q.accepted_at)}` : ""}{q.declined_reason ? ` · refusée : ${q.declined_reason}` : ""} · valable jusqu'au {fmtDate(q.valid_until)}</p>}
      {editable ? <QuoteForm action={saveQuoteForm} mode="quote" clients={m.clients} sites={m.sites} initial={q} defaults={{ start_time: set.default_start_time, valid_until: q.valid_until }} submitLabel="Enregistrer les modifications" /> : (
        <Card title="Contenu"><ul className="grid gap-2 sm:grid-cols-2">{q.tasks.map((t) => <li key={t} className="text-[14.5px] text-navy-950">• {t}</li>)}</ul>{q.notes && <p className="mt-4 whitespace-pre-wrap text-[14px] text-ink-700">{q.notes}</p>}</Card>
      )}
    </>
  );
}
