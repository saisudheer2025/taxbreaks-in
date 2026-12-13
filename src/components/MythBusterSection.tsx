"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import type { TaxMyth } from "@tax-engine/core";

export function MythBusterSection({ myths }: { myths: TaxMyth[] }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? myths : myths.slice(0, 4);

  return (
    <section className="mt-14" aria-labelledby="myths-heading">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#a83226] mb-1">
            Myth Buster
          </p>
          <h2
            id="myths-heading"
            className="font-serif-display text-2xl sm:text-3xl font-medium text-[#1c1917]"
          >
            Sold as tax breaks, but they don’t work
          </h2>
        </div>
        <p className="text-xs text-[#57534e]">
          {myths.length} common social-media & forwarding-group claims checked against statute
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((m) => (
          <article
            key={m.id}
            className="bg-white border border-[#e4dccf] rounded-lg p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#fdf2f0] text-[#a83226] border border-[#fecaca]">
                  <AlertTriangle className="w-3 h-3" />
                  {m.verdict}
                </span>
              </div>
              <h3 className="font-medium text-[#1c1917] text-base leading-snug">
                “{m.claim}”
              </h3>
              <p className="text-sm text-[#57534e] mt-2 leading-relaxed">
                {m.reality}
              </p>
            </div>
            <p className="text-[11px] text-[#78716c] mt-4 pt-3 border-t border-[#f3ede2]">
              Law: {m.citation}
            </p>
          </article>
        ))}
      </div>

      {myths.length > 4 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="px-4 py-2 text-xs font-medium rounded-md border border-[#e4dccf] bg-white hover:bg-[#f3ede2] cursor-pointer"
          >
            {expanded
              ? "Show fewer myths"
              : `Show all ${myths.length} debunked tax myths`}
          </button>
        </div>
      )}
    </section>
  );
}
