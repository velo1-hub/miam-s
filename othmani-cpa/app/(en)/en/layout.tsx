import type { Metadata, Viewport } from "next";
import "../../globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icons/icon-96.png", type: "image/png", sizes: "96x96" }, { url: "/icon.svg", type: "image/svg+xml" }], apple: "/images/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#2a2a5c", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA">
      <head>
        {/* Active les animations seulement si JavaScript est disponible : sans JS, tout reste visible. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{if(localStorage.getItem('ocpa-consent'))document.documentElement.classList.add('has-consent')}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
