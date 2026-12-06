// All copy, FR first then EN. Services are generated from SERVICES; prices come from config.mjs.

export const UI = {
  fr: {
    nav: { services: "Services", pricing: "Tarifs", about: "À propos", faq: "FAQ", quote: "Devis gratuit" },
    call: "Appeler", quoteCta: "Obtenir un devis gratuit", quoteShort: "Devis gratuit", seePrices: "Voir les tarifs",
    from: "à partir de", perHour: "/ h", perCleaner: "par préposé(e)", taxes: "Taxes en sus.",
    hoursTitle: "Heures de service", closed: "Fermé",
    days: { Monday: "Lundi", Tuesday: "Mardi", Wednesday: "Mercredi", Thursday: "Jeudi", Friday: "Vendredi", Saturday: "Samedi", Sunday: "Dimanche" },
    areaTitle: "Zone desservie", areaText: "Nous nous déplaçons sans frais dans ces secteurs. Ailleurs ? Demandez : on trouve souvent une solution.",
    footerTag: "Entreprise de nettoyage résidentiel et commercial.",
    privacy: "Confidentialité", sitemap: "Plan du site", rights: "Tous droits réservés.",
    langSwitch: "English", skip: "Aller au contenu",
    includes: "Ce qui est inclus", excludes: "Non inclus (sur demande)", duration: "Durée typique",
    otherServices: "Nos autres services", readyTitle: "Prêt à retrouver un espace impeccable ?",
    readyText: "Répondez à 6 questions, on vous envoie un prix ferme en moins de 24 h ouvrables. Sans engagement.",
    reviewTitle: "Ce que disent nos clients", leaveReview: "Laisser un avis Google",
    guarantee: "Garantie satisfaction", insured: "Assurés et cautionnés", vetted: "Équipe vérifiée", eco: "Produits écoresponsables",
    consentBanner: "Nous utilisons un cookie de mesure d'audience uniquement si vous acceptez.", accept: "Accepter", refuse: "Refuser",
    formTitle: "Demande de devis gratuit", formIntro: "Réponse en moins de 24 h ouvrables. Vos informations servent uniquement à préparer votre devis.",
    f: {
      name: "Nom complet", phone: "Téléphone", email: "Courriel", postal: "Code postal (du lieu à nettoyer)",
      service: "Type de service", size: "Taille du lieu", frequency: "Fréquence", date: "Date souhaitée",
      notes: "Détails utiles (animaux, accès, zones prioritaires…)", consent: "J'accepte d'être contacté(e) au sujet de ma demande.",
      send: "Envoyer ma demande", sending: "Envoi…",
      sizes: ["Studio / 1 chambre", "2 chambres", "3 chambres", "4 chambres et plus", "Bureau / commerce (préciser la superficie)"],
      freq: ["Une seule fois", "Chaque semaine", "Aux deux semaines", "Chaque mois"],
      ok: "Merci ! Votre demande est envoyée. Nous vous répondons rapidement, en général le jour même.",
      err: "L'envoi n'a pas fonctionné. Appelez-nous ou écrivez-nous directement :",
    },
  },
  en: {
    nav: { services: "Services", pricing: "Pricing", about: "About", faq: "FAQ", quote: "Free quote" },
    call: "Call", quoteCta: "Get a free quote", quoteShort: "Free quote", seePrices: "See pricing",
    from: "from", perHour: "/ hr", perCleaner: "per cleaner", taxes: "Plus taxes.",
    hoursTitle: "Service hours", closed: "Closed",
    days: { Monday: "Monday", Tuesday: "Tuesday", Wednesday: "Wednesday", Thursday: "Thursday", Friday: "Friday", Saturday: "Saturday", Sunday: "Sunday" },
    areaTitle: "Service area", areaText: "No travel fee in these areas. Somewhere else? Ask: we can usually work something out.",
    footerTag: "Residential and commercial cleaning company.",
    privacy: "Privacy", sitemap: "Sitemap", rights: "All rights reserved.",
    langSwitch: "Français", skip: "Skip to content",
    includes: "What's included", excludes: "Not included (on request)", duration: "Typical duration",
    otherServices: "Our other services", readyTitle: "Ready for a spotless space?",
    readyText: "Answer 6 questions and get a firm price within 24 business hours. No commitment.",
    reviewTitle: "What our clients say", leaveReview: "Leave a Google review",
    guarantee: "Satisfaction guarantee", insured: "Insured & bonded", vetted: "Vetted team", eco: "Eco-friendly products",
    consentBanner: "We set an analytics cookie only if you accept.", accept: "Accept", refuse: "Decline",
    formTitle: "Free quote request", formIntro: "Reply within 24 business hours. Your details are used only to prepare your quote.",
    f: {
      name: "Full name", phone: "Phone", email: "Email", postal: "Postal code (of the place to clean)",
      service: "Service type", size: "Size of the space", frequency: "Frequency", date: "Preferred date",
      notes: "Helpful details (pets, access, priority areas…)", consent: "I agree to be contacted about my request.",
      send: "Send my request", sending: "Sending…",
      sizes: ["Studio / 1 bedroom", "2 bedrooms", "3 bedrooms", "4+ bedrooms", "Office / retail (specify square footage)"],
      freq: ["One time", "Weekly", "Every two weeks", "Monthly"],
      ok: "Thank you! Your request has been sent. We reply quickly, usually the same day.",
      err: "Sending failed. Call or email us directly:",
    },
  },
};

