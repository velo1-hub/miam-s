import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { getSettings } from "@/lib/ops/core";
import { InvoiceDocument } from "@/components/admin/documents";
export const dynamic = "force-dynamic";
export default async function PortalInvoice({ params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params; const db = getDB();
  const c = (await db.table("clients").list({ where: { portal_token: token } as never, limit: 1 }))[0]; if (!c) notFound();
  const i = await db.table("invoices").get(id); if (!i || i.client_id !== c.id || i.status === "draft") notFound();
  return <InvoiceDocument i={i} client={c} settings={await getSettings(db)} />;
}
