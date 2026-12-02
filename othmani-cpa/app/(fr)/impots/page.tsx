import type { Metadata } from "next";
import { TaxesPage } from "@/components/pages/TaxesPage";
import { taxesPage } from "@/content/taxesPage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("taxes", "fr", taxesPage.fr.title, taxesPage.fr.description);

export default function Page() {
  return <TaxesPage lang="fr" />;
}
