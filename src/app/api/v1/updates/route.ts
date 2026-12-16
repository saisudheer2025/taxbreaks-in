import { NextResponse } from "next/server";
import { getLiveAutomationState } from "@/lib/content";

export const revalidate = 900;

export async function GET() {
  const state = await getLiveAutomationState();

  return NextResponse.json(
    {
      schema_version: "2026-27.2",
      updated_at: state.updated_at,
      latest_sync_run: state.sync_runs[0] ?? null,
      updates_count: state.updates.length,
      active_clashes_count: state.clashes.filter((c) => c.status === "active").length,
      updates: state.updates,
      deadlines: state.deadlines,
      active_clashes: state.clashes.filter((c) => c.status === "active"),
      dynamic_changes: state.dynamic_changes,
      source_health: state.source_health,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=600",
      },
    }
  );
}
