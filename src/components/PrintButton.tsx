"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "Print report" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[#e3ddd3] bg-white hover:bg-[#efece4] text-[#141413] cursor-pointer"
    >
      <Printer className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
}
