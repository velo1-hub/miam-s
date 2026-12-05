import type { Metadata } from "next";
import { CareersPage } from "@/components/pages/CareersPage";
import { careersText } from "@/content/sitePages";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("careers", "en", careersText.en.title, careersText.en.description);

export default function Page() {
  return <CareersPage lang="en" />;
}
