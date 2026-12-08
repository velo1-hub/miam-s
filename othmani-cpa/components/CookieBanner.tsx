"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { dict } from "@/content/ui";
import { href } from "@/lib/routes";
import type { Lang } from "@/lib/site";
import { OPEN_EVENT, readConsent, writeConsent } from "@/lib/consent";

export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {label}
    </button>
  );
}

export function CookieBanner({ lang }: { lang: Lang }) {
  const t = dict(lang).cookies;
  // Présent dès le premier affichage (pas d'attente du JavaScript). Pour un visiteur qui a déjà répondu,
  // un petit script dans <head> le masque avant même le premier rendu (classe « has-consent »).
  const [open, setOpen] = useState(true);
  const [custom, setCustom] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [maps, setMaps] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const c = readConsent();
    if (!c) setOpen(true);
    else {
      setOpen(false);
      setAnalytics(c.analytics);
      setMaps(c.maps);
    }
    const onOpen = () => {
      const cur = readConsent();
      setAnalytics(cur?.analytics ?? false);
      setMaps(cur?.maps ?? false);
      setCustom(true);
      document.documentElement.classList.remove("has-consent");
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open) document.documentElement.setAttribute("data-cookie-open", "");
    else document.documentElement.removeAttribute("data-cookie-open");
  }, [open]);

  if (!open) return null;

  const done = (a: boolean, m: boolean) => {
    writeConsent({ analytics: a, maps: m });
    setOpen(false);
  };

  return (
    <section
      data-cookie-banner
      role="region"
      aria-labelledby={titleId}
      className="fixed inset-x-0 bottom-0 z-[60] max-h-[85svh] overflow-y-auto border-t border-line bg-white/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_-20px_rgba(23,23,58,.45)] backdrop-blur-2xl backdrop-saturate-150 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:max-w-md sm:rounded-3xl sm:border sm:border-white/80 sm:bg-white/85 sm:p-6 sm:shadow-[0_24px_70px_-30px_rgba(23,23,58,.55)]"
    >
      <h2 id={titleId} className="sr-only sm:not-sr-only sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:font-display sm:text-lg sm:font-semibold">{t.title} <span className="rounded-full bg-sky px-2.5 py-0.5 text-xs font-bold tracking-wide text-navy-950">{t.law}</span></h2>
      {/* Cellulaire : une barre compacte en bas de l'écran (révision déc. 2026), le slogan reste visible */}
      <p className="text-[0.8rem] leading-snug text-muted sm:mt-1.5 sm:text-sm sm:leading-relaxed">
        <span className="sm:hidden"><span className="mr-1.5 rounded-full bg-sky px-2 py-0.5 text-[0.7rem] font-bold text-navy-950">{t.law}</span>{t.short}</span>
        <span className="hidden sm:inline">{t.text}</span>{" "}
        <Link href={href("privacy", lang) + "#temoins"} className="font-medium text-navy underline underline-offset-4">{t.learn}</Link>
      </p>

      {custom && (
        <fieldset className="mt-4 space-y-3 rounded-2xl border border-line p-4">
          <legend className="sr-only">{t.customize}</legend>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked disabled className="mt-1 h-4 w-4 accent-navy" />
            <span><strong className="block text-ink">{t.necessary}</strong><span className="text-muted">{t.necessaryDesc}</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1 h-4 w-4 accent-navy" />
            <span><strong className="block text-ink">{t.analytics}</strong><span className="text-muted">{t.analyticsDesc}</span></span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={maps} onChange={(e) => setMaps(e.target.checked)} className="mt-1 h-4 w-4 accent-navy" />
            <span><strong className="block text-ink">{t.maps}</strong><span className="text-muted">{t.mapsDesc}</span></span>
          </label>
        </fieldset>
      )}

      <div className={`mt-2.5 grid gap-2 sm:mt-4 sm:grid-cols-2 ${custom ? "grid-cols-2" : "grid-cols-3"}`}>
        <button type="button" onClick={() => done(false, false)} className="btn-secondary min-h-11 px-2 text-[0.85rem] sm:px-4 sm:text-base">{t.refuse}</button>
        <button type="button" onClick={() => done(true, true)} className="btn-secondary min-h-11 px-2 text-[0.85rem] sm:px-4 sm:text-base">{t.accept}</button>
        {custom ? (
          <button type="button" onClick={() => done(analytics, maps)} className="btn-primary col-span-2 min-h-11">{t.save}</button>
        ) : (
          <button type="button" onClick={() => setCustom(true)} className="min-h-11 text-[0.85rem] font-semibold text-navy underline underline-offset-4 sm:col-span-2 sm:text-sm">{t.customize}</button>
        )}
      </div>
    </section>
  );
}
