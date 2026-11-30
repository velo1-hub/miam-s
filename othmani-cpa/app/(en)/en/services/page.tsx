import type { Metadata } from "next";
import { ServicesPage } from "@/components/pages/ServicesPage";
import { servicesText } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("services", "en", servicesText.en.title, servicesText.en.description);

export default function Page() {
  return <ServicesPage lang="en" />;
}
