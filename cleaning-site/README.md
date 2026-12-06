# Cleaning company website (Éclat Nettoyage)

A bilingual (FR default, EN) static website for a residential and commercial cleaning company, built with the same no-dependency generator pattern as the Miam's site. 26 pages: home, services hub, 6 service pages, pricing, about, FAQ, quote form, privacy, in each language.

## Commands

```bash
node cleaning-site/build.mjs        # regenerates cleaning-site/dist
npx serve cleaning-site/dist        # preview locally (any static server works)
```

## Customise

| What | Where |
|---|---|
| Company name, phone, email, city, hours, service area, prices, social links, form endpoint, GTM id | `src/config.mjs` (one place; `{BRACES}` mark placeholders still to fill: founder, legal name, street) |
| All copy, services, inclusions, FAQ, about story, privacy policy | `src/content.mjs` (FR and EN side by side) |
| Colours, type, layout | `src/styles.css` (tokens at the top) |
| Logo, favicon, hero illustration, OG image | SVG constants at the top of `build.mjs`. Regenerate `dist/assets/og.png` from `dist/assets/og.svg` (1200×630) when you change the logo or tagline |

Client reviews: `TESTIMONIALS` in `src/content.mjs` is empty on purpose. Add only real reviews, with consent; the section appears automatically once the array has entries.

## Quote form

- With `formEndpoint: ""` (default) the form is a **Netlify Form** named `quote`: deploy `dist/` to Netlify and submissions arrive in the Netlify dashboard and by email notification.
- On another host, paste a Formspree / Basin / Getform endpoint into `formEndpoint`; the form posts there with JSON acceptance and shows the success message inline.
- Honeypot field, consent checkbox linked to the privacy page, postal-code pattern, and `?service=key` preselection from the service pages are built in.

## Deploy

`dist/` is a plain static folder: Netlify, Cloudflare Pages, Vercel or any web host. `_headers` and `_redirects` are read by Netlify and Cloudflare Pages. Root `/` redirects to `/fr/` (or `/en/` for English browsers). Sitemap, robots, canonical and hreflang are generated.

## Built in

LocalBusiness + Service + FAQPage + BreadcrumbList JSON-LD on every page · consent-gated Google Tag Manager (Law 25) with `generate_lead`, `click_call`, `click_quote` events · sticky mobile call/quote bar · "open now" hours badge · works without JavaScript.