// Page keys → paths per language. The build uses them for nav, hreflang and the sitemap.
export const PAGES = [
  { key: "home", path: { fr: "/fr/", en: "/en/" }, title: { fr: "Entreprise de nettoyage à Montréal", en: "Cleaning company in Montréal" },
    desc: { fr: "Nettoyage résidentiel et commercial à Montréal : ménage régulier, grand ménage, déménagement, après-construction. Assurés, garantie 24 h, devis gratuit.", en: "Residential and commercial cleaning in Montréal: regular, deep, move-in/out and post-construction cleaning. Insured, 24-hour guarantee, free quotes." } },
  { key: "services", path: { fr: "/fr/services/", en: "/en/services/" }, title: { fr: "Nos services de nettoyage", en: "Our cleaning services" },
    desc: { fr: "Ménage régulier, grand ménage, nettoyage de déménagement, après-construction, bureaux et vitres. Prix à partir de et inclusions détaillées.", en: "Regular cleaning, deep cleaning, move-in/out, post-construction, offices and windows. Starting prices and detailed inclusions." } },
  { key: "pricing", path: { fr: "/fr/tarifs/", en: "/en/pricing/" }, title: { fr: "Tarifs de nettoyage", en: "Cleaning prices" },
    desc: { fr: "Tarifs transparents : taux horaire, forfaits par taille de logement, rabais pour service récurrent. Pas de frais cachés.", en: "Transparent pricing: hourly rate, packages by home size, discounts for recurring service. No hidden fees." } },
  { key: "about", path: { fr: "/fr/a-propos/", en: "/en/about/" }, title: { fr: "À propos", en: "About us" },
    desc: { fr: "Une équipe locale, vérifiée et formée, qui traite votre espace comme le sien. Notre histoire, nos valeurs, nos engagements.", en: "A local, vetted and trained team that treats your space like their own. Our story, values and commitments." } },
  { key: "faq", path: { fr: "/fr/faq/", en: "/en/faq/" }, title: { fr: "Questions fréquentes", en: "Frequently asked questions" },
    desc: { fr: "Produits, assurances, annulation, clés, animaux, paiement : toutes les réponses avant de réserver votre ménage.", en: "Products, insurance, cancellation, keys, pets, payment: every answer before you book your cleaning." } },
  { key: "quote", path: { fr: "/fr/devis/", en: "/en/quote/" }, title: { fr: "Devis gratuit", en: "Free quote" },
    desc: { fr: "Demandez un devis de nettoyage gratuit et sans engagement. Réponse en moins de 24 h ouvrables.", en: "Request a free, no-commitment cleaning quote. Reply within 24 business hours." } },
  { key: "privacy", path: { fr: "/fr/confidentialite/", en: "/en/privacy/" }, title: { fr: "Politique de confidentialité", en: "Privacy policy" },
    desc: { fr: "Quelles données nous collectons via le formulaire de devis, pourquoi, et vos droits (Loi 25).", en: "What data we collect through the quote form, why, and your rights (Québec Law 25)." }, noindex: false },
];

