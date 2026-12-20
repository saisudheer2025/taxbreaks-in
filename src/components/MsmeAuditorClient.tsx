"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import {
  auditMsmeBatch,
  exportMsmeAuditCsv,
  MSME_LIMITS_2025,
  parseMsmeCsv,
  RBI_BANK_RATE_HISTORY,
  type MsmeCategory,
  type MsmeInvoiceAudit,
  type MsmeInvoiceInput,
} from "@tax-engine/core";
import { formatInr } from "@/lib/format";

const DEMO_INVOICES: MsmeInvoiceInput[] = [
  {
    id: "MSME-101",
    vendorName: "Shree Precision Dies",
    category: "small",
    acceptanceDate: "2026-11-05",
    hasWrittenAgreement: false,
    amountInr: 480000,
  },
  {
    id: "MSME-102",
    vendorName: "Kaveri Corrugated Boxes",
    category: "micro",
    acceptanceDate: "2026-10-12",
    hasWrittenAgreement: true,
    agreedCreditDays: 45,
    amountInr: 175000,
  },
  {
    id: "MSME-103",
    vendorName: "Apex Packaging LLP",
    category: "small",
    acceptanceDate: "2027-02-20",
    hasWrittenAgreement: true,
    agreedCreditDays: 60, // capped at 45 days by Sec 15
    amountInr: 320000,
    paymentDate: "2027-04-03",
  },
  {
    id: "MSME-104",
    vendorName: "Metro Wholesale Traders",
    category: "trader",
    acceptanceDate: "2026-10-01",
    hasWrittenAgreement: false,
    amountInr: 250000,
  },
  {
    id: "MSME-105",
    vendorName: "Vikas Medium Alloys",
    category: "medium",
    acceptanceDate: "2026-09-18",
    hasWrittenAgreement: false,
    amountInr: 640000,
  },
  {
    id: "MSME-106",
    vendorName: "Surya Springs Pvt Ltd",
    category: "small",
    acceptanceDate: "2026-11-01",
    hasWrittenAgreement: false,
    amountInr: 120000,
    paymentDate: "2027-01-15",
  },
];

const TAX_RATE_PRESETS = [
  { label: "Domestic Co. (25.17%)", value: 25.17 },
  { label: "LLP / Firm (31.20%)", value: 31.2 },
  { label: "Other Co. (29.12%)", value: 29.12 },
];

const CATEGORY_LABELS: Record<MsmeCategory, string> = {
  micro: "Micro",
  small: "Small",
  medium: "Medium (excl.)",
  trader: "Trader (excl.)",
  unregistered: "Unreg. (excl.)",
};

