"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Compass, ExternalLink, FileCheck2 } from "lucide-react";
import { recommendItrAndForms, type ItrWizardInput } from "@tax-engine/core";

export function EligibilityItrWizard({
  onSelectDeadline,
}: {
  onSelectDeadline?: (deadline: "jul_31" | "aug_31" | "oct_31") => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState<ItrWizardInput>({
    entityKind: "individual",
    isResident: true,
    totalIncomeOver50L: false,
    hasCapitalGainsOrMultipleHomes: false,
    hasForeignAssetsOrIncome: false,
    hasPresumptive44ADOr44ADA: false,
    hasRegularBusinessOrFno: false,
    requiresTaxAuditOrTransferPricing: "none",
    optingForOldRegime: false,
  });

  const result = useMemo(() => recommendItrAndForms(input), [input]);

  function update(patch: Partial<ItrWizardInput>) {
    setInput((prev) => ({ ...prev, ...patch }));
  }

  return (
    <section
      aria-label="Which ITR Form and Deadline Fits Me?"
      className="no-print bg-white border border-[#e3ddd3] rounded-lg overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#faf7f2] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Compass className="w-4 h-4 text-[#c23b22] shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#141413]">
              Not sure where to start? Check your ITR Form, due date & mandatory schedules
            </p>
            <p className="text-[11px] text-[#57534e] truncate">
              4 quick questions · 100% browser-local · covers Individuals, HUF, Freelancers, Firms/LLPs, Companies & Trusts
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#57534e] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#57534e] shrink-0" />
        )}
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#efece4] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label htmlFor="wiz-entity" className="block">
                <span className="font-medium text-[#141413] block mb-1">1. Taxpayer type</span>
                <select
                  id="wiz-entity"
                  value={input.entityKind}
                  onChange={(e) =>
                    update({
                      entityKind: e.target.value as ItrWizardInput["entityKind"],
                    })
                  }
                  className="w-full px-2.5 py-2 rounded border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="individual">Individual (Salaried / Freelancer / Investor)</option>
                  <option value="huf">Hindu Undivided Family (HUF)</option>
                  <option value="firm_llp">LLP or Partnership Firm</option>
                  <option value="company">Domestic Company (Pvt Ltd / Ltd)</option>
                  <option value="trust_rnpo">Charitable Trust / RNPO</option>
                </select>
              </label>

              <label htmlFor="wiz-audit" className="block">
                <span className="font-medium text-[#141413] block mb-1">2. Audit / International transactions</span>
                <select
                  id="wiz-audit"
                  value={input.requiresTaxAuditOrTransferPricing}
                  onChange={(e) =>
                    update({
                      requiresTaxAuditOrTransferPricing: e.target.value as ItrWizardInput["requiresTaxAuditOrTransferPricing"],
                    })
                  }
                  className="w-full px-2.5 py-2 rounded border border-[#e3ddd3] bg-[#f7f6f2]"
                >
                  <option value="none">No tax audit required</option>
                  <option value="tax_audit">Tax Audit applies (Sec 63 / 44AB)</option>
                  <option value="transfer_pricing">Transfer Pricing report (Form 3CEB / Sec 172)</option>
                </select>
              </label>
            </div>

            {(input.entityKind === "individual" || input.entityKind === "huf") && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!input.isResident}
                    onChange={(e) => update({ isResident: !e.target.checked })}
                  />
                  <span>NRI / Non-Resident status</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.totalIncomeOver50L}
                    onChange={(e) => update({ totalIncomeOver50L: e.target.checked })}
                  />
                  <span>Total income above ₹50 lakh</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    id="wiz-cg-homes"
                    name="hasCapitalGainsOrMultipleHomes"
                    type="checkbox"
                    checked={input.hasCapitalGainsOrMultipleHomes}
                    onChange={(e) => update({ hasCapitalGainsOrMultipleHomes: e.target.checked })}
                  />
                  <span>STCG / LTCG &gt; ₹1.25L / Property CG or &gt;2 houses</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.hasForeignAssetsOrIncome}
                    onChange={(e) => update({ hasForeignAssetsOrIncome: e.target.checked })}
                  />
                  <span>Foreign bank accounts, ESOPs, or overseas income</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.hasPresumptive44ADOr44ADA}
                    onChange={(e) => update({ hasPresumptive44ADOr44ADA: e.target.checked })}
                  />
                  <span>Presumptive freelance/business (44ADA / 44AD)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.hasRegularBusinessOrFno}
                    onChange={(e) => update({ hasRegularBusinessOrFno: e.target.checked })}
                  />
                  <span>Regular business books, F&amp;O trading, or Partner pay</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={input.optingForOldRegime}
                    onChange={(e) => update({ optingForOldRegime: e.target.checked })}
                  />
                  <span>Planning to opt out of New Regime into Old Regime</span>
                </label>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#faf7f2] border border-[#e3ddd3] rounded-lg p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#c23b22]">
                <FileCheck2 className="w-3.5 h-3.5" />
                Recommended Filing Path
              </span>
              <span className="font-semibold text-[#141413] tabular-nums">
                Due: {result.dueDateLabel}
              </span>
            </div>
            <p className="font-serif-display text-2xl font-medium text-[#141413]">
              {result.recommendedForm}
            </p>
            <p className="text-[#57534e] leading-relaxed">{result.reason}</p>
            {result.mandatoryForms.length > 0 && (
              <div className="pt-1">
                <p className="font-semibold text-[#141413] mb-1">Key schedules & forms:</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.mandatoryForms.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded bg-white border border-[#e3ddd3] text-[11px] text-[#141413]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              {onSelectDeadline &&
                (result.dueDateIso === "2027-07-31" ||
                  result.dueDateIso === "2027-08-31" ||
                  result.dueDateIso === "2027-10-31") && (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectDeadline(
                        result.dueDateIso === "2027-08-31"
                          ? "aug_31"
                          : result.dueDateIso === "2027-10-31"
                            ? "oct_31"
                            : "jul_31"
                      )
                    }
                    className="text-[#c23b22] font-semibold underline cursor-pointer"
                  >
                    Filter breaks by this deadline ↓
                  </button>
                )}
              <Link href="/compare" className="text-[#141413] underline font-medium">
                Compare Old vs New Regime →
              </Link>
              <a
                href="https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#57534e] hover:text-[#141413] underline"
              >
                ITD ITR Guide
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