// Services: slug per language, copy, inclusions. `price` is a key of BIZ.prices.
export const SERVICES = [
  {
    key: "regular", price: "standard", icon: "home",
    slug: { fr: "menage-regulier", en: "regular-cleaning" },
    name: { fr: "Ménage régulier", en: "Regular house cleaning" },
    short: { fr: "Chaque semaine, aux deux semaines ou chaque mois. La même équipe, la même qualité, un logement toujours accueillant.", en: "Weekly, every two weeks or monthly. The same team, the same standard, a home that's always welcoming." },
    duration: { fr: "2 à 4 h selon la taille", en: "2 to 4 hrs depending on size" },
    intro: { fr: "Le ménage régulier, c'est du temps que vous récupérez chaque semaine. Nous suivons une liste de contrôle de 45 points, pièce par pièce, et nous vous attribuons une équipe fixe qui apprend vos préférences.", en: "Regular cleaning gives you your weekends back. We follow a 45-point room-by-room checklist and assign you a fixed team that learns your preferences." },
    includes: { fr: ["Cuisine : comptoirs, évier, extérieur des électroménagers, plaque de cuisson, micro-ondes intérieur", "Salles de bain : douche, bain, toilette, lavabo, miroirs, robinetterie", "Dépoussiérage de toutes les surfaces accessibles et des meubles", "Aspirateur et lavage de tous les planchers", "Lits faits (draps propres fournis par vous)", "Poubelles vidées, recyclage sorti"], en: ["Kitchen: counters, sink, appliance exteriors, stovetop, microwave interior", "Bathrooms: shower, tub, toilet, sink, mirrors, fixtures", "Dusting of all reachable surfaces and furniture", "Vacuuming and mopping of all floors", "Beds made (fresh linens supplied by you)", "Trash emptied, recycling taken out"] },
    excludes: { fr: ["Intérieur du four et du réfrigérateur", "Vitres extérieures", "Lessive et vaisselle accumulée", "Murs et plafonds"], en: ["Oven and fridge interiors", "Exterior windows", "Laundry and piled-up dishes", "Walls and ceilings"] },
  },
  {
    key: "deep", price: "deep", icon: "sparkle",
    slug: { fr: "grand-menage", en: "deep-cleaning" },
    name: { fr: "Grand ménage", en: "Deep cleaning" },
    short: { fr: "Le ménage du printemps, à n'importe quelle saison. Chaque coin, chaque plinthe, chaque poignée.", en: "Spring cleaning, any season. Every corner, every baseboard, every handle." },
    duration: { fr: "4 à 8 h", en: "4 to 8 hrs" },
    intro: { fr: "Recommandé avant un premier ménage régulier, après des travaux légers ou quand la maison a besoin d'une remise à zéro. Nous ajoutons au ménage régulier tout ce qui s'accumule avec le temps.", en: "Recommended before a first regular cleaning, after light work, or when the house simply needs a reset. We add to the regular checklist everything that builds up over time." },
    includes: { fr: ["Tout le ménage régulier", "Intérieur du four, du réfrigérateur et des armoires (vidées)", "Plinthes, cadres de portes, interrupteurs, poignées", "Détartrage complet des salles de bain, joints et grilles de ventilation", "Dessous et derrière les meubles déplaçables", "Fenêtres intérieures et rebords"], en: ["Everything in regular cleaning", "Oven, fridge and cabinet interiors (emptied)", "Baseboards, door frames, switches, handles", "Full bathroom descaling, grout and vent covers", "Under and behind movable furniture", "Interior windows and sills"] },
    excludes: { fr: ["Moisissure importante (travaux spécialisés)", "Nettoyage de tapis à l'extraction", "Déchets volumineux"], en: ["Significant mould (specialist work)", "Carpet extraction cleaning", "Bulky waste removal"] },
  },
  {
    key: "move", price: "move", icon: "box",
    slug: { fr: "nettoyage-demenagement", en: "move-in-move-out-cleaning" },
    name: { fr: "Nettoyage de déménagement", en: "Move-in / move-out cleaning" },
    short: { fr: "Rendez les clés sans stress, ou emménagez dans un logement vraiment propre. Logement vide, résultat garanti.", en: "Hand over the keys stress-free, or move into a truly clean home. Empty unit, guaranteed result." },
    duration: { fr: "4 à 8 h", en: "4 to 8 hrs" },
    intro: { fr: "Le 1er juillet et toute l'année. Nous nettoyons un logement vide de haut en bas, armoires et électroménagers inclus, pour récupérer votre dépôt ou accueillir vos locataires.", en: "On July 1st and all year round. We clean an empty unit top to bottom, cabinets and appliances included, so you get your deposit back or welcome your tenants." },
    includes: { fr: ["Tout le grand ménage", "Intérieur de tous les placards, armoires et tiroirs", "Tous les électroménagers laissés sur place, intérieur et extérieur", "Luminaires, plafonniers et ventilateurs", "Balcon balayé", "Photos avant/après sur demande pour le propriétaire"], en: ["Everything in deep cleaning", "Interior of every closet, cabinet and drawer", "All appliances left in place, inside and out", "Light fixtures, ceiling lights and fans", "Balcony swept", "Before/after photos on request for the landlord"] },
    excludes: { fr: ["Retouches de peinture et réparations", "Enlèvement de meubles"], en: ["Paint touch-ups and repairs", "Furniture removal"] },
  },
  {
    key: "post", price: "post", icon: "hammer",
    slug: { fr: "nettoyage-apres-construction", en: "post-construction-cleaning" },
    name: { fr: "Après-construction", en: "Post-construction cleaning" },
    short: { fr: "Poussière fine, résidus de plâtre, traces de colle : nous livrons un chantier prêt à habiter.", en: "Fine dust, plaster residue, adhesive marks: we deliver a site that's ready to live in." },
    duration: { fr: "1 à 3 passages", en: "1 to 3 passes" },
    intro: { fr: "La poussière de rénovation se redépose pendant des jours. Nous travaillons en deux passages espacés (brut, puis finition) avec des aspirateurs HEPA et des chiffons microfibres pour un résultat net et durable.", en: "Renovation dust keeps settling for days. We work in two spaced passes (rough, then final) with HEPA vacuums and microfibre cloths for a clean, lasting result." },
    includes: { fr: ["Dépoussiérage HEPA de toutes les surfaces, murs et plafonds inclus", "Retrait des étiquettes, résidus de colle et éclaboussures de peinture", "Nettoyage des fenêtres, cadres et moustiquaires", "Intérieur des armoires et des conduits accessibles", "Planchers récurés et finis selon le matériau", "Évacuation des petits débris"], en: ["HEPA dusting of every surface, walls and ceilings included", "Removal of stickers, adhesive residue and paint splatter", "Window, frame and screen cleaning", "Cabinet interiors and accessible ducts", "Floors scrubbed and finished by material", "Small debris removal"] },
    excludes: { fr: ["Déchets de construction (conteneur)", "Nettoyage de conduits de ventilation"], en: ["Construction waste (container)", "Duct cleaning"] },
  },
  {
    key: "office", price: "hourlyCommercial", hourly: true, icon: "building",
    slug: { fr: "entretien-bureaux-commerces", en: "office-commercial-cleaning" },
    name: { fr: "Bureaux et commerces", en: "Office & commercial cleaning" },
    short: { fr: "Entretien de bureaux, cliniques, boutiques et copropriétés, en soirée ou tôt le matin. Contrat flexible.", en: "Offices, clinics, shops and condo common areas, evenings or early mornings. Flexible contract." },
    duration: { fr: "Selon l'horaire convenu", en: "On your agreed schedule" },
    intro: { fr: "Un espace propre, c'est votre image et la santé de votre équipe. Nous établissons un cahier des charges, un calendrier et un point de contact unique. Facturation mensuelle, sans contrat à long terme imposé.", en: "A clean space is your image and your team's health. We set up a scope of work, a schedule and a single point of contact. Monthly billing, no forced long-term contract." },
    includes: { fr: ["Postes de travail, salles de réunion et aires communes", "Cuisinette et salles de bain réapprovisionnées (consommables fournis sur demande)", "Planchers, tapis et entrées", "Désinfection des points de contact", "Gestion des déchets et du recyclage", "Rapport de visite numérique"], en: ["Workstations, meeting rooms and common areas", "Kitchenette and restrooms restocked (supplies on request)", "Floors, carpets and entrances", "High-touch point disinfection", "Waste and recycling management", "Digital visit report"] },
    excludes: { fr: ["Décapage et cirage de planchers (devis séparé)", "Vitres en hauteur"], en: ["Floor stripping and waxing (separate quote)", "High-rise windows"] },
  },
  {
    key: "windows", price: "windows", icon: "window",
    slug: { fr: "lavage-de-vitres", en: "window-cleaning" },
    name: { fr: "Lavage de vitres", en: "Window cleaning" },
    short: { fr: "Intérieur et extérieur jusqu'au 3e étage, cadres et moustiquaires inclus. Sans traces.", en: "Inside and out up to the 3rd floor, frames and screens included. Streak-free." },
    duration: { fr: "1 à 3 h", en: "1 to 3 hrs" },
    intro: { fr: "À l'eau pure et à la perche, ou à la raclette traditionnelle selon la surface. Idéal au printemps et à l'automne, ou en complément d'un grand ménage.", en: "Pure-water pole or traditional squeegee depending on the surface. Ideal in spring and fall, or added to a deep clean." },
    includes: { fr: ["Vitres intérieures et extérieures", "Cadres, rebords et rails", "Moustiquaires retirées et lavées", "Portes-fenêtres et portes vitrées"], en: ["Interior and exterior panes", "Frames, sills and tracks", "Screens removed and washed", "Patio doors and glass doors"] },
    excludes: { fr: ["Au-delà du 3e étage (nacelle requise)", "Retrait de peinture ou de ciment sur le verre"], en: ["Above the 3rd floor (lift required)", "Paint or cement removal from glass"] },
  },
];

