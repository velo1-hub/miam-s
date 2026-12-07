import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, sessionSecret, verifySession, type Role, type Session } from "./auth";

export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  return verifySession(jar.get(COOKIE)?.value, sessionSecret());
}
/** Server components and actions call this; the middleware already blocked anonymous requests, this enforces roles. */
export async function requireSession(roles?: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/admin/connexion");
  if (roles && !roles.includes(s.role)) redirect("/admin/mes-passages");
  return s;
}
