import type { Metadata } from "next";
import { SuiviPage } from "@/components/Suivi";

export const metadata: Metadata = { title: { absolute: "Suivi de votre dossier | Othmani CPA" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function Page() {
  return <SuiviPage lang="fr" />;
}
