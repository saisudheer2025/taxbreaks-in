"use client";
import { Sidebar, Topbar } from "@/components/layout/sidebar";

interface ShellProps {
  children: React.ReactNode;
  searchPlaceholder?: string;
  newLabel?: string;
  newHref?: string;
}

export function Shell({
  children,
  searchPlaceholder,
  newLabel,
  newHref,
}: ShellProps) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          title="CMA-OS"
          description="Cost Audit & Practice Management OS"
          searchPlaceholder={searchPlaceholder}
          newLabel={newLabel}
          newHref={newHref}
        />
        <main className="flex-1 overflow-y-auto bg-cma-bg">
          <div className="px-6 py-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
