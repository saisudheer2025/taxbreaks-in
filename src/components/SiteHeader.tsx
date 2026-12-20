"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChevronDown, Menu, X } from "lucide-react";
import { useSavedSlugs } from "@/lib/storage";

const PRIMARY_NAV = [
  { href: "/", label: "Home", exact: true },
  { href: "/compare", label: "Compare", exact: false },
  { href: "/directory", label: "Tax Savers", exact: false },
  { href: "/tools", label: "Tools", exact: false },
  { href: "/calendar", label: "Deadlines", exact: false },
] as const;

const MORE_NAV = [
  {
    href: "/updates",
    label: "Live CBDT Updates",
    note: "Daily official notifications & clashes",
  },
  {
    href: "/changes",
    label: "What Changed in 2026–27",
    note: "New Income-tax Act, 2025 & Rules",
  },
  {
    href: "/crosswalk",
    label: "1961 ↔ 2025 Section Map",
    note: "Old 80C / 87A section numbers decoded",
  },
  {
    href: "/ai-safety",
    label: "AI Safety & DPDP 2027",
    note: "Claude, ChatGPT & vendor checklist",
  },
  {
    href: "/skills",
    label: "AI Skills & Prompt Packs",
    note: "Claude, ChatGPT & Gemini bundles",
  },
  {
    href: "/sources",
    label: "Official GoI Sources",
    note: "CBDT, eGazette, RBI & Tax Portal links",
  },
  {
    href: "/all",
    label: "Full 412-Break A–Z Index",
    note: "Complete statutory table for CAs",
  },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const savedSlugs = useSavedSlugs();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMoreOpen(false);
    }
    function onPointerDown(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [moreOpen]);

  function isActive(href: string, exact = false) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const isMoreActive = MORE_NAV.some((item) => isActive(item.href));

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
            className="hidden lg:flex items-center gap-1 text-sm"
          >
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href, item.exact);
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

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isMoreActive || moreOpen
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    moreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-slate-200 bg-white shadow-xl p-2 z-50"
                >
                  {MORE_NAV.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={`block rounded-xl px-3 py-2.5 transition-colors ${
                          active
                            ? "bg-emerald-50 text-emerald-700"
                            : "hover:bg-slate-50 text-slate-900"
                        }`}
                      >
                        <p className="text-xs font-semibold">{item.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.note}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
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
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3 shadow-lg max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-1">
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    active
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Updates, Law &amp; AI Packs
            </p>
            <div className="grid grid-cols-1 gap-1">
              {MORE_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
