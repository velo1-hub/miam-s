"use client";
import { useState } from "react";
import { certificationPage } from "@/content/certificationPage";
import type { Lang } from "@/lib/site";

/** Les trois niveaux d'assurance : on clique sur un niveau pour le mettre en avant (jauge et coût relatif). */
export function CertLevels({ lang }: { lang: Lang }) {
  const t = certificationPage[lang].levels;
  const [on, setOn] = useState(1);
  return (
    <ul className="mt-10 grid gap-5 lg:grid-cols-3">
      {t.items.map((x, i) => (
        <li key={x.t}>
          <button type="button" onClick={() => setOn(i)} aria-pressed={on === i} className="cert-level glass flex h-full w-full flex-col rounded-[1.5rem] p-7 text-left sm:p-8">
            <span className="text-xs font-semibold tracking-[0.14em] text-navy/75 uppercase">{x.tag}</span>
            <span className="mt-2 block font-display text-2xl font-semibold text-navy">{x.t}</span>
            <span className="mt-4 flex gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((k) => <i key={k} className={`h-2 flex-1 rounded-full ${k <= i ? "bg-sky" : "bg-navy/15"}`} />)}
            </span>
            <span className="mt-5 block flex-1 leading-relaxed text-ink/90">{x.d}</span>
            <span className="mt-6 flex items-center justify-between border-t border-navy/10 pt-4 text-sm text-muted">
              {t.cost}
              <span className="font-display text-xl font-semibold tracking-widest text-navy" aria-label={`${i + 1} / 3`}>{"$".repeat(i + 1)}<span className="text-navy/20">{"$".repeat(2 - i)}</span></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
