// Static site generator for the cleaning company website (no dependencies).
//   node cleaning-site/build.mjs   → writes cleaning-site/dist/
// Business facts: src/config.mjs · Copy: src/content.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BIZ } from "./src/config.mjs";
import { UI, PAGES, SERVICES, WHY, STEPS, TESTIMONIALS, PRICING_NOTES, PACKAGES, ABOUT, FAQ, PRIVACY } from "./src/content.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const DIST = join(here, "dist");
const UPDATED = new Date().toISOString().slice(0, 10);
const LOCALE = { fr: "fr-CA", en: "en-CA" };
const LANGS = ["fr", "en"];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const L = (lang, fr, en) => (lang === "fr" ? fr : en);
const money = (n, lang) => (lang === "fr" ? `${n} $` : `$${n}`);
const url = (path) => BIZ.url + path;
const pageBy = (key) => PAGES.find((p) => p.key === key);
const svcPath = (s, lang) => `${pageBy("services").path[lang]}${s.slug[lang]}/`;
const quotePath = (lang, key) => pageBy("quote").path[lang] + (key ? `?service=${key}` : "");
// Replace {PLACEHOLDERS} in copy with config values.
const fill = (s) => String(s)
  .replace(/\{COMPANY\}/g, BIZ.name).replace(/\{LEGAL\}/g, BIZ.legalName).replace(/\{CITY\}/g, BIZ.city)
  .replace(/\{FOUNDED\}/g, BIZ.founded).replace(/\{INSURANCE\}/g, BIZ.insuranceAmount).replace(/\{EMAIL\}/g, BIZ.email)
  .replace(/\{FOUNDER\}/g, BIZ.founder).replace(/\{ADDRESS\}/g, [BIZ.street, `${BIZ.city} (${BIZ.region}) ${BIZ.postal}`].filter(Boolean).join(", "));

// ---------- Brand SVGs ----------
const LOGO = `<svg viewBox="0 0 326 64" role="img" aria-label="${esc(BIZ.name)}"><g transform="translate(2 4)"><path d="M28 0 L34 20 L56 28 L34 36 L28 56 L22 36 L0 28 L22 20 Z" fill="#0E7C8C"/><path d="M28 14 L31 24 L42 28 L31 32 L28 42 L25 32 L14 28 L25 24 Z" fill="#2BB7C9"/><circle cx="50" cy="8" r="4" fill="#F6B93B"/></g><text x="72" y="40" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="800" font-size="30" letter-spacing="-.5" fill="#10283A">Éclat</text><text x="160" y="40" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="500" font-size="30" letter-spacing="-.5" fill="#0E7C8C">Nettoyage</text></svg>`;
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0E7C8C"/><path d="M32 8 L37 26 L56 32 L37 38 L32 56 L27 38 L8 32 L27 26 Z" fill="#fff"/><circle cx="50" cy="14" r="4" fill="#F6B93B"/></svg>`;
const HERO_ART = `<svg viewBox="0 0 480 420" aria-hidden="true"><defs><linearGradient id="g1" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#E3F1F5"/><stop offset="1" stop-color="#D6F3EC"/></linearGradient></defs><rect x="20" y="20" width="440" height="380" rx="36" fill="url(#g1)"/><rect x="60" y="70" width="360" height="200" rx="14" fill="#fff" stroke="#10283A" stroke-opacity=".12" stroke-width="2"/><rect x="60" y="70" width="360" height="22" rx="14" fill="#10283A" opacity=".08"/><rect x="80" y="110" width="150" height="90" rx="8" fill="#2BB7C9" opacity=".22"/><rect x="250" y="110" width="150" height="90" rx="8" fill="#F6B93B" opacity=".25"/><rect x="80" y="214" width="320" height="34" rx="8" fill="#0E7C8C" opacity=".12"/><path d="M110 150 l18 18 l36 -40" fill="none" stroke="#0E7C8C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><g><rect x="318" y="118" width="14" height="150" rx="7" fill="#10283A" transform="rotate(18 325 193)"/><path d="M270 282 q50 -40 100 -10 q-5 70 -60 72 q-55 -2 -40 -62z" fill="#0E7C8C"/><path d="M285 285 q35 -22 70 -8 q0 48 -40 50 q-38 -2 -30 -42z" fill="#2BB7C9"/></g><g fill="#fff" stroke="#0E7C8C" stroke-width="3"><circle cx="120" cy="320" r="18"/><circle cx="165" cy="345" r="11"/><circle cx="95" cy="358" r="9"/></g><g fill="#F6B93B"><path d="M400 60 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 l12 -4z"/><path d="M70 300 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z"/><path d="M430 330 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z"/></g></svg>`;
const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/><path d="M19 17l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/></svg>`,
  hammer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l6 6-2 2-6-6z"/><path d="M12 6L4 14l2 2 8-8"/><path d="M3 21l5-5"/></svg>`,
  building: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/></svg>`,
  window: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15z"/><path d="M5 19l8-8"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>`,
};

