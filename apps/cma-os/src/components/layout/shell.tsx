"use client";
import { Sidebar, Topbar } from "@/components/layout/sidebar";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          title="CMA-OS"
          description="Cost Audit & Practice Management OS"
        />
        <main className="flex-1 overflow-y-auto bg-cma-bg">
          <div className="px-6 py-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
