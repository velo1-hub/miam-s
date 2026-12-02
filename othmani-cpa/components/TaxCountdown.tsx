"use client";
import { useEffect, useState } from "react";
import { taxesPage } from "@/content/taxesPage";
import type { Lang } from "@/lib/site";

/** Compte à rebours jusqu'au prochain 30 avril (date limite des déclarations des particuliers). */
export function TaxCountdown({ lang, buildDate }: { lang: Lang; buildDate: string }) {
  const t = taxesPage[lang].count;
  const [today, setToday] = useState(buildDate);
  useEffect(() => {
    const d = new Date();
    setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }, []);
  const y = Number(today.slice(0, 4));
  const year = today <= `${y}-04-30` ? y : y + 1;
  const days = Math.max(0, Math.round((Date.parse(`${year}-04-30T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000));
  const cells: [string, string][] = [[String(days), t.days], [String(Math.floor(days / 7)), t.weeks], [String(year), t.date]];
  return (
    <div className="mt-10 max-w-md">
      <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-white/80 uppercase">{t.label}</p>
      <dl className="grid grid-cols-3 gap-2.5">
        {cells.map(([v, l]) => (
          <div key={l} className="glass-dark rounded-2xl px-4 py-3.5 text-center">
            <dd className="font-display text-3xl font-semibold text-white tabular-nums">{v}</dd>
            <dt className="mt-0.5 text-sm text-white/80">{l}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}
