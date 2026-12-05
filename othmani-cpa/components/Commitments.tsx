import type { Lang } from "@/lib/site";
import { Icon } from "./Icon";

/** « Nos engagements » : textes repris de la page d'aperçu approuvée par le cabinet (décembre 2026). */
const TEXT = {
  fr: {
    eyebrow: "Nos engagements",
    h2: "Ce que vous pouvez attendre de nous.",
    items: [
      { icon: "clock", t: "Des échéances respectées", d: "Chaque date est notée et préparée d'avance, pour vous éviter pénalités et intérêts." },
      { icon: "shield", t: "La confidentialité", d: "Le secret professionnel et la protection de vos renseignements passent avant tout." },
      { icon: "laptop", t: "Des outils modernes", d: "Plateforme sécurisée, portail client et logiciels comptables à jour." },
    ],
  },
  en: {
    eyebrow: "Our commitments",
    h2: "What you can expect from us.",
    items: [
      { icon: "clock", t: "Deadlines met", d: "Every date is noted and prepared in advance, to spare you penalties and interest." },
      { icon: "shield", t: "Confidentiality", d: "Professional secrecy and the protection of your information come first." },
      { icon: "laptop", t: "Modern tools", d: "Secure platform, client portal and up-to-date accounting software." },
    ],
  },
} as const;

export function Commitments({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <section id="engagements" className="section mesh" aria-labelledby="engagements-title">
      <div className="container-site">
        <div className="reveal mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">{t.eyebrow}</p>
          <h2 id="engagements-title" className="text-3xl leading-tight font-semibold sm:text-[2.6rem]">{t.h2}</h2>
        </div>
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {t.items.map((x, i) => (
            <li key={x.t} className="glass reveal rounded-[1.5rem] p-7 sm:p-8" data-delay={String(i + 1)}>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white"><Icon name={x.icon} className="h-5 w-5" /></span>
              <h3 className="mt-5 text-xl font-semibold">{x.t}</h3>
              <p className="mt-2 leading-relaxed text-ink/85">{x.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
