"use client";

import { useId, useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { PLAIN_TAX_GLOSSARY } from "@/lib/plain-glossary";

export function TaxTooltip({
  glossaryKey,
  title,
  explanation,
  example,
  label,
}: {
  glossaryKey?: keyof typeof PLAIN_TAX_GLOSSARY;
  title?: string;
  explanation?: string;
  example?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const noteId = useId();
  const entry = glossaryKey ? PLAIN_TAX_GLOSSARY[glossaryKey] : undefined;
  const resolvedTitle = title ?? entry?.plainTitle ?? label ?? "Quick explanation";
  const resolvedText = explanation ?? entry?.explanation ?? "";
  const resolvedExample = example ?? entry?.example;

  if (!resolvedText) return null;

  return (
    <span className="inline-block">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-controls={noteId}
        aria-label={`Explain ${label ?? entry?.term ?? resolvedTitle}`}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 align-middle cursor-pointer transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <span
          id={noteId}
          role="note"
          className="block mt-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs leading-relaxed text-slate-800 shadow-xs"
        >
          <span className="flex items-start justify-between gap-2">
            <strong className="font-semibold text-slate-900">
              {resolvedTitle}
            </strong>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
              }}
              aria-label="Close explanation"
              className="text-slate-400 hover:text-slate-900 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block text-slate-600 mt-1">{resolvedText}</span>
          {resolvedExample && (
            <span className="block text-emerald-700 font-medium mt-1">
              Example: {resolvedExample}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
