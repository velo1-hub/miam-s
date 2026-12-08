import type { Metadata } from "next";
import { CertificationPage } from "@/components/pages/CertificationPage";
import { certificationPage } from "@/content/certificationPage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("certification", "en", certificationPage.en.title, certificationPage.en.description);

export default function Page() {
  return <CertificationPage lang="en" />;
}
