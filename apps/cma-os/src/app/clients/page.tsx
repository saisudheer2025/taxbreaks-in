"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader, PageShell } from "@/components/ui/page-header";
import { useClients } from "@/lib/clients";

const SECTOR_LABELS: Record<string, string> = {
  TABLE_A_REG: "Table A (Regulated)",
  TABLE_B_NONREG: "Table B (Non-Regulated)",
  NONE: "None",
};

const SECTOR_BADGE: Record<string, string> = {
  TABLE_A_REG: "border-cma-warn/20 bg-cma-warn-light text-cma-warn",
  TABLE_B_NONREG: "border-cma-primary/20 bg-cma-primary-light text-cma-primary",
  NONE: "border-cma-border bg-cma-surface-soft text-cma-muted",
};

export default function ClientsPage() {
  const { clients, loading, error } = useClients();

  if (loading) {
    return (
      <PageShell>
        <PageHeader title="Client Master" description="Loading clients&hellip;" />
        <div className="flex items-center gap-2 space-x-2">
          <span className="w-2 h-2 rounded-full bg-cma-primary animate-pulse" />
          <h1 className="text-2xl font-bold text-cma-ink">Client Master</h1>
        </div>
      </PageShell>
    );
  }

  if (error) {
    return (
      <PageShell>
        <PageHeader title="Client Master" description="Unable to load clients" />
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cma-danger-light flex items-center justify-center text-cma-danger">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-cma-ink">Unable to load clients</h3>
              <p className="text-sm text-cma-muted">{error}</p>
            </div>
          </div>
          <p className="text-xs text-cma-muted mt-3">
            Ensure Supabase env vars are set and the {`001_cma_core.sql`} migration is applied.
          </p>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title="Client Master"
        description="Manage client entities, statutory applicability, and CRA-1/Cost Audit status."
        action="+ Add Client"
        href="/clients/new"
      />

      {clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          description="Add your first client to get started with statutory deadline tracking."
          action={<Link href="/clients/new"><Button variant="primary" size="sm">Add Client</Button></Link>}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto border border-cma-border rounded-lg">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-cma-border/50 bg-cma-surface-soft">
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Client</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">CIN / GSTIN</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Sector</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">Prev FY Turnover (₹Cr)</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">CRA-1</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Cost Audit</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">CRA-2 Due</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">CRA-3 Due</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs text-right">CRA-4 Due</th>
                  <th className="px-4 py-3 font-semibold text-cma-muted uppercase tracking-wider text-xs">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cma-border/50">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-cma-surface-soft transition-colors">
                    <td className="px-4 py-4">
                      <div className="font-medium text-cma-ink">{c.legal_name}</div>
                      {c.trade_name && <div className="text-xs text-cma-muted">{c.trade_name}</div>}
                    </td>
                    <td className="px-4 py-4 text-cma-ink-soft">
                      {c.cin ? <div className="font-mono text-xs">{c.cin}</div> : null}
                      {c.gstin ? <div className="font-mono text-xs">{c.gstin}</div> : null}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${SECTOR_BADGE[c.sector_table ?? "NONE"]}`}>
                        {SECTOR_LABELS[c.sector_table ?? "NONE"] || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">
                      {c.prev_fy_turnover_cr !== null ? c.prev_fy_turnover_cr.toLocaleString("en-IN") : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={c.cra1_applicable ? "success" : "default"}>{c.cra1_applicable ? "✓ Yes" : "— No"}</Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={c.cost_audit_applicable ? "success" : "default"}>{c.cost_audit_applicable ? "✓ Yes" : "— No"}</Badge>
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">{c.cra2_due_date ? formatIndiaDate(c.cra2_due_date) : "—"}</td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">{c.cra3_due_date ? formatIndiaDate(c.cra3_due_date) : "—"}</td>
                    <td className="px-4 py-4 text-right tabular-nums text-cma-ink-soft">{c.cra4_due_date ? formatIndiaDate(c.cra4_due_date) : "—"}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/clients/${c.id}/portal`}
                        className="text-sm font-medium text-cma-primary hover:underline"
                      >
                        Client Portal
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </PageShell>
  );
}

function formatIndiaDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = Number(m[3]);
  const month = months[Number(m[2]) - 1];
  const year = Number(m[1]);
  return `${day} ${month} ${year}`;
}
