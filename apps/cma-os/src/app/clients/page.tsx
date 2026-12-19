"use client";
import Link from "next/link";
import { useClients } from "@/lib/clients";

const SECTOR_LABELS: Record<string, string> = {
  TABLE_A_REG: "Table A (Regulated)",
  TABLE_B_NONREG: "Table B (Non-Regulated)",
  NONE: "None",
};

export default function ClientsPage() {
  const { clients, loading, error } = useClients();

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex items-center gap-2 space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <h1 className="text-3xl font-bold text-slate-900">Client Master</h1>
        </div>
        <p className="text-slate-600 mt-2">Loading clients&hellip;</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="bg-[#fef2f2] border border-[#fecaca] rounded-xl p-6 text-[#991b1b]">
          <h2 className="font-semibold mb-2">Unable to load clients</h2>
          <p className="text-sm">{error}</p>
          <p className="text-xs mt-3 text-slate-500">
            Ensure Supabase env vars are set and the {`001_cma_core.sql`} migration is applied.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Client Master</h1>
          <p className="text-slate-600 mt-1">
            Manage client entities, statutory applicability, and CRA-1/Cost Audit status.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1c1917] text-white font-medium hover:bg-[#332e2a]"
        >
          <span>+ Add Client</span>
        </Link>
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Client
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                CIN / GSTIN
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Sector
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                Prev FY Turnover (₹Cr)
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                CRA-1
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Cost Audit
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                CRA-2 Due
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                CRA-3 Due
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                CRA-4 Due
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clients.map((c) => (
              <tr
                key={c.id}
                className="hover:bg-slate-50/50 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="font-medium text-slate-900">{c.legal_name}</div>
                  {c.trade_name && (
                    <div className="text-xs text-slate-500">{c.trade_name}</div>
                  )}
                </td>
                <td className="px-4 py-4 text-slate-600">
                  {c.cin ? <div className="font-mono text-xs">{c.cin}</div> : null}
                  {c.gstin ? <div className="font-mono text-xs">{c.gstin}</div> : null}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
                    c.sector_table === "TABLE_A_REG"
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : c.sector_table === "TABLE_B_NONREG"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}>
                    {SECTOR_LABELS[c.sector_table ?? "NONE"] || "—"}
                  </span>
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-600">
                  {c.prev_fy_turnover_cr !== null
                    ? c.prev_fy_turnover_cr.toLocaleString("en-IN")
                    : "—"}
                </td>
                <td className="px-4 py-4">
                  <Badge checked={c.cra1_applicable} />
                </td>
                <td className="px-4 py-4">
                  <Badge checked={c.cost_audit_applicable} />
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-600">
                  {c.cra2_due_date ? formatIndiaDate(c.cra2_due_date) : "—"}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-600">
                  {c.cra3_due_date ? formatIndiaDate(c.cra3_due_date) : "—"}
                </td>
                <td className="px-4 py-4 text-right tabular-nums text-slate-600">
                  {c.cra4_due_date ? formatIndiaDate(c.cra4_due_date) : "—"}
                </td>
                <td className="px-4 py-4">
                  <Link
                    href={`/clients/${c.id}`}
                    className="text-sm font-medium text-emerald-700 hover:underline"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                  No clients yet. Add your first client to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Badge({ checked }: { checked: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${
      checked
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : "border-slate-200 bg-slate-100 text-slate-600"
    }`}>
      {checked ? "✓ Yes" : "— No"}
    </span>
  );
}

function formatIndiaDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const day = Number(m[3]);
  const month = months[Number(m[2]) - 1];
  const year = Number(m[1]);
  return `${day} ${month} ${year}`;
}
