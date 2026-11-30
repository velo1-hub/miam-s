import type { RouteKey } from "@/lib/routes";

/**
 * Les huit services du cabinet.
 * ⚠️ Les textes français sont ceux du rapport d'amélioration du cabinet (17 novembre 2026), repris tels quels.
 *    Ne pas les reformuler sans l'accord du cabinet. L'anglais en est la traduction fidèle.
 */
export type Service = {
  /** Ancre dans la page Services (identique en français et en anglais). */
  id: string;
  icon: string;
  /** Pages du site qui approfondissent le sujet. */
  more: RouteKey[];
  fr: { menu: string; title: string; text: string };
  en: { menu: string; title: string; text: string };
};

export const services: Service[] = [
  {
    id: "certification",
    icon: "badge",
    more: ["statements"],
    fr: {
      menu: "Certification (compilation, examen, audit)",
      title: "Missions de certification : compilation, examen et audit",
      text: "Des états financiers fiables, préparés selon les normes professionnelles en vigueur. Que ce soit pour votre institution financière, vos investisseurs ou vos besoins de gestion, nous offrons le niveau d'assurance adapté à votre situation : compilation, mission d'examen ou audit.",
    },
    en: {
      menu: "Assurance (compilation, review, audit)",
      title: "Assurance engagements: compilation, review and audit",
      text: "Reliable financial statements, prepared in accordance with current professional standards. Whether for your financial institution, your investors or your own management needs, we offer the level of assurance suited to your situation: compilation, review engagement or audit.",
    },
  },
  {
    id: "tenue-de-livres",
    icon: "layers",
    more: [],
    fr: {
      menu: "Tenue de livres",
      title: "Tenue de livres",
      text: "Une comptabilité à jour, sans tracas. Nous utilisons des outils infonuagiques et des technologies d'automatisation reconnues pour traiter vos transactions avec rigueur et vous donner, en tout temps, une vision claire de vos finances.",
    },
    en: {
      menu: "Bookkeeping",
      title: "Bookkeeping",
      text: "Up-to-date books, without the hassle. We use recognized cloud tools and automation technologies to process your transactions rigorously and give you a clear view of your finances at all times.",
    },
  },
  {
    id: "impots-particuliers",
    icon: "user",
    more: ["personalTaxes", "selfEmployed"],
    fr: {
      menu: "Impôts des particuliers et travailleurs autonomes",
      title: "Impôts des particuliers et des travailleurs autonomes",
      text: "Nous préparons vos déclarations de revenus fédérales et provinciales avec soin, en repérant chaque déduction et crédit auquel vous avez droit. Pour les travailleurs autonomes, nous optimisons vos dépenses d'entreprise et planifions vos acomptes provisionnels.",
    },
    en: {
      menu: "Personal and self-employed taxes",
      title: "Taxes for individuals and the self-employed",
      text: "We prepare your federal and provincial income tax returns with care, identifying every deduction and credit you are entitled to. For the self-employed, we optimize your business expenses and plan your instalment payments.",
    },
  },
  {
    id: "impots-entreprises",
    icon: "building",
    more: ["multiCompanies"],
    fr: {
      menu: "Impôts des entreprises",
      title: "Impôts des entreprises",
      text: "Préparation des déclarations de revenus des sociétés et des déclarations de taxes, dans le respect des échéances. Notre objectif : la conformité complète au coût fiscal le plus bas possible.",
    },
    en: {
      menu: "Corporate taxes",
      title: "Corporate taxes",
      text: "Preparation of corporate income tax returns and sales tax returns, on time. Our goal: full compliance at the lowest possible tax cost.",
    },
  },
  {
    id: "demarrage-tps-tvq",
    icon: "rocket",
    more: ["startBusiness", "salesTax"],
    fr: {
      menu: "Démarrage d'entreprise et inscription TPS/TVQ",
      title: "Démarrage d'entreprise et inscription aux taxes (TPS/TVQ)",
      text: "Vous lancez votre entreprise ? Nous vous conseillons sur la structure juridique la plus avantageuse, nous nous occupons de l'immatriculation et de l'inscription aux fichiers de la TPS et de la TVQ, et nous mettons en place une comptabilité solide dès le premier jour.",
    },
    en: {
      menu: "Business start-up and GST/QST registration",
      title: "Business start-up and sales tax registration (GST/QST)",
      text: "Starting your business? We advise you on the most advantageous legal structure, take care of business registration and GST and QST registration, and set up solid accounting from day one.",
    },
  },
  {
    id: "conseil-fiscal",
    icon: "chart",
    more: ["lifeChanges"],
    fr: {
      menu: "Conseil fiscal",
      title: "Conseil et planification fiscale",
      text: "Des stratégies sur mesure pour réduire légalement votre fardeau fiscal : rémunération optimale, planification de fin d'année, réorganisation, transfert d'entreprise et planification successorale.",
    },
    en: {
      menu: "Tax advisory",
      title: "Tax advisory and planning",
      text: "Tailored strategies to legally reduce your tax burden: optimal remuneration, year-end planning, reorganization, business transfer and estate planning.",
    },
  },
  {
    id: "verifications",
    icon: "letter",
    more: ["taxLetter"],
    fr: {
      menu: "Vérifications et nouvelles cotisations",
      title: "Vérifications fiscales et avis de nouvelle cotisation",
      text: "Vous faites l'objet d'une vérification ou avez reçu un avis de nouvelle cotisation de l'Agence du revenu du Canada ou de Revenu Québec ? Nous analysons votre dossier, communiquons avec les autorités fiscales en votre nom et défendons vos intérêts, y compris par avis d'opposition.",
    },
    en: {
      menu: "Audits and reassessments",
      title: "Tax audits and notices of reassessment",
      text: "Are you being audited, or have you received a notice of reassessment from the Canada Revenue Agency or Revenu Québec? We analyze your file, deal with the tax authorities on your behalf and defend your interests, including through a notice of objection.",
    },
  },
  {
    id: "accompagnement",
    icon: "briefcase",
    more: [],
    fr: {
      menu: "Accompagnement et croissance",
      title: "Accompagnement et croissance d'entreprise",
      text: "Au-delà des chiffres, un partenaire pour votre croissance. Budgets, prévisions, analyse de rentabilité, financement et tableaux de bord : nous vous aidons à prendre de meilleures décisions et à développer vos affaires en toute confiance.",
    },
    en: {
      menu: "Business support and growth",
      title: "Business support and growth",
      text: "Beyond the numbers, a partner for your growth. Budgets, forecasts, profitability analysis, financing and dashboards: we help you make better decisions and grow your business with confidence.",
    },
  },
];

