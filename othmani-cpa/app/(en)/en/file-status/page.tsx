import type { Metadata } from "next";
import { SuiviPage } from "@/components/Suivi";

export const metadata: Metadata = { title: { absolute: "Your file status | Othmani CPA" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function Page() {
  return <SuiviPage lang="en" />;
}
