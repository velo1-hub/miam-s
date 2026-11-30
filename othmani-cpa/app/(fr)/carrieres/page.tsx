import type { Metadata } from "next";
import { CareersPage } from "@/components/pages/CareersPage";
import { careersText } from "@/content/sitePages";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("careers", "fr", careersText.fr.title, careersText.fr.description);

export default function Page() {
  return <CareersPage lang="fr" />;
}
