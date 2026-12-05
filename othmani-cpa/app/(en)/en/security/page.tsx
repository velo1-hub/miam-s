import type { Metadata } from "next";
import { SecurityPage } from "@/components/pages/SecurityPage";
import { security } from "@/content/security";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("security", "en", security.en.page.title, security.en.page.description);

export default function Page() {
  return <SecurityPage lang="en" />;
}
