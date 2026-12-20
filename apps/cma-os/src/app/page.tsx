import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/ui/page-header";

export default function HomePage() {
  return (
    <PageShell>
      <PageHeader
        title="CMA-OS"
        description="Practice management & cost audit automation for Cost Accountants (India)."
      />

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Clients" value="0" subtitle="No clients added" />
        <StatCard title="Upcoming Deadlines" value="0" subtitle="This week" />
        <StatCard title="Pending Tasks" value="0" subtitle="Awaiting action" />
        <StatCard title="Unbilled" value="₹0" subtitle="Fee tracking" />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <FeatureCard
          title="Client Master & Entity Vault"
          description="CIN, GSTIN, PAN, sector table (A/B), turnover, applicability auto-calculation."
          href="/clients"
        />
        <FeatureCard
          title="Statutory Calendar"
          description="Auto CRA-2/3/4 & GST deadlines from Board meeting date. DSC expiry alerts."
          href="/calendar"
        />
        <FeatureCard
          title="PBC Document Portal"
          description="Magic-link client uploads. WhatsApp/Email reminders. Trial Balance ingestion."
          href="/clients"
        />
        <FeatureCard
          title="TB → CRA-1 Mapper"
          description="3-tier mapping: rule memory → keyword heuristics → bulk-tag review."
          href="/clients"
        />
        <FeatureCard
          title="Financial vs Cost Reconciliation"
          description="Bridge cost profit to financial P&L with CAS-3/8/25 flags."
          href="/clients"
        />
        <FeatureCard
          title="CRA-3 Export"
          description="Draft cost audit report in PDF/Excel with UDIN log."
          href="/clients"
        />
      </section>

      <section className="mt-10 border-t border-cma-border pt-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-cma-primary" />
          <h2 className="text-xl font-bold text-cma-ink">Regulatory Anchors (verified)</h2>
        </div>
        <ul className="space-y-2 text-sm text-cma-muted list-disc pl-6">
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

      <section className="mt-10 border-t border-cma-border pt-6">
        <PageHeader
          title="Get Started"
          description="Add your first client to activate statutory deadline tracking."
        />
        <div className="flex gap-3 pt-4">
          <Link
            href="/clients/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cma-ink text-cma-surface font-medium hover:bg-cma-ink-soft shadow-sm"
          >
            <span>+ Add Client</span>
          </Link>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-cma-border bg-cma-surface text-cma-ink-soft font-medium hover:bg-cma-surface-soft shadow-sm"
          >
            <span>View Statutory Calendar</span>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

function StatCard({ title, value, subtitle }: { title: string; value: string; subtitle: string }) {
  return (
    <Card className="p-5">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-cma-muted">{title}</CardTitle>
        <CardDescription className="text-2xl font-bold text-cma-ink">{value}</CardDescription>
        <p className="text-xs text-cma-muted">{subtitle}</p>
      </CardHeader>
    </Card>
  );
}

function FeatureCard({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <Card className="p-5 hover:shadow-md transition-shadow group">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={href}
          className="text-sm font-medium text-cma-primary hover:underline mt-2 inline-block"
        >
          Open →
        </Link>
      </CardContent>
    </Card>
  );
}
