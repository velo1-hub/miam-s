"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Referme le menu (<details>) : après une navigation, avec Échap, ou par un clic sur le voile. */
export function CloseOnNav({ targetId }: { targetId: string }) {
  const pathname = usePathname();
  useEffect(() => {
    const el = document.getElementById(targetId) as HTMLDetailsElement | null;
    if (el) el.open = false;
  }, [pathname, targetId]);
  useEffect(() => {
    const el = document.getElementById(targetId) as HTMLDetailsElement | null;
    if (!el) return;
    const close = () => { el.open = false; el.querySelector("summary")?.focus(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && el.open) close(); };
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-close-menu]") || (el.open && t.closest(".menu-panel a"))) el.open = false;
      // Logo : toujours le haut de la page d'accueil, même si on y est déjà
      const home = t.closest<HTMLAnchorElement>("a[data-home-link]");
      if (home && new URL(home.href).pathname === window.location.pathname) window.scrollTo({ top: 0, behavior: "smooth" });
      // Grand menu déroulant : un clic sur un lien le referme jusqu'à ce que la souris quitte l'entrée
      const item = t.closest(".mega a")?.closest<HTMLElement>(".hdr-item");
      const header = item?.closest<HTMLElement>(".site-header");
      if (item && header) {
        header.setAttribute("data-mega-off", "");
        (document.activeElement as HTMLElement | null)?.blur();
        const back = (ev: MouseEvent) => {
          if (item.contains(ev.target as Node)) return;
          header.removeAttribute("data-mega-off");
          document.removeEventListener("mousemove", back);
        };
        document.addEventListener("mousemove", back);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, [targetId]);
  return null;
}
