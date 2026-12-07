import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, sessionSecret, verifySession } from "@/lib/ops/auth";

const PUBLIC_ADMIN = ["/admin/connexion", "/api/admin/session"];

// French is the default locale and lives at the root (no prefix).
// English lives under /en. Internally every page is served from /[locale]/...
// The management system lives under /admin and /api/admin behind a signed session cookie.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (PUBLIC_ADMIN.some((p) => pathname === p)) return NextResponse.next();
    const session = await verifySession(req.cookies.get(COOKIE)?.value, sessionSecret());
    if (session) {
      const res = NextResponse.next(); res.headers.set("x-gnm-role", session.role); return res;
    }
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    const url = req.nextUrl.clone(); url.pathname = "/admin/connexion"; url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/^\/fr/, "") || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();
  if (pathname === "/portail" || pathname.startsWith("/portail/")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/fr${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/((?!api|_next|admin|portail|images|icons|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|opengraph-image|.*\\..*).*)", "/portail/:path*"],
};