export const WHY = {
  fr: [
    ["Équipe vérifiée et formée", "Vérification des antécédents, formation de 20 h et période d'essai supervisée pour chaque préposé(e). Vous recevez le nom de votre équipe avant la visite."],
    ["Assurés et cautionnés", `Responsabilité civile de {INSURANCE} et cautionnement. Un bris ? On le remplace, sans discussion.`],
    ["Garantie 24 h", "Pas satisfait d'une zone ? Prévenez-nous dans les 24 h et nous revenons la refaire gratuitement."],
    ["Produits écoresponsables", "Produits certifiés ÉcoLogo ou faits à base de plantes par défaut, sans parfum sur demande. Sécuritaires pour les enfants et les animaux."],
    ["Prix fixe, pas de surprise", "Le prix du devis est le prix de la facture. Les ajouts se décident avec vous, avant."],
    ["Réservation simple", "Devis en 24 h, confirmation par texto, rappel la veille, paiement en ligne ou par virement."],
  ],
  en: [
    ["Vetted, trained team", "Background check, 20 hours of training and a supervised trial period for every cleaner. You get your team's names before the visit."],
    ["Insured and bonded", `{INSURANCE} liability insurance and bonding. Something breaks? We replace it, no argument.`],
    ["24-hour guarantee", "Not happy with an area? Tell us within 24 hours and we come back to redo it free of charge."],
    ["Eco-friendly products", "EcoLogo-certified or plant-based products by default, fragrance-free on request. Safe for kids and pets."],
    ["Fixed price, no surprises", "The quoted price is the invoiced price. Add-ons are agreed with you, beforehand."],
    ["Simple booking", "Quote in 24 hours, text confirmation, reminder the day before, pay online or by e-transfer."],
  ],
};