// ---------- Components ----------
const fromPrice = (s, lang) => {
  const t = UI[lang];
  const n = BIZ.prices[s.price];
  return s.hourly ? `${t.from} ${money(n, lang)}${t.perHour} <small>${t.perCleaner}</small>` : `${t.from} ${money(n, lang)}`;
};
const serviceCards = (lang, exclude) => `<div class="grid">${SERVICES.filter((s) => s.key !== exclude).map((s) => `<article class="card"><div class="icon">${ICONS[s.icon]}</div><h3><a href="${svcPath(s, lang)}">${esc(s.name[lang])}</a></h3><p>${esc(s.short[lang])}</p><p class="from">${fromPrice(s, lang)}</p></article>`).join("")}</div>`;
const trustRow = (lang) => { const t = UI[lang]; return `<ul class="trust"><li>${ICONS.shield}${t.insured}</li><li>${ICONS.check}${t.guarantee} ${BIZ.guaranteeHours} h</li><li>${ICONS.user}${t.vetted}</li><li>${ICONS.leaf}${t.eco}</li></ul>`; };
const band = (lang) => { const t = UI[lang]; return `<div class="band"><div><h2>${t.readyTitle}</h2><p>${t.readyText}</p></div><div class="cta-row"><a class="btn" href="${quotePath(lang)}" data-event="click_quote">${t.quoteCta}</a><a class="btn btn-ghost" href="tel:${BIZ.phone}" data-event="click_call">${BIZ.phoneDisplay}</a></div></div>`; };
const faqHtml = (lang, items = FAQ[lang]) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(fill(q))}</summary><p>${esc(fill(a))}</p></details>`).join("")}</div>`;
const areaChips = () => `<ul class="area-chips">${BIZ.serviceArea.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`;
function hoursTable(lang) {
  const t = UI[lang];
  const order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const fmt = (h) => (lang === "fr" ? h.replace(":", " h ").replace(" h 00", " h").replace(/^0/, "") : h);
  const rows = order.map((d) => { const h = BIZ.hours.find((x) => x.days.includes(d)); return `<tr data-day="${d}"><th scope="row">${t.days[d]}</th><td>${h ? `${fmt(h.opens)} – ${fmt(h.closes)}` : t.closed}</td></tr>`; });
  return `<table class="hours" data-hours='${esc(JSON.stringify(BIZ.hours))}'>${rows.join("")}</table>`;
}
const nap = () => `<address class="nap"><strong>${esc(BIZ.name)}</strong><br>${BIZ.street ? esc(BIZ.street) + "<br>" : ""}${esc(BIZ.city)} (${BIZ.region}) ${esc(BIZ.postal)}<br><a href="tel:${BIZ.phone}" data-event="click_call">${BIZ.phoneDisplay}</a><br><a href="mailto:${BIZ.email}">${BIZ.email}</a></address>`;
const reviews = (lang) => {
  if (!TESTIMONIALS.length) return "";
  const t = UI[lang];
  return `<section><span class="eyebrow">★★★★★</span><h2>${t.reviewTitle}</h2><div class="reviews">${TESTIMONIALS.map((r) => `<blockquote class="review"><div class="stars" aria-label="${r.rating}/5">${"★".repeat(r.rating)}</div><p>${esc(r.text[lang])}</p><cite>${esc(r.name)} · ${esc(r.area)}</cite></blockquote>`).join("")}</div>${BIZ.googleReviewUrl ? `<p><a class="link-arrow" href="${BIZ.googleReviewUrl}" rel="noopener">${t.leaveReview}</a></p>` : ""}</section>`;
};

