/**
 * Textes de la page Certification (FR + EN). Le français reprend la page d'aperçu approuvée par
 * le cabinet (othmanicpa-apercu, décembre 2026) ; l'anglais en est la traduction, à faire relire.
 */
export const certificationPage = {
  fr: {
    title: "Certification : audit, examen, compilation | CPA",
    description: "Audit, mission d'examen ou compilation : Othmani CPA vous aide à choisir le bon niveau d'assurance pour vos états financiers.",
    eyebrow: "Certification",
    h1: ["Le bon niveau d'assurance pour", "vos états financiers."],
    lead: "Audit, mission d'examen ou compilation : on vous aide à choisir ce que votre banque, vos bailleurs de fonds ou votre conseil d'administration demandent vraiment.",
    book: "Prendre rendez-vous",
    compare: "Comparer les trois",
    levels: {
      eyebrow: "Comparer",
      h2: "Trois niveaux, trois usages.",
      lead: "Le type de rapport choisi influence directement le niveau d'assurance, donc la crédibilité de vos états financiers, de même que le coût du mandat. Cliquez sur un niveau.",
      cost: "Coût relatif",
      items: [
        { tag: "Aucune assurance", t: "Compilation", d: "Le CPA présente vos informations financières sous forme d'états financiers, sans les vérifier. Pour vos besoins internes, votre banque à l'occasion, et vos déclarations." },
        { tag: "Assurance modérée", t: "Mission d'examen", d: "Le CPA pose des questions et fait des analyses pour dire si rien ne laisse croire que les états sont faux. Souvent demandé par les prêteurs et les partenaires." },
        { tag: "Assurance raisonnable", t: "Audit", d: "Le niveau le plus élevé : le CPA vérifie les données, les contrôles et les pièces. Souvent exigé pour les subventions, les grands prêts et certains organismes." },
      ],
    },
    who: { t: "Pour qui", list: ["Les petites et moyennes entreprises (PME)", "Les organismes à but non lucratif", "Les garderies privées subventionnées et les CPE", "Les syndicats de copropriété", "Les corporations professionnelles (notaires, médecins et autres)"] },
    ask: { t: "Ce qu'on vous demandera", d: "Une liste précise vous est remise au début du mandat. En général :", list: ["La balance de vérification et le grand livre de l'exercice", "Les relevés bancaires et les conciliations", "Les factures et contrats importants", "Les états financiers de l'an dernier", "Les procès-verbaux et les ententes de financement"] },
    faq: {
      eyebrow: "Questions fréquentes",
      h2: "Avant de choisir.",
      items: [
        { q: "Qui décide du niveau dont j'ai besoin ?", a: "Souvent, c'est la personne qui lira vos états : votre prêteur, un bailleur de fonds, un ministère ou vos membres. On vérifie avec vous ce qui est exigé avant de commencer." },
        { q: "Un examen peut-il remplacer un audit ?", a: "Seulement si le lecteur de vos états l'accepte. Un examen coûte moins cher, mais donne une assurance modérée plutôt que raisonnable." },
        { q: "Pouvez-vous aussi tenir nos livres ?", a: "Oui, avec nos services de comptabilité et d'impartition. Selon le mandat de certification, certaines règles d'indépendance s'appliquent : on vous les explique dès le départ." },
      ],
    },
    cta: { h2: "Parlons de vos chiffres.", d: "Un premier appel pour comprendre votre situation et vous dire comment on peut vous aider. Sans engagement." },
    heroAlt: "Révision de documents financiers avec un stylo, devant un ordinateur portable",
  },
  en: {
    title: "Assurance: audit, review, compilation | CPA",
    description: "Audit, review engagement or compilation: Othmani CPA helps you choose the right level of assurance for your financial statements.",
    eyebrow: "Assurance",
    h1: ["The right level of assurance for", "your financial statements."],
    lead: "Audit, review engagement or compilation: we help you choose what your bank, your funders or your board of directors really require.",
    book: "Book a meeting",
    compare: "Compare the three",
    levels: {
      eyebrow: "Compare",
      h2: "Three levels, three uses.",
      lead: "The type of report you choose directly affects the level of assurance, and therefore the credibility of your financial statements, as well as the cost of the engagement. Click a level.",
      cost: "Relative cost",
      items: [
        { tag: "No assurance", t: "Compilation", d: "The CPA presents your financial information in the form of financial statements, without verifying it. For your internal needs, occasionally your bank, and your tax returns." },
        { tag: "Limited assurance", t: "Review engagement", d: "The CPA makes inquiries and performs analyses to state whether anything suggests the statements are misstated. Often requested by lenders and partners." },
        { tag: "Reasonable assurance", t: "Audit", d: "The highest level: the CPA verifies the data, the controls and the supporting documents. Often required for grants, large loans and certain organizations." },
      ],
    },
    who: { t: "Who it's for", list: ["Small and medium-sized businesses (SMEs)", "Non-profit organizations", "Subsidized private daycares and CPEs", "Condominium syndicates", "Professional corporations (notaries, doctors and others)"] },
    ask: { t: "What we'll ask you for", d: "You receive a precise list at the start of the engagement. In general:", list: ["The trial balance and general ledger for the year", "Bank statements and reconciliations", "Major invoices and contracts", "Last year's financial statements", "Minutes and financing agreements"] },
    faq: {
      eyebrow: "Frequently asked questions",
      h2: "Before you choose.",
      items: [
        { q: "Who decides which level I need?", a: "Often, it is the person who will read your statements: your lender, a funder, a government department or your members. We check with you what is required before we start." },
        { q: "Can a review replace an audit?", a: "Only if the reader of your statements accepts it. A review costs less, but provides limited rather than reasonable assurance." },
        { q: "Can you also keep our books?", a: "Yes, with our accounting and outsourcing services. Depending on the assurance engagement, certain independence rules apply: we explain them to you from the start." },
      ],
    },
    cta: { h2: "Let's talk about your numbers.", d: "A first call to understand your situation and tell you how we can help. No commitment." },
    heroAlt: "Reviewing financial documents with a pen, in front of a laptop",
  },
} as const;