export const STEPS = {
  fr: [["Demandez", "Remplissez le formulaire ou appelez-nous. Six questions suffisent."], ["Recevez votre prix", "Un devis ferme par courriel en moins de 24 h ouvrables, avec la liste exacte des inclusions."], ["On s'occupe du reste", "Votre équipe arrive à l'heure, avec son matériel. Vous n'avez rien à fournir."]],
  en: [["Ask", "Fill in the form or call us. Six questions are enough."], ["Get your price", "A firm quote by email within 24 business hours, with the exact list of inclusions."], ["We handle the rest", "Your team arrives on time with their own supplies. You provide nothing."]],
};

// Real client reviews only, with written consent. Leave empty until you have them; the section hides itself.
// Format: { name: "Marie L.", area: "Rosemont", text: { fr: "...", en: "..." }, rating: 5 }
export const TESTIMONIALS = [];

export const PRICING_NOTES = {
  fr: ["Prix pour un logement en état normal d'entretien. Un logement très encombré ou très sale est facturé au taux horaire.", "Rabais service récurrent : −15 % chaque semaine, −10 % aux deux semaines, −5 % chaque mois.", "Déplacement inclus dans la zone desservie. Stationnement payant refacturé au coût réel.", "Nous fournissons tout le matériel et les produits. Vos produits si vous préférez, sans supplément.", "Paiement par carte, virement Interac ou facture mensuelle (commercial). Taxes en sus."],
  en: ["Prices are for a home in normal condition. A very cluttered or very dirty home is billed at the hourly rate.", "Recurring discount: −15% weekly, −10% every two weeks, −5% monthly.", "Travel included within the service area. Paid parking billed at cost.", "We bring all equipment and products. Your products if you prefer, at no extra charge.", "Pay by card, Interac e-transfer or monthly invoice (commercial). Plus taxes."],
};