// ---------- Pages ----------
function home(lang) {
  const t = UI[lang];
  return `<section class="hero"><div><span class="eyebrow">${L(lang, `Nettoyage résidentiel et commercial · ${BIZ.city}`, `Residential & commercial cleaning · ${BIZ.city}`)}</span>
<h1>${L(lang, "Rentrez chez vous. <br>C'est déjà propre.", "Come home. <br>It's already clean.")}</h1>
<p class="lead">${L(lang, `Ménage régulier, grand ménage, déménagement et entretien de bureaux à ${BIZ.city} et ses environs. Une équipe fixe, assurée et vérifiée, un prix ferme, et la garantie qu'on revient si ce n'est pas parfait.`, `Regular cleaning, deep cleaning, move-outs and office maintenance in ${BIZ.city} and the surrounding area. A fixed, insured and vetted team, a firm price, and a guarantee that we come back if it isn't perfect.`)}</p>
<div class="cta-row"><a class="btn" href="${quotePath(lang)}" data-event="click_quote">${t.quoteCta}</a><a class="btn btn-ghost" href="${pageBy("pricing").path[lang]}">${t.seePrices}</a></div>${trustRow(lang)}</div>
<div class="hero-art">${HERO_ART}</div></section>
<section><span class="eyebrow">${t.nav.services}</span><h2>${L(lang, "Un service pour chaque besoin", "A service for every need")}</h2>${serviceCards(lang)}<p style="margin-top:1.4rem"><a class="link-arrow" href="${pageBy("services").path[lang]}">${L(lang, "Voir tous les détails et inclusions", "See every detail and inclusion")}</a></p></section>
<section class="why"><span class="eyebrow">${L(lang, "Pourquoi nous", "Why us")}</span><h2>${L(lang, "Ce qui change avec nous", "What's different with us")}</h2><div class="grid">${WHY[lang].map(([h, p], i) => `<article class="card"><div class="num">0${i + 1}</div><h3>${esc(h)}</h3><p>${esc(fill(p))}</p></article>`).join("")}</div></section>
<section><span class="eyebrow">${L(lang, "Comment ça marche", "How it works")}</span><h2>${L(lang, "Trois étapes, zéro tracas", "Three steps, zero hassle")}</h2><ol class="steps">${STEPS[lang].map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol></section>
${reviews(lang)}
<section><span class="eyebrow">${t.areaTitle}</span><h2>${L(lang, `${BIZ.city} et les environs`, `${BIZ.city} and surroundings`)}</h2><p>${t.areaText}</p>${areaChips()}</section>
<section><span class="eyebrow">FAQ</span><h2>${L(lang, "Les questions qu'on nous pose le plus", "The questions we hear most")}</h2>${faqHtml(lang, FAQ[lang].slice(0, 5))}<p style="margin-top:1rem"><a class="link-arrow" href="${pageBy("faq").path[lang]}">${L(lang, "Toutes les questions", "All questions")}</a></p></section>
${band(lang)}`;
}

function services(lang) {
  const t = UI[lang];
  return `<section><span class="eyebrow">${t.nav.services}</span><h1>${L(lang, "Nos services de nettoyage", "Our cleaning services")}</h1><p class="lead" style="max-width:40em">${L(lang, "Chaque service suit une liste de contrôle écrite que vous recevez avec votre devis. Les prix indiqués sont des prix de départ ; le devis est ferme.", "Every service follows a written checklist that you receive with your quote. Prices shown are starting prices; the quote is firm.")}</p>${serviceCards(lang)}</section>${band(lang)}`;
}

function servicePage(s, lang) {
  const t = UI[lang];
  const faq = FAQ[lang].filter((_, i) => [0, 1, 4, 5].includes(i));
  return `<section class="svc-head"><div><span class="eyebrow">${t.nav.services}</span><h1>${esc(s.name[lang])}</h1><p class="lead">${esc(fill(s.intro[lang]))}</p><div class="cta-row"><a class="btn" href="${quotePath(lang, s.key)}" data-event="click_quote">${t.quoteCta}</a><a class="btn btn-ghost" href="tel:${BIZ.phone}" data-event="click_call">${t.call} · ${BIZ.phoneDisplay}</a></div>${trustRow(lang)}</div>
<aside class="svc-price"><p class="small" style="margin:0">${t.from}</p><p class="big">${money(BIZ.prices[s.price], lang)}${s.hourly ? `<span style="font-size:1rem;font-weight:500"> ${t.perHour} ${t.perCleaner}</span>` : ""}</p><p class="small">${t.taxes} ${L(lang, "Prix final selon la taille et l'état.", "Final price by size and condition.")}</p><p><strong>${t.duration} :</strong> ${esc(s.duration[lang])}</p></aside></section>
<section class="cols"><div><h2>${t.includes}</h2><ul class="check">${s.includes[lang].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h2>${t.excludes}</h2><ul class="check muted">${s.excludes[lang].map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="small">${L(lang, "Tout ce qui n'est pas listé peut être ajouté au devis, au taux horaire.", "Anything not listed can be added to the quote at the hourly rate.")}</p></div></section>
<section><h2>${L(lang, "Questions fréquentes", "Frequently asked questions")}</h2>${faqHtml(lang, faq)}</section>
<section><h2>${t.otherServices}</h2>${serviceCards(lang, s.key)}</section>${band(lang)}`;
}

function pricing(lang) {
  const t = UI[lang];
  const P = BIZ.prices;
  const cards = [
    { s: SERVICES[0], feat: false, bullets: L(lang, ["Liste de contrôle 45 points", "Équipe fixe", "−15 % à −5 % en récurrent"], ["45-point checklist", "Fixed team", "−15% to −5% recurring"]) },
    { s: SERVICES[1], feat: true, tag: L(lang, "Le plus demandé", "Most popular"), bullets: L(lang, ["Tout le ménage régulier", "Four, frigo, armoires, plinthes", "Fenêtres intérieures"], ["Everything in regular", "Oven, fridge, cabinets, baseboards", "Interior windows"]) },
    { s: SERVICES[2], feat: false, bullets: L(lang, ["Logement vide, de haut en bas", "Placards et électroménagers", "Photos pour le propriétaire"], ["Empty unit, top to bottom", "Closets and appliances", "Photos for the landlord"]) },
  ];
  const rows = PACKAGES[lang].map((p) => `<tr><th scope="row">${esc(p.name)}</th><td class="num">${money(P.standard + p.standard, lang)}</td><td class="num">${money(P.deep + p.deep, lang)}</td><td class="num">${money(P.move + p.move, lang)}</td></tr>`).join("");
  return `<section><span class="eyebrow">${t.nav.pricing}</span><h1>${L(lang, "Des tarifs clairs, sans surprise", "Clear prices, no surprises")}</h1><p class="lead" style="max-width:40em">${L(lang, "Le prix du devis est le prix de la facture. Voici nos prix de départ pour un logement en état normal.", "The quoted price is the invoiced price. Here are our starting prices for a home in normal condition.")}</p>
<div class="price-grid">${cards.map(({ s, feat, tag, bullets }) => `<article class="price-card${feat ? " featured" : ""}">${tag ? `<span class="tag">${tag}</span>` : ""}<h3>${esc(s.name[lang])}</h3><p class="big">${money(P[s.price], lang)} <small>${t.from.replace(/^./, (c) => c.toUpperCase())}</small></p><p class="small">${esc(s.short[lang])}</p><ul class="check">${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul><a class="btn" href="${quotePath(lang, s.key)}" data-event="click_quote">${t.quoteShort}</a></article>`).join("")}</div></section>
<section><h2>${L(lang, "Par taille de logement", "By home size")}</h2><table class="table"><thead><tr><th>${L(lang, "Logement", "Home")}</th><th>${esc(SERVICES[0].name[lang])}</th><th>${esc(SERVICES[1].name[lang])}</th><th>${esc(SERVICES[2].name[lang])}</th></tr></thead><tbody>${rows}</tbody></table>
<h2 style="margin-top:2rem">${L(lang, "Au taux horaire", "Hourly rates")}</h2><table class="table"><tbody><tr><th scope="row">${L(lang, "Résidentiel (lessive, vaisselle, rangement, logement très sale)", "Residential (laundry, dishes, tidying, very dirty home)")}</th><td class="num">${money(P.hourly, lang)}${t.perHour} ${t.perCleaner}</td></tr><tr><th scope="row">${esc(SERVICES[4].name[lang])}</th><td class="num">${money(P.hourlyCommercial, lang)}${t.perHour} ${t.perCleaner}</td></tr><tr><th scope="row">${esc(SERVICES[5].name[lang])}</th><td class="num">${t.from} ${money(P.windows, lang)}</td></tr><tr><th scope="row">${esc(SERVICES[3].name[lang])}</th><td class="num">${t.from} ${money(P.post, lang)}</td></tr></tbody></table>
<h2 style="margin-top:2rem">${L(lang, "Bon à savoir", "Good to know")}</h2><ul class="notes">${PRICING_NOTES[lang].map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>${band(lang)}`;
}

function about(lang) {
  const a = ABOUT[lang];
  return `<section class="narrow prose"><span class="eyebrow">${UI[lang].nav.about}</span><h1>${esc(a.lead)}</h1>${a.body.map((p) => `<p>${esc(fill(p))}</p>`).join("")}
<h2>${L(lang, "Nos valeurs", "Our values")}</h2><div class="grid">${a.values.map(([h, p]) => `<article class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>
<h2>${L(lang, "Nos engagements", "Our commitments")}</h2><ul class="check">${WHY[lang].map(([h, p]) => `<li><strong>${esc(h)}.</strong> ${esc(fill(p))}</li>`).join("")}</ul></section>${band(lang)}`;
}

const faqPage = (lang) => `<section class="narrow"><span class="eyebrow">FAQ</span><h1>${L(lang, "Questions fréquentes", "Frequently asked questions")}</h1>${faqHtml(lang)}<p style="margin-top:1.5rem">${L(lang, "Une autre question ?", "Another question?")} <a href="tel:${BIZ.phone}">${BIZ.phoneDisplay}</a> · <a href="mailto:${BIZ.email}">${BIZ.email}</a></p></section>${band(lang)}`;

function quote(lang) {
  const t = UI[lang], f = t.f;
  const netlify = !BIZ.formEndpoint;
  const opt = (arr) => arr.map((o) => `<option>${esc(o)}</option>`).join("");
  return `<section class="quote-layout"><div><span class="eyebrow">${t.nav.quote}</span><h1>${t.formTitle}</h1><p class="lead">${t.formIntro}</p>
<form id="quote-form" class="form" method="POST" action="${netlify ? "/" : BIZ.formEndpoint}"${netlify ? ' data-netlify="true" name="quote" netlify-honeypot="_gotcha"' : ""} novalidate="">
${netlify ? '<input type="hidden" name="form-name" value="quote">' : ""}<input type="hidden" name="lang" value="${lang}"><p class="hp"><label>Leave empty <input name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
<div class="row"><div class="field"><label for="name">${f.name}</label><input id="name" name="name" required autocomplete="name"></div><div class="field"><label for="phone">${f.phone}</label><input id="phone" name="phone" type="tel" required autocomplete="tel"></div></div>
<div class="row"><div class="field"><label for="email">${f.email}</label><input id="email" name="email" type="email" required autocomplete="email"></div><div class="field"><label for="postal">${f.postal}</label><input id="postal" name="postal" required autocomplete="postal-code" pattern="[A-Za-z]\\d[A-Za-z] ?\\d[A-Za-z]\\d" placeholder="H2X 0X0"></div></div>
<div class="row"><div class="field"><label for="service">${f.service}</label><select id="service" name="service" required>${SERVICES.map((s) => `<option value="${s.key}">${esc(s.name[lang])}</option>`).join("")}</select></div><div class="field"><label for="size">${f.size}</label><select id="size" name="size">${opt(f.sizes)}</select></div></div>
<div class="row"><div class="field"><label for="frequency">${f.frequency}</label><select id="frequency" name="frequency">${opt(f.freq)}</select></div><div class="field"><label for="date">${f.date}</label><input id="date" name="date" type="date" min="${UPDATED}"></div></div>
<div class="field"><label for="notes">${f.notes}</label><textarea id="notes" name="notes"></textarea></div>
<div class="field field-consent"><input id="consent" name="consent" type="checkbox" required value="yes"><label for="consent">${f.consent} <a href="${pageBy("privacy").path[lang]}">${t.privacy}</a>.</label></div>
<button class="btn" type="submit">${f.send}</button></form><div id="form-msg" class="form-msg" hidden></div></div>
<aside><div class="aside-card"><h3>${L(lang, "Vous préférez parler à quelqu'un ?", "Prefer to talk to someone?")}</h3><p><a class="btn btn-sun" href="tel:${BIZ.phone}" data-event="click_call">${t.call} · ${BIZ.phoneDisplay}</a></p>${nap()}</div>
<div class="aside-card"><h3>${t.hoursTitle}</h3><span class="open-now" hidden></span>${hoursTable(lang)}</div>
<div class="aside-card"><h3>${t.areaTitle}</h3>${areaChips()}</div>
<div class="aside-card"><h3>${L(lang, "Ce qui se passe ensuite", "What happens next")}</h3><ol style="margin:0;padding-left:1.2em">${STEPS[lang].map(([h, p]) => `<li><strong>${esc(h)}.</strong> ${esc(p)}</li>`).join("")}</ol></div></aside></section>`;
}

const privacy = (lang) => `<section class="narrow prose"><h1>${esc(pageBy("privacy").title[lang])}</h1><p class="small">${L(lang, "Dernière mise à jour", "Last updated")} : ${UPDATED}</p>${PRIVACY[lang].map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(fill(p))}</p>`).join("")}</section>`;

// ---------- Schema.org ----------
function bizSchema(lang) {
  const dayMap = { Monday: "Mo", Tuesday: "Tu", Wednesday: "We", Thursday: "Th", Friday: "Fr", Saturday: "Sa", Sunday: "Su" };
  return {
    "@context": "https://schema.org", "@type": "LocalBusiness", "@id": BIZ.url + "/#business",
    additionalType: "https://schema.org/HomeAndConstructionBusiness",
    name: BIZ.name, legalName: BIZ.legalName.includes("{") ? undefined : BIZ.legalName, url: url(`/${lang}/`), image: [url("/assets/og.png")], logo: url("/assets/favicon.svg"),
    telephone: BIZ.phone, email: BIZ.email, priceRange: "$$", foundingDate: BIZ.founded,
    address: { "@type": "PostalAddress", streetAddress: BIZ.street.includes("{") ? undefined : BIZ.street, addressLocality: BIZ.city, addressRegion: BIZ.region, postalCode: BIZ.postal, addressCountry: BIZ.country },
    geo: { "@type": "GeoCoordinates", latitude: BIZ.geo.lat, longitude: BIZ.geo.lng },
    areaServed: BIZ.serviceArea.map((n) => ({ "@type": "City", name: n })),
    openingHoursSpecification: BIZ.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
    sameAs: [BIZ.instagram, BIZ.facebook].filter(Boolean),
    hasOfferCatalog: { "@type": "OfferCatalog", name: UI[lang].nav.services, itemListElement: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name[lang], url: url(svcPath(s, lang)) }, priceSpecification: { "@type": "PriceSpecification", price: BIZ.prices[s.price], priceCurrency: "CAD", minPrice: BIZ.prices[s.price] } })) },
  };
}
const serviceSchema = (s, lang) => ({ "@context": "https://schema.org", "@type": "Service", name: s.name[lang], description: s.short[lang], serviceType: s.name.en, provider: { "@id": BIZ.url + "/#business" }, areaServed: BIZ.serviceArea.map((n) => ({ "@type": "City", name: n })), offers: { "@type": "Offer", price: BIZ.prices[s.price], priceCurrency: "CAD" }, url: url(svcPath(s, lang)) });
const faqSchema = (lang, items) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: fill(q), acceptedAnswer: { "@type": "Answer", text: fill(a) } })) });
const crumbs = (lang, list) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path) })) });

// ---------- Layout ----------
function layout({ lang, title, desc, path, alt, body, schema = [], key, noindex }) {
  const t = UI[lang], other = lang === "fr" ? "en" : "fr";
  const navLink = (k) => { const p = pageBy(k); return `<a href="${p.path[lang]}"${key === k ? ' aria-current="page"' : ""}>${t.nav[k]}</a>`; };
  const fullTitle = key === "home" ? `${BIZ.name} · ${title}` : `${title} · ${BIZ.name}`;
  const T = { sending: t.f.sending, ok: t.f.ok, err: t.f.err, phone: BIZ.phone, phoneDisplay: BIZ.phoneDisplay, email: BIZ.email };
  return `<!DOCTYPE html>
<html lang="${LOCALE[lang]}"${BIZ.gtmId ? ` data-gtm="${BIZ.gtmId}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : ""}<link rel="canonical" href="${url(path)}">
<link rel="alternate" hreflang="fr-CA" href="${url(lang === "fr" ? path : alt)}">
<link rel="alternate" hreflang="en-CA" href="${url(lang === "en" ? path : alt)}">
<link rel="alternate" hreflang="x-default" href="${url(lang === "fr" ? path : alt)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(BIZ.name)}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url(path)}"><meta property="og:image" content="${url("/assets/og.png")}"><meta property="og:locale" content="${lang === "fr" ? "fr_CA" : "en_CA"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E7C8C">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="/assets/styles.css">
${schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<div class="topbar"><div class="topbar-inner"><span>${t.insured} · ${t.guarantee} ${BIZ.guaranteeHours} h</span><a href="tel:${BIZ.phone}" data-event="click_call">${BIZ.phoneDisplay}</a></div></div>
<header class="site-header"><div class="header-inner">
<a class="logo" href="/${lang}/">${LOGO}</a>
<button class="menu-toggle" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" class="nav" aria-label="${L(lang, "Navigation principale", "Main navigation")}">${["services", "pricing", "about", "faq"].map(navLink).join("")}<a class="lang" href="${alt}" lang="${LOCALE[other]}" hreflang="${LOCALE[other]}">${t.langSwitch}</a><a class="btn" href="${quotePath(lang)}" data-event="click_quote">${t.nav.quote}</a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="site-footer"><div class="footer-inner">
<div><a class="logo" href="/${lang}/">${LOGO}</a><p class="small" style="margin-top:.8rem">${t.footerTag}<br>${esc(BIZ.city)}, ${BIZ.region}.</p><p><a class="btn btn-ghost" href="${quotePath(lang)}">${t.quoteCta}</a></p></div>
<div><h3>${t.nav.services}</h3><ul>${SERVICES.map((s) => `<li><a href="${svcPath(s, lang)}">${esc(s.name[lang])}</a></li>`).join("")}</ul></div>
<div><h3>${L(lang, "Entreprise", "Company")}</h3><ul>${["pricing", "about", "faq", "quote", "privacy"].map((k) => `<li><a href="${pageBy(k).path[lang]}">${t.nav[k] || pageBy(k).title[lang]}</a></li>`).join("")}<li><a href="${BIZ.instagram}" rel="noopener">Instagram</a></li><li><a href="${BIZ.facebook}" rel="noopener">Facebook</a></li></ul></div>
<div><h3>${L(lang, "Contact", "Contact")}</h3>${nap()}<p class="small" style="margin-top:.6rem">${t.hoursTitle} : ${L(lang, "lun–ven 7 h – 19 h · sam 8 h – 17 h", "Mon–Fri 7:00–19:00 · Sat 8:00–17:00")}</p></div>
</div><div class="footer-bottom"><span>© ${UPDATED.slice(0, 4)} ${esc(BIZ.name)}. ${t.rights}</span><span><a href="${pageBy("privacy").path[lang]}">${t.privacy}</a> · <a href="/sitemap.xml">${t.sitemap}</a></span></div></footer>
<div class="sticky-cta"><a class="btn btn-ghost" href="tel:${BIZ.phone}" data-event="click_call">${t.call}</a><a class="btn" href="${quotePath(lang)}" data-event="click_quote">${t.quoteShort}</a></div>
<div id="consent" class="consent" hidden><span>${t.consentBanner}</span><button class="btn btn-ghost" data-consent="no">${t.refuse}</button><button class="btn" data-consent="yes">${t.accept}</button></div>
<script>window.__T=${JSON.stringify(T)}</script>
<script src="/assets/site.js" defer></script>
</body>
</html>`;
}

// ---------- Build ----------
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, "assets"), { recursive: true });
const write = (path, html) => { const dir = join(DIST, path); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "index.html"), html); };
const urls = [];

