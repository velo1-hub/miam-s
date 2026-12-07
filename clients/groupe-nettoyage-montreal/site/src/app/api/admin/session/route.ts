import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getDB } from "@/lib/db";
import { COOKIE, checkPin, sessionSecret, signSession } from "@/lib/ops/auth";
import { logEvent } from "@/lib/ops/core";
export const dynamic = "force-dynamic";

const attempts = new Map<string, { n: number; t: number }>();
/** Eight failed attempts per minute per address; a successful login clears the counter. */
function limited(ip: string) { const a = attempts.get(ip); return !!a && Date.now() - a.t < 60_000 && a.n >= 8; }
function failed(ip: string) { const now = Date.now(); const a = attempts.get(ip); if (!a || now - a.t > 60_000) attempts.set(ip, { n: 1, t: now }); else a.n++; }
const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** Staff list for the login form: names and roles only. */
export async function GET() {
  const staff = (await getDB().table("staff").list({ where: { active: true } })).filter((s) => s.pin_hash).map((s) => ({ id: s.id, name: s.name, role: s.role }));
  return NextResponse.json({ staff });
}
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const secret = sessionSecret(); const want = process.env.ADMIN_PASSWORD;
  if (!secret || !want || (want === "change-me" && process.env.NODE_ENV === "production")) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { password?: string; staff_id?: string; pin?: string };
  let session: { sub: string; name: string; role: "owner" | "manager" | "cleaner" } | null = null;
  if (body.password != null) { if (safeEq(body.password, want)) session = { sub: "owner", name: "Direction", role: "owner" }; }
  else if (body.staff_id && body.pin) { const s = await getDB().table("staff").get(body.staff_id); if (s && s.active && (await checkPin(body.pin, s.pin_hash))) session = { sub: s.id, name: s.name, role: s.role }; }
  if (!session) { failed(ip); await logEvent(getDB(), { type: "auth.failed", entity_type: "session", entity_id: "", summary: `Connexion refusée (${body.password != null ? "direction" : "équipe"})`, actor: ip }); return NextResponse.json({ error: "unauthorized" }, { status: 401 }); }
  attempts.delete(ip);
  const token = await signSession(session, secret);
  await logEvent(getDB(), { type: "auth.login", entity_type: "session", entity_id: session.sub, summary: `${session.name} s'est connecté(e)`, actor: session.name });
  const res = NextResponse.json({ ok: true, role: session.role });
  res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 12 });
  return res;
}
export async function DELETE() { const res = NextResponse.json({ ok: true }); res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 }); return res; }