export const PACKAGES = {
  fr: [
    { name: "Studio / 1 chambre", standard: 0, deep: 0, move: 0 },
    { name: "2 chambres", standard: 40, deep: 70, move: 80 },
    { name: "3 chambres", standard: 80, deep: 140, move: 160 },
    { name: "4 chambres et plus", standard: 130, deep: 220, move: 250 },
  ],
  en: [
    { name: "Studio / 1 bedroom", standard: 0, deep: 0, move: 0 },
    { name: "2 bedrooms", standard: 40, deep: 70, move: 80 },
    { name: "3 bedrooms", standard: 80, deep: 140, move: 160 },
    { name: "4+ bedrooms", standard: 130, deep: 220, move: 250 },
  ],
};

export const ABOUT = {
  fr: {
    lead: "Une entreprise de quartier, pas une franchise.",
    body: [
      "{FOUNDER} a fondé {COMPANY} en {FOUNDED} après dix ans à gérer l'entretien d'immeubles. Le constat était simple : les gens ne veulent pas « un service de ménage », ils veulent rentrer chez eux et respirer. Et ils veulent savoir qui entre chez eux.",
      "C'est pourquoi nous travaillons en petites équipes fixes, salariées et formées chez nous, jamais en sous-traitance. Chaque préposé(e) est payé(e) au-dessus du marché, parce qu'un travail bien fait commence par des gens respectés.",
      "Nous servons {CITY} et ses environs : des appartements du Plateau aux bureaux du centre-ville, en passant par les copropriétés de Laval et de la Rive-Sud.",
    ],
    values: [["Fiabilité", "On arrive à l'heure prévue. Si un imprévu survient, vous le savez avant nous-mêmes d'être en retard."], ["Respect", "De votre espace, de vos objets, de votre intimité. Et de nos employé(e)s."], ["Transparence", "Un prix, une liste d'inclusions, une facture. Rien de caché."], ["Durabilité", "Produits écoresponsables, microfibres lavables, dosage précis. Propre pour vous, propre pour la ville."]],
  },
  en: {
    lead: "A neighbourhood company, not a franchise.",
    body: [
      "{FOUNDER} founded {COMPANY} in {FOUNDED} after ten years managing building maintenance. The insight was simple: people don't want \"a cleaning service\", they want to come home and breathe. And they want to know who's coming into their home.",
      "That's why we work in small, fixed teams who are employed and trained by us, never subcontracted. Every cleaner is paid above market rate, because good work starts with respected people.",
      "We serve {CITY} and the surrounding area: from Plateau apartments to downtown offices, to condo buildings in Laval and the South Shore.",
    ],
    values: [["Reliability", "We arrive at the scheduled time. If something comes up, you know before we're late."], ["Respect", "For your space, your belongings, your privacy. And for our employees."], ["Transparency", "One price, one list of inclusions, one invoice. Nothing hidden."], ["Sustainability", "Eco-friendly products, washable microfibre, precise dosing. Clean for you, clean for the city."]],
  },
};

