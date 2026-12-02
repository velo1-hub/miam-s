import type { Metadata } from "next";
import { CertificationPage } from "@/components/pages/CertificationPage";
import { certificationPage } from "@/content/certificationPage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("certification", "fr", certificationPage.fr.title, certificationPage.fr.description);

export default function Page() {
  return <CertificationPage lang="fr" />;
}
