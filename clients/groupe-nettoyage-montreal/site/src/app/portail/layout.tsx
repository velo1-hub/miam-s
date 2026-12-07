import "../globals.css";
export const metadata = { title: "Portail client · Groupe Nettoyage Montréal", robots: { index: false, follow: false } };
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr-CA"><body className="bg-sand-50">{children}</body></html>;
}
