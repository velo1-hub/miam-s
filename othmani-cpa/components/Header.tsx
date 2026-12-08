import Link from "next/link";
import { menu, portalScreen } from "@/content/menu";
import { dict } from "@/content/ui";
import { href, routes, type RouteKey } from "@/lib/routes";
import { hasPhone, portalHref, portalOn, site, type Lang } from "@/lib/site";
import { LogoMark } from "./Logo";
import { Icon } from "./Icon";
import { CloseOnNav } from "./CloseOnNav";
import { HeaderScroll } from "./HeaderScroll";

/** Quelle entrée du menu est « courante » pour une page donnée. */
const section = (k: RouteKey): RouteKey | null =>
  k === "certification" ? "services" : k === "taxes" ? "taxes" : k === "about" || k === "services" || k === "careers" || k === "contact" || k === "booking" ? (k === "booking" ? "contact" : k)
    : k === "home" || k === "privacy" || k === "security" ? null : "insights";

/**
 * En-tête flottant :
 * - grand écran : À propos de nous · Services · Perspectives · Carrières · Nous contacter, avec un grand
 *   menu déroulant sur fond foncé (survol ou clavier, sans JavaScript), et à droite les boutons
 *   « Portail client » (couleur pleine) et « Dépôt de documents » (contour) ;
 * - petit écran : le bouton ☰ ouvre un panneau (fonctionne sans JavaScript grâce à <details>).
 */
