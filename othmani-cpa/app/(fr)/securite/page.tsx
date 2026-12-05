import type { Metadata } from "next";
import { SecurityPage } from "@/components/pages/SecurityPage";
import { security } from "@/content/security";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("security", "fr", security.fr.page.title, security.fr.page.description);

export default function Page() {
  return <SecurityPage lang="fr" />;
}
