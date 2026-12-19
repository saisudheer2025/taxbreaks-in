import { createSupabaseClient } from "@/lib/supabase";

export type ComplianceTask = {
  id: string;
  tenant_id: string;
  client_id: string;
  fy: string;
  task_type: string;
  due_date: string;
  assignee_id: string | null;
  status: string;
  udin: string | null;
  srn_number: string | null;
  created_at: string;
  updated_at: string;
};

export function useComplianceTasks() {
  // Client-side fetch hook (MVP). Server components can use createSupabaseClient directly.
  return null;
}

export async function getComplianceTasks(): Promise<ComplianceTask[]> {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .select("*")
    .order("due_date", { ascending: true });
  if (error) return [];
  return (data ?? []) as ComplianceTask[];
}

export async function createComplianceTask(task: {
  client_id: string;
  fy: string;
  task_type: string;
  due_date: string;
  assignee_id?: string;
  status?: string;
}) {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .insert({
      client_id: task.client_id,
      fy: task.fy,
      task_type: task.task_type,
      due_date: task.due_date,
      assignee_id: task.assignee_id ?? null,
      status: task.status ?? "PENDING",
    })
    .select()
    .single();
  if (error) throw error;
  return data as ComplianceTask;
}

export async function updateTaskStatus(id: string, status: string) {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("compliance_tasks")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as ComplianceTask;
}

const TASK_TYPE_LABELS: Record<string, string> = {
  CRA2: "CRA-2 (Auditor Appointment)",
  CRA3: "CRA-3 (Cost Audit Report)",
  CRA4: "CRA-4 (MCA XBRL Filing)",
  GSTR1: "GSTR-1",
  GSTR3B: "GSTR-3B",
  DSC_RENEWAL: "DSC Renewal",
  OTHER: "Other",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  REVIEW: "Review",
  FILED: "Filed",
  BILLED: "Billed",
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 border-amber-200 text-amber-800",
  IN_PROGRESS: "bg-blue-50 border-blue-200 text-blue-800",
  REVIEW: "bg-purple-50 border-purple-200 text-purple-800",
  FILED: "bg-emerald-50 border-emerald-200 text-emerald-800",
  BILLED: "bg-slate-50 border-slate-200 text-slate-600",
};

export { TASK_TYPE_LABELS, STATUS_LABELS, STATUS_COLORS };
