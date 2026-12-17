"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Laptop,
  Printer,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  compareRegimes,
  findOldRegimeBreakeven,
  type AgeTier,
  type TaxpayerProfile,
} from "@tax-engine/core";
import {
  formatInr,
  readStoredProfile,
  useStoredProfile,
  writeStoredProfile,
} from "@/lib/storage";
import { CompareResultsPanel } from "@/components/compare/CompareResultsPanel";
import { CompareSlabReference } from "@/components/compare/CompareSlabReference";
import { CompareStatementImporter } from "@/components/compare/CompareStatementImporter";
import { SliderNumberInput } from "@/components/ui/SliderNumberInput";
import { ToggleChipGroup } from "@/components/ui/ToggleChipGroup";
import { WizardShell } from "@/components/ui/WizardShell";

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
    label: "Freelancer ₹36L",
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
    label: "Salaried + Stocks",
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

const HASH_TOOL_ROUTES: Record<string, string> = {
  "advance-tax-calc": "/tools/advance-tax",
  "capital-loss-calc": "/tools/capital-loss",
  "tds-rates-calc": "/tools/tds-rates",
  "residency-sec6": "/tools/residency",
  "sec80gg-calc": "/tools/rent-80gg",
  "gratuity-calc": "/tools/layoff-gratuity",
  "sec80g-calc": "/tools/donations-80g",
  "biz-40b-profit": "/tools/business",
  "biz-43bh": "/tools/business",
  "biz-115baa": "/tools/business",
};

type PersonaKind = "salaried" | "freelancer" | "business" | "mixed";

