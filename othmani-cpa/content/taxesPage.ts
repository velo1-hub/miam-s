/**
 * Textes de la page Impôts des particuliers (FR + EN). Le français reprend la page d'aperçu approuvée
 * par le cabinet (othmanicpa-apercu, décembre 2026) ; l'anglais en est la traduction, à faire relire.
 */
export const taxesPage = {
  fr: {
    title: "Impôts des particuliers à Montréal | Othmani CPA",
    description: "Déclarations fédérale et québécoise des particuliers et des travailleurs autonomes. Faites votre liste de documents et prenez rendez-vous.",
    nav: "Impôts",
    eyebrow: "Impôts des particuliers",
    h1: ["Vos impôts faits", "avec soin."],
    lead: "Une préparation rigoureuse de vos déclarations fédérale et provinciale, la recherche de chaque crédit et déduction auxquels vous avez droit, et un service sécurisé du dépôt des documents jusqu'à la transmission.",
    book: "Prendre rendez-vous",
    list: "Faire ma liste de documents",
    count: { days: "jours", weeks: "semaines", date: "30 avril", label: "Avant la date limite des déclarations" },
    docs: { eyebrow: "Votre liste de documents", h2: "Cochez ce qui vous ressemble.", lead: "La liste se fait toute seule. Imprimez-la ou gardez-la sous la main pour votre rendez-vous." },
    dates: { eyebrow: "Échéancier", h2: "Les dates à ne pas manquer.", lead: "Particulier ou travailleur autonome : voici vos prochaines échéances." },
    faq: {
      eyebrow: "Questions fréquentes",
      h2: "Avant votre rendez-vous.",
      items: [
        { q: "Quand dois-je produire ma déclaration ?", a: "Le 30 avril pour la plupart des particuliers. Les travailleurs autonomes ont jusqu'au 15 juin pour produire, mais le solde d'impôt est dû le 30 avril." },
        { q: "Puis-je vous envoyer mes documents en ligne ?", a: "Oui. Déposez-les dans votre portail client, ou prenez-les en photo : vous voyez tout de suite ce qui manque." },
        { q: "Il me manque un feuillet, que faire ?", a: "Commencez sans lui : on vous dira s'il est essentiel et comment le récupérer auprès de l'ARC ou de Revenu Québec." },
      ],
    },
    more: "Pour aller plus loin",
    cta: { h2: "Parlons de vos chiffres.", d: "Un premier appel pour comprendre votre situation et vous dire comment on peut vous aider. Sans engagement." },
  },
  en: {
    title: "Personal income taxes in Montreal | Othmani CPA",
    description: "Federal and Quebec returns for individuals and the self-employed. Build your document list and book a meeting.",
    nav: "Taxes",
    eyebrow: "Personal taxes",
    h1: ["Your taxes done", "with care."],
    lead: "Rigorous preparation of your federal and provincial returns, a search for every credit and deduction you are entitled to, and a secure service from document submission through to filing.",
    book: "Book a meeting",
    list: "Build my document list",
    count: { days: "days", weeks: "weeks", date: "April 30", label: "Before the filing deadline" },
    docs: { eyebrow: "Your document list", h2: "Check what applies to you.", lead: "The list builds itself. Print it or keep it handy for your meeting." },
    dates: { eyebrow: "Timeline", h2: "Dates not to miss.", lead: "Individual or self-employed: here are your next deadlines." },
    faq: {
      eyebrow: "Frequently asked questions",
      h2: "Before your meeting.",
      items: [
        { q: "When do I have to file my return?", a: "April 30 for most individuals. Self-employed people have until June 15 to file, but the balance of tax is due April 30." },
        { q: "Can I send you my documents online?", a: "Yes. Drop them in your client portal, or take photos of them: you see right away what is missing." },
        { q: "I'm missing a slip. What should I do?", a: "Start without it: we will tell you whether it is essential and how to get it from the CRA or Revenu Québec." },
      ],
    },
    more: "Learn more",
    cta: { h2: "Let's talk about your numbers.", d: "A first call to understand your situation and tell you how we can help. No commitment." },
  },
} as const;
