import Link from "next/link";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { addDays, getSettings, todayISO } from "@/lib/ops/core";
import { maps } from "@/lib/ops/queries";
import { Empty, PageHeader } from "@/components/admin/ui";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { saveContractForm } from "../../actions";

export const dynamic = "force-dynamic";

export default async function NewContract({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  await requireSession(["owner", "manager"]); const sp = await searchParams; const db = getDB(); const m = await maps(db); const set = await getSettings(db);
  return (
    <>
      <PageHeader back={{ href: "/admin/contrats", label: "Ententes" }} title="Nouvelle entente" sub="Pour un client déjà signé sans passer par une soumission. L'horaire des 8 premières semaines se génère à la création." />
      {m.clients.length === 0 ? <Empty title="Aucun client" action={<Link href="/admin/clients/nouveau" className="btn btn-primary">Nouveau client</Link>} /> :
        <QuoteForm action={saveContractForm} mode="contract" clients={m.clients} sites={m.sites} staff={m.staff} initial={{ client_id: sp.client, start_date: addDays(todayISO(), 1) }} defaults={{ start_time: set.default_start_time, valid_until: "" }} submitLabel="Créer l'entente et l'horaire" />}
    </>
  );
}
