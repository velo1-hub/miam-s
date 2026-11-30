import { team } from "@/content/team";
import type { Lang } from "@/lib/site";
import { SectionHead } from "./blocks";

const initials = (name: string) => name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

/** Notre équipe (page À propos) : noms, titres et courte présentation, sans photo. */
export function Team({ lang }: { lang: Lang }) {
  const fr = lang === "fr";
  return (
    <section id="equipe" className="section" aria-labelledby="team-title">
      <div className="container-site">
        <SectionHead id="team-title" eyebrow={fr ? "Notre équipe" : "Our team"} title={fr ? "Les personnes derrière votre dossier" : "The people behind your file"} intro={fr ? "Une petite équipe, qui connaît votre dossier et vous répond directement." : "A small team that knows your file and answers you directly."} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:max-w-4xl">
          {team.map((m, i) => (
            <li key={m.id} className="reveal rounded-[1.75rem] border border-line bg-white p-7 sm:p-8" data-delay={String(i + 1)}>
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy font-display text-lg font-semibold text-white" aria-hidden="true">{initials(m.name)}</span>
                <div>
                  <h3 className="font-display text-xl font-semibold text-navy">{m.name}</h3>
                  <p className="text-[0.95rem] font-medium text-ink/80">{m[lang].role}</p>
                </div>
              </div>
              <p className="mt-5 leading-relaxed text-muted">{m[lang].text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
