import Link from "next/link";

export const metadata = {
  title: "Editorial Standards & Verification Charter",
  description:
    "How TaxBreaks.in verifies every statutory provision against primary Gazette texts and governs independent practitioner standards.",
  alternates: { canonical: "/how-we-list" },
};

export default function HowWeListPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
          Verification &amp; Independence Charter
        </p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-medium text-[#1c1917]">
          How we verify tax breaks &amp; practitioner standards
        </h1>
      </div>

      <div className="bg-white border border-[#e4dccf] rounded-lg p-6 space-y-4 text-sm text-[#1c1917] leading-relaxed">
        <p>
          Every statutory rule, threshold, due date, and calculation on TaxBreaks.in is verified directly against primary Government of India publications—never unverified third-party summaries—and cross-checked by automated regression and seeded property tests.
        </p>
        <h2 className="font-serif-display text-xl font-medium pt-2">
          1. Primary Gazette &amp; Rules Citations Only
        </h2>
        <p className="text-[#57534e]">
          Each entry links to the Income-tax Act, 2025, Finance Act, 2026, Taxation Laws Amendment Act, 2026, or Notified Income-tax Rules, 2026 (<code className="px-1 py-0.5 rounded bg-[#f3ede2] text-xs">egazette.gov.in</code> / <code className="px-1 py-0.5 rounded bg-[#f3ede2] text-xs">incometax.gov.in</code>), alongside settled judicial principles and related labour or corporate laws where applicable.
        </p>
        <h2 className="font-serif-display text-xl font-medium pt-2">
          2. Independence &amp; Conflict-of-Interest Policy
        </h2>
        <p className="text-[#57534e]">
          Calculators and educational content are 100% free with zero pay-to-rank influence. Any future Chartered Accountant (ICAI COP) listing or financial partner integration will remain strictly separated with clear{" "}
          <strong className="text-[#1c1917]">Sponsored</strong> disclosures and zero effect on statutory rankings.
        </p>
        <p className="text-xs text-[#57534e] pt-3 border-t border-[#f3ede2]">
          Spotted a typo or new notification?{" "}
          <Link href="/updates" className="text-[#a83226] underline">
            Review live CBDT updates
          </Link>{" "}
          or check{" "}
          <Link href="/sources" className="text-[#a83226] underline">
            Primary official sources
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
