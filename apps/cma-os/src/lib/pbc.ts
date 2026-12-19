import { createSupabaseClient } from "@/lib/supabase";

export type PBCRequest = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  doc_category: string;
  magic_token: string;
  file_url: string | null;
  status: string;
  last_reminded_at: string | null;
  created_at: string;
  updated_at: string;
};

export async function getPBCRequests(clientId?: string): Promise<PBCRequest[]> {
  const supabase = createSupabaseClient();
  let query = supabase.from("pbc_requests").select("*").order("created_at", { ascending: false });
  if (clientId) {
    query = query.eq("client_id", clientId);
  }
  const { data, error } = await query;
  if (error) return [];
  return (data ?? []) as PBCRequest[];
}

export async function createPBCRequest(request: {
  client_id: string;
  fy: string;
  doc_category: string;
}) {
  const supabase = createSupabaseClient();
  const magic_token = crypto.randomUUID();
  const { data, error } = await supabase
    .from("pbc_requests")
    .insert({
      client_id: request.client_id,
      fy: request.fy,
      doc_category: request.doc_category,
      magic_token,
      status: "REQUESTED",
    })
    .select()
    .single();
  if (error) throw error;
  return { ...(data as PBCRequest), magic_token };
}

export async function updatePBCStatus(
  token: string,
  status: "UPLOADED" | "VERIFIED" | "REJECTED",
  fileUrl?: string,
) {
  const supabase = createSupabaseClient();
  const updates: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (fileUrl) updates.file_url = fileUrl;
  const { data, error } = await supabase
    .from("pbc_requests")
    .update(updates)
    .eq("magic_token", token)
    .select()
    .single();
  if (error) throw error;
  return data as PBCRequest;
}

export async function getPBCByToken(token: string): Promise<PBCRequest | null> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("pbc_requests")
    .select("*")
    .eq("magic_token", token)
    .single();
  if (error) return null;
  return data as PBCRequest;
}

const DOC_CATEGORY_LABELS: Record<string, string> = {
  TRIAL_BALANCE: "Trial Balance",
  BOM: "Bill of Materials",
  UTILITY_BILLS: "Utility Bills",
  STOCK_SHEET: "Stock Sheet",
  LEDGER: "Ledger",
  OTHER: "Other",
};

export { DOC_CATEGORY_LABELS };
