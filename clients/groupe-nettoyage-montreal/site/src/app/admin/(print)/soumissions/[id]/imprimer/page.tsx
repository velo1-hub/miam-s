import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { requireSession } from "@/lib/ops/session";
import { getSettings } from "@/lib/ops/core";
import { QuoteDocument } from "@/components/admin/documents";
export const dynamic = "force-dynamic";
export default async function PrintQuote({ params }: { params: Promise<{ id: string }> }) {
  await requireSession(["owner", "manager"]); const { id } = await params; const db = getDB();
  const q = await db.table("quotes").get(id); if (!q) notFound();
  const [client, site, settings] = await Promise.all([db.table("clients").get(q.client_id), db.table("sites").get(q.site_id), getSettings(db)]);
  if (!client || !site) notFound();
  return <QuoteDocument q={q} client={client} site={site} settings={settings} />;
}
