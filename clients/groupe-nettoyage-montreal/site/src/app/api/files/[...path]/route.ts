import { promises as fs } from "node:fs";
import path from "node:path";
export const dynamic = "force-dynamic";
const DIR = process.env.VERCEL ? path.join("/tmp", "gnm-uploads") : path.join(process.cwd(), ".data", "uploads");
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Serves locally stored visit photos. URLs are unguessable (UUID), which is the same model as a public storage bucket. */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = parts.join("/"); if (parts.some((p) => p.includes("..")) || !/^[\w./-]+$/.test(rel)) return new Response("Not found", { status: 404 });
  try { const buf = await fs.readFile(path.join(DIR, rel)); return new Response(buf, { headers: { "content-type": TYPES[rel.split(".").pop() ?? ""] ?? "application/octet-stream", "cache-control": "private, max-age=31536000, immutable" } }); }
  catch { return new Response("Not found", { status: 404 }); }
}
