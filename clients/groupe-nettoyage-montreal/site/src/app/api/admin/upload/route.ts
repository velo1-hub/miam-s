import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
export const dynamic = "force-dynamic";

const DIR = process.env.VERCEL ? path.join("/tmp", "gnm-uploads") : path.join(process.cwd(), ".data", "uploads");
const OK = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

/** Visit photos. Supabase Storage (bucket "reports", public) when configured, otherwise the local data folder. */
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null); const f = fd?.get("file");
  if (!(f instanceof File) || !OK.has(f.type) || f.size > 12 * 1024 * 1024) return NextResponse.json({ error: "Image JPEG, PNG ou WebP de 12 Mo maximum." }, { status: 400 });
  const ext = f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg"; const name = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`;
  const bytes = Buffer.from(await f.arrayBuffer());
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await sb.storage.from("reports").upload(name, bytes, { contentType: f.type, upsert: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ url: sb.storage.from("reports").getPublicUrl(name).data.publicUrl });
  }
  await fs.mkdir(path.join(DIR, name.split("/")[0]), { recursive: true });
  await fs.writeFile(path.join(DIR, name), bytes);
  return NextResponse.json({ url: `/api/files/${name}` });
}