export function Header({ lang, routeKey, overlay = false }: { lang: Lang; routeKey: RouteKey; overlay?: boolean }) {
  const t = dict(lang);
  const fr = lang === "fr";
  const other: Lang = fr ? "en" : "fr";
  const items = menu(lang);
  const current = section(routeKey);
  const phone = hasPhone();
  const portal = portalOn();
  const portalUrl = portalHref(lang);
  const depositUrl = portalScreen(portalUrl, "documents");

  return (
    <header data-dark-top={overlay ? "" : undefined} className="site-header fixed inset-x-0 top-0 z-40">
      <div className="hdr-shell">
        <div className="flex items-center justify-between gap-3">
          {/* Logo */}
          <Link href={href("home", lang)} data-home-link aria-label={fr ? "Othmani CPA Inc., société de comptable professionnel agréé : accueil" : "Othmani CPA Inc., société de comptable professionnel agréé: home"} className="flex shrink-0 items-center gap-2.5 rounded-xl">
            <LogoMark className="hdr-ink h-9 w-auto transition-colors sm:h-10" />
            <span className="flex flex-col leading-none">
              <span className="hdr-ink font-display text-[1.05rem] font-bold tracking-tight whitespace-nowrap text-navy transition-colors sm:text-[1.2rem]">Othmani CPA <span className="text-[0.65rem] font-medium">Inc.</span></span>
              <span className="hdr-ink-soft mt-1 text-[0.62rem] font-medium tracking-wide whitespace-nowrap text-ink/70 transition-colors hdr-tag">Société de comptable professionnel agréé</span>
            </span>
          </Link>

          {/* Menu principal (grand écran) */}
          <nav aria-label={t.nav.mainNav} className="hidden xl:block">
            <ul className="flex items-center">
              {items.map((it) => (
                <li key={it.key} className="hdr-item">
                  <Link
                    href={href(it.key, lang)}
                    aria-current={it.key === current ? "page" : undefined}
                    className="hdr-link hdr-ink relative inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.9rem] font-medium whitespace-nowrap text-ink/85 transition-colors hover:text-navy aria-[current=page]:text-navy"
                  >
                    {it.label}
                    {it.children && <svg viewBox="0 0 12 12" className="hdr-caret h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>}
                  </Link>
                  {it.children && (
                    <div className="mega">
                      <div className="mega-panel on-dark grid grid-cols-[minmax(0,19rem)_1fr] gap-10 p-9">
                        <div>
                          <p className="font-display text-[1.7rem] leading-tight font-semibold text-white">{it.label}</p>
                          <p className="mt-3 leading-relaxed text-white/80">{it.tagline}</p>
                          <Link href={href(it.key, lang)} className="btn-light mt-6 min-h-11">{t.cta.explore} <Icon name="arrow" className="h-4 w-4" /></Link>
                        </div>
                        <ul className={`grid content-start gap-x-8 border-l border-white/15 pl-10 ${it.children.length > 5 ? "grid-cols-2" : ""}`}>
                          {it.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} className="group/m flex items-center justify-between gap-3 border-b border-white/10 py-3 text-[0.98rem] font-medium text-white/90 transition-colors hover:text-white">
                                {c.label}
                                <Icon name="arrow" className="h-4 w-4 shrink-0 text-sky opacity-0 transition-all group-hover/m:translate-x-0.5 group-hover/m:opacity-100" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Portail client (couleur pleine) et Dépôt de documents (contour) */}
            {portal && (
              <>
                <a href={portalUrl} className="hdr-solid hidden lg:inline-flex">{t.cta.portal}</a>
                <a href={depositUrl} className="hdr-outline hidden lg:inline-flex">{t.cta.deposit}</a>
              </>
            )}

            {phone && (
              <a href={`tel:${site.phone.tel}`} className="hdr-call hidden md:inline-flex" aria-label={`${t.cta.callFirm} : ${site.phone.display}`}>
                <Icon name="phone" className="h-4 w-4 shrink-0" />
                <span className="hdr-call-label">{t.cta.callFirm}</span>
              </a>
            )}
            <Link href={href("booking", lang)} className="hdr-book hidden md:inline-flex">{t.cta.book}</Link>

            {/* Langue */}
            <a
              href={routes[routeKey][other]}
              hrefLang={other === "fr" ? "fr-CA" : "en-CA"}
              lang={other}
              aria-label={`${other === "fr" ? "FR" : "EN"} : ${t.nav.langSwitchLabel}`}
              className="gbtn h-11 w-11 text-[0.9rem] font-semibold"
            >
              {other === "fr" ? "FR" : "EN"}
            </a>

            {/* Pastille d'appel (masquée quand le menu complet est affiché, faute de place) */}
            {phone ? (
              <a href={`tel:${site.phone.tel}`} className="gbtn phone-pill hdr-phone h-11 px-1" aria-label={`${t.cta.call} ${site.phone.display}`}>
                <span className="ring-ico"><Icon name="phone" className="h-[1.1rem] w-[1.1rem]" /></span>
                <span className="hdr-num text-[0.95rem] font-semibold tracking-wide whitespace-nowrap">{site.phone.display}</span>
              </a>
            ) : (
              <Link href={href("contact", lang)} aria-label={t.cta.talk} className="gbtn phone-pill hdr-phone h-11 px-1">
                <span className="ring-ico"><Icon name="chat" className="h-[1.05rem] w-[1.05rem]" /></span>
                <span className="hdr-num text-[0.95rem] font-semibold whitespace-nowrap">{t.cta.talk}</span>
              </Link>
            )}

            {/* Menu (petit et moyen écran) */}
            <details id="mobile-menu" className="group xl:hidden">
              <summary className="gbtn h-11 w-11 cursor-pointer" aria-label={t.nav.menu}>
                <svg viewBox="0 0 24 24" className="h-[1.35rem] w-[1.35rem]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                  <path className="origin-center transition-transform duration-300 group-open:translate-y-[5px] group-open:rotate-45" d="M4.5 7h15" />
                  <path className="transition-opacity duration-200 group-open:opacity-0" d="M4.5 12h15" />
                  <path className="origin-center transition-transform duration-300 group-open:-translate-y-[5px] group-open:-rotate-45" d="M4.5 17h15" />
                </svg>
              </summary>

              {/* Voile flouté derrière le panneau (un clic le referme) */}
              <div data-close-menu className="fixed inset-0 -z-10 bg-navy-950/25 backdrop-blur-sm" aria-hidden="true" />

              <div className="menu-panel fixed inset-x-3 top-[5.6rem] bottom-3 overflow-y-auto rounded-[1.75rem] sm:right-[max(0.75rem,calc((100vw-76rem)/2))] sm:bottom-auto sm:left-[max(0.75rem,calc((100vw-76rem)/2))] sm:max-h-[calc(100svh-7rem)]">
                {portal && (
                  <div className="nav-in grid gap-2 border-b border-white/70 p-5 sm:grid-cols-2 sm:px-9 lg:hidden">
                    <a href={portalUrl} className="btn-primary min-h-12">{t.cta.portal}</a>
                    <a href={depositUrl} className="btn-secondary min-h-12">{t.cta.deposit}</a>
                  </div>
                )}
                <nav aria-label={t.nav.mainNav} className="p-5 sm:p-9">
                  <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">
                    {items.map((it, i) => (
                      <li key={it.key} className={`nav-in ${it.key === "services" ? "md:row-span-3" : ""}`} style={{ ["--i" as string]: i }}>
                        <Link href={href(it.key, lang)} aria-current={it.key === current ? "page" : undefined} className="group/l flex items-center justify-between rounded-2xl px-3 py-2 font-display text-[1.45rem] font-semibold tracking-tight text-ink transition-colors hover:bg-white/70 hover:text-navy aria-[current=page]:text-navy">
                          {it.label}
                          <Icon name="arrow" className="h-5 w-5 -translate-x-2 opacity-0 transition-all group-hover/l:translate-x-0 group-hover/l:opacity-100" />
                        </Link>
                        {it.children && (
                          <ul className="mt-1 border-l-2 border-sky/50 pl-1 ml-3">
                            {it.children.map((c) => (
                              <li key={c.href}>
                                <Link href={c.href} className="flex min-h-11 items-center rounded-xl px-3 py-1.5 text-[0.98rem] leading-snug text-ink/85 transition-colors hover:bg-white/70 hover:text-navy">{c.label}</Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="nav-in flex flex-col gap-4 border-t border-white/70 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9" style={{ ["--i" as string]: 6 }}>
                  <p className="flex items-center gap-2 text-sm text-ink/80">
                    <Icon name="pin" className="h-4 w-4 shrink-0 text-navy" />
                    {fr ? site.address.street : site.address.streetEn}, {site.address.city} ({site.address.region}) {site.address.postalCode}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {portal && <a href={portalScreen(portalUrl, "paiement")} className="btn-secondary min-h-11">{t.cta.pay}</a>}
                    <Link href={href("booking", lang)} className="btn-primary min-h-11">{t.cta.book} <Icon name="arrow" className="h-4 w-4" /></Link>
                  </div>
                </div>
              </div>
            </details>
            <CloseOnNav targetId="mobile-menu" />
            <HeaderScroll />
          </div>
        </div>
      </div>
    </header>
  );
}
