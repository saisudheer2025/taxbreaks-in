"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, X } from "lucide-react";
import { useSavedSlugs } from "@/lib/storage";

const PRIMARY_NAV = [
  { href: "/compare", label: "Compare" },
  { href: "/directory", label: "Tax Savers" },
  { href: "/tools", label: "Tools" },
  { href: "/calendar", label: "Deadlines" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const savedSlugs = useSavedSlugs();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-7 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-xs">
              ₹
            </span>
            <span className="text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap">
              TaxBreaks<span className="text-emerald-600">.in</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              FY 26–27
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 text-sm"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/saved"
            aria-label={`Saved tax-saver checklist (${savedSlugs.length} items)`}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
              isActive("/saved")
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[11px] font-bold tabular-nums ${
                isActive("/saved")
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-900"
              }`}
            >
              {savedSlugs.length}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Focused Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 shadow-lg"
        >
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-slate-100 grid grid-cols-2 gap-1">
            <Link
              href="/tools/msme"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-xs font-medium text-emerald-700 bg-emerald-50/60"
            >
              MSME Auditor
            </Link>
            <Link
              href="/ai-safety"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              AI Safety Guide
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
