import { createSupabaseClient } from "@/lib/supabase";

export type TBLine = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  ledger_name: string;
  erp_group: string | null;
  debit: number;
  credit: number;
  mapped_cra1_head: string | null;
  mapping_confidence: number | null;
  source_file: string | null;
  created_at: string;
};

export type MappingRule = {
  id: string;
  tenant_id: string;
  client_id: string;
  ledger_pattern: string;
  target_cra1_head: string;
  allocation_driver: string | null;
  usage_count: number;
  created_at: string;
  updated_at: string;
};

export async function getTBLines(clientId: string, fy: string): Promise<TBLine[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("tb_lines")
    .select("*")
    .eq("client_id", clientId)
    .eq("fy", fy)
    .order("ledger_name", { ascending: true });
  if (error) return [];
  return (data ?? []) as TBLine[];
}

export async function upsertTBLines(clientId: string, fy: string, lines: {
  ledger_name: string;
  erp_group?: string | null;
  debit?: number;
  credit?: number;
  source_file?: string | null;
}[]) {
  const supabase = createSupabaseClient();
  const { error } = await supabase.from("tb_lines").upsert(
    lines.map((l) => ({
      client_id: clientId,
      fy,
      ledger_name: l.ledger_name,
      erp_group: l.erp_group ?? null,
      debit: l.debit ?? 0,
      credit: l.credit ?? 0,
      source_file: l.source_file ?? null,
    })),
    { onConflict: "client_id, fy, ledger_name" },
  );
  if (error) throw error;
}

export async function clearTBLines(clientId: string, fy: string) {
  const supabase = createSupabaseClient();
  const { error } = await supabase
    .from("tb_lines")
    .delete()
    .eq("client_id", clientId)
    .eq("fy", fy);
  if (error) throw error;
}

export async function getMappingRules(clientId: string): Promise<MappingRule[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("mapping_rules")
    .select("*")
    .eq("client_id", clientId)
    .order("ledger_pattern", { ascending: true });
  if (error) return [];
  return (data ?? []) as MappingRule[];
}

export async function upsertMappingRule(clientId: string, rule: {
  ledger_pattern: string;
  target_cra1_head: string;
  allocation_driver?: string | null;
}) {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("mapping_rules")
    .upsert({
      client_id: clientId,
      ledger_pattern: rule.ledger_pattern,
      target_cra1_head: rule.target_cra1_head,
      allocation_driver: rule.allocation_driver ?? null,
      usage_count: 1,
    }, { onConflict: "client_id, ledger_pattern" })
    .select()
    .single();
  if (error) throw error;
  return data as MappingRule;
}

export async function incrementRuleUsage() {
  // Best-effort usage increment; no-op if DB function not yet deployed.
  return;
}
