import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { fmtDate, fmtDateTime, money } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Badge, Card, Field, Input, KV, PageHeader, Textarea } from "@/components/admin/ui";
import { ActionButton, SubmitButton } from "@/components/admin/client";
import { saveInvoiceLinesForm, setInvoiceStatus } from "../../actions";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB(); const i = await db.table("invoices").get(id); if (!i) notFound();
  const m = await maps(db); const c = m.client[i.client_id]; const editable = i.status === "draft";
  return (
    <>
      <PageHeader back={{ href: "/admin/factures", label: "Factures" }} eyebrow={`${i.number} · ${fmtDate(i.period_start, { month: "long", year: "numeric" })}`} title={c?.name ?? "Facture"} sub={`${money(i.total)} taxes incluses · échéance ${fmtDate(i.due_date, { day: "numeric", month: "long", year: "numeric" })}`}
        actions={<>
          <Badge status={i.status} />
          <Link href={`/admin/factures/${id}/imprimer`} target="_blank" className="btn btn-ghost !min-h-[42px] !py-2">Document PDF</Link>
          {i.status === "draft" && <ActionButton action={setInvoiceStatus.bind(null, id, "sent")} className="btn btn-dark" confirm="Envoyer la facture par courriel au client?">Envoyer</ActionButton>}
          {(i.status === "sent" || i.status === "overdue") && <><ActionButton action={setInvoiceStatus.bind(null, id, "paid")} className="btn btn-primary">Marquer payée</ActionButton><ActionButton action={setInvoiceStatus.bind(null, id, "sent")} className="btn btn-ghost" confirm="Renvoyer la facture au client?">Renvoyer</ActionButton></>}
          {i.status !== "paid" && i.status !== "void" && <ActionButton action={setInvoiceStatus.bind(null, id, "void")} className="btn btn-ghost" confirm="Annuler cette facture? Elle restera dans l'historique comme annulée.">Annuler</ActionButton>}
        </>} />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card title="Lignes">
          {editable ? (
            <form action={saveInvoiceLinesForm} className="space-y-3"><input type="hidden" name="id" value={id} />
              <div className="hidden grid-cols-[1fr_80px_120px] gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-ink-500 sm:grid"><span>Description</span><span>Qté</span><span>Prix unitaire</span></div>
              {[...i.lines, { label: "", qty: 1, unit: 0, amount: 0 }, { label: "", qty: 1, unit: 0, amount: 0 }].map((l, k) => <div key={k} className="grid gap-2 sm:grid-cols-[1fr_80px_120px]"><Input name="line_label" defaultValue={l.label} placeholder={k >= i.lines.length ? "Ligne supplémentaire (facultatif)" : ""} /><Input type="number" name="line_qty" step="0.5" defaultValue={l.qty} /><Input type="number" name="line_unit" step="0.01" defaultValue={l.unit} /></div>)}
              <div className="grid gap-3 sm:grid-cols-3"><Field label="Crédit (garantie 24 h, $)"><Input type="number" name="credit" step="0.01" defaultValue={i.credit ?? 0} /></Field><Field label="Échéance"><Input type="date" name="due_date" defaultValue={i.due_date} /></Field></div>
              <Field label="Note sur la facture"><Textarea name="notes" rows={2} defaultValue={i.notes ?? ""} /></Field>
              <SubmitButton className="btn btn-dark">Recalculer et enregistrer</SubmitButton>
            </form>
          ) : (
            <table className="w-full text-[14px]"><tbody className="divide-y divide-line">{i.lines.map((l, k) => <tr key={k}><td className="py-2.5">{l.label}</td><td className="py-2.5 text-right text-ink-500">{l.qty} × {money(l.unit)}</td><td className="py-2.5 text-right font-semibold">{money(l.amount)}</td></tr>)}</tbody></table>
          )}
          <dl className="mt-5 ml-auto max-w-xs space-y-1.5 text-[14px]">{i.credit ? <div className="flex justify-between text-coral"><dt>Crédit</dt><dd>−{money(i.credit)}</dd></div> : null}<div className="flex justify-between"><dt className="text-ink-600">Sous-total</dt><dd>{money(i.subtotal)}</dd></div><div className="flex justify-between"><dt className="text-ink-600">TPS</dt><dd>{money(i.gst)}</dd></div><div className="flex justify-between"><dt className="text-ink-600">TVQ</dt><dd>{money(i.qst)}</dd></div><div className="flex justify-between border-t border-line pt-2 text-[17px] font-semibold text-navy-950"><dt>Total</dt><dd>{money(i.total)}</dd></div></dl>
        </Card>
        <div className="space-y-6">
          <Card title="Client"><KV items={[["Entreprise", c?.name], ["Facturation", c?.billing_email || c?.email], ["Adresse", c?.billing_address], ["Délai", `${c?.payment_terms_days ?? "défaut"} jours`]]} />{c && <Link href={`/admin/clients/${c.id}?tab=factures`} className="mt-3 inline-block text-[13px] font-semibold text-amber-ink">Fiche client →</Link>}</Card>
          <Card title="Historique"><KV items={[["Créée", fmtDateTime(i.created_at)], ["Envoyée", i.issued_at ? fmtDateTime(i.issued_at) : "—"], ["Payée", i.paid_at ? fmtDateTime(i.paid_at) : "—"], ["Période", `${fmtDate(i.period_start)} → ${fmtDate(i.period_end)}`]]} /></Card>
        </div>
      </div>
    </>
  );
}
