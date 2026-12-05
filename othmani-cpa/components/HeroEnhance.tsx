"use client";
import { useEffect } from "react";
import { site } from "@/lib/site";

/** Ajoute la vidéo en boucle (sans son) sur grand écran seulement ; l'image fixe reste sur cellulaire. */
export function HeroEnhance({ mediaId }: { mediaId: string }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const media = document.getElementById(mediaId);
    if (!media || !(site.heroVideo.webm || site.heroVideo.mp4) || reduce || conn?.saveData || !window.matchMedia("(min-width: 768px)").matches) return;
    const v = document.createElement("video");
    Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, preload: "auto" });
    v.setAttribute("aria-hidden", "true");
    v.className = "absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-1000";
    for (const [type, src] of [["video/webm", site.heroVideo.webm], ["video/mp4", site.heroVideo.mp4]]) {
      if (!src) continue;
      const s = document.createElement("source");
      s.src = src; s.type = type; v.appendChild(s);
    }
    v.addEventListener("playing", () => v.classList.remove("opacity-0"), { once: true });
    media.appendChild(v);
    v.play().catch(() => {});
    return () => v.remove();
  }, [mediaId]);
  return null;
}
