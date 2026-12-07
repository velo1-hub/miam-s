import Link from "next/link";
import { requireSession } from "@/lib/ops/session";
import { can } from "@/lib/ops/auth";
import { Logo } from "@/components/Logo";
import { NavLink, MobileNav } from "@/components/admin/client";
import { logout } from "./actions";
import { I } from "@/components/Icons";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await requireSession();
  const manage = can.manage(s.role);
  const nav = (
    <nav className="space-y-6">
      {manage ? (<>
        <div><p className="mb-2 px-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Pilotage</p><div className="space-y-0.5"><NavLink href="/admin" icon="sparkles" exact>Tableau de bord</NavLink><NavLink href="/admin/horaire" icon="calendar">Horaire</NavLink><NavLink href="/admin/problemes" icon="shield">Problèmes</NavLink></div></div>
        <div><p className="mb-2 px-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Ventes</p><div className="space-y-0.5"><NavLink href="/admin/pipeline" icon="arrow">Pipeline</NavLink><NavLink href="/admin/visites" icon="pin">Visites d'évaluation</NavLink><NavLink href="/admin/soumissions" icon="send">Soumissions</NavLink></div></div>
        <div><p className="mb-2 px-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Clients</p><div className="space-y-0.5"><NavLink href="/admin/clients" icon="building">Clients et sites</NavLink><NavLink href="/admin/contrats" icon="layers">Ententes</NavLink><NavLink href="/admin/factures" icon="mail">Factures</NavLink></div></div>
        <div><p className="mb-2 px-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Opérations</p><div className="space-y-0.5"><NavLink href="/admin/mes-passages" icon="check">Mes passages</NavLink><NavLink href="/admin/equipe" icon="users">Équipe</NavLink>{can.settings(s.role) && <NavLink href="/admin/parametres" icon="globe">Paramètres</NavLink>}</div></div>
      </>) : (
        <div className="space-y-0.5"><NavLink href="/admin/mes-passages" icon="check">Mes passages</NavLink><NavLink href="/admin/horaire" icon="calendar">Horaire</NavLink></div>
      )}
    </nav>
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden bg-navy-950 text-white lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center gap-3 px-5 py-5"><Logo light size={36} /><div className="leading-tight"><p className="font-display text-[14px] font-semibold">Groupe Nettoyage</p><p className="text-[11.5px] text-white/60">Gestion · Montréal</p></div></div>
        <div className="flex-1 overflow-y-auto px-3">{nav}</div>
        <div className="border-t border-white/10 p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="truncate text-[14px] font-semibold">{s.name}</p><p className="text-[12px] text-white/60">{s.role === "owner" ? "Propriétaire" : s.role === "manager" ? "Gestionnaire" : "Préposé(e)"}</p></div><form action={logout}><button className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Se déconnecter" title="Se déconnecter"><I.x width={16} height={16} /></button></form></div><Link href="/" className="mt-3 block text-[12px] text-white/50 hover:text-white">← Voir le site public</Link></div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2"><Logo size={32} /><span className="font-display text-[14px] font-semibold text-navy-950">Gestion</span></div>
          <div className="flex items-center gap-2"><form action={logout}><button className="chip !py-1.5 !text-[12.5px]">Quitter</button></form><div className="rounded-full bg-navy-950 p-0.5"><MobileNav>{nav}</MobileNav></div></div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
