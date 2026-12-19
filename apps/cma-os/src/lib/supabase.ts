import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables"
    );
  }
  return createClient(supabaseUrl, supabaseAnonKey);
}

export type Database = {
  public: {
    Tables: {
      tenants: {
        Row: {
          id: string;
          firm_name: string;
          icmai_reg_no: string | null;
          gstin: string | null;
          pan: string | null;
          practice_type: string;
          subscription_plan: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          firm_name: string;
          icmai_reg_no?: string;
          gstin?: string;
          pan?: string;
          practice_type?: string;
          subscription_plan?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          firm_name?: string;
          icmai_reg_no?: string;
          gstin?: string;
          pan?: string;
          practice_type?: string;
          subscription_plan?: string;
          updated_at?: string;
        };
      };
      clients: {
        Row: {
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
        Insert: {
          id?: string;
          tenant_id: string;
          legal_name: string;
          trade_name?: string;
          cin?: string;
          gstin?: string;
          pan?: string;
          sector_table?: string;
          prev_fy_turnover_cr?: number;
          board_meeting_date?: string;
          cost_audit_applicable?: boolean;
          cra1_applicable?: boolean;
          cra2_due_date?: string;
          cra3_due_date?: string;
          cra4_due_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          legal_name?: string;
          trade_name?: string;
          cin?: string;
          gstin?: string;
          pan?: string;
          sector_table?: string;
          prev_fy_turnover_cr?: number;
          board_meeting_date?: string;
          cost_audit_applicable?: boolean;
          cra1_applicable?: boolean;
          cra2_due_date?: string;
          cra3_due_date?: string;
          cra4_due_date?: string;
          updated_at?: string;
        };
      };
      compliance_tasks: {
        Row: {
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
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          fy: string;
          task_type: string;
          due_date: string;
          assignee_id?: string;
          status?: string;
          udin?: string;
          srn_number?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          fy?: string;
          task_type?: string;
          due_date?: string;
          assignee_id?: string;
          status?: string;
          udin?: string;
          srn_number?: string;
          updated_at?: string;
        };
      };
      pbc_requests: {
        Row: {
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
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          fy: string;
          doc_category: string;
          magic_token: string;
          file_url?: string;
          status?: string;
          last_reminded_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          fy?: string;
          doc_category?: string;
          magic_token?: string;
          file_url?: string;
          status?: string;
          last_reminded_at?: string;
          updated_at?: string;
        };
      };
      tb_lines: {
        Row: {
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
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          fy: string;
          ledger_name: string;
          erp_group?: string;
          debit?: number;
          credit?: number;
          mapped_cra1_head?: string;
          mapping_confidence?: number;
          source_file?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          fy?: string;
          ledger_name?: string;
          erp_group?: string;
          debit?: number;
          credit?: number;
          mapped_cra1_head?: string;
          mapping_confidence?: number;
          source_file?: string;
        };
      };
      mapping_rules: {
        Row: {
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
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          ledger_pattern: string;
          target_cra1_head: string;
          allocation_driver?: string;
          usage_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          ledger_pattern?: string;
          target_cra1_head?: string;
          allocation_driver?: string;
          usage_count?: number;
          updated_at?: string;
        };
      };
      reconciliations: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string;
          fy: string;
          cost_profit: number;
          financial_profit: number;
          add_non_cost_incomes: number;
          less_non_cost_expenses: number;
          stock_valuation_diff: number;
          unreconciled_diff: number;
          is_locked: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          fy: string;
          cost_profit?: number;
          financial_profit?: number;
          add_non_cost_incomes?: number;
          less_non_cost_expenses?: number;
          stock_valuation_diff?: number;
          unreconciled_diff?: number;
          is_locked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          fy?: string;
          cost_profit?: number;
          financial_profit?: number;
          add_non_cost_incomes?: number;
          less_non_cost_expenses?: number;
          stock_valuation_diff?: number;
          unreconciled_diff?: number;
          is_locked?: boolean;
          updated_at?: string;
        };
      };
      dsc_tracking: {
        Row: {
          id: string;
          tenant_id: string;
          holder_name: string;
          holder_role: string;
          expiry_date: string;
          alerts_sent: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          holder_name: string;
          holder_role: string;
          expiry_date: string;
          alerts_sent?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          holder_name?: string;
          holder_role?: string;
          expiry_date?: string;
          alerts_sent?: string[];
          updated_at?: string;
        };
      };
      uddin_log: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string | null;
          udin: string;
          form_type: string;
          document_hash: string | null;
          filed_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          client_id?: string;
          udin: string;
          form_type: string;
          document_hash?: string;
          filed_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          udin?: string;
          form_type?: string;
          document_hash?: string;
          filed_date?: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string;
          mandate_type: string;
          amount_inr: number;
          status: string;
          upi_payment_link: string | null;
          paid_at: string | null;
          due_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          client_id: string;
          mandate_type: string;
          amount_inr: number;
          status?: string;
          upi_payment_link?: string;
          paid_at?: string;
          due_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          client_id?: string;
          mandate_type?: string;
          amount_inr?: number;
          status?: string;
          upi_payment_link?: string;
          paid_at?: string;
          due_date?: string;
          updated_at?: string;
        };
      };
      audit_log: {
        Row: {
          id: string;
          tenant_id: string;
          actor_email: string;
          action: string;
          target_type: string;
          target_id: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          actor_email: string;
          action: string;
          target_type: string;
          target_id: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          actor_email?: string;
          action?: string;
          target_type?: string;
          target_id?: string;
          metadata?: Json;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];
