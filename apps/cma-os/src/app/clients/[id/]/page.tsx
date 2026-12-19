import Link from "next/link";
import { createSupabaseClient } from "@/lib/supabase";

export type ClientDetail = {
  id: string;
  tenant_id: string;
  legal_name: string;
  trade_name: string | null;
  cin: string | null;
  gstin: string | null;
  pan: string | null;
  sector_table: string | null;
  prev_fy_turnover_cr: number | null;
  board_meeting_date: string | null;
  cost_audit_applicable: boolean;
  cra1_applicable: boolean;
  cra2_due_date: string | null;
  cra3_due_date: string | null;
  cra4_due_date: string | null;
  created_at: string;
  updated_at: string;
};

export async function getClient(id: string): Promise<ClientDetail | null> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data as ClientDetail;
}

export default function ClientDetailPage() {
  // This is a server component placeholder; data fetched via client-side for MVP.
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <ClientDetailShell />
    </div>
  );
}

function ClientDetailShell() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Client Detail</h1>
          <p className="text-slate-600 mt-1">
            Client profile, statutory tasks, PBC documents, Trial Balance, and reconciliation.
          </p>
        </div>
        <Link
          href="/clients"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Client Master
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Legal Name" value="—" />
        <StatCard label="Sector" value="—" />
        <StatCard label="Prev FY Turnover" value="—" />
        <StatCard label="CRA-1" value="—" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Statutory Tasks</h2>
            <p className="text-sm text-slate-500">
              CRA-2, CRA-3, CRA-4 and GST tasks auto-generated from Board meeting date.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">PBC Documents</h2>
            <p className="text-sm text-slate-500">
              Trial Balance, BOM, Utility Bills, Stock Sheet requests via magic-link upload.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Trial Balance → CRA-1 Mapper</h2>
            <p className="text-sm text-slate-500">
              Import Tally Excel/XML TB and map ledgers to CRA-1 cost heads.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Reconciliation & CAS</h2>
            <p className="text-sm text-slate-500">
              Financial vs Cost Profit bridge. CAS-3/8/25 validation flags.
            </p>
          </div>
        </section>

        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link
                href="/clients/new"
                className="block px-4 py-3 rounded-xl border border-slate-200 text-sm text-emerald-700 font-medium hover:bg-emerald-50"
              >
                Add Another Client
              </Link>
              <Link
                href="/calendar"
                className="block px-4 py-3 rounded-xl border border-slate-200 text-sm text-emerald-700 font-medium hover:bg-emerald-50"
              >
                View Statutory Calendar
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
        {label}
      </p>
      <p className="text-lg font-bold text-slate-900">{value}</p>
    </div>
  );
}
