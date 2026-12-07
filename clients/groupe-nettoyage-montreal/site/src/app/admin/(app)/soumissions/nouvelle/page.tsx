import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, getSettings, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Empty, PageHeader } from "@/components/admin/ui";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { saveQuoteForm } from "../../actions";

export const dynamic = "force-dynamic";

export default async function NewQuote({ searchParams }: { searchParams: Promise<{ client?: string; site?: string; lead?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db); const set = await getSettings(db);
  const client = sp.client && m.client[sp.client] ? m.client[sp.client] : undefined;
  return (
    <>
      <PageHeader back={{ href: "/admin/soumissions", label: "Soumissions" }} title="Nouvelle soumission" sub="Préparée après la visite d'évaluation. Le client la reçoit par courriel et peut l'accepter depuis son portail; l'entente et l'horaire se créent alors automatiquement." />
      {m.clients.length === 0 ? <Empty title="Aucun client" sub="Créez d'abord la fiche client, ou convertissez une demande du pipeline." action={<Link href="/admin/clients/nouveau" className="btn btn-primary">Nouveau client</Link>} /> :
        <QuoteForm action={saveQuoteForm} mode="quote" clients={m.clients} sites={m.sites} initial={{ client_id: client?.id, site_id: sp.site, lead_id: sp.lead ?? null }} defaults={{ start_time: set.default_start_time, valid_until: addDays(todayISO(), set.quote_validity_days) }} submitLabel="Créer la soumission" />}
    </>
  );
}
