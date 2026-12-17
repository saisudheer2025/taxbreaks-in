"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  Calculator,
  CalendarClock,
  Home,
  Sparkles,
} from "lucide-react";
import { useSavedSlugs } from "@/lib/storage";

const MOBILE_TABS = [
  { href: "/", label: "Home", Icon: Home, exact: true },
  { href: "/compare", label: "Compare", Icon: Calculator, exact: false },
  { href: "/directory", label: "Tax Savers", Icon: Sparkles, exact: false },
  { href: "/calendar", label: "Deadlines", Icon: CalendarClock, exact: false },
  { href: "/saved", label: "Saved", Icon: Bookmark, exact: false },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const savedSlugs = useSavedSlugs();

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="no-print fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 max-w-lg mx-auto">
        {MOBILE_TABS.map(({ href, label, Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);
          const isSaved = href === "/saved";

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[58px] px-1 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? "text-emerald-600 font-semibold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon className="w-4 h-4" />
                {isSaved && savedSlugs.length > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[10px] leading-4 text-center font-bold tabular-nums">
                    {savedSlugs.length > 99 ? "99+" : savedSlugs.length}
                  </span>
                )}
              </span>
              <span className="mt-1 leading-none">{label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-emerald-600"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
