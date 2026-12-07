"use server";
import { revalidatePath } from "next/cache";
import { getDB } from "@/lib/db";
import { logEvent } from "@/lib/ops/core";
import { emailIssueAck, emailIssueToOwner } from "@/lib/ops/notify";
import { acceptQuote } from "@/app/admin/(app)/actions";

/** The token in the URL is the only credential: every action re-checks that the entity belongs to that client. */
async function clientFor(token: string) { const c = (await getDB().table("clients").list({ where: { portal_token: token } as never, limit: 1 }))[0]; if (!c) throw new Error("unknown"); return c; }

export async function reportIssueForm(fd: FormData) {
  const token = String(fd.get("token") ?? ""); const c = await clientFor(token); const db = getDB();
  const title = String(fd.get("title") ?? "").trim().slice(0, 160); const description = String(fd.get("description") ?? "").trim().slice(0, 3000); if (!title) return;
  const site_id = String(fd.get("site_id") ?? "") || null; const visit_id = String(fd.get("visit_id") ?? "") || null;
  if (site_id && (await db.table("sites").get(site_id))?.client_id !== c.id) return;
  const now = new Date();
  const issue = await db.table("issues").insert({ client_id: c.id, site_id, visit_id, title, description: description || null, status: "open", reported_at: now.toISOString(), due_at: new Date(now.getTime() + 24 * 3600e3).toISOString(), reported_by: "client" });
  await Promise.all([emailIssueAck(c, issue).catch(() => undefined), emailIssueToOwner(issue, c).catch(() => undefined)]);
  await logEvent(db, { type: "issue.opened", entity_type: "issue", entity_id: issue.id, summary: `${c.name} a signalé « ${title} » depuis le portail`, actor: c.contact_name });
  revalidatePath(`/portail/${token}`); revalidatePath("/admin/problemes"); revalidatePath("/admin");
}
export async function acceptQuoteFromPortal(fd: FormData) {
  const token = String(fd.get("token") ?? ""); const c = await clientFor(token); const id = String(fd.get("id") ?? "");
  const q = await getDB().table("quotes").get(id); if (!q || q.client_id !== c.id || (q.status !== "sent" && q.status !== "draft")) return;
  await acceptQuote(id, String(fd.get("start_date") ?? "") || undefined, `${c.contact_name} (portail)`);
  revalidatePath(`/portail/${token}`);
}
export async function rateVisitForm(fd: FormData) {
  const token = String(fd.get("token") ?? ""); const c = await clientFor(token); const db = getDB(); const id = String(fd.get("visit_id") ?? "");
  const v = await db.table("visits").get(id); if (!v || v.client_id !== c.id) return;
  const rating = Math.max(1, Math.min(5, Number(fd.get("rating")))); await db.table("visits").update(id, { rating });
  revalidatePath(`/portail/${token}`);
}