for (const lang of LANGS) {
  const other = lang === "fr" ? "en" : "fr";
  const home_ = pageBy("home");
  const render = { home, services, pricing, about, faq: faqPage, quote, privacy };
  for (const p of PAGES) {
    const path = p.path[lang], alt = p.path[other];
    const schema = [bizSchema(lang)];
    if (p.key !== "home") schema.push(crumbs(lang, [[BIZ.name, home_.path[lang]], [p.title[lang], path]]));
    if (p.key === "faq" || p.key === "home") schema.push(faqSchema(lang, p.key === "home" ? FAQ[lang].slice(0, 5) : FAQ[lang]));
    write(path, layout({ lang, key: p.key, title: p.title[lang], desc: p.desc[lang], path, alt, body: render[p.key](lang), schema, noindex: p.noindex }));
    urls.push({ fr: p.path.fr, en: p.path.en, lang });
  }
  for (const s of SERVICES) {
    const path = svcPath(s, lang), alt = svcPath(s, other);
    write(path, layout({ lang, key: "services", title: s.name[lang], desc: s.short[lang], path, alt, body: servicePage(s, lang),
      schema: [bizSchema(lang), serviceSchema(s, lang), crumbs(lang, [[BIZ.name, home_.path[lang]], [UI[lang].nav.services, pageBy("services").path[lang]], [s.name[lang], path]]), faqSchema(lang, FAQ[lang].filter((_, i) => [0, 1, 4, 5].includes(i)))] }));
    urls.push({ fr: svcPath(s, "fr"), en: svcPath(s, "en"), lang });
  }
}

