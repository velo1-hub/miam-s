// Business facts used on every page (header, footer, schema, quote form).
// ⚠️ Values in {BRACES} are placeholders. Change them here once, then run `node cleaning-site/build.mjs`.
export const BIZ = {
  name: "Éclat Nettoyage", // {COMPANY}: the trade name, used as-is in both languages
  legalName: "{LEGAL NAME} inc.",
  founder: "{FOUNDER}", // first and last name of the owner, used on the About and Privacy pages
  url: "https://www.eclatnettoyage.ca", // {DOMAIN}
  phone: "+1-514-000-0000", // {PHONE}
  phoneDisplay: "514 000-0000",
  email: "info@eclatnettoyage.ca", // {EMAIL}
  street: "", // optional for a mobile business: "" hides the street line everywhere; e.g. "1234, rue Saint-Denis"
  city: "Montréal",
  region: "QC",
  postal: "H2X 0X0",
  country: "CA",
  geo: { lat: 45.5017, lng: -73.5673 },
  founded: "2026",
  // Where you work. Shown on the home page, the quote form and in the schema markup.
  serviceArea: ["Montréal", "Laval", "Longueuil", "Brossard", "Westmount", "Mont-Royal", "Saint-Laurent", "Verdun", "Rosemont", "Plateau-Mont-Royal"],
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "07:00", closes: "19:00" },
    { days: ["Saturday"], opens: "08:00", closes: "17:00" },
  ],
  // Starting prices (CAD, before tax). Shown with "from" / "à partir de" everywhere.
  prices: { hourly: 45, hourlyCommercial: 38, standard: 139, deep: 249, move: 299, post: 349, windows: 99 },
  guaranteeHours: 24, // re-clean guarantee window
  insuranceAmount: "2 M$", // liability insurance, displayed as text
  instagram: "https://www.instagram.com/eclatnettoyage",
  facebook: "https://www.facebook.com/eclatnettoyage",
  googleReviewUrl: "", // https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=%C3%89clat+Nettoyage+Montr%C3%A9al",
  // Quote form delivery. Leave "" to use Netlify Forms (works automatically on Netlify).
  // Or paste a Formspree / Basin / Getform endpoint, e.g. "https://formspree.io/f/xxxxxxxx".
  formEndpoint: "",
  gtmId: "", // Google Tag Manager, e.g. GTM-XXXXXXX (loads only after consent, Law 25)
};