export function RegimeComparatorClient() {
  const router = useRouter();
  const profile = useStoredProfile();
  const result = useMemo(() => compareRegimes(profile), [profile]);
  const breakeven = useMemo(() => findOldRegimeBreakeven(profile), [profile]);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [personaOverride, setPersonaOverride] = useState<PersonaKind | null>(null);
  const [showExtraIncome, setShowExtraIncome] = useState(false);
  const [showRentInputs, setShowRentInputs] = useState(false);
  const [sec80cMode, setSec80cMode] = useState<"none" | "full" | "custom" | null>(null);
  const [healthMode, setHealthMode] = useState<"none" | "self" | "both" | null>(null);
  const [showLoanAndNps, setShowLoanAndNps] = useState(false);
  const [clientRef, setClientRef] = useState("");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const rawSalary = sp.get("salary");
    if (rawSalary !== null) {
      const parsed = Number(rawSalary);
      if (Number.isFinite(parsed) && parsed >= 0) {
        const current = readStoredProfile();
        writeStoredProfile({ ...current, grossSalaryInr: Math.round(parsed) });
      }
      sp.delete("salary");
      const nextSearch = sp.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`
      );
    }

    const handleHash = () => {
      const clean = window.location.hash.replace(/^#/, "");
      const targetRoute = HASH_TOOL_ROUTES[clean];
      if (targetRoute) {
        router.replace(targetRoute);
        return;
      }
      if (clean === "deductions" || clean === "hra-calc") {
        queueMicrotask(() => {
          setStep(2);
          if (clean === "hra-calc") setShowRentInputs(true);
          if (clean === "deductions") setShowLoanAndNps(true);
          setTimeout(() => {
            document.getElementById(clean)?.scrollIntoView({ behavior: "smooth" });
          }, 50);
        });
      } else if (clean === "cg-inputs" || clean === "presumptive-inputs") {
        queueMicrotask(() => {
          setStep(1);
          setShowExtraIncome(true);
          setTimeout(() => {
            document.getElementById(clean)?.scrollIntoView({ behavior: "smooth" });
          }, 50);
        });
      }
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [router]);

  const inferredPersona: PersonaKind = useMemo(() => {
    const hasSal = profile.grossSalaryInr > 0;
    const hasFree = profile.presumptive44ADAGrossReceiptsInr > 0;
    const hasBiz =
      profile.presumptive44ADDigitalTurnoverInr > 0 ||
      profile.presumptive44ADCashTurnoverInr > 0;
    if (hasSal && (hasFree || hasBiz)) return "mixed";
    if (hasFree) return "freelancer";
    if (hasBiz) return "business";
    return "salaried";
  }, [profile]);

  const activePersona = personaOverride ?? inferredPersona;

  const hasExtraIncomeData =
    profile.otherIncomeInr > 0 ||
    profile.stcgEquity111AInr > 0 ||
    profile.ltcgEquity112AInr > 0;

  const hasRentData =
    profile.annualRentPaidInr > 0 || profile.hraReceivedInr > 0;

  const hasLoanOrNpsData =
    profile.oldRegimeDeductions.homeLoan24BInr > 0 ||
    profile.oldRegimeDeductions.eduLoan80EInr > 0 ||
    profile.oldRegimeDeductions.nps80CCD1BInr > 0 ||
    profile.employerNps80CCD2Inr > 0 ||
    profile.oldRegimeDeductions.savingsInterest80TTA_TTBInr > 0;

  const resolvedSec80cMode =
    sec80cMode ??
    (profile.oldRegimeDeductions.sec80C_rawInr === 0
      ? "none"
      : profile.oldRegimeDeductions.sec80C_rawInr === 150_000
        ? "full"
        : "custom");

  const resolvedHealthMode =
    healthMode ??
    (profile.oldRegimeDeductions.sec80D_parentsInr > 0
      ? "both"
      : profile.oldRegimeDeductions.sec80D_selfInr > 0
        ? "self"
        : "none");

  function setProfile(patch: Partial<TaxpayerProfile>) {
    writeStoredProfile({ ...profile, ...patch });
  }

  function updateOld(patch: Partial<TaxpayerProfile["oldRegimeDeductions"]>) {
    writeStoredProfile({
      ...profile,
      oldRegimeDeductions: { ...profile.oldRegimeDeductions, ...patch },
    });
  }

  function handlePersonaSelect(next: PersonaKind) {
    setPersonaOverride(next);
    if (next === "salaried") {
      setProfile({
        presumptive44ADAGrossReceiptsInr: 0,
        presumptive44ADDigitalTurnoverInr: 0,
        presumptive44ADCashTurnoverInr: 0,
      });
    } else if (next === "freelancer") {
      setProfile({
        grossSalaryInr: 0,
        basicPlusDaInr: 0,
        hraReceivedInr: 0,
        presumptive44ADDigitalTurnoverInr: 0,
        presumptive44ADCashTurnoverInr: 0,
      });
    } else if (next === "business") {
      setProfile({
        grossSalaryInr: 0,
        basicPlusDaInr: 0,
        hraReceivedInr: 0,
        presumptive44ADAGrossReceiptsInr: 0,
      });
    }
  }

  const selfHealthCap = profile.ageTier === "under_60" ? 25_000 : 50_000;
  const parentsHealthCap = profile.oldRegimeDeductions.parentsSeniorCitizen
    ? 50_000
    : 25_000;
  const savingsInterestCap = profile.ageTier === "under_60" ? 10_000 : 50_000;

  return (
    <div className="space-y-6">
      {/* Print-Only Header Summary */}
      <div className="print-only text-xs mb-4 border border-slate-300 rounded p-3 space-y-1">
        <div className="flex justify-between font-semibold">
          <span>
            {clientRef.trim()
              ? `Client / File Reference: ${clientRef.trim()}`
              : "Taxpayer Computation Summary"}
          </span>
          <span>Tax Year 2026–27 (1 Apr 2026 – 31 Mar 2027)</span>
        </div>
        <p className="text-slate-600">
          Verdict:{" "}
          {result.recommendedRegime === "tie"
            ? "New Regime and Old Regime produce identical estimated liability."
            : `${
                result.recommendedRegime === "new"
                  ? "New Tax Regime (Sec 202(1))"
                  : "Old Tax Regime"
              } is lower by ${formatInr(result.annualSavingsInr)}/year.`}{" "}
          {breakeven.requiredOldDeductionsInr !== null &&
            `(Old-regime break-even threshold: ${formatInr(breakeven.requiredOldDeductionsInr)} in optional deductions.)`}
        </p>
      </div>

      {/* Sticky Mobile Verdict Strip */}
      <div className="no-print sticky top-16 z-20 lg:hidden bg-slate-900 text-white rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-md">
        <div className="min-w-0">
          <p className="text-[11px] text-slate-300 truncate tabular-nums">
            New {formatInr(result.newRegime.totalTaxPayableInr)} vs. Old{" "}
            {formatInr(result.oldRegime.totalTaxPayableInr)}
          </p>
          <p className="text-xs font-bold text-emerald-400 truncate tabular-nums">
            {result.recommendedRegime === "tie"
              ? "Both regimes tie"
              : `${result.recommendedRegime === "new" ? "New" : "Old"} saves ${formatInr(result.annualSavingsInr)}/yr`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <a
            href="#compare-results"
            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold whitespace-nowrap"
          >
            Visual chart
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print summary"
            className="p-1.5 rounded-lg bg-white text-slate-900"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Drag & Drop Form 16 PDF / CSV / JSON Local Importer */}
      <CompareStatementImporter onImported={() => setShowAllSteps(true)} />

      {/* Quick Presets + Reset */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 mr-1">
            Quick examples:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setPersonaOverride(null);
                writeStoredProfile(preset.profile);
              }}
              className="px-3 py-1 text-xs font-semibold rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-emerald-400 cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setPersonaOverride(null);
            setSec80cMode(null);
            setHealthMode(null);
            setShowRentInputs(false);
            setShowExtraIncome(false);
            setShowLoanAndNps(false);
            setStep(1);
            writeStoredProfile(DEFAULT_TAXPAYER_PROFILE);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Conversational Wizard Column */}
        <div className="no-print lg:col-span-6">
          <WizardShell
            step={step}
            totalSteps={3}
            stepLabels={["Income", "Tax Savers", "Tax Paid"]}
            onStepChange={(n) => setStep(n as 1 | 2 | 3)}
            showAll={showAllSteps}
            onToggleShowAll={() => setShowAllSteps((v) => !v)}
            onBack={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1))}
            onNext={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : 3))}
            nextLabel={step === 1 ? "Next: Tax Savers" : "Next: Tax Paid"}
            skipLabel={step === 2 ? "Skip tax savers →" : undefined}
            onSkip={step === 2 ? () => setStep(3) : undefined}
          >
            {/* STEP 1: Income */}
            {(showAllSteps || step === 1) && (
              <section
                id="salary-inputs"
                className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">
                      1. How do you earn?
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pick your main work type — we only show the fields you need.
                    </p>
                  </div>

                  {/* Age group pills */}
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                    {(
                      [
                        { id: "under_60", label: "< 60 yrs" },
                        { id: "60_to_79", label: "60–79" },
                        { id: "80_plus", label: "80+" },
                      ] as Array<{ id: AgeTier; label: string }>
                    ).map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setProfile({ ageTier: tier.id })}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                          profile.ageTier === tier.id
                            ? "bg-white text-emerald-700 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>

                {!showAllSteps && (
                  <ToggleChipGroup
                    question="What best describes your income?"
                    value={activePersona}
                    onChange={(v) => handlePersonaSelect(v as PersonaKind)}
                    columns={2}
                    options={[
                      {
                        value: "salaried",
                        label: "Salaried Job",
                        sub: "CTC / Form 16",
                        icon: <Briefcase className="w-4 h-4" />,
                      },
                      {
                        value: "freelancer",
                        label: "Freelancer / Consultant",
                        sub: "50% tax-free (Sec 44ADA)",
                        icon: <Laptop className="w-4 h-4" />,
                      },
                      {
                        value: "business",
                        label: "Small Business / Shop",
                        sub: "Presumptive (Sec 44AD)",
                        icon: <Building2 className="w-4 h-4" />,
                      },
                      {
                        value: "mixed",
                        label: "Salary + Side Income",
                        sub: "Both job & freelance",
                        icon: <Sparkles className="w-4 h-4" />,
                      },
                    ]}
                  />
                )}

                {(showAllSteps ||
                  activePersona === "salaried" ||
                  activePersona === "mixed") && (
                  <SliderNumberInput
                    id="cmp-gross-salary"
                    label="Annual Gross Salary (before deductions)"
                    hint="₹75,000 Standard Deduction is applied automatically."
                    glossaryKey="CTC"
                    value={profile.grossSalaryInr}
                    max={6_000_000}
                    step={25_000}
                    onChange={(v) => setProfile({ grossSalaryInr: v })}
                  />
                )}

                {(showAllSteps ||
                  activePersona === "freelancer" ||
                  activePersona === "mixed") && (
                  <div id="presumptive-inputs" className="space-y-3">
                    <SliderNumberInput
                      id="cmp-44ada"
                      label="Freelance / Professional Receipts (Sec 44ADA)"
                      hint="Only 50% is counted as taxable profit."
                      glossaryKey="Sec44ADA"
                      value={profile.presumptive44ADAGrossReceiptsInr}
                      max={7_500_000}
                      step={50_000}
                      onChange={(v) =>
                        setProfile({ presumptive44ADAGrossReceiptsInr: v })
                      }
                    />
                  </div>
                )}

                {(showAllSteps ||
                  activePersona === "business" ||
                  activePersona === "mixed") && (
                  <div className="space-y-3">
                    <SliderNumberInput
                      id="cmp-44ad-digital"
                      label="Business Digital Turnover (Sec 44AD @ 6%)"
                      hint="UPI / bank transfers — only 6% is taxed as profit."
                      value={profile.presumptive44ADDigitalTurnoverInr}
                      max={20_000_000}
                      step={100_000}
                      onChange={(v) =>
                        setProfile({ presumptive44ADDigitalTurnoverInr: v })
                      }
                    />
                    {showAllSteps && (
                      <SliderNumberInput
                        id="cmp-44ad-cash"
                        label="Business Cash Turnover (Sec 44AD @ 8%)"
                        value={profile.presumptive44ADCashTurnoverInr}
                        max={10_000_000}
                        step={100_000}
                        onChange={(v) =>
                          setProfile({ presumptive44ADCashTurnoverInr: v })
                        }
                      />
                    )}
                  </div>
                )}

                <ToggleChipGroup
                  question="Any stock market gains or bank/FD interest?"
                  value={
                    showAllSteps || showExtraIncome || hasExtraIncomeData
                      ? "yes"
                      : "no"
                  }
                  onChange={(v) => {
                    if (v === "yes") {
                      setShowExtraIncome(true);
                    } else {
                      setShowExtraIncome(false);
                      setProfile({
                        stcgEquity111AInr: 0,
                        ltcgEquity112AInr: 0,
                        otherIncomeInr: 0,
                      });
                    }
                  }}
                  options={[
                    { value: "no", label: "No, skip this", sub: "Salary / work only" },
                    {
                      value: "yes",
                      label: "Yes, add stocks or FD",
                      sub: "STCG, LTCG, interest",
                    },
                  ]}
                />

                {(showAllSteps || showExtraIncome || hasExtraIncomeData) && (
                  <div
                    id="cg-inputs"
                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                  >
                    <SliderNumberInput
                      id="cmp-stcg"
                      label="Short-Term Stock Gains (< 12 months, 20%)"
                      glossaryKey="STCG"
                      value={profile.stcgEquity111AInr}
                      max={2_000_000}
                      step={10_000}
                      onChange={(v) => setProfile({ stcgEquity111AInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-ltcg"
                      label="Long-Term Stock Gains (> 12 months)"
                      hint="First ₹1.25 Lakh every year is 100% tax-free."
                      glossaryKey="LTCG"
                      value={profile.ltcgEquity112AInr}
                      max={3_000_000}
                      step={10_000}
                      onChange={(v) => setProfile({ ltcgEquity112AInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-other-inc"
                      label="FD / Savings Interest & Other Income"
                      value={profile.otherIncomeInr}
                      max={1_000_000}
                      step={5_000}
                      onChange={(v) => setProfile({ otherIncomeInr: v })}
                    />
                  </div>
                )}
              </section>
            )}

            {/* STEP 2: Tax Savers */}
            {(showAllSteps || step === 2) && (
              <section
                id="deductions"
                className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
              >
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900">
                    2. Quick tax-saver check
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tap Yes or No — we’ll test if the Old Regime beats the New Regime.
                  </p>
                </div>

                {/* Rent / HRA */}
                <ToggleChipGroup
                  question="Do you pay house rent?"
                  value={showAllSteps || showRentInputs || hasRentData ? "yes" : "no"}
                  onChange={(v) => {
                    if (v === "yes") {
                      setShowRentInputs(true);
                    } else {
                      setShowRentInputs(false);
                      setProfile({
                        annualRentPaidInr: 0,
                        hraReceivedInr: 0,
                      });
                    }
                  }}
                  options={[
                    { value: "no", label: "No, I don't pay rent", sub: "Own home / with family" },
                    { value: "yes", label: "Yes, I pay rent", sub: "Check HRA / 80GG savings" },
                  ]}
                />

                {(showAllSteps || showRentInputs || hasRentData) && (
                  <div
                    id="hra-calc"
                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                  >
                    <SliderNumberInput
                      id="cmp-rent"
                      label="Total Rent Paid per Year"
                      hint="e.g. ₹25,000/month = ₹3,00,000/year"
                      value={profile.annualRentPaidInr}
                      max={1_200_000}
                      step={12_000}
                      onChange={(v) => setProfile({ annualRentPaidInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-hra"
                      label="HRA Received in Salary"
                      glossaryKey="HRA"
                      value={profile.hraReceivedInr}
                      max={1_000_000}
                      step={10_000}
                      onChange={(v) => setProfile({ hraReceivedInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-basic"
                      label="Basic Salary + DA (usually 40–50% of CTC)"
                      value={profile.basicPlusDaInr}
                      max={3_000_000}
                      step={25_000}
                      onChange={(v) => setProfile({ basicPlusDaInr: v })}
                    />

                    <ToggleChipGroup
                      question="Is your rented home in a Metro city?"
                      hint="Mumbai, Delhi, Kolkata, Chennai, Bengaluru, Hyderabad, Pune, or Ahmedabad (50% Rule 279 cap)."
                      value={profile.isMetroCity ? "metro" : "non_metro"}
                      onChange={(v) => setProfile({ isMetroCity: v === "metro" })}
                      options={[
                        { value: "metro", label: "Yes, Metro (50% cap)" },
                        { value: "non_metro", label: "Other city (40% cap)" },
                      ]}
                    />
                  </div>
                )}

                {/* Section 80C */}
                <ToggleChipGroup
                  question="EPF, PPF, ELSS mutual funds or LIC (Sec 80C)?"
                  value={resolvedSec80cMode}
                  columns={3}
                  onChange={(v) => {
                    const mode = v as "none" | "full" | "custom";
                    setSec80cMode(mode);
                    if (mode === "none") updateOld({ sec80C_rawInr: 0 });
                    if (mode === "full") updateOld({ sec80C_rawInr: 150_000 });
                  }}
                  options={[
                    { value: "none", label: "None (₹0)" },
                    { value: "full", label: "Full ₹1.5 Lakh", sub: "Most salaried hit this" },
                    { value: "custom", label: "Custom amount" },
                  ]}
                />

                {(showAllSteps || resolvedSec80cMode === "custom") && (
                  <SliderNumberInput
                    id="cmp-80c"
                    label="Section 80C Total (EPF + PPF + ELSS + LIC)"
                    glossaryKey="80C"
                    value={profile.oldRegimeDeductions.sec80C_rawInr}
                    max={250_000}
                    step={5_000}
                    onChange={(v) => updateOld({ sec80C_rawInr: v })}
                  />
                )}

                {/* Section 80D */}
                <ToggleChipGroup
                  question="Health insurance premiums (Sec 80D)?"
                  value={resolvedHealthMode}
                  columns={3}
                  onChange={(v) => {
                    const mode = v as "none" | "self" | "both";
                    setHealthMode(mode);
                    if (mode === "none") {
                      updateOld({ sec80D_selfInr: 0, sec80D_parentsInr: 0 });
                    } else if (mode === "self") {
                      updateOld({
                        sec80D_selfInr: profile.oldRegimeDeductions.sec80D_selfInr || 25_000,
                        sec80D_parentsInr: 0,
                      });
                    } else {
                      updateOld({
                        sec80D_selfInr: profile.oldRegimeDeductions.sec80D_selfInr || 25_000,
                        sec80D_parentsInr: profile.oldRegimeDeductions.sec80D_parentsInr || 50_000,
                      });
                    }
                  }}
                  options={[
                    { value: "none", label: "None" },
                    { value: "self", label: "Self & family" },
                    { value: "both", label: "Self + Parents" },
                  ]}
                />

                {(showAllSteps || resolvedHealthMode !== "none") && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <SliderNumberInput
                      id="cmp-80d-self"
                      label={`Health Insurance — Self & Family (max ${formatInr(selfHealthCap)})`}
                      glossaryKey="80D"
                      value={profile.oldRegimeDeductions.sec80D_selfInr}
                      max={selfHealthCap}
                      step={2_500}
                      onChange={(v) => updateOld({ sec80D_selfInr: v })}
                    />

                    {(showAllSteps || resolvedHealthMode === "both") && (
                      <>
                        <SliderNumberInput
                          id="cmp-80d-parents"
                          label={`Parents' Health Insurance (max ${formatInr(parentsHealthCap)})`}
                          value={profile.oldRegimeDeductions.sec80D_parentsInr}
                          max={parentsHealthCap}
                          step={5_000}
                          onChange={(v) => updateOld({ sec80D_parentsInr: v })}
                        />
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={profile.oldRegimeDeductions.parentsSeniorCitizen}
                            onChange={(e) =>
                              updateOld({ parentsSeniorCitizen: e.target.checked })
                            }
                            className="w-4 h-4 rounded accent-emerald-600"
                          />
                          <span>Parents are senior citizens (60+ yrs → ₹50,000 limit)</span>
                        </label>
                      </>
                    )}
                  </div>
                )}

                {/* NPS, Home Loan, Education Loan */}
                <ToggleChipGroup
                  question="Any Home Loan interest, NPS, or Education Loan?"
                  value={showAllSteps || showLoanAndNps || hasLoanOrNpsData ? "yes" : "no"}
                  onChange={(v) => {
                    if (v === "yes") {
                      setShowLoanAndNps(true);
                    } else {
                      setShowLoanAndNps(false);
                      setProfile({ employerNps80CCD2Inr: 0 });
                      updateOld({
                        homeLoan24BInr: 0,
                        eduLoan80EInr: 0,
                        nps80CCD1BInr: 0,
                        savingsInterest80TTA_TTBInr: 0,
                      });
                    }
                  }}
                  options={[
                    { value: "no", label: "No, skip these" },
                    {
                      value: "yes",
                      label: "Yes, add loans or NPS",
                      sub: "Home loan ₹2L, NPS ₹50k+",
                    },
                  ]}
                />

                {(showAllSteps || showLoanAndNps || hasLoanOrNpsData) && (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                    <SliderNumberInput
                      id="cmp-24b"
                      label="Home Loan Interest (Sec 24b, max ₹2L)"
                      value={profile.oldRegimeDeductions.homeLoan24BInr}
                      max={200_000}
                      step={10_000}
                      onChange={(v) => updateOld({ homeLoan24BInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-nps-self"
                      label="Personal NPS Extra (80CCD(1B), max ₹50k)"
                      glossaryKey="NPS"
                      value={profile.oldRegimeDeductions.nps80CCD1BInr}
                      max={50_000}
                      step={5_000}
                      onChange={(v) => updateOld({ nps80CCD1BInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-nps-emp"
                      label="Employer NPS (80CCD(2) — works in BOTH regimes!)"
                      value={profile.employerNps80CCD2Inr}
                      max={400_000}
                      step={10_000}
                      onChange={(v) => setProfile({ employerNps80CCD2Inr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-80e"
                      label="Education Loan Interest (Sec 80E, no cap)"
                      value={profile.oldRegimeDeductions.eduLoan80EInr}
                      max={400_000}
                      step={10_000}
                      onChange={(v) => updateOld({ eduLoan80EInr: v })}
                    />
                    <SliderNumberInput
                      id="cmp-savings-int"
                      label={`Savings Account Interest (max ${formatInr(savingsInterestCap)})`}
                      value={profile.oldRegimeDeductions.savingsInterest80TTA_TTBInr}
                      max={savingsInterestCap}
                      step={1_000}
                      onChange={(v) =>
                        updateOld({ savingsInterest80TTA_TTBInr: v })
                      }
                    />
                  </div>
                )}
              </section>
            )}

            {/* STEP 3: Tax Already Paid */}
            {(showAllSteps || step === 3) && (
              <section className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900">
                    3. Any tax already deducted?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Optional — add TDS from your payslips to see your refund or balance payable.
                  </p>
                </div>

                <SliderNumberInput
                  id="cmp-tds-paid"
                  label="Total TDS / Advance Tax Already Paid"
                  glossaryKey="TDS"
                  value={profile.tdsAndAdvanceTaxPaidInr ?? 0}
                  max={1_500_000}
                  step={10_000}
                  onChange={(v) => setProfile({ tdsAndAdvanceTaxPaidInr: v })}
                />

                <div>
                  <label
                    htmlFor="cmp-client-ref"
                    className="block text-xs font-semibold text-slate-800"
                  >
                    Print name or CA reference (optional)
                  </label>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Shown only when you print or save PDF
                  </p>
                  <input
                    id="cmp-client-ref"
                    name="clientRef"
                    type="text"
                    value={clientRef}
                    onChange={(e) => setClientRef(e.target.value)}
                    placeholder="e.g. FY26-27 Estimate"
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <div>
                    <p className="font-bold">All done — your visual verdict is ready</p>
                    <p className="mt-0.5">
                      Use the WhatsApp or Print buttons on the winner card to keep a copy.
                    </p>
                  </div>
                </div>
              </section>
            )}
          </WizardShell>
        </div>

        {/* Right Live Visual Comparison & Verdict Column */}
        <CompareResultsPanel result={result} breakeven={breakeven} />
      </div>

      {/* Collapsible Official Slab Rates */}
      <CompareSlabReference />
    </div>
  );
}