// Root: language detection with FR default. 404.
writeFileSync(join(DIST, "index.html"), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(BIZ.name)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${url("/fr/")}"><script>location.replace(/^en\\b/i.test(navigator.language)?"/en/":"/fr/")</script><meta http-equiv="refresh" content="0;url=/fr/"></head><body><a href="/fr/">Français</a> · <a href="/en/">English</a></body></html>`);
writeFileSync(join(DIST, "404.html"), layout({ lang: "fr", key: "404", title: "Page introuvable · Page not found", desc: "", path: "/404.html", alt: "/en/", noindex: true,
  body: `<section class="narrow center"><h1>Oups, cette page n'existe pas.</h1><p>Elle a peut-être été déplacée ou l'adresse contient une erreur.</p><p class="cta-row" style="justify-content:center"><a class="btn" href="/fr/">Retour à l'accueil</a><a class="btn btn-ghost" href="/en/">English home</a></p></section>` }));

// Static assets
copyFileSync(join(here, "src/styles.css"), join(DIST, "assets/styles.css"));
copyFileSync(join(here, "src/site.js"), join(DIST, "assets/site.js"));
writeFileSync(join(DIST, "assets/favicon.svg"), FAVICON);
writeFileSync(join(DIST, "assets/og.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#E3F1F5"/><rect x="60" y="60" width="1080" height="510" rx="40" fill="#fff"/><g transform="translate(120 170) scale(2.6)">${LOGO.replace(/<svg[^>]*>|<\/svg>/g, "")}</g><text x="120" y="420" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-weight="800" font-size="56" fill="#10283A">Rentrez chez vous. C'est déjà propre.</text><text x="120" y="480" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="30" fill="#0E7C8C">Nettoyage résidentiel et commercial · ${esc(BIZ.city)} · ${BIZ.phoneDisplay}</text></svg>`);
writeFileSync(join(DIST, "manifest.webmanifest"), JSON.stringify({ name: BIZ.name, short_name: BIZ.name.split(" ")[0], start_url: "/fr/", display: "browser", background_color: "#FFFFFF", theme_color: "#0E7C8C", icons: [{ src: "/assets/favicon.svg", sizes: "any", type: "image/svg+xml" }] }));
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${url("/sitemap.xml")}\n`);
const seen = new Set();
const sm = urls.filter((u) => { if (seen.has(u.fr)) return false; seen.add(u.fr); return true; }).flatMap((u) => LANGS.map((lang) => `<url><loc>${url(u[lang])}</loc><lastmod>${UPDATED}</lastmod><xhtml:link rel="alternate" hreflang="fr-CA" href="${url(u.fr)}"/><xhtml:link rel="alternate" hreflang="en-CA" href="${url(u.en)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${url(u.fr)}"/></url>`));
writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm.join("\n")}\n</urlset>\n`);
writeFileSync(join(DIST, "_headers"), `/assets/*\n  Cache-Control: public, max-age=86400\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`);
writeFileSync(join(DIST, "_redirects"), `/fr /fr/ 301\n/en /en/ 301\n/404 /404.html 404\n`);
console.log(`Built ${sm.length} pages into ${DIST}`);