export const servicesText = {
  fr: {
    title: "Services comptables et fiscaux | Othmani CPA",
    description: "Certification, tenue de livres, impôts des particuliers et des entreprises, démarrage, TPS/TVQ, conseil fiscal et vérifications. Cabinet CPA à Montréal.",
    h1: "Nos services",
    tagline: "De la tenue de livres à l'audit : un seul cabinet pour vos chiffres, vos impôts et vos décisions.",
    eyebrow: "Services",
    homeH2: "Ce que nous faisons pour vous",
    homeIntro: "Huit services, une même équipe qui connaît l'ensemble de votre dossier.",
    all: "Tous les services",
    more: "Pour aller plus loin",
    thresholdTitle: "Vous approchez du seuil d'inscription aux taxes ? Parlons-en",
    thresholdText: "Nous regardons vos ventes avec vous et nous vous disons si, et quand, vous devez vous inscrire à la TPS et à la TVQ.",
    ctaTitle: "Parlons de votre situation",
    ctaText: "Choisissez le type de rencontre qui vous convient. Un membre du cabinet confirme le moment avec vous.",
  },
  en: {
    title: "Accounting and tax services | Othmani CPA",
    description: "Assurance, bookkeeping, personal and corporate taxes, start-up, GST/QST, tax advisory and audit support. CPA firm in Montreal.",
    h1: "Our services",
    tagline: "From bookkeeping to audit: one firm for your numbers, your taxes and your decisions.",
    eyebrow: "Services",
    homeH2: "What we do for you",
    homeIntro: "Eight services, one team that knows your whole file.",
    all: "All services",
    more: "Learn more",
    thresholdTitle: "Getting close to the sales tax registration threshold? Let's talk",
    thresholdText: "We look at your sales with you and tell you whether, and when, you need to register for GST and QST.",
    ctaTitle: "Let's talk about your situation",
    ctaText: "Choose the type of meeting that suits you. A member of the firm confirms the time with you.",
  },
} as const;
