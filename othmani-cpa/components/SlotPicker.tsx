"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/site";

/**
 * Calendrier de rendez-vous : un jour de semaine, puis une plage de 30 minutes (9 h à 16 h 30, heure de Montréal).
 * Le choix est transmis au cabinet (champs cachés `jour_souhaite` et `heure_souhaitee`), qui le confirme.
 */
const SLOTS = Array.from({ length: 16 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const DAYS_AHEAD = 90;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function slotLabel(s: string, lang: Lang) {
  const [h, m] = s.split(":").map(Number);
  if (lang === "fr") return m ? `${h} h ${m}` : `${h} h`;
  return `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")} ${h >= 12 ? "p.m." : "a.m."}`;
}

export function SlotPicker({ lang, invalid }: { lang: Lang; invalid?: boolean }) {
  const fr = lang === "fr";
  const loc = fr ? "fr-CA" : "en-CA";
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  useEffect(() => {
    const n = new Date();
    setNow(n);
    setMonth(new Date(n.getFullYear(), n.getMonth(), 1));
  }, []);

  const cells = useMemo(() => {
    if (!month) return [];
    const first = (month.getDay() + 6) % 7; // lundi en premier
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array<null>(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);

  if (!now || !month) return <div className="slot-box min-h-72" aria-hidden="true" />;

  const today = iso(now);
  const last = new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD);
  // Aujourd'hui : seulement les plages qui commencent dans plus de deux heures
  const open = (d: string, s: string) => d !== today || Number(s.slice(0, 2)) * 60 + Number(s.slice(3)) >= now.getHours() * 60 + now.getMinutes() + 120;
  const dayOk = (d: Date) => {
    const wd = d.getDay();
    const k = iso(d);
    return wd !== 0 && wd !== 6 && k >= today && d <= last && SLOTS.some((s) => open(k, s));
  };
  const canPrev = month > new Date(now.getFullYear(), now.getMonth(), 1);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= last;
  const move = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const title = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(month);
  const week = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: "short" }).format(new Date(2024, 0, 1 + i)));
  const longDay = (k: string) => new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${k}T12:00:00`));

  return (
    <div className={`slot-box ${invalid && (!day || !time) ? "slot-box-err" : ""}`}>
      <input type="hidden" name="jour_souhaite" value={day} />
      <input type="hidden" name="heure_souhaitee" value={time} />
      <div className="grid gap-6 md:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="flex items-center justify-between">
            <button type="button" className="slot-nav" onClick={() => move(-1)} disabled={!canPrev} aria-label={fr ? "Mois précédent" : "Previous month"}>‹</button>
            <p className="font-display text-lg font-semibold text-ink capitalize" aria-live="polite">{title}</p>
            <button type="button" className="slot-nav" onClick={() => move(1)} disabled={!canNext} aria-label={fr ? "Mois suivant" : "Next month"}>›</button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted uppercase" aria-hidden="true">
            {week.map((w) => <span key={w}>{w.replace(".", "")}</span>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={`e${i}`} />;
              const k = iso(d);
              return (
                <button key={k} type="button" className="slot-day" disabled={!dayOk(d)} aria-pressed={day === k} aria-label={longDay(k)} onClick={() => { setDay(k); if (time && !open(k, time)) setTime(""); }}>
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink">{day ? <span className="capitalize">{longDay(day)}</span> : fr ? "Choisissez d'abord un jour" : "Choose a day first"}</p>
          <p className="mt-1 text-sm text-muted">{fr ? "Plages de 30 minutes, heure de Montréal." : "30-minute slots, Montreal time."}</p>
          {day && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3" role="group" aria-label={fr ? "Heure du rendez-vous" : "Appointment time"}>
              {SLOTS.filter((s) => open(day, s)).map((s) => (
                <button key={s} type="button" className="slot-time" aria-pressed={time === s} onClick={() => setTime(s)}>{slotLabel(s, lang)}</button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="mt-4 text-sm font-semibold text-navy" role="status" aria-live="polite">
        {day && time ? `${fr ? "Votre choix" : "Your choice"} : ${longDay(day)}, ${slotLabel(time, lang)}` : invalid ? <span className="text-[#a3261f]">{fr ? "Choisissez un jour et une heure." : "Please choose a day and a time."}</span> : ""}
      </p>
    </div>
  );
}
