"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Briefcase, ShieldCheck } from "lucide-react";
import { computeLayoffExitPackage } from "@tax-engine/core";
import { formatInr } from "@/lib/storage";

export function LayoffGratuityCalculator() {
  const [severance, setSeverance] = useState(600_000);
  const [gratuityRec, setGratuityRec] = useState(1_000_000);
  const [leaveRec, setLeaveRec] = useState(500_000);
  const [retrenchRec, setRetrenchRec] = useState(0);
  const [vrsRec, setVrsRec] = useState(0);
  const [epfWithdrawal, setEpfWithdrawal] = useState(450_000);

  const [monthlyBasicDa, setMonthlyBasicDa] = useState(100_000);
  const [yearsService, setYearsService] = useState(4);
  const [leaveDays, setLeaveDays] = useState(90);
  const [coveredPgAct, setCoveredPgAct] = useState(true);
  const [isWorkman, setIsWorkman] = useState(false);
  const [epf5Plus, setEpf5Plus] = useState(false);
  const [isLayoffContraction, setIsLayoffContraction] = useState(true);

  const result = useMemo(
    () =>
      computeLayoffExitPackage({
        severanceOrExGratiaInr: severance,
        gratuityReceivedInr: gratuityRec,
        coveredUnderGratuityAct: coveredPgAct,
        monthlySalaryBasicPlusDaInr: monthlyBasicDa,
        completedYearsOfService: yearsService,
        leaveEncashmentReceivedInr: leaveRec,
        earnedLeaveDaysUnavailed: leaveDays,
        retrenchmentCompensationInr: retrenchRec,
        isIndustrialDisputesWorkman: isWorkman,
        vrsCompensationInr: vrsRec,
        epfWithdrawalInr: epfWithdrawal,
        epfServiceFiveOrMoreYears: epf5Plus,
        terminatedDueToLayoffOrContraction: isLayoffContraction,
      }),
    [
      severance,
      gratuityRec,
      coveredPgAct,
      monthlyBasicDa,
      yearsService,
      leaveRec,
      leaveDays,
      retrenchRec,
      isWorkman,
      vrsRec,
      epfWithdrawal,
      epf5Plus,
      isLayoffContraction,
    ]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-white border border-[#e4dccf] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c23b22]">
            <Briefcase className="w-4 h-4" />
            <span>Exit Package Amounts Received</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label htmlFor="exit-basic">
              <span className="font-medium text-[#141413] block mb-1">Monthly Basic + DA (₹)</span>
              <input
                id="exit-basic"
                type="number"
                min={0}
                step={1}
                value={monthlyBasicDa || ""}
                onChange={(e) => setMonthlyBasicDa(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-years">
              <span className="font-medium text-[#141413] block mb-1">Completed service years</span>
              <input
                id="exit-years"
                type="number"
                min={0}
                value={yearsService || ""}
                onChange={(e) => setYearsService(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-sev">
              <span className="font-medium text-[#141413] block mb-1">Severance / Ex-gratia (₹)</span>
              <input
                id="exit-sev"
                type="number"
                min={0}
                step={1}
                value={severance || ""}
                onChange={(e) => setSeverance(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-grat">
              <span className="font-medium text-[#141413] block mb-1">Gratuity received (₹)</span>
              <input
                id="exit-grat"
                type="number"
                min={0}
                step={1}
                value={gratuityRec || ""}
                onChange={(e) => setGratuityRec(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-leave">
              <span className="font-medium text-[#141413] block mb-1">Leave encashment (₹)</span>
              <input
                id="exit-leave"
                type="number"
                min={0}
                step={1}
                value={leaveRec || ""}
                onChange={(e) => setLeaveRec(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-days">
              <span className="font-medium text-[#141413] block mb-1">Unavailed earned leave (days)</span>
              <input
                id="exit-days"
                type="number"
                min={0}
                value={leaveDays || ""}
                onChange={(e) => setLeaveDays(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-epf">
              <span className="font-medium text-[#141413] block mb-1">EPF balance withdrawn (₹)</span>
              <input
                id="exit-epf"
                type="number"
                min={0}
                step={1}
                value={epfWithdrawal || ""}
                onChange={(e) => setEpfWithdrawal(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
              />
            </label>
            <label htmlFor="exit-retrench">
              <span className="font-medium text-[#141413] block mb-1">ID Act Retrenchment / VRS (₹)</span>
              <div className="flex gap-1.5">
                <input
                  id="exit-retrench"
                  type="number"
                  min={0}
                  step={1}
                  value={retrenchRec || ""}
                  placeholder="Retr."
                  onChange={(e) => setRetrenchRec(Number(e.target.value) || 0)}
                  className="w-1/2 px-2 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
                <input
                  id="exit-vrs"
                  aria-label="VRS compensation"
                  type="number"
                  min={0}
                  step={1}
                  value={vrsRec || ""}
                  placeholder="VRS"
                  onChange={(e) => setVrsRec(Number(e.target.value) || 0)}
                  className="w-1/2 px-2 py-2 rounded-md border border-[#e4dccf] bg-[#faf7f2] tabular-nums"
                />
              </div>
            </label>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#f3ede2] text-xs text-[#1c1917]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={coveredPgAct}
                onChange={(e) => setCoveredPgAct(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Covered under Payment of Gratuity Act (15/26 formula)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isLayoffContraction}
                onChange={(e) => setIsLayoffContraction(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Involuntary layoff / business contraction (protects &lt;5-yr EPF u/Sch. XI)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={epf5Plus}
                onChange={(e) => setEpf5Plus(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Total continuous EPF service ≥ 5 years (incl. prior employers)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isWorkman}
                onChange={(e) => setIsWorkman(e.target.checked)}
                className="w-4 h-4 rounded accent-[#141413]"
              />
              <span>Industrial Disputes Act &ldquo;Workman&rdquo; status (for Sec 19 Sl. 10)</span>
            </label>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#141413] text-white rounded-lg p-5 space-y-2 tabular-nums">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#fde68a]">
            <ShieldCheck className="w-4 h-4 text-[#4ade80]" />
            <span>Exit Package Split (Income-tax Act, 2025 Sec 18–19)</span>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <p className="text-[11px] text-white/70">Tax-exempt portion</p>
              <p className="font-serif-display text-2xl sm:text-3xl font-medium text-[#4ade80]">
                {formatInr(result.totalExemptExitInr)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/70">Taxable exit income</p>
              <p className="font-serif-display text-2xl sm:text-3xl font-medium text-[#fde68a]">
                {formatInr(result.totalTaxableExitInr)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#e4dccf] rounded-lg overflow-hidden">
          <table className="w-full text-xs tabular-nums">
            <thead className="bg-[#f3ede2]/70 border-b border-[#e4dccf] text-[#57534e]">
              <tr>
                <th className="px-4 py-2.5 text-left font-semibold">Component</th>
                <th className="px-4 py-2.5 text-right font-semibold">Exempt</th>
                <th className="px-4 py-2.5 text-right font-semibold">Taxable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3ede2]">
              <tr>
                <td className="px-4 py-2.5 font-medium">Gratuity (Sec 19 · ₹20L cap)</td>
                <td className="px-4 py-2.5 text-right text-[#166534]">{formatInr(result.exemptGratuityInr)}</td>
                <td className="px-4 py-2.5 text-right text-[#a83226]">{formatInr(result.taxableGratuityInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium">Leave Encashment (Sec 19 Sl. 14 · ₹25L)</td>
                <td className="px-4 py-2.5 text-right text-[#166534]">{formatInr(result.exemptLeaveEncashmentInr)}</td>
                <td className="px-4 py-2.5 text-right text-[#a83226]">{formatInr(result.taxableLeaveEncashmentInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium">Severance / Ex-Gratia (Sec 18)</td>
                <td className="px-4 py-2.5 text-right">₹0</td>
                <td className="px-4 py-2.5 text-right text-[#a83226]">{formatInr(result.taxableSeveranceInr)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium">EPF Withdrawal (Schedule XI)</td>
                <td className="px-4 py-2.5 text-right text-[#166534]">
                  {formatInr(Math.max(0, epfWithdrawal - result.epfTaxableBalanceInr))}
                </td>
                <td className="px-4 py-2.5 text-right text-[#a83226]">{formatInr(result.epfTaxableBalanceInr)}</td>
              </tr>
              {(retrenchRec > 0 || vrsRec > 0) && (
                <tr>
                  <td className="px-4 py-2.5 font-medium">Retrenchment / VRS (₹5L cap)</td>
                  <td className="px-4 py-2.5 text-right text-[#166534]">
                    {formatInr(result.exemptRetrenchmentInr + result.exemptVrsInr)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#a83226]">
                    {formatInr(result.taxableRetrenchmentInr + result.taxableVrsInr)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {result.alerts.length > 0 && (
          <div className="bg-[#fffbeb] border border-[#fde68a] rounded-lg p-4 space-y-1.5 text-xs text-[#78350f]">
            <p className="font-semibold inline-flex items-center gap-1.5 text-[#92400e]">
              <AlertTriangle className="w-3.5 h-3.5" />
              Statutory Filing Checks
            </p>
            <ul className="list-disc pl-4 space-y-1">
              {result.alerts.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
