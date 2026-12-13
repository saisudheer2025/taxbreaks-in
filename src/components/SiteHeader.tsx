"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Menu, Scale, X } from "lucide-react";
import { useSavedSlugs } from "@/lib/storage";

const NAV_ITEMS = [
  { href: "/", label: "Tax breaks" },
  { href: "/compare", label: "Old vs. New" },
  { href: "/tools", label: "Tools" },
  { href: "/crosswalk", label: "1961 ↔ 2025" },
  { href: "/updates", label: "Updates" },
  { href: "/calendar", label: "Deadlines" },
  { href: "/skills", label: "AI Skills" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const savedSlugs = useSavedSlugs();
  const savedCount = savedSlugs.length;
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") {
      return (
        pathname === "/" ||
        pathname.startsWith("/breaks") ||
        pathname.startsWith("/topics") ||
        pathname.startsWith("/for") ||
        pathname.startsWith("/deadlines") ||
        pathname.startsWith("/entities")
      );
    }
    if (href === "/crosswalk") {
      return pathname.startsWith("/crosswalk") || pathname.startsWith("/comparator");
    }
    if (href === "/skills") {
      return pathname.startsWith("/skills") || pathname.startsWith("/agent");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#e3ddd3] bg-[#f7f6f2]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 text-[#141413] hover:opacity-80 shrink-0"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#c23b22] text-white">
            <Scale className="w-4 h-4" />
          </span>
          <span className="font-serif-display text-lg font-semibold tracking-tight">
            TaxBreaks.in
          </span>
          <span className="hidden xl:inline-block text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#efece4] text-[#57534e] border border-[#e3ddd3]">
            FY 2026–27
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 text-[13px]"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#141413] text-white font-medium"
                    : "text-[#57534e] hover:text-[#141413] hover:bg-[#efece4]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/saved"
            className={`ml-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md whitespace-nowrap transition-colors border ${
              pathname.startsWith("/saved")
                ? "bg-[#c23b22] text-white border-[#c23b22] font-medium"
                : "bg-white text-[#141413] border-[#e3ddd3] hover:bg-[#efece4]"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved</span>
            <span
              className={`text-xs px-1.5 rounded-full tabular-nums ${
                pathname.startsWith("/saved")
                  ? "bg-white/20 text-white"
                  : "bg-[#efece4] text-[#141413]"
              }`}
            >
              {savedCount}
            </span>
          </Link>
        </nav>

        {/* Mobile & Tablet Controls (Zero Horizontal Overflow at 768px) */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/saved"
            onClick={() => setMobileOpen(false)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border ${
              pathname.startsWith("/saved")
                ? "bg-[#c23b22] text-white border-[#c23b22]"
                : "bg-white text-[#141413] border-[#e3ddd3]"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span className="tabular-nums">{savedCount}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#e3ddd3] bg-white text-[#141413]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden w-full box-border border-t border-[#e3ddd3] bg-white px-4 py-3 space-y-1 shadow-lg"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-md text-sm ${
                  active
                    ? "bg-[#141413] text-white font-medium"
                    : "text-[#141413] hover:bg-[#f7f6f2]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/changes"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-md text-sm text-[#57534e] hover:bg-[#f7f6f2]"
          >
            What changed in 2026–27
          </Link>
          <Link
            href="/agent"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-md text-sm text-[#57534e] hover:bg-[#f7f6f2]"
          >
            AI Prompt Studio
          </Link>
          <Link
            href="/all"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-md text-sm text-[#57534e] hover:bg-[#f7f6f2]"
          >
            Full A–Z index
          </Link>
        </nav>
      )}
    </header>
  );
}
