"use client";

import { useState } from "react";
import { FileText, FileUp, Lock, X } from "lucide-react";
import {
  DEFAULT_TAXPAYER_PROFILE,
  parseTaxStatementInput,
  type TaxpayerProfile,
} from "@tax-engine/core";
import { extractStatementFileText } from "@/lib/client-pdf-import";
import { writeStoredProfile } from "@/lib/storage";

export function CompareStatementImporter({
  onImported,
}: {
  onImported?: () => void;
}) {
  const [pasteOpen, setPasteOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [importRaw, setImportRaw] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  function applyParsedText(raw: string, sourceName?: string) {
    try {
      const parsed = parseTaxStatementInput(raw);
      if (parsed.importedFields.length === 0) {
        setStatus({
          ok: false,
          text: "No matching salary, capital-gains, deduction, or TDS values found in that text. You can type your salary below.",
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

      const piiNote =
        parsed.strippedPiiCount > 0
          ? ` (${parsed.strippedPiiCount} PAN/Aadhaar string${
              parsed.strippedPiiCount === 1 ? "" : "s"
            } stripped automatically)`
          : "";
      setStatus({
        ok: true,
        text: `Loaded ${parsed.importedFields.join(", ")}${
          sourceName ? ` from ${sourceName}` : ""
        }${piiNote}.`,
      });
      setImportRaw("");
      onImported?.();
    } catch (err) {
      setStatus({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : "Could not read statement. Try Form 16 PDF, Broker CSV, or ITD Prefill JSON.",
      });
    }
  }

  async function handleFile(file: File) {
    setBusy(true);
    setStatus(null);
    try {
      const extracted = await extractStatementFileText(file);
      applyParsedText(extracted, file.name);
    } catch (err) {
      setStatus({
        ok: false,
        text:
          err instanceof Error ? err.message : "Could not read that file.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void handleFile(file);
      }}
      className={`no-print rounded-2xl border p-4 sm:p-5 transition-colors shadow-xs ${
        dragOver
          ? "bg-emerald-50 border-emerald-400"
          : "bg-white border-slate-200/80"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0 text-xs font-semibold text-slate-700">
          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">
            Have Form 16 PDF, Broker CSV, or ITD JSON? Auto-fill privately
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer whitespace-nowrap">
            <FileUp className="w-3.5 h-3.5" />
            <span>{busy ? "Reading locally…" : "Upload Form 16 / CSV / JSON"}</span>
            <input
              type="file"
              accept=".pdf,.json,.csv,.tsv,.txt,application/pdf,application/json,text/csv"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleFile(file);
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setPasteOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{pasteOpen ? "Hide paste" : "Paste text"}</span>
          </button>
        </div>
      </div>

      {pasteOpen && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800">
              Paste Form 16 text, Broker CSV, or ITD Prefill JSON
            </span>
            <button
              type="button"
              onClick={() => setPasteOpen(false)}
              aria-label="Close paste box"
              className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            rows={3}
            value={importRaw}
            onChange={(e) => setImportRaw(e.target.value)}
            placeholder="Paste text here..."
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={() => applyParsedText(importRaw)}
            disabled={!importRaw.trim()}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            Fill calculator from text
          </button>
        </div>
      )}

      {status && (
        <p
          role="status"
          className={`mt-2.5 text-xs font-semibold ${
            status.ok ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
