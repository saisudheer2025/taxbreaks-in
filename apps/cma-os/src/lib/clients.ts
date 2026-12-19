"use client";

import { useEffect, useState } from "react";
import { createSupabaseClient } from "@/lib/supabase";

export type Client = {
  id: string;
  tenant_id: string;
  legal_name: string;
  trade_name: string | null;
  cin: string | null;
  gstin: string | null;
  pan: string | null;
  sector_table: string | null;
  prev_fy_turnover_cr: number | null;
  board_meeting_date: string | null;
  cost_audit_applicable: boolean;
  cra1_applicable: boolean;
  cra2_due_date: string | null;
  cra3_due_date: string | null;
  cra4_due_date: string | null;
  created_at: string;
  updated_at: string;
};

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const supabase = createSupabaseClient();
        const { data, error: err } = await supabase
          .from("clients")
          .select("*")
          .order("created_at", { ascending: false });
        if (err) throw err;
        if (!cancelled) setClients(data ?? []);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load clients");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { clients, loading, error };
}
