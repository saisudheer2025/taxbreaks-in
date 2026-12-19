import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TaxBreaks.in (2026–27) | Every Indian Income Tax Break & Regime Estimator",
    template: "%s | TaxBreaks.in",
  },
  description:
    "Open, source-linked directory of Indian income tax breaks for Tax Year 2026–27 (Income-tax Act, 2025 mapped to 1961 Act sections), with a private Old vs. New regime estimator, shared-cap overlap checks, and AI-ready guides.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "TaxBreaks.in",
    title: "TaxBreaks.in (2026–27) | Indian Income Tax Breaks & Regime Estimator",
    description:
      "Source-linked Indian income tax breaks under the Income-tax Act, 2025, Finance Act, 2026 & Rules, 2026, with Old vs. New regime calculators and downloadable AI skills.",
  },
  twitter: {
    card: "summary_large_image",
    title: "TaxBreaks.in (2026–27) | Indian Income Tax Breaks & Calculators",
    description:
      "412 Indian tax provisions mapped 1961 ↔ 2025, deterministic Old vs. New estimator, and verified GoI citations.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col pb-16 lg:pb-0 print:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">{children}</main>
        <SiteFooter />
        <MobileBottomNav />
      </body>
    </html>
  );
}
