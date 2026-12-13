"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileUp,
  Printer,
  RotateCcw,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  compareRegimes,
  compute80GWithLimit,
  computeGratuityExemption,
  findOldRegimeBreakeven,
  parseItdPrefillJson,
  type AgeTier,
  type TaxpayerProfile,
} from "@tax-engine/core";
import {
  formatInr,
  useStoredProfile,
  writeStoredProfile,
} from "@/lib/storage";
import { BusinessEntityCalculators } from "./BusinessEntityCalculators";
import { PublicCalculatorsStrip } from "./PublicCalculatorsStrip";

function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label htmlFor={id} className="flex flex-col justify-between h-full">
      <span>
        <span className="block text-xs font-medium text-[#1c1917]">{label}</span>
        {hint && <span className="block text-[11px] text-[#57534e] mt-0.5">{hint}</span>}
      </span>
      <div className="relative mt-1.5">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#57534e]">
          ₹
        </span>
        <input
          id={id}
          name={id}
          type="number"
          min={0}
          step={1000}
          value={value || ""}
          placeholder="0"
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
          }}
          className="w-full pl-7 pr-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] focus:bg-white focus:outline-none focus:border-[#1c1917] tabular-nums"
        />
      </div>
    </label>
  );
}

const PRESETS: Array<{ label: string; profile: TaxpayerProfile }> = [
  {
    label: "Salaried ₹12L",
    profile: {
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: 1_200_000,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: 150_000,
        sec80D_selfInr: 0,
      },
    },
  },
  {
    label: "Salaried + HRA ₹24L",
    profile: {
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: 2_400_000,
      basicPlusDaInr: 1_000_000,
      hraReceivedInr: 450_000,
      annualRentPaidInr: 480_000,
      isMetroCity: true,
      employerNps80CCD2Inr: 100_000,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: 150_000,
        sec80D_selfInr: 25_000,
        sec80D_parentsInr: 50_000,
        parentsSeniorCitizen: true,
        nps80CCD1BInr: 50_000,
      },
    },
  },
  {
    label: "Freelancer 44ADA ₹36L",
    profile: {
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: 0,
      presumptive44ADAGrossReceiptsInr: 3_600_000,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: 150_000,
        sec80D_selfInr: 25_000,
      },
    },
  },
  {
    label: "Salaried + Equity CG",
    profile: {
      ...DEFAULT_TAXPAYER_PROFILE,
      grossSalaryInr: 1_600_000,
      stcgEquity111AInr: 150_000,
      ltcgEquity112AInr: 325_000,
      oldRegimeDeductions: {
        ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
        sec80C_rawInr: 150_000,
        sec80D_selfInr: 25_000,
      },
    },
  },
];

type ComparatorTab = "regime" | "tools" | "business";