export const FAQ = {
  fr: [
    ["Dois-je être présent(e) pendant le ménage ?", "Non. La majorité de nos clients nous laissent une clé, un code ou une boîte à clés. Les clés sont identifiées par un code, jamais par une adresse, et conservées dans un coffre."],
    ["Fournissez-vous les produits et le matériel ?", "Oui, tout : aspirateur HEPA, vadrouilles, microfibres et produits écoresponsables. Si vous préférez vos propres produits, dites-le-nous."],
    ["Vos produits sont-ils sécuritaires pour les enfants et les animaux ?", "Oui. Nous utilisons par défaut des produits certifiés ÉcoLogo ou à base de plantes. Sur demande, nous travaillons sans parfum."],
    ["Êtes-vous assurés ?", "Oui : assurance responsabilité civile de {INSURANCE} et cautionnement de nos employé(e)s. Nous vous fournissons l'attestation sur demande."],
    ["Et si je ne suis pas satisfait(e) ?", "Prévenez-nous dans les 24 h : nous revenons refaire la zone concernée gratuitement. C'est notre garantie, sans petits caractères."],
    ["Comment fixez-vous le prix ?", "Selon le type de service, la taille du logement, son état et la fréquence. Le devis est ferme : le prix annoncé est celui facturé, sauf ajout décidé avec vous avant la visite."],
    ["Puis-je annuler ou déplacer un rendez-vous ?", "Oui, sans frais jusqu'à 48 h avant. Entre 48 h et 24 h, 50 % est facturé. Moins de 24 h ou porte fermée à l'arrivée : la visite est facturée."],
    ["Est-ce toujours la même équipe ?", "Pour un service récurrent, oui. Si un(e) membre est absent(e), un(e) remplaçant(e) formé(e) de la même façon vient avec un(e) collègue habituel(le)."],
    ["Comment payer ?", "Carte de crédit en ligne, virement Interac ou, pour les entreprises, facture mensuelle payable à 30 jours. Les taxes (TPS/TVQ) s'ajoutent."],
    ["Faites-vous le lavage et la vaisselle ?", "Sur demande, au taux horaire. Précisez-le dans votre demande de devis pour que nous prévoyions le temps."],
    ["Travaillez-vous les week-ends et les soirs ?", "Le samedi, oui. Les soirs de semaine, pour les bureaux et commerces. Le dimanche, sur entente seulement."],
    ["Faut-il un contrat pour le ménage récurrent ?", "Non. Vous pouvez arrêter à tout moment avec un préavis de 7 jours. Le rabais récurrent s'applique dès la deuxième visite."],
  ],
  en: [
    ["Do I need to be home during the cleaning?", "No. Most of our clients leave us a key, a code or a lockbox. Keys are labelled with a code, never an address, and kept in a safe."],
    ["Do you bring products and equipment?", "Yes, everything: HEPA vacuum, mops, microfibre and eco-friendly products. If you prefer your own products, just tell us."],
    ["Are your products safe for children and pets?", "Yes. By default we use EcoLogo-certified or plant-based products. On request, we work fragrance-free."],
    ["Are you insured?", "Yes: {INSURANCE} liability insurance and bonding for our employees. We provide the certificate on request."],
    ["What if I'm not satisfied?", "Tell us within 24 hours: we come back and redo the area free of charge. That's our guarantee, no fine print."],
    ["How do you set the price?", "By service type, home size, condition and frequency. The quote is firm: the quoted price is the invoiced price, unless an add-on is agreed with you before the visit."],
    ["Can I cancel or reschedule?", "Yes, free of charge up to 48 hours before. Between 48 and 24 hours, 50% is billed. Under 24 hours or locked out on arrival: the visit is billed."],
    ["Is it always the same team?", "For recurring service, yes. If a team member is away, an identically trained replacement comes with one of your usual cleaners."],
    ["How do I pay?", "Credit card online, Interac e-transfer or, for businesses, a monthly invoice payable within 30 days. Taxes (GST/QST) are added."],
    ["Do you do laundry and dishes?", "On request, at the hourly rate. Mention it in your quote request so we plan the time."],
    ["Do you work weekends and evenings?", "Saturdays, yes. Weekday evenings for offices and shops. Sundays by arrangement only."],
    ["Is there a contract for recurring cleaning?", "No. You can stop anytime with 7 days' notice. The recurring discount applies from the second visit."],
  ],
};

