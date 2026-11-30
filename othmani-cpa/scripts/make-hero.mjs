/**
 * Image d'accueil provisoire : façades vitrées de bureaux vues en contre-plongée, tons bleutés.
 * Dessinée ici (aucune photo de banque d'images, donc aucune licence à vérifier), sans visage ni chiffre.
 * Le cabinet peut la remplacer par la photo ou la vidéo de son choix (voir components/landing.tsx).
 * Usage : node scripts/make-hero.mjs
 */
import sharp from "sharp";

const W = 1600, H = 900;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shades = ["#1d2f57", "#243a69", "#2c477c", "#35568f", "#41679f", "#5079ad", "#6a93bf", "#8fb3d3"];

/** Une façade : grille de vitres, certaines plus claires (reflets du ciel). */
function facade(cols, rows, cw, ch, bias) {
  let out = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sky = Math.max(0, 1 - r / rows) * 3 + bias;
      const i = Math.min(shades.length - 1, Math.max(0, Math.floor(rnd() * 3 + sky + (rnd() > 0.9 ? 2 : 0))));
      out += `<rect x="${c * cw + 3}" y="${r * ch + 3}" width="${cw - 6}" height="${ch - 6}" fill="${shades[i]}"/>`;
    }
  }
  return `<rect x="0" y="0" width="${cols * cw}" height="${rows * ch}" fill="#101a38"/>${out}`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#9fbdd9"/><stop offset="0.55" stop-color="#5e83ad"/><stop offset="1" stop-color="#2a3f6c"/></linearGradient>
  <linearGradient id="fadeL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f1736" stop-opacity=".75"/><stop offset="1" stop-color="#0f1736" stop-opacity="0"/></linearGradient>
  <linearGradient id="fadeB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1736" stop-opacity="0"/><stop offset="1" stop-color="#0f1736" stop-opacity=".7"/></linearGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="1.1"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g filter="url(#soft)">
  <g transform="matrix(1.02 -0.34 0.16 1.05 -330 250)">${facade(13, 14, 74, 96, 0)}</g>
  <g transform="matrix(0.98 0.42 -0.2 1.06 900 -260)">${facade(14, 15, 78, 100, 1)}</g>
</g>
<rect width="${W}" height="${H}" fill="url(#fadeL)"/>
<rect width="${W}" height="${H}" fill="url(#fadeB)"/>
<rect width="${W}" height="${H}" fill="#1b2550" opacity=".18"/>
</svg>`;

const out = new URL("../public/images/", import.meta.url).pathname;
const base = sharp(Buffer.from(svg)).blur(1.2).modulate({ saturation: 0.85 });
await base.clone().resize(1600, 900).webp({ quality: 72 }).toFile(out + "accueil-1600.webp");
await base.clone().resize(900, 506).webp({ quality: 70 }).toFile(out + "accueil-900.webp");
await base.clone().resize(1200, 675).png().toFile(process.argv[2] ?? "/dev/null").catch(() => {});
console.log("Image d'accueil générée.");
