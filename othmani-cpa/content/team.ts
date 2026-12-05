/** Membres de l'équipe : noms, titres et courte présentation (sans photo, à la demande du cabinet). */
export type Member = {
  id: string;
  name: string;
  fr: { role: string; text: string };
  en: { role: string; text: string };
};

export const team: Member[] = [
  {
    id: "zouhaier",
    name: "Zouhaier Othmani",
    fr: { role: "CPA – Associé", text: "Membre de l'Ordre des CPA du Québec. Il supervise chaque dossier et signe les missions d'examen et d'audit." },
    en: { role: "CPA – Partner", text: "Member of the Ordre des CPA du Québec. He oversees every file and signs review and audit engagements." },
  },
  {
    id: "racha",
    name: "Racha Ghazoini",
    fr: { role: "Technicienne comptable", text: "Racha prépare les dossiers, fait le suivi de vos documents et répond à vos questions au quotidien." },
    en: { role: "Accounting technician", text: "Racha prepares files, follows up on your documents and answers your day-to-day questions." },
  },
];
