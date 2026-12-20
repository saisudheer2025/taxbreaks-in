"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  DollarSign,
} from "lucide-react";
import { cn } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/calendar", label: "Statutory Calendar", icon: Calendar },
  { href: "/tasks", label: "Tasks", icon: FileText },
  { href: "/pricing", label: "Pricing Calculator", icon: DollarSign },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-cma-border bg-cma-surface shadow-sm">
      <div className="flex h-full flex-col">
        <div className="h-16 flex items-center gap-3 px-6 border-b border-cma-border">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cma-primary text-cma-surface">
            <span className="text-[10px] font-bold tracking-tighter">C</span>
          </div>
          <span className="text-sm font-bold text-cma-ink tracking-tight">CMA-OS</span>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-cma-primary-light text-cma-primary shadow-sm"
                    : "text-cma-muted hover:bg-cma-surface-soft hover:text-cma-ink",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
                {isActive && (
                  <span className="ml-auto flex h-2 w-2 rounded-full bg-cma-primary" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-cma-border p-6 text-xs text-cma-muted">
          Practice Management &amp; Cost Audit Automation
        </div>
      </div>
    </aside>
  );
}

interface TopbarProps {
  title: string;
  description?: string;
  searchPlaceholder?: string;
  newLabel?: string;
  newHref?: string;
}

export function Topbar({
  title,
  description,
  searchPlaceholder,
  newLabel,
  newHref,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-cma-border bg-cma-surface/80 backdrop-blur px-6 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-cma-surface-soft text-cma-primary">
          <span className="text-[10px] font-bold tracking-tighter">C</span>
        </div>
        <span className="text-sm font-semibold text-cma-ink">{title}</span>
      </div>
      {description && (
        <span className="flex-1 text-xs text-cma-muted">{description}</span>
      )}
      <div className="flex items-center gap-3">
        {searchPlaceholder && (
          <div className="relative w-48 md:w-64">
            <input
              type="text"
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-lg border border-cma-border bg-cma-surface px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cma-primary"
            />
          </div>
        )}
        {newLabel && newHref && (
          <a href={newHref} className="px-4 py-2 rounded-lg bg-cma-ink text-cma-surface text-xs font-medium hover:bg-cma-ink-soft shadow-sm">
            + {newLabel}
          </a>
        )}
      </div>
    </header>
  );
}
