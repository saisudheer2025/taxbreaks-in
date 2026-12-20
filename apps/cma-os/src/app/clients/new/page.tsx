"use client";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { PageHeader, PageShell } from "@/components/ui/page-header";
import { createSupabaseClient } from "@/lib/supabase";
import { computeApplicability } from "@/lib/applicability";
import { useState } from "react";

const SECTOR_OPTIONS = [
  { value: "TABLE_A_REG", label: "Table A (Regulated)" },
  { value: "TABLE_B_NONREG", label: "Table B (Non-Regulated)" },
  { value: "NONE", label: "None (not covered)" },
];

type ClientForm = {
  legal_name: string;
  trade_name: string;
  cin: string;
  gstin: string;
  pan: string;
  sector_table: string;
  prev_fy_turnover_cr: string;
  board_meeting_date: string;
};

export default function NewClientPage() {
  const [form, setForm] = useState<ClientForm>({
    legal_name: "",
    trade_name: "",
    cin: "",
    gstin: "",
    pan: "",
    sector_table: "NONE",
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

  const recompute = () => {
    const turnover = Number(form.prev_fy_turnover_cr) || 0;
    const bm = form.board_meeting_date || undefined;
    setComputed(computeApplicability(form.sector_table, turnover, bm));
  };

  const updateField = (key: keyof ClientForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    recompute();
  };

  return (
    <PageShell>
      <PageHeader
        title="Add Client"
        description="CIN, GSTIN, PAN, sector table, turnover — applicability auto-computed from Rule 3 & Rule 4."
        action="Back to Client Master"
        href="/clients"
      />

      <Card>
        <CardHeader>
          <CardTitle>Client Details</CardTitle>
          <CardDescription>Enter entity information. Applicability recomputes as you type.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Field label="Legal Name" required>
                <Input
                  name="legal_name"
                  value={form.legal_name}
                  onChange={(e) => updateField("legal_name", e.target.value)}
                  placeholder="e.g. Acro Steels Private Limited"
                  required
                />
              </Field>
              <Field label="Trade Name (optional)">
                <Input
                  name="trade_name"
                  value={form.trade_name}
                  onChange={(e) => updateField("trade_name", e.target.value)}
                  placeholder="e.g. Acro Steels"
                />
              </Field>
              <Field label="CIN">
                <Input
                  name="cin"
                  value={form.cin}
                  onChange={(e) => updateField("cin", e.target.value)}
                  placeholder="e.g. U27109MH2010PTC201234"
                />
              </Field>
              <Field label="GSTIN">
                <Input
                  name="gstin"
                  value={form.gstin}
                  onChange={(e) => updateField("gstin", e.target.value)}
                  placeholder="e.g. 27ABCDE1234F1Z5"
                />
              </Field>
              <Field label="PAN">
                <Input
                  name="pan"
                  value={form.pan}
                  onChange={(e) => updateField("pan", e.target.value)}
                  placeholder="e.g. ABCDE1234F"
                />
              </Field>
              <Field label="Sector Table">
                <Select
                  name="sector_table"
                  value={form.sector_table}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    setForm((prev) => ({ ...prev, sector_table: e.target.value }));
                    recompute();
                  }}
                >
                  {SECTOR_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Prev FY Turnover (₹ Cr)">
                <Input
                  type="number"
                  name="prev_fy_turnover_cr"
                  value={form.prev_fy_turnover_cr}
                  onChange={(e) => updateField("prev_fy_turnover_cr", e.target.value)}
                  placeholder="e.g. 120"
                />
              </Field>
              <Field label="Board Meeting Date (FY start)">
                <Input
                  type="date"
                  name="board_meeting_date"
                  value={form.board_meeting_date}
                  onChange={(e) => updateField("board_meeting_date", e.target.value)}
                  placeholder="e.g. 2026-04-01"
                />
              </Field>
            </div>

            {computed && (
              <Alert variant={computed.costAudit ? "warn" : "success"} title="Auto-Computed Applicability (Rule 3 & Rule 4)">
                <div className="space-y-2 text-sm mt-3">
                  <div className="flex justify-between">
                    <span className="text-cma-muted">Cost Records (CRA-1):</span>
                    <span className={`font-medium ${computed.cra1 ? "text-cma-success" : "text-cma-muted"}`}>
                      {computed.cra1 ? "APPLICABLE" : "Not applicable"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cma-muted">Cost Audit:</span>
                    <span className={`font-medium ${computed.costAudit ? "text-cma-warn" : "text-cma-muted"}`}>
                      {computed.costAudit ? "APPLICABLE" : "Not applicable"}
                    </span>
                  </div>
                  {computed.cra2 && (
                    <>
                      <div className="pt-2 border-t border-current/30">
                        <div className="flex justify-between">
                          <span className="text-cma-muted">CRA-2 Due:</span>
                          <span className="font-mono text-cma-ink-soft">{computed.cra2}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-cma-muted">CRA-3 Due:</span>
                          <span className="font-mono text-cma-ink-soft">{computed.cra3}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-cma-muted">CRA-4 Due:</span>
                          <span className="font-mono text-cma-ink-soft">{computed.cra4}</span>
                        </div>
                      </div>
                      <p className="text-xs text-cma-muted mt-2">
                        Deadlines computed from Board meeting date: CRA-2 within 30 days of BM or 180 days of FY start (whichever earlier); CRA-3 within 180 days of FY close; CRA-4 within 30 days of CRA-3.
                      </p>
                    </>
                  )}
                </div>
              </Alert>
            )}

            {message && (
              <Alert variant={message.kind === "success" ? "success" : "danger"} title={message.kind === "success" ? "Created" : "Error"}>
                {message.text}
              </Alert>
            )}

            <button
              type="submit"
              disabled={submitting || !form.legal_name}
              className="px-6 py-3 rounded-lg bg-cma-ink text-cma-surface font-medium disabled:opacity-60 hover:bg-cma-ink-soft shadow-sm"
            >
              {submitting ? "Creating&hellip;" : "Create Client"}
            </button>
          </form>
        </CardContent>
      </Card>
    </PageShell>
  );
}
