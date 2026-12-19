import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-10">
      <div className="flex items-center gap-2 mb-2">
        <span className="w-2 h-2 rounded-full bg-emerald-600" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">CMA-OS</h1>
        <span className="ml-auto text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Practice Management & Cost Audit Automation
        </span>
      </div>
      <p className="text-lg text-slate-600 mb-8">
        Multi-tenant SaaS for Cost Accountants (CMA) firms in India. Manage CRA-1 to CRA-4 cost audit
        lifecycle, CAS compliance, Trial Balance &rarr; CRA-1 mapping, Financial vs Cost reconciliation,
        and statutory deadline tracking — built for ICMAI Section 148 compliance.
      </p>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card
          title="Client Master & Entity Vault"
          description="CIN, GSTIN, PAN, sector table (A/B), turnover, applicability auto-calculation."
          href="/clients"
        />
        <Card
          title="Statutory Calendar"
          description="Auto CRA-2/3/4 & GST deadlines from Board meeting date. DSC expiry alerts."
          href="/calendar"
        />
        <Card
          title="PBC Document Portal"
          description="Magic-link client uploads. WhatsApp/Email reminders. Trial Balance ingestion."
          href="/clients/[id]/pbc"
        />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Regulatory Anchors (verified)</h2>
        <ul className="space-y-2 text-sm text-slate-600 list-disc pl-6">
          <li>
            <strong>Rule 3:</strong> Cost records if ₹35Cr+ turnover (Table A regulated / Table B non-regulated). MSME excluded.
          </li>
          <li>
            <strong>Rule 4:</strong> Cost audit — Table A: ₹50Cr overall + ₹25Cr covered; Table B: ₹100Cr overall + ₹35Cr covered.
          </li>
          <li>
            <strong>CRA-2:</strong> within 30 days of Board meeting or 180 days of FY start (whichever earlier).
          </li>
          <li>
            <strong>CRA-3:</strong> auditor report to Board within 180 days of FY close (~27 Sep).
          </li>
          <li>
            <strong>CRA-4:</strong> MCA XBRL filing within 30 days of CRA-3 (~27 Oct). MCA V3 from 14 Jul 2025.
          </li>
          <li>
            <strong>CAS-25:</strong> Inventory valuation, effective 12 Feb 2026.
          </li>
        </ul>
      </section>

      <section className="mt-10 border-t border-slate-200 pt-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Get Started</h2>
        <div className="flex gap-3">
          <Link
            href="/clients"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
          >
            Open Client Master &rarr;
          </Link>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-100"
          >
            View Statutory Calendar &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}

function Card({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block p-6 rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-emerald-300 hover:shadow-md transition-colors"
    >
      <h3 className="text-base font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
    </Link>
  );
}
