/** Textes de la nouvelle page d'accueil (FR + EN). */
export const landing = {
  fr: {
    eyebrow: "Cabinet de CPA · Montréal et partout au Canada",
    // Ligne d'outils sous le slogan (révision déc. 2026) : seulement les outils offerts aujourd'hui.
    // `toolsPortal` s'affiche à la place le jour où l'espace client est en ligne (site.portalEnabled).
    tools: [
      { icon: "calendar", t: "Rendez-vous en ligne" },
      { icon: "bell", t: "Rappels d'échéances par courriel" },
      { icon: "chat", t: "Clara, assistante en ligne" },
    ],
    toolsPortal: [
      { icon: "shield", t: "Portail client sécurisé" },
      { icon: "upload", t: "Dépôt de documents en ligne" },
      { icon: "chart", t: "Suivi de dossier" },
    ],
    why: {
      eyebrow: "Pourquoi Othmani CPA",
      h2: "Ce que vous pouvez attendre de nous.",
      items: [
        { icon: "clock", t: "Une réponse rapide", d: "Nous répondons en général dans un délai d'un jour ouvrable." },
        { icon: "receipt", t: "Des honoraires clairs", d: "Vous connaissez l'estimation avant que le travail commence. Pas de facture surprise." },
        { icon: "bell", t: "Des échéances respectées", d: "Chaque date est notée et préparée d'avance, pour vous éviter pénalités et intérêts." },
        { icon: "laptop", t: "Des outils modernes", d: "Plateforme sécurisée, rendez-vous en ligne et logiciels comptables à jour.", dPortal: "Plateforme sécurisée, portail client et logiciels comptables à jour." },
      ],
    },
    helpLabel: "Je cherche de l'aide pour :",
    seeAll: "Toutes les préoccupations",
    secondary: "Voir les dates fiscales",
    replyCard: { t: "Réponse rapide", d: "En général en un jour ouvrable" },
    credCard: { t: "Cabinet de CPA", d: "Membre de l'Ordre des CPA du Québec" },
    ticker: [
      "Société de CPA",
      "Membre de l'Ordre des CPA du Québec",
      "Mandats auprès d'organismes publics",
      "Particuliers et entreprises",
      "Français · English",
      "Partout au Canada",
      "Grand Montréal",
      "Saint-Léonard",
      "Anjou",
      "Saint-Michel",
      "Montréal-Nord",
      "Rivière-des-Prairies",
      "Laval",
      "Longueuil",
    ],
    stats: {
      eyebrow: "Othmani CPA en bref",
      items: [
        { k: "clients", label: "clients accompagnés", d: "Particuliers, familles et entreprises" },
        { k: "businesses", label: "entreprises", d: "Travailleurs autonomes, PME et groupes de sociétés" },
        { k: "reach", value: "Montréal · Canada", label: "notre territoire", d: "Bureau à Saint-Léonard, clients partout au pays" },
        { k: "cpa", value: "Cabinet de CPA", label: "compilation, examen et audit", d: "Membre de l'Ordre des CPA du Québec" },
      ],
    },
    manifesto: {
      eyebrow: "Notre approche",
      big: "Rigueur, clarté et proximité.",
      pre: "Vous ne cherchez pas un ",
      struck: "comptable",
      post: ". Vous voulez vous débarrasser d'un stress.",
      text: [
        "Une lettre de l'impôt qu'on n'ose pas ouvrir. Des reçus dans une boîte à chaussures. Une entreprise qui grandit plus vite que la paperasse. On connaît.",
        "Notre travail, c'est de prendre ce poids sur nos épaules. On vous explique les choses en mots simples, on s'occupe des chiffres et des échéances, et vous retrouvez l'esprit tranquille.",
      ],
      points: [
        { t: "On écoute d'abord", d: "Votre situation, avec vos mots." },
        { t: "On explique simplement", d: "Pas de jargon, des options claires." },
        { t: "On s'en occupe", d: "Et on vous tient au courant." },
      ],
    },
    bento: {
      eyebrow: "Vos préoccupations",
      h2: "Qu'est-ce qui vous préoccupe ?",
      intro: "Choisissez ce qui vous ressemble. Chaque page répond à votre question en quelques lignes, puis vous explique tout.",
      me: "Pour moi",
      biz: "Pour mon entreprise",
      read: "Lire la réponse",
    },
    process: {
      eyebrow: "Comment ça marche",
      h2: "Trois étapes. Aucune paperasse inutile.",
      intro: "Du premier appel jusqu'au dossier réglé, vous savez toujours où vous en êtes.",
      // Révision du site, déc. 2026 : chaque liste sous la bonne étape.
      // `dPortal` remplace `d` seulement quand l'espace client est en ligne (site.portalEnabled).
      steps: [
        {
          t: "Dites-nous ce qui vous préoccupe",
          d: "Par téléphone, par courriel ou avec le formulaire. Une question suffit pour commencer. Après ce premier échange, vous savez :",
          list: ["Ce qui doit être fait, et quand", "Ce qui peut vous faire économiser", "Une estimation des honoraires et des délais"],
        },
        {
          t: "Transmettez vos documents",
          d: "À distance ou directement au bureau de Saint-Léonard. On vous dit exactement quoi fournir, par exemple :",
          dPortal: "À distance par le portail sécurisé, ou directement au bureau de Saint-Léonard. On vous dit exactement quoi fournir, par exemple :",
          list: ["Votre dernier avis de cotisation", "Les lettres reçues de l'impôt, s'il y a lieu", "Vos feuillets ou vos relevés de l'année"],
        },
        {
          t: "Notre équipe s'en occupe",
          d: "Et vous tient au courant à chaque étape. Vous savez toujours où en est votre dossier.",
          list: ["Le mandat et son échéancier", "Un suivi à chaque étape importante", "Un dossier réglé, expliqué en mots simples"],
        },
      ],
    },
  },
  en: {
    eyebrow: "CPA firm · Montreal and across Canada",
    tools: [
      { icon: "calendar", t: "Online booking" },
      { icon: "bell", t: "Deadline reminders by email" },
      { icon: "chat", t: "Clara, online assistant" },
    ],
    toolsPortal: [
      { icon: "shield", t: "Secure client portal" },
      { icon: "upload", t: "Online document drop-off" },
      { icon: "chart", t: "File tracking" },
    ],
    why: {
      eyebrow: "Why Othmani CPA",
      h2: "What you can expect from us.",
      items: [
        { icon: "clock", t: "A quick reply", d: "We usually reply within one business day." },
        { icon: "receipt", t: "Clear fees", d: "You know the estimate before work begins. No surprise invoices." },
        { icon: "bell", t: "Deadlines met", d: "Every date is noted and prepared in advance, to spare you penalties and interest." },
        { icon: "laptop", t: "Modern tools", d: "Secure platform, online booking and up-to-date accounting software.", dPortal: "Secure platform, client portal and up-to-date accounting software." },
      ],
    },
    helpLabel: "I'm looking for help with:",
    seeAll: "All concerns",
    secondary: "See tax deadlines",
    replyCard: { t: "Quick reply", d: "Usually within one business day" },
    credCard: { t: "CPA firm", d: "Member of the Ordre des CPA du Québec" },
    ticker: [
      "CPA firm",
      "Member of the Ordre des CPA du Québec",
      "Mandates for public bodies",
      "Individuals and businesses",
      "English · Français",
      "Across Canada",
      "Greater Montreal",
      "Saint-Léonard",
      "Anjou",
      "Saint-Michel",
      "Montréal-Nord",
      "Rivière-des-Prairies",
      "Laval",
      "Longueuil",
    ],
    stats: {
      eyebrow: "Othmani CPA at a glance",
      items: [
        { k: "clients", label: "clients served", d: "Individuals, families and businesses" },
        { k: "businesses", label: "businesses", d: "Self-employed, SMEs and groups of companies" },
        { k: "reach", value: "Montreal · Canada", label: "where we work", d: "Office in Saint-Léonard, clients across the country" },
        { k: "cpa", value: "CPA firm", label: "compilation, review and audit", d: "Member of the Ordre des CPA du Québec" },
      ],
    },
    manifesto: {
      eyebrow: "Our approach",
      big: "Rigour, clarity and proximity.",
      pre: "You're not looking for an ",
      struck: "accountant",
      post: ". You want to get rid of a worry.",
      text: [
        "A letter from the tax authorities you don't dare open. Receipts in a shoebox. A business growing faster than the paperwork. We get it.",
        "Our job is to take that weight off your shoulders. We explain things in plain language, handle the numbers and the deadlines, and you get your peace of mind back.",
      ],
      points: [
        { t: "We listen first", d: "Your situation, in your words." },
        { t: "We explain simply", d: "No jargon, clear options." },
        { t: "We take care of it", d: "And keep you posted." },
      ],
    },
    bento: {
      eyebrow: "Your concerns",
      h2: "What's on your mind?",
      intro: "Pick what sounds like you. Each page answers your question in a few lines, then explains everything.",
      me: "For me",
      biz: "For my business",
      read: "Read the answer",
    },
    process: {
      eyebrow: "How it works",
      h2: "Three steps. No unnecessary paperwork.",
      intro: "From the first call until your file is settled, you always know where things stand.",
      steps: [
        {
          t: "Tell us what's on your mind",
          d: "By phone, by email or with the form. One question is enough to get started. After this first exchange, you know:",
          list: ["What needs to be done, and when", "What could save you money", "An estimate of fees and timelines"],
        },
        {
          t: "Send us your documents",
          d: "Remotely or in person at our Saint-Léonard office. We tell you exactly what to provide, for example:",
          dPortal: "Remotely through the secure portal, or in person at our Saint-Léonard office. We tell you exactly what to provide, for example:",
          list: ["Your latest notice of assessment", "Any letters from the tax authorities", "Your slips or statements for the year"],
        },
        {
          t: "Our team takes care of it",
          d: "And keeps you posted at every step. You always know where your file stands.",
          list: ["The engagement and its timeline", "Follow-up at every key step", "A settled file, explained in plain language"],
        },
      ],
    },
  },
};
