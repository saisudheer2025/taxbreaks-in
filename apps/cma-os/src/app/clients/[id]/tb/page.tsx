"use client";
import Link from "next/link";
import React, { useCallback, useMemo } from "react";
import {
  getTBLines,
  upsertTBLines,
  clearTBLines,
  getMappingRules,
  upsertMappingRule,
} from "@/lib/tb";
import {
  mapLines,
  buildRuleMap,
  getCRA1Label,
  CRA1_HEADS,
  type MappedLine,
  type CRA1Head,
} from "@/lib/tb-mapping";

const FY_OPTIONS = ["2024-25", "2025-26", "2026-27", "2027-28"];

function formatINR(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

type MappingRuleRow = {
  ledger_pattern: string;
  target_cra1_head: string;
  allocation_driver: string | null;
};

export default function TBPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [clientId, setClientId] = React.useState<string>("");
  const [fy, setFy] = React.useState<string>("2026-27");
  const [lines, setLines] = React.useState<MappedLine[]>([]);
  const [rules, setRules] = React.useState<MappingRuleRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [message, setMessage] = React.useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [bulkTarget, setBulkTarget] = React.useState<CRA1Head | null>(null);
  const [selectedLineIds, setSelectedLineIds] = React.useState<Set<string>>(
    new Set(),
  );

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const id = (await params).id;
      setClientId(id);
      try {
        setLoading(true);
        const [tbRows, ruleRows] = await Promise.all([
          getTBLines(id, fy),
          getMappingRules(id),
        ]);
        if (!cancelled) {
          setRules(ruleRows);
          const ruleMap = buildRuleMap(
            ruleRows.map((r) => ({
              ledger_pattern: r.ledger_pattern,
              target_cra1_head: r.target_cra1_head as CRA1Head,
              allocation_driver: r.allocation_driver,
            })),
          );
          const mapped = mapLines(
            tbRows.map((t) => t.ledger_name),
            ruleMap,
          );
          setLines(
            mapped.map((m, i) => ({
              ...m,
              debit: tbRows[i]?.debit ?? 0,
              credit: tbRows[i]?.credit ?? 0,
              erp_group: tbRows[i]?.erp_group ?? null,
            })),
          );
        }
      } catch (e) {
        if (!cancelled)
          setMessage({
            kind: "error",
            text: e instanceof Error ? e.message : "Failed to load TB",
          });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params, fy]);

  const tierCounts = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0 };
    for (const l of lines) counts[l.tier]++;
    return counts;
  }, [lines]);

  const unmappedLines = useMemo(
    () => lines.filter((l) => l.tier === 3),
    [lines],
  );

  const handleApplyBulk = useCallback(async () => {
    if (!bulkTarget || selectedLineIds.size === 0) return;
    setSaving(true);
    try {
      const targetHead = bulkTarget;
      for (const ledgerName of selectedLineIds) {
        await upsertMappingRule(clientId, {
          ledger_pattern: ledgerName,
          target_cra1_head: targetHead,
          allocation_driver: null,
        });
      }
      const newRules: Array<{
        ledger_pattern: string;
        target_cra1_head: CRA1Head;
        allocation_driver: string | null;
      }> = [
        ...rules.map((r) => ({
          ledger_pattern: r.ledger_pattern,
          target_cra1_head: r.target_cra1_head as CRA1Head,
          allocation_driver: r.allocation_driver,
        })),
        ...Array.from(selectedLineIds).map((lp) => ({
          ledger_pattern: lp,
          target_cra1_head: targetHead,
          allocation_driver: null,
        })),
      ];
      const ruleMap = buildRuleMap(newRules);
      setLines(
        mapLines(lines.map((l) => l.ledger_name), ruleMap).map((m, i) => ({
          ...m,
          debit: lines[i]?.debit ?? 0,
          credit: lines[i]?.credit ?? 0,
          erp_group: lines[i]?.erp_group ?? null,
        })),
      );
      setSelectedLineIds(new Set());
      setBulkTarget(null);
      setMessage({
        kind: "success",
        text: `Mapped ${selectedLineIds.size} ledger(s) to ${getCRA1Label(targetHead)}`,
      });
    } catch (e) {
      setMessage({
        kind: "error",
        text: e instanceof Error ? e.message : "Bulk tag failed",
      });
    } finally {
      setSaving(false);
    }
  }, [bulkTarget, selectedLineIds, clientId, rules, lines]);

  const handleSaveMappings = useCallback(async () => {
    setSaving(true);
    try {
      await clearTBLines(clientId, fy);
      await upsertTBLines(
        clientId,
        fy,
        lines.map((l) => ({
          ledger_name: l.ledger_name,
          erp_group: l.erp_group,
          debit: l.debit,
          credit: l.credit,
          source_file: "manual",
        })),
      );
      setMessage({ kind: "success", text: "TB mappings saved" });
    } catch (e) {
      setMessage({
        kind: "error",
        text: e instanceof Error ? e.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }, [clientId, fy, lines]);

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("client_id", clientId);
      formData.append("fy", fy);

      const res = await fetch("/api/v1/tb/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ kind: "error", text: data.error || "Upload failed" });
        return;
      }

      await upsertTBLines(clientId, fy, data.rows);
      const ruleMap = buildRuleMap(
        rules.map((r) => ({
          ledger_pattern: r.ledger_pattern,
          target_cra1_head: r.target_cra1_head as CRA1Head,
          allocation_driver: r.allocation_driver,
        })),
      );
      const tbRows = await getTBLines(clientId, fy);
      setLines(
        mapLines(tbRows.map((t) => t.ledger_name), ruleMap).map((m, i) => ({
          ...m,
          debit: tbRows[i]?.debit ?? 0,
          credit: tbRows[i]?.credit ?? 0,
          erp_group: tbRows[i]?.erp_group ?? null,
        })),
      );
      setMessage({
        kind: "success",
        text: `Uploaded ${data.count} ledger(s)`,
      });
    } catch (err) {
      setMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }, [clientId, fy, rules]);

  const toggleLine = useCallback((ledgerName: string) => {
    setSelectedLineIds((prev) => {
      const next = new Set(prev);
      if (next.has(ledgerName)) next.delete(ledgerName);
      else next.add(ledgerName);
      return next;
    });
  }, []);

  const toggleAllUnmapped = useCallback(() => {
    const allUnmapped = new Set(unmappedLines.map((l) => l.ledger_name));
    if (
      unmappedLines.length > 0 &&
      [...allUnmapped].every((n) => selectedLineIds.has(n))
    ) {
      setSelectedLineIds(new Set());
    } else {
      setSelectedLineIds(allUnmapped);
    }
  }, [unmappedLines, selectedLineIds]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900">TB → CRA-1 Mapper</h1>
        <p className="text-slate-600 mt-2">Loading trial balance&hellip;</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">TB → CRA-1 Mapper</h1>
          <p className="text-slate-600 mt-1">
            Map trial balance ledgers to CRA-1 cost heads. 3-tier mapping:
            rule memory → keyword heuristics → bulk-tag review.
          </p>
        </div>
        <Link
          href={`/clients/${clientId}`}
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Back to Client
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <select
          value={fy}
          onChange={(e) => setFy(e.target.value)}
          className="px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm"
        >
          {FY_OPTIONS.map((f) => (
            <option key={f} value={f}>FY {f}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button
            onClick={handleSaveMappings}
            disabled={saving}
            className="px-4 py-2 rounded-md bg-[#1c1917] text-white text-sm hover:bg-[#332e2a] disabled:opacity-50"
          >
            {saving ? "Saving&hellip;" : "Save Mappings"}
          </button>
        </div>
      </div>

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

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Import Trial Balance</h3>
          <span className="text-xs text-slate-500">CSV: ledger_name,erp_group,debit,credit</span>
        </div>
        <input
          type="file"
          accept=".csv"
          onChange={handleUpload}
          disabled={uploading}
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 disabled:file:opacity-50"
        />
        {uploading && (
          <p className="mt-2 text-xs text-slate-500">Uploading&hellip;</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4 text-center p-4 rounded-xl border border-slate-200 bg-slate-50">
        <div>
          <div className="text-2xl font-bold text-slate-900">{lines.length}</div>
          <div className="text-xs text-slate-500">Total Ledgers</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-emerald-700">
            {tierCounts[1] + tierCounts[2]}
          </div>
          <div className="text-xs text-slate-500">Auto-Mapped</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-amber-700">{tierCounts[3]}</div>
          <div className="text-xs text-slate-500">Needs Review</div>
        </div>
      </div>

      {unmappedLines.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-amber-900">
              Bulk Tag — {unmappedLines.length} Unmapped Ledger(s)
            </h2>
            <button
              onClick={toggleAllUnmapped}
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              {selectedLineIds.size === unmappedLines.length
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); handleApplyBulk(); }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={bulkTarget ?? ""}
              onChange={(e) => setBulkTarget((e.target.value as CRA1Head) || null)}
              disabled={selectedLineIds.size === 0}
              className="px-3 py-2 rounded-md border border-slate-200 bg-slate-50 text-sm disabled:opacity-50"
            >
              <option value="">Select CRA-1 head&hellip;</option>
              {CRA1_HEADS.map((h) => (
                <option key={h.value} value={h.value}>
                  {h.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!bulkTarget || selectedLineIds.size === 0 || saving}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                !bulkTarget || selectedLineIds.size === 0 || saving
                  ? "bg-slate-200 text-slate-500 disabled:opacity-50"
                  : "bg-amber-600 text-white hover:bg-amber-700"
              }`}
            >
              {saving ? "Tagging&hellip;" : "Apply to Selected"}
            </button>
            <p className="col-span-full text-xs text-amber-600 mt-2">
              {selectedLineIds.size} selected. Saves as rule memory for future FYs.
            </p>
          </form>
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-4 py-3 w-8">
                {unmappedLines.length > 0 ? (
                  <input
                    type="checkbox"
                    checked={
                      unmappedLines.length > 0 &&
                      selectedLineIds.size === unmappedLines.length
                    }
                    onChange={toggleAllUnmapped}
                    className="rounded"
                  />
                ) : null}
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Ledger
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                ERP Group
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                Debit
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider text-right">
                Credit
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                CRA-1 Head
              </th>
              <th className="px-4 py-3 font-semibold text-slate-500 uppercase tracking-wider">
                Confidence
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {lines.map((l) => {
              const isSelected = selectedLineIds.has(l.ledger_name);
              const tierBadge = (() => {
                switch (l.tier) {
                  case 1:
                    return (
                      <span className="px-2 py-0.5 rounded text-xs font-medium border border-emerald-200 bg-emerald-50 text-emerald-800">
                        Rule
                      </span>
                    );
                  case 2:
                    return (
                      <span className="px-2 py-0.5 rounded text-xs font-medium border border-blue-200 bg-blue-50 text-blue-800">
                        Keyword
                      </span>
                    );
                  default:
                    return (
                      <span className="px-2 py-0.5 rounded text-xs font-medium border border-amber-200 bg-amber-50 text-amber-800">
                        Review
                      </span>
                    );
                }
              })();
              return (
                <tr
                  key={l.ledger_name}
                  className={`
                    hover:bg-slate-50/50 transition-colors
                    ${l.tier === 3 ? "bg-amber-50/30" : ""}
                  `}
                >
                  <td className="px-4 py-4">
                    {l.tier === 3 && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleLine(l.ledger_name)}
                        className="rounded"
                      />
                    )}
                  </td>
                  <td className="px-4 py-4 font-medium text-slate-900">
                    {l.ledger_name}
                  </td>
                  <td className="px-4 py-4 text-slate-500">
                    {l.erp_group ?? "—"}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600">
                    {formatINR(l.debit)}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600">
                    {formatINR(l.credit)}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      {tierBadge}
                      <span className="text-sm font-medium text-slate-700">
                        {getCRA1Label(l.mapped_cra1_head)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    {l.mapping_confidence != null
                      ? (l.mapping_confidence * 100).toFixed(0) + "%"
                      : "—"}
                  </td>
                </tr>
              );
            })}
            {lines.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No trial balance data. Upload a TB file or add ledgers.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Tier 1 = exact rule match (95% confidence) &bull; Tier 2 = keyword
        heuristic (70% confidence) &bull; Tier 3 = unmapped, needs bulk-tag
        review. Tagged rules are saved as mapping memory for future years.
      </p>
    </div>
  );
}
