import type { Metadata } from "next";
import { BookingPage } from "@/components/pages/BookingPage";
import { bookingText } from "@/content/sitePages";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("booking", "fr", bookingText.fr.title, bookingText.fr.description);

export default function Page() {
  return <BookingPage lang="fr" />;
}
