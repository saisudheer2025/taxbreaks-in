"use client";

import { useState } from "react";
import { createSupabaseClient } from "@/lib/supabase";
import { computeApplicability } from "@/lib/applicability";

const SECTOR_OPTIONS = [
  { value: "TABLE_A_REG", label: "Table A (Regulated)" },
  { value: "TABLE_B_NONREG", label: "Table B (Non-Regulated)" },
  { value: "NONE", label: "None (not covered)" },
];

export default function NewClientPage() {
  const [form, setForm] = useState({
    legal_name: "",
    trade_name: "",
    cin: "",
    gstin: "",
    pan: "",
    sector_table: "NONE" as string,
    prev_fy_turnover_cr: "",
    board_meeting_date: "",
  });
  const [computed, setComputed] = useState<{
    cra1: boolean;
    costAudit: boolean;
    cra2?: string;
    cra3?: string;
    cra4?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      const supabase = createSupabaseClient();
      const turnover = Number(form.prev_fy_turnover_cr) || 0;
      const bmDate = form.board_meeting_date || undefined;

      const { error } = await supabase.from("clients").insert({
        legal_name: form.legal_name,
        trade_name: form.trade_name || null,
        cin: form.cin || null,
        gstin: form.gstin || null,
        pan: form.pan || null,
        sector_table: form.sector_table,
        prev_fy_turnover_cr: turnover || null,
        board_meeting_date: bmDate,
        cost_audit_applicable: computed?.costAudit ?? false,
        cra1_applicable: computed?.cra1 ?? false,
        cra2_due_date: computed?.cra2 ?? null,
        cra3_due_date: computed?.cra3 ?? null,
        cra4_due_date: computed?.cra4 ?? null,
      });

      if (error) throw error;

      setMessage({ kind: "success", text: "Client created. Statutory deadlines auto-computed." });
      setSubmitting(false);
      // Reset form
      setForm({
        legal_name: "",
        trade_name: "",
        cin: "",
        gstin: "",
        pan: "",
        sector_table: "NONE",
        prev_fy_turnover_cr: "",
        board_meeting_date: "",
      });
      setComputed(null);
    } catch (err) {
      setSubmitting(false);
      setMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to create client",
      });
    }
  };

  const handleTurnoverChange = (val: string) => {
    setForm((prev) => ({ ...prev, prev_fy_turnover_cr: val }));
    const turnover = Number(val) || 0;
    const bm = form.board_meeting_date || undefined;
    const result = computeApplicability(form.sector_table, turnover, bm);
    setComputed(result);
  };

  const handleSectorChange = (val: string) => {
    setForm((prev) => ({ ...prev, sector_table: val }));
    const turnover = Number(form.prev_fy_turnover_cr) || 0;
    const bm = form.board_meeting_date || undefined;
    const result = computeApplicability(val, turnover, bm);
    setComputed(result);
  };

  const handleBMChange = (val: string) => {
    setForm((prev) => ({ ...prev, board_meeting_date: val }));
    const turnover = Number(form.prev_fy_turnover_cr) || 0;
    const result = computeApplicability(form.sector_table, turnover, val);
    setComputed(result);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-600" />
        <h1 className="text-3xl font-bold text-slate-900">Add Client</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field
            label="Legal Name"
            name="legal_name"
            value={form.legal_name}
            onChange={(e) => setForm((prev) => ({ ...prev, legal_name: e.target.value }))}
            placeholder="e.g. Acro Steels Private Limited"
            required
          />
          <Field
            label="Trade Name (optional)"
            name="trade_name"
            value={form.trade_name}
            onChange={(e) => setForm((prev) => ({ ...prev, trade_name: e.target.value }))}
            placeholder="e.g. Acro Steels"
          />
          <Field
            label="CIN"
            name="cin"
            value={form.cin}
            onChange={(e) => setForm((prev) => ({ ...prev, cin: e.target.value }))}
            placeholder="e.g. U27109MH2010PTC201234"
          />
          <Field
            label="GSTIN"
            name="gstin"
            value={form.gstin}
            onChange={(e) => setForm((prev) => ({ ...prev, gstin: e.target.value }))}
            placeholder="e.g. 27ABCDE1234F1Z5"
          />
          <Field
            label="PAN"
            name="pan"
            value={form.pan}
            onChange={(e) => setForm((prev) => ({ ...prev, pan: e.target.value }))}
            placeholder="e.g. ABCDE1234F"
          />
          <Field
            label="Sector Table"
            name="sector_table"
            type="select"
            value={form.sector_table}
            onChange={(e) => handleSectorChange(e.target.value)}
          >
            {SECTOR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Field>
          <Field
            label="Prev FY Turnover (₹ Cr)"
            name="prev_fy_turnover_cr"
            type="number"
            value={form.prev_fy_turnover_cr}
            onChange={(e) => handleTurnoverChange(e.target.value)}
            placeholder="e.g. 120"
          />
          <Field
            label="Board Meeting Date (FY start)"
            name="board_meeting_date"
            type="date"
            value={form.board_meeting_date}
            onChange={(e) => handleBMChange(e.target.value)}
            placeholder="e.g. 2026-04-01"
          />
        </div>

        {computed && (
          <div
            className={`p-5 rounded-xl border ${
              computed.costAudit
                ? "border-amber-200 bg-amber-50"
                : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-3">
              Auto-Computed Applicability (Rule 3 & Rule 4)
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Cost Records (CRA-1):</span>
                <span
                  className={`font-medium ${
                    computed.cra1 ? "text-emerald-700" : "text-slate-600"
                  }`}
                >
                  {computed.cra1 ? "APPLICABLE" : "Not applicable"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Cost Audit:</span>
                <span
                  className={`font-medium ${
                    computed.costAudit ? "text-amber-700" : "text-slate-600"
                  }`}
                >
                  {computed.costAudit ? "APPLICABLE" : "Not applicable"}
                </span>
              </div>
              {computed.cra2 && (
                <>
                  <div className="flex justify-between pt-2 border-t border-current/30">
                    <span className="text-slate-600">CRA-2 Due:</span>
                    <span className="font-mono text-slate-700">{computed.cra2}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">CRA-3 Due:</span>
                    <span className="font-mono text-slate-700">{computed.cra3}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">CRA-4 Due:</span>
                    <span className="font-mono text-slate-700">{computed.cra4}</span>
                  </div>
                </>
              )}
              <p className="text-xs text-slate-500 mt-2">
                Deadlines computed from Board meeting date: CRA-2 within 30 days of BM or 180 days of FY
                start (whichever earlier); CRA-3 within 180 days of FY close; CRA-4 within 30 days of CRA-3.
              </p>
            </div>
          </div>
        )}

        {message && (
          <div
            className={`p-4 rounded-lg text-sm font-medium ${
              message.kind === "success"
                ? "bg-[#f0fdf4] border border-[#bbf7d0] text-[#166534]"
                : "bg-[#fef2f2] border border-[#fecaca] text-[#991b1b]"
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !form.legal_name}
          className="px-6 py-3 rounded-xl bg-[#1c1917] text-white font-medium disabled:opacity-60 hover:bg-[#332e2a] transition-colors"
        >
          {submitting ? "Creating&hellip;" : "Create Client"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  children,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      {type === "select" ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
        >
          {children}
        </select>
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className="w-full px-3 py-2 rounded-md border border-slate-200 bg-slate-50 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
        />
      )}
    </div>
  );
}
