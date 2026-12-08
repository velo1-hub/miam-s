"use client";
import { useEffect } from "react";

/**
 * Effets réactifs du site vitrine : un reflet de lumière suit le pointeur sur les surfaces vitrées
 * (cartes, boutons de l'en-tête, pastille de Clara). Rien ne bouge si l'utilisateur réduit les animations.
 */
export function Fx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return;
    const SEL = ".glass, .glass-dark, .media-card, .clara-fab, .clara-panel";
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      const el = (last?.target as HTMLElement | null)?.closest<HTMLElement>(SEL);
      if (!el || !last) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${last.clientX - r.left}px`);
      el.style.setProperty("--my", `${last.clientY - r.top}px`);
    };
    const move = (e: PointerEvent) => { last = e; if (!raf) raf = requestAnimationFrame(apply); };
    document.addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
