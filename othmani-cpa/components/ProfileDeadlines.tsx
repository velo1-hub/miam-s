"use client";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { daysBetween, nextFor, profiles, type ProfileKey } from "@/content/profileDeadlines";
import { formatDate } from "@/lib/dates";
import type { Lang } from "@/lib/site";

/**
 * Prochaines échéances fiscales selon le profil (particulier, travailleur autonome, employeur,
 * société, OBNL), avec le nombre de jours restants. Le HTML généré contient les dates calculées
 * à la génération ; le navigateur les recalcule selon la date du jour.
 */
export function ProfileDeadlines({ lang, buildDate }: { lang: Lang; buildDate: string }) {
  const fr = lang === "fr";
  const id = useId();
  const [key, setKey] = useState<ProfileKey>("individual");
  const [today, setToday] = useState(buildDate);
  useEffect(() => {
    const d = new Date();
    setToday(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  }, []);
  const items = nextFor(key, today, 4);
  const left = (n: number) => (fr ? (n === 0 ? "Aujourd'hui" : n === 1 ? "Demain" : `Dans ${n} jours`) : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const i = profiles.findIndex((p) => p.key === key);
    const next = profiles[(i + (e.key === "ArrowRight" ? 1 : profiles.length - 1)) % profiles.length];
    setKey(next.key);
    document.getElementById(`${id}-tab-${next.key}`)?.focus();
    e.preventDefault();
  };
  return (
    <div className="pdl on-dark relative overflow-hidden rounded-[1.75rem] p-6 text-white sm:p-10">
      <div role="tablist" aria-label={fr ? "Votre profil" : "Your profile"} onKeyDown={onKey} className="flex flex-wrap gap-2.5">
        {profiles.map((p) => (
          <button
            key={p.key} id={`${id}-tab-${p.key}`} type="button" role="tab"
            aria-selected={p.key === key} aria-controls={`${id}-panel`} tabIndex={p.key === key ? 0 : -1}
            onClick={() => setKey(p.key)}
            className="pdl-tab min-h-11 rounded-full px-5 text-[0.95rem] font-semibold"
          >
            {p[lang]}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${key}`} tabIndex={0} className="mt-6 rounded-2xl">
        <ol key={key} className="grid gap-3">
          {items.map(({ date, rule }, i) => (
            <li key={date + rule.fr.title} className="pdl-row glass-dark grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-3 rounded-2xl p-5 sm:grid-cols-[5.5rem_1fr_auto] sm:p-6" style={{ ["--i" as string]: i }}>
              <time dateTime={date} className="text-center font-display">
                <span className="block text-4xl leading-none font-semibold tabular-nums">{Number(date.slice(8))}</span>
                <span className="mt-1.5 block text-[0.72rem] font-semibold tracking-[0.14em] text-sky uppercase">{formatDate(date, lang, { month: "short", year: "numeric" })}</span>
              </time>
              <div>
                <p className="font-display text-lg leading-snug font-semibold text-white">{rule[lang].title}</p>
                <p className="mt-1 text-[0.95rem] leading-snug text-white/75">{rule[lang].detail}</p>
              </div>
              <p className="pdl-left col-span-2 w-fit rounded-full px-4 py-1.5 text-sm font-semibold sm:col-span-1">{left(daysBetween(today, date))}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/75">
        {fr
          ? "Dates générales, pour une fin d'exercice au 31 décembre et un déclarant trimestriel. Votre situation peut être différente : on confirme vos dates avec vous."
          : "General dates, for a December 31 year-end and a quarterly filer. Your situation may differ: we confirm your dates with you."}
      </p>
    </div>
  );
}