function resolveTabFromHash(hash: string): ComparatorTab {
  const clean = hash.replace(/^#/, "");
  if (
    clean === "sec80gg-calc" ||
    clean === "residency-sec6" ||
    clean === "advance-tax-calc" ||
    clean === "capital-loss-calc" ||
    clean === "tds-rates-calc"
  ) {
    return "tools";
  }
  if (
    clean === "gratuity-calc" ||
    clean === "sec80g-calc" ||
    clean.startsWith("biz-")
  ) {
    return "business";
  }
  return "regime";
}

function subscribeHash(callback: () => void): () => void {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

const COMPARATOR_TABS: Array<{ id: ComparatorTab; label: string }> = [
  { id: "regime", label: "Old vs. New Regime" },
  { id: "tools", label: "TDS, Losses, 80GG & Advance Tax" },
  { id: "business", label: "Business, Gratuity & 80G" },
];

export function RegimeComparatorClient() {
  const profile = useStoredProfile();
  const result = useMemo(() => compareRegimes(profile), [profile]);
  const breakeven = useMemo(() => findOldRegimeBreakeven(profile), [profile]);

  const urlHash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => ""
  );
  const [tabOverride, setTabOverride] = useState<{
    hash: string;
    tab: ComparatorTab;
  } | null>(null);
  const activeTab: ComparatorTab =
    tabOverride && tabOverride.hash === urlHash
      ? tabOverride.tab
      : resolveTabFromHash(urlHash);

  useEffect(() => {
    if (!urlHash) return;
    const id = urlHash.slice(1);
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(raf);
  }, [urlHash]);

  // Practitioner Sub-calculators state
  const [gratuityReceived, setGratuityReceived] = useState(1_800_000);
  const [gratuityBasicDa, setGratuityBasicDa] = useState(120_000);
  const [gratuityYears, setGratuityYears] = useState(18);
  const [isGovtGratuity, setIsGovtGratuity] = useState(false);
  const [coveredPgAct, setCoveredPgAct] = useState(true);

  const [clientRef, setClientRef] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importRaw, setImportRaw] = useState("");
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [agti, setAgti] = useState(1_500_000);
  const [donationAmt, setDonationAmt] = useState(200_000);
  const [donationPct, setDonationPct] = useState<50 | 100>(50);

  const gratuityResult = useMemo(
    () =>
      computeGratuityExemption({
        gratuityReceivedInr: gratuityReceived,
        lastMonthlyBasicPlusDaInr: gratuityBasicDa,
        completedYearsOfService: gratuityYears,
        isGovtEmployee: isGovtGratuity,
        coveredUnderGratuityAct: coveredPgAct,
      }),
    [gratuityReceived, gratuityBasicDa, gratuityYears, isGovtGratuity, coveredPgAct]
  );

  const g80Result = useMemo(
    () =>
      compute80GWithLimit({
        adjustedGrossTotalIncomeInr: agti,
        qualifyingDonationInr: donationAmt,
        deductionPct: donationPct,
      }),
    [agti, donationAmt, donationPct]
  );

  function setProfile(patch: Partial<TaxpayerProfile>) {
    writeStoredProfile({ ...profile, ...patch });
  }

  function updateOld(patch: Partial<TaxpayerProfile["oldRegimeDeductions"]>) {
    writeStoredProfile({
      ...profile,
      oldRegimeDeductions: { ...profile.oldRegimeDeductions, ...patch },
    });
  }

  function handleJsonImport() {
    try {
      const parsed = parseItdPrefillJson(importRaw);
      if (parsed.importedFields.length === 0) {
        setImportMsg({
          ok: false,
          text: "Valid JSON, but no salary, business, capital-gains, deduction, or TDS numeric keys matched.",
        });
        return;
      }
      const next: TaxpayerProfile = {
        ...DEFAULT_TAXPAYER_PROFILE,
        ...parsed.profilePatch,
        oldRegimeDeductions: {
          ...DEFAULT_TAXPAYER_PROFILE.oldRegimeDeductions,
          ...(parsed.profilePatch.oldRegimeDeductions ?? {}),
        },
      };
      writeStoredProfile(next);
      setImportMsg({
        ok: true,
        text: `Imported ${parsed.importedFields.join(", ")} locally${
          parsed.strippedPiiCount > 0
            ? ` · ${parsed.strippedPiiCount} PAN/personal ID key(s) stripped`
            : ""
        }.`,
      });
      setImportRaw("");
    } catch {
      setImportMsg({
        ok: false,
        text: "Could not parse JSON. Paste a valid Income Tax Portal pre-fill or summary JSON object.",
      });
    }
  }

  return (
    <div className="space-y-8 pb-16 lg:pb-0">
      <div className="print-only text-xs mb-4 border border-[#d4d4d4] rounded p-3 space-y-1">
        <div className="flex justify-between font-semibold">
          <span>
            {clientRef.trim() ? `Client / File Reference: ${clientRef.trim()}` : "Taxpayer Computation Summary"}
          </span>
          <span>Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027)</span>
        </div>
        <p className="text-[#525252]">
          Verdict:{" "}
          {result.recommendedRegime === "tie"
            ? "New Regime and Old Regime produce identical estimated liability."
            : `${result.recommendedRegime === "new" ? "New Tax Regime (Sec 202(1))" : "Old Tax Regime"} is lower by ${formatInr(result.annualSavingsInr)}/year.`}{" "}
          {breakeven.requiredOldDeductionsInr !== null &&
            `(Old-regime break-even threshold: ${formatInr(breakeven.requiredOldDeductionsInr)} in optional deductions.)`}
        </p>
      </div>

      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-lg px-4 py-3 text-xs text-[#166534]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            <strong>Private calculation:</strong> Everything runs directly in your browser—your salary, rent, and business figures are never sent to our servers.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setImportOpen((v) => !v);
              setTabOverride({ hash: urlHash, tab: "regime" });
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#bbf7d0] text-[#166534] font-medium hover:bg-[#dcfce7] cursor-pointer"
          >
            <FileUp className="w-3 h-3" />
            Import ITD Prefill JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#bbf7d0] text-[#166534] font-medium hover:bg-[#dcfce7] cursor-pointer"
          >
            <Printer className="w-3 h-3" />
            Print CA report
          </button>
          <button
            type="button"
            onClick={() => writeStoredProfile(DEFAULT_TAXPAYER_PROFILE)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#bbf7d0] text-[#166534] font-medium hover:bg-[#dcfce7] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset defaults
          </button>
        </div>
      </div>

      {importOpen && (
        <div className="no-print bg-white border border-[#e4dccf] rounded-lg p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-[#1c1917]">
                Import Income Tax e-Filing Prefill JSON (100% in browser)
              </p>
              <p className="text-[#57534e]">
                Extracts salary, interest, capital gains, deductions &amp; TDS/Advance Tax paid—PAN, Aadhaar, bank numbers, and emails are discarded in memory.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              aria-label="Close JSON importer"
              className="p-1 text-[#57534e] hover:text-[#1c1917] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            rows={4}
            value={importRaw}
            onChange={(e) => setImportRaw(e.target.value)}
            placeholder='Paste ITD portal prefill .json or {"grossSalaryInr": 1800000, "tdsAndAdvanceTaxPaidInr": 145000}'
            className="w-full p-2.5 rounded border border-[#e4dccf] bg-[#faf7f2] font-mono text-[11px]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleJsonImport}
              disabled={!importRaw.trim()}
              className="px-3 py-1.5 rounded bg-[#141413] text-white font-medium hover:bg-[#2a2a28] disabled:opacity-50 cursor-pointer"
            >
              Parse &amp; populate calculator
            </button>
            <label className="px-3 py-1.5 rounded border border-[#e4dccf] bg-[#faf7f2] hover:bg-[#f3ede2] font-medium cursor-pointer">
              Load .json file
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  file.text().then((txt) => setImportRaw(txt));
                }}
              />
            </label>
          </div>
          {importMsg && (
            <p className={importMsg.ok ? "text-[#166534]" : "text-[#a83226]"}>
              {importMsg.text}
            </p>
          )}
        </div>
      )}

      <div
        role="tablist"
        aria-label="Calculator sections"
        className="no-print flex flex-wrap items-center gap-1.5 bg-[#f3ede2]/70 p-1.5 rounded-lg border border-[#e4dccf]"
      >
        {COMPARATOR_TABS.map((t) => {
          const selected = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTabOverride({ hash: urlHash, tab: t.id })}
              className={`min-h-[38px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
                selected
                  ? "bg-[#141413] text-white shadow-xs"
                  : "text-[#57534e] hover:text-[#1c1917] hover:bg-white/70"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        className={activeTab === "regime" ? "space-y-8" : "hidden print:block space-y-8"}
      >
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#57534e]">
            Sample profiles:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => writeStoredProfile(preset.profile)}
              className="px-3 py-1 text-xs font-medium rounded-full border border-[#e3ddd3] bg-white hover:bg-[#efece4] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label htmlFor="cmp-client-ref" className="flex items-center gap-2 text-xs">
          <span className="text-[#57534e] whitespace-nowrap">Print label (local):</span>
          <input
            id="cmp-client-ref"
            name="clientRef"
            type="text"
            value={clientRef}
            onChange={(e) => setClientRef(e.target.value)}
            placeholder="e.g. Client #A-104"
            className="px-2.5 py-1 rounded border border-[#e3ddd3] bg-white w-40 text-xs"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="no-print lg:col-span-6 space-y-4">
          <div id="salary-inputs" className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
            <h2 className="font-serif-display text-xl font-medium text-[#1c1917]">
              1. Salary, Age & Employer NPS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label htmlFor="cmp-age-tier" className="block">
                <span className="block text-xs font-medium text-[#1c1917]">
                  Age bracket
                </span>
                <select
                  id="cmp-age-tier"
                  name="ageTier"
                  value={profile.ageTier}
                  onChange={(e) =>
                    setProfile({ ageTier: e.target.value as AgeTier })
                  }
                  className="mt-1 w-full px-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2]"
                >
                  <option value="under_60">Under 60</option>
                  <option value="senior_60_to_80">Senior (60–79)</option>
                  <option value="super_senior_80_plus">Super Senior (80+)</option>
                </select>
              </label>

              <NumberField
                id="cmp-gross-salary"
                label="Gross annual salary / pension"
                value={profile.grossSalaryInr}
                onChange={(v) => setProfile({ grossSalaryInr: v })}
              />
              <NumberField
                id="cmp-basic-da"
                label="Basic + DA (for HRA & NPS caps)"
                value={profile.basicPlusDaInr}
                onChange={(v) => setProfile({ basicPlusDaInr: v })}
              />
              <NumberField
                id="cmp-emp-nps"
                label="Employer NPS (Sec 124 / 80CCD(2))"
                hint="Allowed in BOTH regimes (14% New / 10% Old)"
                value={profile.employerNps80CCD2Inr}
                onChange={(v) => setProfile({ employerNps80CCD2Inr: v })}
              />
            </div>

            {profile.employerNps80CCD2Inr > 0 && profile.basicPlusDaInr <= 0 && (
              <p className="text-[11px] text-[#92400e] bg-[#fffbeb] border border-[#fde68a] rounded px-3 py-1.5">
                Enter your annual Basic + DA above so Employer NPS caps (14% New / 10% Old) calculate on actual pensionable salary rather than full gross salary.
              </p>
            )}

            <div id="hra-calc" className="pt-3 border-t border-[#f3ede2]">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#57534e] mb-2">
                HRA Exemption Calculator (Old Regime)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <NumberField
                  id="cmp-hra-rec"
                  label="HRA received"
                  value={profile.hraReceivedInr}
                  onChange={(v) => setProfile({ hraReceivedInr: v })}
                />
                <NumberField
                  id="cmp-rent-paid"
                  label="Annual rent paid"
                  value={profile.annualRentPaidInr}
                  onChange={(v) => setProfile({ annualRentPaidInr: v })}
                />
              </div>
              <label
                htmlFor="cmp-metro"
                className="min-h-[40px] flex items-start sm:items-center gap-2.5 text-xs font-medium text-[#1c1917] mt-2.5 py-1.5 cursor-pointer"
              >
                <input
                  id="cmp-metro"
                  name="isMetroCity"
                  type="checkbox"
                  checked={profile.isMetroCity}
                  onChange={(e) =>
                    setProfile({ isMetroCity: e.target.checked })
                  }
                  className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 rounded border-[#e4dccf] accent-[#141413]"
                />
                <span className="leading-snug">
                  Metro city (50% cap under Rule 279: Mumbai, Delhi, Kolkata, Chennai, Bengaluru, Hyderabad, Pune, Ahmedabad)
                </span>
              </label>
              {result.hraComputedExemptionInr > 0 && (
                <p className="text-xs text-[#166534] font-medium mt-2 tabular-nums">
                  Computed HRA exemption: {formatInr(result.hraComputedExemptionInr)}
                </p>
              )}
            </div>
          </div>

          <div id="presumptive-inputs" className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
            <h2 id="cg-inputs" className="font-serif-display text-xl font-medium text-[#1c1917]">
              2. Freelance / Business (Sec 58) & Equity Capital Gains
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                id="cmp-44ada"
                label="44ADA professional receipts"
                hint="50% deemed taxable profit (both regimes)"
                value={profile.presumptive44ADAGrossReceiptsInr}
                onChange={(v) =>
                  setProfile({ presumptive44ADAGrossReceiptsInr: v })
                }
              />
              <NumberField
                id="cmp-44ad-dig"
                label="44AD digital business turnover"
                hint="6% deemed taxable profit (both regimes)"
                value={profile.presumptive44ADDigitalTurnoverInr}
                onChange={(v) =>
                  setProfile({ presumptive44ADDigitalTurnoverInr: v })
                }
              />
              <NumberField
                id="cmp-44ad-cash"
                label="44AD cash business turnover"
                hint="8% deemed taxable profit"
                value={profile.presumptive44ADCashTurnoverInr}
                onChange={(v) =>
                  setProfile({ presumptive44ADCashTurnoverInr: v })
                }
              />
              <NumberField
                id="cmp-other-inc"
                label="Other taxable income (FD, rent NAV)"
                value={profile.otherIncomeInr}
                onChange={(v) => setProfile({ otherIncomeInr: v })}
              />
              <NumberField
                id="cmp-stcg"
                label="Equity STCG u/s 196 / 111A"
                hint="Taxed at 20% special rate"
                value={profile.stcgEquity111AInr}
                onChange={(v) => setProfile({ stcgEquity111AInr: v })}
              />
              <NumberField
                id="cmp-ltcg"
                label="Equity LTCG u/s 198 / 112A"
                hint="12.5% above ₹1,25,000 exemption"
                value={profile.ltcgEquity112AInr}
                onChange={(v) => setProfile({ ltcgEquity112AInr: v })}
              />
              <NumberField
                id="cmp-tds-paid"
                label="TDS / TCS / Advance tax paid"
                hint="From Form 26AS / AIS for balance payable vs. refund"
                value={profile.tdsAndAdvanceTaxPaidInr ?? 0}
                onChange={(v) => setProfile({ tdsAndAdvanceTaxPaidInr: v })}
              />
            </div>
          </div>

          <div id="deductions" className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
            <h2 className="font-serif-display text-xl font-medium text-[#1c1917]">
              3. Old Regime Chapter VIII / VI-A Deductions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                id="cmp-80c"
                label="Section 123 / 80C total (PPF, ELSS, EPF)"
                hint="Auto-capped at ₹1,50,000"
                value={profile.oldRegimeDeductions.sec80C_rawInr}
                onChange={(v) => updateOld({ sec80C_rawInr: v })}
              />
              <NumberField
                id="cmp-80ccd1b"
                label="Additional NPS 80CCD(1B)"
                hint="Capped at ₹50,000"
                value={profile.oldRegimeDeductions.nps80CCD1BInr}
                onChange={(v) => updateOld({ nps80CCD1BInr: v })}
              />
              <NumberField
                id="cmp-80d-self"
                label="Health insurance 80D (Self & family)"
                hint={profile.ageTier === "under_60" ? "Cap ₹25,000" : "Cap ₹50,000"}
                value={profile.oldRegimeDeductions.sec80D_selfInr}
                onChange={(v) => updateOld({ sec80D_selfInr: v })}
              />
              <div>
                <NumberField
                  id="cmp-80d-parents"
                  label="Health insurance 80D (Parents)"
                  hint={
                    profile.oldRegimeDeductions.parentsSeniorCitizen
                      ? "Senior cap ₹50,000"
                      : "Cap ₹25,000"
                  }
                  value={profile.oldRegimeDeductions.sec80D_parentsInr}
                  onChange={(v) => updateOld({ sec80D_parentsInr: v })}
                />
                <label
                  htmlFor="cmp-parents-senior"
                  className="min-h-[36px] flex items-center gap-2 text-xs text-[#57534e] mt-1.5 py-1 cursor-pointer"
                >
                  <input
                    id="cmp-parents-senior"
                    name="parentsSeniorCitizen"
                    type="checkbox"
                    checked={profile.oldRegimeDeductions.parentsSeniorCitizen}
                    onChange={(e) =>
                      updateOld({ parentsSeniorCitizen: e.target.checked })
                    }
                    className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                  />
                  <span>Parents aged 60+</span>
                </label>
              </div>
              <NumberField
                id="cmp-24b"
                label="Home loan interest Sec 22 / 24(b)"
                hint="Self-occupied cap ₹2,00,000"
                value={profile.oldRegimeDeductions.homeLoan24BInr}
                onChange={(v) => updateOld({ homeLoan24BInr: v })}
              />
              <NumberField
                id="cmp-80e"
                label="Education loan interest 80E"
                hint="No rupee ceiling"
                value={profile.oldRegimeDeductions.eduLoan80EInr}
                onChange={(v) => updateOld({ eduLoan80EInr: v })}
              />
              <NumberField
                id="cmp-80tta"
                label="Savings / FD interest 80TTA / 80TTB"
                hint={profile.ageTier === "under_60" ? "80TTA cap ₹10,000" : "80TTB cap ₹50,000"}
                value={profile.oldRegimeDeductions.savingsInterest80TTA_TTBInr}
                onChange={(v) =>
                  updateOld({ savingsInterest80TTA_TTBInr: v })
                }
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
          <div
            className={`rounded-lg border p-5 ${
              result.recommendedRegime === "tie"
                ? "bg-white border-[#e4dccf]"
                : "bg-[#1c1917] text-white border-[#1c1917]"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              <CheckCircle2 className="w-4 h-4 text-[#4ade80]" />
              <span>FY 2026–27 Recommendation</span>
            </div>
            {result.recommendedRegime === "tie" ? (
              <p className="font-serif-display text-2xl font-medium">
                Both regimes result in identical tax ({formatInr(result.newRegime.totalTaxPayableInr)}).
              </p>
            ) : (
              <>
                <p className="font-serif-display text-2xl sm:text-3xl font-medium">
                  {result.recommendedRegime === "new"
                    ? "New Tax Regime"
                    : "Old Tax Regime"}{" "}
                  is lower by{" "}
                  <span className="tabular-nums text-[#fde68a]">
                    {formatInr(result.annualSavingsInr)}
                  </span>
                </p>
                <p className="text-xs opacity-80 mt-1 tabular-nums">
                  New: {formatInr(result.newRegime.totalTaxPayableInr)} ({result.newRegime.effectiveRatePct}% eff.) · Old:{" "}
                  {formatInr(result.oldRegime.totalTaxPayableInr)} ({result.oldRegime.effectiveRatePct}% eff.)
                </p>
              </>
            )}
          </div>

          {/* Practitioner Break-Even Finder */}
          <div className="bg-white border border-[#e4dccf] rounded-lg p-4 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#a83226]">
              <Target className="w-3.5 h-3.5" />
              <span>Practitioner Break-Even Finder</span>
            </div>
            <p className="text-sm font-medium text-[#1c1917] tabular-nums">
              {breakeven.requiredOldDeductionsInr !== null
                ? `Break-even threshold: ${formatInr(breakeven.requiredOldDeductionsInr)} in HRA + Old Regime deductions`
                : "New Regime leads at every deduction level"}
            </p>
            <p className="text-[#57534e]">{breakeven.note}</p>
          </div>

          {result.capClampsApplied.length > 0 && (
            <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 text-xs text-[#92400e] space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertCircle className="w-4 h-4" />
                <span>Statutory caps applied automatically</span>
              </div>
              {result.capClampsApplied.map((c) => (
                <p key={c.field} className="tabular-nums">
                  {c.field}: entered {formatInr(c.enteredInr)} → clamped to{" "}
                  <strong>{formatInr(c.allowedInr)}</strong>
                </p>
              ))}
            </div>
          )}

          <div className="bg-white border border-[#e4dccf] rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#f3ede2]/70 border-b border-[#e4dccf] text-xs uppercase tracking-wider text-[#57534e]">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Component</th>
                  <th className="text-right px-4 py-3 font-semibold">New Regime</th>
                  <th className="text-right px-4 py-3 font-semibold">Old Regime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3ede2] tabular-nums">
                {[
                  {
                    label: "Gross income (incl. CG)",
                    n: result.newRegime.grossIncomeInr,
                    o: result.oldRegime.grossIncomeInr,
                  },
                  {
                    label: "Standard deduction",
                    n: -result.newRegime.standardDeductionInr,
                    o: -result.oldRegime.standardDeductionInr,
                  },
                  {
                    label: "HRA exemption",
                    n: 0,
                    o: -result.oldRegime.hraExemptionInr,
                  },
                  {
                    label: "Chapter VIII / 80C–80E deductions",
                    n: 0,
                    o: -result.oldRegime.chapterDeductionsInr,
                  },
                  {
                    label: "Employer NPS (80CCD(2))",
                    n: -result.newRegime.employerNpsAllowedInr,
                    o: -result.oldRegime.employerNpsAllowedInr,
                  },
                  {
                    label: "Normal-rate taxable income",
                    n: result.newRegime.normalTaxableIncomeInr,
                    o: result.oldRegime.normalTaxableIncomeInr,
                    bold: true,
                  },
                  {
                    label: "Slab income tax",
                    n: result.newRegime.slabTaxInr,
                    o: result.oldRegime.slabTaxInr,
                  },
                  {
                    label: "Sec 156 (87A) rebate",
                    n: -result.newRegime.rebate156Inr,
                    o: -result.oldRegime.rebate156Inr,
                  },
                  {
                    label: "Marginal relief",
                    n: -result.newRegime.marginalReliefInr,
                    o: 0,
                  },
                  {
                    label: "Equity CG tax (111A / 112A)",
                    n: result.newRegime.specialCapitalGainsTaxInr,
                    o: result.oldRegime.specialCapitalGainsTaxInr,
                  },
                  {
                    label: "Surcharge",
                    n: result.newRegime.surchargeInr,
                    o: result.oldRegime.surchargeInr,
                  },
                  {
                    label: "4% Health & Education Cess",
                    n: result.newRegime.cessInr,
                    o: result.oldRegime.cessInr,
                  },
                ].map((row) => (
                  <tr key={row.label} className={row.bold ? "bg-[#faf7f2]" : ""}>
                    <td
                      className={`px-4 py-2.5 text-[#1c1917] ${
                        row.bold ? "font-semibold" : ""
                      }`}
                    >
                      {row.label}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#1c1917]">
                      {row.n === 0
                        ? "₹0"
                        : row.n < 0
                          ? `-${formatInr(Math.abs(row.n))}`
                          : formatInr(row.n)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#1c1917]">
                      {row.o === 0
                        ? "₹0"
                        : row.o < 0
                          ? `-${formatInr(Math.abs(row.o))}`
                          : formatInr(row.o)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#f3ede2] font-semibold text-base">
                  <td className="px-4 py-3 text-[#1c1917]">Total tax liability</td>
                  <td className="px-4 py-3 text-right text-[#1c1917]">
                    {formatInr(result.newRegime.totalTaxPayableInr)}
                  </td>
                  <td className="px-4 py-3 text-right text-[#1c1917]">
                    {formatInr(result.oldRegime.totalTaxPayableInr)}
                  </td>
                </tr>
                {result.newRegime.tdsAndAdvanceTaxPaidInr > 0 && (
                  <>
                    <tr className="bg-white text-xs text-[#57534e]">
                      <td className="px-4 py-2">Less: TDS / TCS / Advance tax paid</td>
                      <td className="px-4 py-2 text-right">
                        -{formatInr(result.newRegime.tdsAndAdvanceTaxPaidInr)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        -{formatInr(result.oldRegime.tdsAndAdvanceTaxPaidInr)}
                      </td>
                    </tr>
                    <tr className="bg-[#faf7f2] font-semibold text-sm border-t border-[#e4dccf]">
                      <td className="px-4 py-2.5 text-[#1c1917]">
                        Net balance payable / (Refund)
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          result.newRegime.netBalancePayableInr < 0
                            ? "text-[#166534]"
                            : "text-[#a83226]"
                        }`}
                      >
                        {result.newRegime.netBalancePayableInr < 0
                          ? `Refund ${formatInr(Math.abs(result.newRegime.netBalancePayableInr))}`
                          : formatInr(result.newRegime.netBalancePayableInr)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right ${
                          result.oldRegime.netBalancePayableInr < 0
                            ? "text-[#166534]"
                            : "text-[#a83226]"
                        }`}
                      >
                        {result.oldRegime.netBalancePayableInr < 0
                          ? `Refund ${formatInr(Math.abs(result.oldRegime.netBalancePayableInr))}`
                          : formatInr(result.oldRegime.netBalancePayableInr)}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Official Tax Year 2026-27 Slab Reference Tables */}
      <section className="no-print pt-4 border-t border-[#e4dccf] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
              FY 2026–27 Official Slab Rates (Income-tax Act, 2025 & Finance Act, 2026)
            </h2>
            <p className="text-xs text-[#57534e]">
              Applies to ordinary slab-rate income. Listed equity STCG (20% u/s 196) and LTCG (12.5% above ₹1.25L u/s 198) carry special rates.
            </p>
          </div>
          <a
            href="https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act-faq"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a83226] hover:underline"
          >
            Official ITD Transition FAQs
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-[#e4dccf] rounded-lg overflow-hidden">
            <div className="bg-[#f3ede2]/70 px-4 py-2.5 border-b border-[#e4dccf] text-xs font-semibold text-[#1c1917]">
              New Regime Slabs (Sec 202(1) — Default, all ages)
            </div>
            <table className="w-full text-xs tabular-nums">
              <tbody className="divide-y divide-[#f3ede2]">
                {[
                  ["Up to ₹4,00,000", "Nil"],
                  ["₹4,00,001 to ₹8,00,000", "5%"],
                  ["₹8,00,001 to ₹12,00,000", "10%"],
                  ["₹12,00,001 to ₹16,00,000", "15%"],
                  ["₹16,00,001 to ₹20,00,000", "20%"],
                  ["₹20,00,001 to ₹24,00,000", "25%"],
                  ["Above ₹24,00,000", "30%"],
                ].map(([band, rate]) => (
                  <tr key={band}>
                    <td className="px-4 py-2 text-[#1c1917]">{band}</td>
                    <td className="px-4 py-2 text-right font-semibold text-[#1c1917] whitespace-nowrap">{rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#e4dccf] rounded-lg overflow-hidden">
            <div className="bg-[#f3ede2]/70 px-4 py-2.5 border-b border-[#e4dccf] text-xs font-semibold text-[#1c1917]">
              Old Regime Slabs (Finance Act, 2026 First Schedule — Opt-out)
            </div>
            <table className="w-full text-xs tabular-nums">
              <tbody className="divide-y divide-[#f3ede2]">
                {[
                  ["Up to ₹2,50,000 (₹3L 60–79 / ₹5L 80+)", "Nil"],
                  ["₹2,50,001 to ₹5,00,000", "5% (Nil if 80+)"],
                  ["₹5,00,001 to ₹10,00,000", "20%"],
                  ["Above ₹10,00,000", "30%"],
                ].map(([band, rate]) => (
                  <tr key={band}>
                    <td className="px-4 py-2 text-[#1c1917]">{band}</td>
                    <td className="px-4 py-2 text-right font-semibold text-[#1c1917] whitespace-nowrap">{rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="px-4 py-2.5 text-[11px] text-[#57534e] bg-[#faf7f2] border-t border-[#f3ede2]">
              Resident rebate u/s 156: ₹0 normal slab tax up to ₹12,00,000 (New Regime) or ₹5,00,000 (Old Regime), plus surcharge marginal relief at ₹50L, ₹1Cr, ₹2Cr, and ₹5Cr.
            </p>
          </div>
        </div>
        </section>
      </div>

      <div
        role="tabpanel"
        className={activeTab === "tools" ? "space-y-6" : "hidden"}
      >
        <PublicCalculatorsStrip estimatedNewTaxInr={result.newRegime.totalTaxPayableInr} />
      </div>

      <div
        role="tabpanel"
        className={activeTab === "business" ? "space-y-8" : "hidden"}
      >
        {/* Practitioner Quick Sub-Calculators */}
        <section className="no-print space-y-4">
        <div className="flex items-start sm:items-center gap-2">
          <Calculator className="w-4 h-4 text-[#a83226] shrink-0 mt-1 sm:mt-0" />
          <h2 className="font-serif-display text-2xl font-medium text-[#1c1917]">
            Quick Sub-Calculators (Gratuity & Section 80G)
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gratuity Exemption */}
          <div id="gratuity-calc" className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-3">
            <h3 className="font-medium text-base text-[#1c1917]">
              Gratuity Exemption (Payment of Gratuity Act · ₹20L Cap)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                id="sub-grat-rec"
                label="Gratuity received"
                value={gratuityReceived}
                onChange={setGratuityReceived}
              />
              <NumberField
                id="sub-grat-basic"
                label="Last monthly Basic + DA"
                value={gratuityBasicDa}
                onChange={setGratuityBasicDa}
              />
              <label htmlFor="sub-grat-yrs" className="block">
                <span className="block text-xs font-medium text-[#1c1917]">
                  Completed service years
                </span>
                <input
                  id="sub-grat-yrs"
                  name="gratuityYears"
                  type="number"
                  min={0}
                  value={gratuityYears || ""}
                  onChange={(e) => setGratuityYears(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full px-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </label>
              <label
                htmlFor="sub-grat-govt"
                className="min-h-[38px] flex items-center gap-2 text-xs font-medium text-[#1c1917] sm:pt-5 cursor-pointer"
              >
                <input
                  id="sub-grat-govt"
                  name="isGovtGratuity"
                  type="checkbox"
                  checked={isGovtGratuity}
                  onChange={(e) => setIsGovtGratuity(e.target.checked)}
                  className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                />
                <span>Central / State Govt employee</span>
              </label>
              {!isGovtGratuity && (
                <label
                  htmlFor="sub-grat-pg"
                  className="sm:col-span-2 min-h-[36px] flex items-center gap-2 text-xs text-[#57534e] cursor-pointer"
                >
                  <input
                    id="sub-grat-pg"
                    name="coveredPgAct"
                    type="checkbox"
                    checked={coveredPgAct}
                    onChange={(e) => setCoveredPgAct(e.target.checked)}
                    className="w-4 h-4 shrink-0 rounded accent-[#141413]"
                  />
                  <span>Covered under Payment of Gratuity Act (15/26 last drawn vs 15/30 10-mo avg)</span>
                </label>
              )}
            </div>
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs flex flex-wrap justify-between gap-2 tabular-nums">
              <span>
                Exempt: <strong className="text-[#166534]">{formatInr(gratuityResult.exemptInr)}</strong>
              </span>
              <span>
                Taxable: <strong className="text-[#a83226]">{formatInr(gratuityResult.taxableInr)}</strong>
              </span>
            </div>
          </div>

          {/* 80G 10% AGTI Cap */}
          <div id="sec80g-calc" className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-3">
            <h3 className="font-medium text-base text-[#1c1917]">
              Section 80G Donation Deduction (10% Adjusted GTI Cap)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <NumberField
                id="sub-80g-agti"
                label="Adjusted Gross Total Income"
                value={agti}
                onChange={setAgti}
              />
              <NumberField
                id="sub-80g-don"
                label="Donation amount (non-cash)"
                value={donationAmt}
                onChange={setDonationAmt}
              />
              <label htmlFor="sub-80g-pct" className="block sm:col-span-2">
                <span className="block text-xs font-medium text-[#1c1917]">
                  Category rate (with qualifying limit)
                </span>
                <select
                  id="sub-80g-pct"
                  name="donationPct"
                  value={donationPct}
                  onChange={(e) => setDonationPct(Number(e.target.value) as 50 | 100)}
                  className="mt-1 w-full px-3 py-1.5 text-sm rounded-md border border-[#e4dccf] bg-[#faf7f2]"
                >
                  <option value={50}>50% (Most charitable trusts)</option>
                  <option value={100}>100% (Notified institutions w/ 10% cap)</option>
                </select>
              </label>
            </div>
            <div className="bg-[#faf7f2] border border-[#e4dccf] rounded p-3 text-xs flex justify-between tabular-nums">
              <span>
                10% AGTI ceiling: <strong>{formatInr(g80Result.eligibleCeilingInr)}</strong>
              </span>
              <span>
                Allowed deduction: <strong className="text-[#166534]">{formatInr(g80Result.deductibleInr)}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

        <BusinessEntityCalculators />
      </div>

      {/* Pinned Mobile Verdict Bar */}
      {activeTab === "regime" && (
        <div className="no-print fixed bottom-0 inset-x-0 z-30 lg:hidden bg-[#141413] text-white border-t border-white/15 px-4 py-2.5 flex items-center justify-between gap-3 shadow-xl">
          <div className="min-w-0">
            <p className="text-[11px] text-white/75 truncate tabular-nums">
              New {formatInr(result.newRegime.totalTaxPayableInr)} vs Old{" "}
              {formatInr(result.oldRegime.totalTaxPayableInr)}
            </p>
            <p className="text-xs font-semibold text-[#fde68a] truncate tabular-nums">
              {result.recommendedRegime === "tie"
                ? "Both regimes equal"
                : `${result.recommendedRegime === "new" ? "New" : "Old"} saves ${formatInr(result.annualSavingsInr)}/yr`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white text-[#141413] text-xs font-semibold shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
      )}
    </div>
  );
}
