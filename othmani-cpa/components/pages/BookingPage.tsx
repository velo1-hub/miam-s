import { bookingText } from "@/content/sitePages";
import { dict } from "@/content/ui";
import { hasPhone, type Lang } from "@/lib/site";
import { PageHeader } from "../blocks";
import { PhoneLink } from "../ContactInfo";
import { BookingForm } from "../forms";
import { Icon } from "../Icon";
import { Shell } from "../Shell";

/** Prise de rendez-vous en ligne : la demande arrive au cabinet, qui confirme la date et l'heure. */
export function BookingPage({ lang }: { lang: Lang }) {
  const t = bookingText[lang];
  const d = dict(lang);
  return (
    <Shell lang={lang} routeKey="booking">
      <PageHeader lang={lang} crumbs={[{ name: d.nav.booking, key: "booking" }]} title={t.h1} intro={<p>{t.intro}</p>} />
      <div className="container-site grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <section aria-label={t.h1} className="rounded-[1.75rem] border border-line bg-white p-6 sm:p-9">
          <BookingForm lang={lang} />
        </section>
        <aside aria-labelledby="booking-how" className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="booking-how" className="font-display text-xl font-semibold text-navy">{t.asideH2}</h2>
          <ol className="mt-5 space-y-4">
            {t.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-semibold text-white">{i + 1}</span>
                <span className="pt-1 leading-relaxed text-ink/90">{s}</span>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-2xl bg-paper p-5">
            <p className="flex items-start gap-2.5 text-[0.95rem] leading-relaxed text-ink/90"><Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-navy" /> {t.urgent}</p>
            {hasPhone() && <p className="mt-3 pl-7 font-semibold"><PhoneLink lang={lang} className="text-navy underline underline-offset-4" /></p>}
          </div>
        </aside>
      </div>
    </Shell>
  );
}
