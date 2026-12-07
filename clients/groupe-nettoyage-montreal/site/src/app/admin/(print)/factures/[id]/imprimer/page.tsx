import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { getSettings } from "@/lib/ops/core";
import { InvoiceDocument } from "@/components/admin/documents";
export const dynamic = "force-dynamic";
export default async function PrintInvoice({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB();
  const i = await db.table("invoices").get(id); if (!i) notFound();
  const [client, settings] = await Promise.all([db.table("clients").get(i.client_id), getSettings(db)]);
  if (!client) notFound();
  return <InvoiceDocument i={i} client={client} settings={settings} />;
}
