"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/Logo";

export function LoginForm() {
  const router = useRouter(); const sp = useSearchParams();
  const [mode, setMode] = useState<"owner" | "staff">("owner");
  const [pw, setPw] = useState(""); const [pin, setPin] = useState(""); const [staffId, setStaffId] = useState("");
  const [staff, setStaff] = useState<{ id: string; name: string; role: string }[]>([]);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/admin/session").then((r) => r.json()).then((j) => { setStaff(j.staff ?? []); if (j.staff?.[0]) setStaffId(j.staff[0].id); }).catch(() => {}); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/admin/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(mode === "owner" ? { password: pw } : { staff_id: staffId, pin }) });
    setBusy(false);
    if (!r.ok) { setErr(r.status === 429 ? "Trop de tentatives. Réessayez dans une minute." : "Identifiants refusés."); return; }
    const j = await r.json(); router.replace(sp.get("next") && j.role !== "cleaner" ? sp.get("next")! : j.role === "cleaner" ? "/admin/mes-passages" : "/admin"); router.refresh();
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-950 p-6" style={{ backgroundImage: "radial-gradient(60% 50% at 20% 10%, rgba(240,161,46,.18), transparent), radial-gradient(50% 40% at 90% 90%, rgba(45,212,191,.12), transparent)" }}>
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3 text-white"><Logo light size={44} /><div><p className="font-display text-[18px] font-semibold">Groupe Nettoyage Montréal</p><p className="text-[13px] text-white/60">Système de gestion</p></div></div>
        <form onSubmit={submit} className="card p-6 sm:p-8">
          <div className="mb-5 inline-flex rounded-full border border-line p-1 text-[13.5px] font-semibold">{(["owner", "staff"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-full px-4 py-2 ${mode === m ? "bg-navy-900 text-white" : "text-ink-600"}`}>{m === "owner" ? "Direction" : "Équipe"}</button>)}</div>
          {mode === "owner" ? (
            <label className="block"><span className="label">Mot de passe</span><input type="password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required autoFocus /></label>
          ) : (<>
            <label className="block"><span className="label">Membre de l'équipe</span><select className="field" value={staffId} onChange={(e) => setStaffId(e.target.value)} required>{staff.length === 0 && <option value="">Aucun compte d'équipe actif</option>}{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="mt-4 block"><span className="label">NIP</span><input type="password" inputMode="numeric" pattern="[0-9]*" className="field tracking-[0.4em]" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={8} required /></label>
          </>)}
          {err && <p className="mt-3 text-[14px] text-red-700">{err}</p>}
          <button className="btn btn-primary mt-5 w-full" disabled={busy}>{busy ? "Connexion…" : "Entrer"}</button>
          <p className="mt-4 text-center text-[12px] text-ink-500">Accès réservé. Les connexions sont journalisées.</p>
        </form>
      </div>
    </main>
  );
}
