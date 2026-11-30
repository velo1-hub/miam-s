import type { Metadata } from "next";
import { ServicesPage } from "@/components/pages/ServicesPage";
import { servicesText } from "@/content/services";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("services", "fr", servicesText.fr.title, servicesText.fr.description);

export default function Page() {
  return <ServicesPage lang="fr" />;
}
