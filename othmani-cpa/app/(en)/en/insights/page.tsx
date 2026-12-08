import type { Metadata } from "next";
import { InsightsPage } from "@/components/pages/InsightsPage";
import { insightsText } from "@/content/sitePages";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("insights", "en", insightsText.en.title, insightsText.en.description);

export default function Page() {
  return <InsightsPage lang="en" />;
}