function statusBadgeClass(status: MsmeInvoiceAudit["status"]): string {
  switch (status) {
    case "DISALLOWED":
      return "bg-rose-100 text-rose-800 border-rose-200";
    case "DEDUCTIBLE_APRIL_SAFE":
    case "PAID_ON_TIME":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "PAID_LATE_DEDUCTIBLE":
    case "PENDING_WITHIN_WINDOW":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function MsmeAuditorClient() {
  const [rows, setRows] = useState<MsmeInvoiceInput[]>(DEMO_INVOICES);
  const [fyEndDate, setFyEndDate] = useState("2027-03-31");
  const [asOfDate, setAsOfDate] = useState("2027-03-31");
  const [taxRatePct, setTaxRatePct] = useState(25.17);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>("MSME-101");

  // Quick-add row state
  const [newVendor, setNewVendor] = useState("");
  const [newCategory, setNewCategory] = useState<MsmeCategory>("small");
  const [newAcceptDate, setNewAcceptDate] = useState("2026-12-01");
  const [newAgreement, setNewAgreement] = useState(false);
  const [newCreditDays, setNewCreditDays] = useState(45);
  const [newAmount, setNewAmount] = useState("100000");
  const [newPaymentDate, setNewPaymentDate] = useState("");

  const audit = useMemo(
    () => auditMsmeBatch(rows, { fyEndDate, asOfDate, taxRatePct }),
    [rows, fyEndDate, asOfDate, taxRatePct]
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImportErrors(["File too large. Limit is 5 MB."]);
      return;
    }
    const text = await file.text();
    const parsed = parseMsmeCsv(text);
    setImportErrors(parsed.errors);
    if (parsed.rows.length > 0) {
      setRows(parsed.rows);
      setExpandedId(parsed.rows[0].id);
    }
    e.target.value = "";
  };

  const handleAddRow = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(newAmount);
    if (!newVendor.trim() || !Number.isFinite(amount) || amount < 0) return;
    const id = `INV-${String(rows.length + 1).padStart(3, "0")}`;
    setRows((prev) => [
      ...prev,
      {
        id,
        vendorName: newVendor.trim(),
        category: newCategory,
        acceptanceDate: newAcceptDate,
        hasWrittenAgreement: newAgreement,
        agreedCreditDays: newAgreement ? newCreditDays : 15,
        amountInr: amount,
        paymentDate: newPaymentDate || undefined,
      },
    ]);
    setNewVendor("");
    setNewPaymentDate("");
  };

  const handleDownloadCsv = () => {
    const csv = exportMsmeAuditCsv(audit);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `msme-37-2-g-audit-${fyEndDate}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const currentRate = RBI_BANK_RATE_HISTORY[RBI_BANK_RATE_HISTORY.length - 1];

  return (
    <div className="space-y-6">
      {/* Privacy & Rule Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-medium">
          <Lock className="h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            100% browser-local math. Zero file upload, zero storage, zero AI training.{" "}
            <Link href="/privacy" className="font-semibold underline hover:text-emerald-700 whitespace-nowrap">
              Trust &amp; Privacy →
            </Link>
          </span>
        </div>
        <span className="whitespace-nowrap rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 font-semibold text-emerald-800">
          RBI Bank Rate: {currentRate.bankRatePct.toFixed(2)}% (Sec 16 = {(currentRate.bankRatePct * 3).toFixed(2)}%)
        </span>
      </div>

      {/* Controls */}
      <div className="no-print grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>FY End Date</span>
          <input
            type="date"
            value={fyEndDate}
            onChange={(e) => setFyEndDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>Interest Calc Cutoff (As-Of)</span>
          <input
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-700">
          <span>Effective Tax Rate (%)</span>
          <select
            value={taxRatePct}
            onChange={(e) => setTaxRatePct(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            {TAX_RATE_PRESETS.map((p) => (
              <option key={p.label} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
            <Upload className="h-3.5 w-3.5" />
            <span>Upload CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setRows(DEMO_INVOICES);
              setImportErrors([]);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Demo</span>
          </button>
        </div>
      </div>

      {importErrors.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-semibold">Some CSV rows were skipped:</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {importErrors.slice(0, 5).map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
            Pay Before Mar 31 Risk
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-900">
            {formatInr(audit.totals.disallowedInr)}
          </p>
          <p className="mt-0.5 text-xs text-rose-700">
            {audit.totals.disallowedCount} bill(s) disallowed u/s 37(2)(g)
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Est. Extra Cash Tax ({taxRatePct}%)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-900">
            {formatInr(audit.totals.extraTaxInr)}
          </p>
          <p className="mt-0.5 text-xs text-amber-800">
            If overdue bills stay unpaid on {fyEndDate}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Sec 16 Interest (3× RBI)
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {formatInr(audit.totals.totalSection16InterestInr)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Monthly compounded; non-deductible u/s 23
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Excluded Vendors Filtered
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {audit.totals.excludedCount} / {audit.totals.invoiceCount}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Medium / Traders / Unreg. ({MSME_LIMITS_2025.notification})
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 max-w-full">
          CSV columns:{" "}
          <code className="break-all rounded bg-slate-100 px-1 py-0.5 text-[11px]">
            id,vendor,category,acceptance_date,written_agreement,credit_days,amount,payment_date
          </code>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Workpaper CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Summary</span>
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="print:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Invoice / Vendor</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Due Date</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Sec 16 Interest</th>
                <th className="no-print px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {audit.items.map((item) => {
                const isOpen = expandedId === item.input.id;
                return (
                  <Fragment key={item.input.id}>
                    <tr className="align-top hover:bg-slate-50/70">
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : item.input.id)}
                          className="text-left"
                        >
                          <p className="font-semibold text-slate-900">
                            {item.input.vendorName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.input.id} · Accepted {item.input.acceptanceDate}
                            <span className="ml-1.5 text-emerald-700 font-medium">
                              {isOpen ? "Hide details" : "Details"}
                            </span>
                          </p>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">
                        {CATEGORY_LABELS[item.input.category]}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap tabular-nums text-slate-700">
                        {item.dueDate}
                        <span className="block text-[11px] text-slate-400">
                          {item.effectiveCreditDays}d {item.input.hasWrittenAgreement ? "agreed" : "no-agr."}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap font-medium tabular-nums text-slate-900">
                        {formatInr(item.input.amountInr)}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(item.status)}`}
                        >
                          {item.status === "DISALLOWED" ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {item.statusLabel}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap font-semibold tabular-nums text-slate-900">
                        {formatInr(item.section16InterestInr)}
                      </td>
                      <td className="no-print px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setRows((prev) => prev.filter((r) => r.id !== item.input.id))
                          }
                          aria-label={`Remove ${item.input.id}`}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={7} className="px-4 py-3 text-[11px] text-slate-700">
                          <p className="font-medium text-slate-800">{item.note}</p>
                          {item.interestSlices.length > 0 && (
                            <div className="mt-2 space-y-1 border-t border-slate-200 pt-2">
                              <p className="font-semibold text-slate-800">
                                Date-Split RBI Compounding Breakdown ({item.overdueDays} days):
                              </p>
                              {item.interestSlices.map((s) => (
                                <div
                                  key={`${s.from}-${s.to}`}
                                  className="flex flex-wrap items-center justify-between gap-2 tabular-nums"
                                >
                                  <span>
                                    {s.from} → {s.to} ({s.days}d @ {s.annualRatePct}% p.a. / RBI {s.bankRatePct}%)
                                  </span>
                                  <span className="font-medium text-slate-900">
                                    Base {formatInr(s.principalBaseInr)} → {formatInr(s.interestInr)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Invoice Form */}
      <form
        onSubmit={handleAddRow}
        className="no-print grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          required
          placeholder="Vendor name"
          value={newVendor}
          onChange={(e) => setNewVendor(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 lg:col-span-2"
        />
        <select
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value as MsmeCategory)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
        >
          <option value="micro">Micro (≤₹10Cr)</option>
          <option value="small">Small (≤₹100Cr)</option>
          <option value="medium">Medium (excl.)</option>
          <option value="trader">Trader (excl.)</option>
          <option value="unregistered">Unregistered</option>
        </select>
        <input
          type="date"
          value={newAcceptDate}
          onChange={(e) => setNewAcceptDate(e.target.value)}
          title="Acceptance date"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
        />
        <input
          type="number"
          min={0}
          step={1}
          value={newAmount}
          onChange={(e) => setNewAmount(e.target.value)}
          placeholder="Amount (₹)"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 sm:col-span-2 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={newAgreement}
                onChange={(e) => setNewAgreement(e.target.checked)}
              />
              <span>Written agreement (max 45d; else 15d)</span>
            </label>
            {newAgreement && (
              <label className="inline-flex items-center gap-1.5">
                <span>Days:</span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  step={1}
                  value={newCreditDays}
                  onChange={(e) => setNewCreditDays(Number(e.target.value))}
                  className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                />
              </label>
            )}
            <label className="inline-flex items-center gap-1.5">
              <span>Paid date:</span>
              <input
                type="date"
                value={newPaymentDate}
                onChange={(e) => setNewPaymentDate(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
              />
            </label>
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Bill</span>
          </button>
        </div>
      </form>

      {/* Working-paper disclaimer */}
      <p className="text-[11px] leading-relaxed text-slate-500">
        <strong>Working-paper disclaimer:</strong> Deterministic estimate per Income-tax Act, 2025 Section 37(2)(g) (legacy Section 43B(h)), MSMED Act, 2006 Sections 15/16/23, Notification S.O. 1364(E) (effective 1 April 2025), and RBI Bank Rate updates through 4 December 2026 (6.25% Bank Rate → 18.75% p.a.). Verify vendor Udyam activity type and written contracts before tax audit filing.
      </p>
    </div>
  );
}
