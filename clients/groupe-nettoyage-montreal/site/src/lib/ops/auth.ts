/**
 * Session cookies for the management system. Signed with HMAC-SHA256 through
 * Web Crypto so the same code verifies in the Edge middleware and in Node.
 */
export type Role = "owner" | "manager" | "cleaner";
export interface Session { sub: string; name: string; role: Role; exp: number }
export const COOKIE = "gnm_session";
const TTL_S = 60 * 60 * 12; // 12 hours

const enc = new TextEncoder();
const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));

export function sessionSecret(env: Record<string, string | undefined> = process.env) {
  const s = env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || "";
  return s.length >= 8 ? s : null;
}
async function key(secret: string) { return crypto.subtle.importKey("raw", enc.encode(`gnm-session:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]); }

export async function signSession(s: Omit<Session, "exp">, secret: string, ttl = TTL_S): Promise<string> {
  const payload = b64(enc.encode(JSON.stringify({ ...s, exp: Math.floor(Date.now() / 1000) + ttl })));
  const sig = b64(await crypto.subtle.sign("HMAC", await key(secret), enc.encode(payload)));
  return `${payload}.${sig}`;
}
export async function verifySession(token: string | undefined | null, secret: string | null): Promise<Session | null> {
  if (!token || !secret) return null;
  const [payload, sig] = token.split("."); if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(secret), unb64(sig), enc.encode(payload));
    if (!ok) return null;
    const s = JSON.parse(new TextDecoder().decode(unb64(payload))) as Session;
    if (!s.exp || s.exp < Date.now() / 1000) return null;
    return s;
  } catch { return null; }
}

export async function sha256(text: string) { return b64(await crypto.subtle.digest("SHA-256", enc.encode(text))); }
/** PINs are short, so they are hashed with a per-record salt. */
export async function hashPin(pin: string, salt = crypto.randomUUID()) { return `${salt}:${await sha256(`${salt}:${pin}`)}`; }
export async function checkPin(pin: string, stored: string | null | undefined) { if (!stored) return false; const [salt] = stored.split(":"); return (await hashPin(pin, salt)) === stored; }

export const can = {
  manage: (r: Role) => r === "owner" || r === "manager",
  settings: (r: Role) => r === "owner",
  money: (r: Role) => r === "owner" || r === "manager",
};