export const PRIVACY = {
  fr: [
    ["Qui nous sommes", "{LEGAL} (« {COMPANY} »), {ADDRESS}. Responsable de la protection des renseignements personnels : {FOUNDER}, joignable à {EMAIL}."],
    ["Ce que nous collectons", "Via le formulaire de devis : nom, téléphone, courriel, code postal, type de service et détails que vous choisissez de nous donner. Via le site : un cookie de mesure d'audience, uniquement si vous l'acceptez."],
    ["Pourquoi", "Préparer votre devis, planifier et exécuter le service, vous facturer, et respecter nos obligations légales. Nous n'utilisons pas vos données à d'autres fins et ne les vendons jamais."],
    ["Combien de temps", "Demandes de devis sans suite : 12 mois. Clients : la durée de la relation plus 7 ans pour les obligations fiscales."],
    ["Avec qui", "Nos fournisseurs techniques (hébergement du site, traitement du formulaire, facturation), liés par contrat et situés au Canada ou aux États-Unis. Jamais de vente ni de partage à des fins publicitaires."],
    ["Vos droits", "Accéder à vos renseignements, les corriger, les faire supprimer, retirer votre consentement. Écrivez à {EMAIL} ; nous répondons dans les 30 jours. Vous pouvez aussi vous adresser à la Commission d'accès à l'information du Québec."],
  ],
  en: [
    ["Who we are", "{LEGAL} (\"{COMPANY}\"), {ADDRESS}. Person in charge of personal information protection: {FOUNDER}, reachable at {EMAIL}."],
    ["What we collect", "Through the quote form: name, phone, email, postal code, service type and the details you choose to give us. Through the site: one analytics cookie, only if you accept it."],
    ["Why", "To prepare your quote, schedule and deliver the service, invoice you, and meet our legal obligations. We don't use your data for anything else and never sell it."],
    ["How long", "Quote requests that don't go ahead: 12 months. Clients: the length of the relationship plus 7 years for tax obligations."],
    ["With whom", "Our technical providers (site hosting, form processing, invoicing), bound by contract and located in Canada or the United States. Never sold or shared for advertising."],
    ["Your rights", "Access your information, correct it, have it deleted, withdraw consent. Write to {EMAIL}; we reply within 30 days. You may also contact the Commission d'accès à l'information du Québec."],
  ],
};
