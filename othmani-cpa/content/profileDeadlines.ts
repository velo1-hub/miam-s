/**
 * Échéances fiscales par profil (accueil), pour une fin d'exercice au 31 décembre et un déclarant
 * trimestriel de TPS/TVQ. Les dates se recalculent chaque année ; une date qui tombe un samedi ou
 * un dimanche est reportée au lundi (les jours fériés ne sont pas pris en compte).
 * ⚠️ Contenu fiscal général : à faire valider par le cabinet avant toute modification.
 */
export type ProfileKey = "individual" | "selfEmployed" | "employer" | "corporation" | "npo";

export type Rule = {
  /** Mois (1 à 12) et jour ; "eom" = dernier jour du mois. `monthly` : le même jour chaque mois. */
  month?: number;
  day: number | "eom";
  monthly?: boolean;
  fr: { title: string; detail: string };
  en: { title: string; detail: string };
};

const instalments: Rule[] = [3, 6, 9, 12].map((m) => ({
  month: m, day: 15,
  fr: { title: "Acompte provisionnel", detail: "Si vous payez votre impôt par acomptes trimestriels" },
  en: { title: "Tax instalment", detail: "If you pay your tax by quarterly instalments" },
}));

const gstQst: Rule[] = [[1, "4e", "4th"], [4, "1er", "1st"], [7, "2e", "2nd"], [10, "3e", "3rd"]].map(([m, f, e]) => ({
  month: m as number, day: "eom" as const,
  fr: { title: `TPS/TVQ : déclaration et paiement du ${f} trimestre`, detail: "Déclarant trimestriel, trimestres civils" },
  en: { title: `GST/QST: ${e} quarter return and payment`, detail: "Quarterly filer, calendar quarters" },
}));

const slips: Rule = {
  month: 2, day: "eom",
  fr: { title: "Feuillets T4 et Relevés 1, avec les sommaires", detail: "Dernier jour de février" },
  en: { title: "T4 and RL-1 slips, with summaries", detail: "Last day of February" },
};

export const profiles: { key: ProfileKey; fr: string; en: string; rules: Rule[] }[] = [
  {
    key: "individual", fr: "Particulier", en: "Individual",
    rules: [
      { month: 3, day: 1, fr: { title: "Cotisation REER pour l'année précédente", detail: "60 jours après la fin de l'année" }, en: { title: "RRSP contribution for the previous year", detail: "60 days after year-end" } },
      { month: 4, day: 30, fr: { title: "Déclarations de revenus T1 et TP-1, et paiement du solde", detail: "Fédéral et Québec" }, en: { title: "T1 and TP-1 income tax returns, and balance owing", detail: "Federal and Quebec" } },
      ...instalments,
    ],
  },
  {
    key: "selfEmployed", fr: "Travailleur autonome", en: "Self-employed",
    rules: [
      { month: 4, day: 30, fr: { title: "Paiement du solde d'impôt", detail: "Le solde est dû le 30 avril, même si la déclaration est due en juin" }, en: { title: "Balance of tax owing", detail: "The balance is due April 30, even though the return is due in June" } },
      { month: 6, day: 15, fr: { title: "Déclarations de revenus T1 et TP-1", detail: "Travailleurs autonomes et leur conjoint" }, en: { title: "T1 and TP-1 income tax returns", detail: "Self-employed people and their spouses" } },
      ...instalments, ...gstQst,
    ],
  },
  {
    key: "employer", fr: "Employeur", en: "Employer",
    rules: [
      { day: 15, monthly: true, fr: { title: "Remise des retenues à la source", detail: "Le 15 du mois suivant, pour un employeur qui remet chaque mois" }, en: { title: "Source deductions remittance", detail: "The 15th of the following month, for a monthly remitter" } },
      slips,
      { month: 3, day: 15, fr: { title: "Déclaration des salaires à la CNESST", detail: "Salaires versés l'année précédente" }, en: { title: "CNESST statement of wages", detail: "Wages paid in the previous year" } },
    ],
  },
  {
    key: "corporation", fr: "Société (PME)", en: "Corporation (SME)",
    rules: [
      { month: 2, day: "eom", fr: { title: "Solde d'impôt de la société", detail: "Deux mois après la fin de l'exercice (trois mois au fédéral pour certaines sociétés privées)" }, en: { title: "Corporate tax balance", detail: "Two months after year-end (three months federally for some private corporations)" } },
      { month: 2, day: "eom", fr: { title: "Feuillets T5 et Relevés 3 (dividendes)", detail: "Dernier jour de février" }, en: { title: "T5 and RL-3 slips (dividends)", detail: "Last day of February" } },
      { month: 6, day: 30, fr: { title: "Déclarations de revenus T2 et CO-17", detail: "Six mois après la fin de l'exercice" }, en: { title: "T2 and CO-17 corporate returns", detail: "Six months after year-end" } },
      ...gstQst,
    ],
  },
  {
    key: "npo", fr: "OBNL", en: "Non-profit",
    rules: [
      slips,
      { month: 6, day: 30, fr: { title: "Déclarations annuelles de l'organisme", detail: "Six mois après la fin de l'exercice : T2 et CO-17.SP, T1044 s'il y a lieu, ou T3010 pour un organisme de bienfaisance" }, en: { title: "The organization's annual returns", detail: "Six months after year-end: T2 and CO-17.SP, T1044 where required, or T3010 for a registered charity" } },
      ...gstQst,
    ],
  },
];

const iso = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;

/** Date d'une règle pour une année (et un mois) donnés, reportée au lundi si elle tombe la fin de semaine. */
function occurrence(rule: Rule, year: number, month: number) {
  const d = rule.day === "eom" ? new Date(Date.UTC(year, month, 0, 12)) : new Date(Date.UTC(year, month - 1, rule.day, 12));
  const wd = d.getUTCDay();
  if (wd === 6) d.setUTCDate(d.getUTCDate() + 2);
  if (wd === 0) d.setUTCDate(d.getUTCDate() + 1);
  return iso(d);
}

/** Prochaines échéances d'un profil à partir d'une date (AAAA-MM-JJ), de la plus proche à la plus lointaine. */
export function nextFor(key: ProfileKey, today: string, limit = 4) {
  const p = profiles.find((x) => x.key === key)!;
  const [y, m] = today.split("-").map(Number);
  const out: { date: string; rule: Rule }[] = [];
  for (const rule of p.rules) {
    const tries = rule.monthly
      ? [0, 1, 2].map((k) => { const mm = m + k; return occurrence(rule, y + Math.floor((mm - 1) / 12), ((mm - 1) % 12) + 1); })
      : [occurrence(rule, y, rule.month!), occurrence(rule, y + 1, rule.month!)];
    const next = tries.find((d) => d >= today);
    if (next) out.push({ date: next, rule });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);
