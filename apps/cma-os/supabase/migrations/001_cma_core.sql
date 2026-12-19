-- CMA-OS Core Schema (Multi-tenant, RLS-enabled)
-- Every table carries tenant_id; browser access scoped by JWT firm claim;
-- server API routes use SERVICE_ROLE_KEY.

-- 1. Tenants (CMA firms)
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firm_name TEXT NOT NULL,
  icmai_reg_no TEXT UNIQUE,
  gstin TEXT,
  pan TEXT,
  practice_type TEXT NOT NULL DEFAULT 'practice' CHECK (practice_type IN ('practice','industry','mixed')),
  subscription_plan TEXT NOT NULL DEFAULT 'starter',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- 2. Clients (client entities)
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  legal_name TEXT NOT NULL,
  trade_name TEXT,
  cin TEXT,
  gstin TEXT,
  pan TEXT,
  sector_table TEXT CHECK (sector_table IN ('TABLE_A_REG','TABLE_B_NONREG','NONE')),
  prev_fy_turnover_cr NUMERIC(12,2),
  board_meeting_date DATE,
  cost_audit_applicable BOOLEAN NOT NULL DEFAULT FALSE,
  cra1_applicable BOOLEAN NOT NULL DEFAULT FALSE,
  cra2_due_date DATE,
  cra3_due_date DATE,
  cra4_due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_clients_tenant ON public.clients(tenant_id);
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- 3. Compliance tasks (CRA-2/3/4, GST, DSC)
CREATE TABLE IF NOT EXISTS public.compliance_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  fy TEXT NOT NULL,
  task_type TEXT NOT NULL CHECK (task_type IN ('CRA2','CRA3','CRA4','GSTR1','GSTR3B','DSC_RENEWAL','OTHER')),
  due_date DATE NOT NULL,
  assignee_id UUID,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','IN_PROGRESS','REVIEW','FILED','BILLED')),
  udin TEXT,
  srn_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_compliance_tasks_tenant_status ON public.compliance_tasks(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_compliance_tasks_due_date ON public.compliance_tasks(due_date);
ALTER TABLE public.compliance_tasks ENABLE ROW LEVEL SECURITY;

-- 4. PBC (Provided by Client) requests
CREATE TABLE IF NOT EXISTS public.pbc_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  fy TEXT NOT NULL,
  doc_category TEXT NOT NULL CHECK (doc_category IN ('TRIAL_BALANCE','BOM','UTILITY_BILLS','STOCK_SHEET','LEDGER','OTHER')),
  magic_token TEXT UNIQUE NOT NULL,
  file_url TEXT,
  status TEXT NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','UPLOADED','VERIFIED','REJECTED')),
  last_reminded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_pbc_requests_client ON public.pbc_requests(client_id, status);
ALTER TABLE public.pbc_requests ENABLE ROW LEVEL SECURITY;

-- 5. Imported Trial Balance lines
CREATE TABLE IF NOT EXISTS public.tb_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  fy TEXT NOT NULL,
  ledger_name TEXT NOT NULL,
  erp_group TEXT,
  debit NUMERIC(15,2) NOT NULL DEFAULT 0,
  credit NUMERIC(15,2) NOT NULL DEFAULT 0,
  mapped_cra1_head TEXT,
  mapping_confidence NUMERIC(3,2),
  source_file TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tb_lines_client_fy ON public.tb_lines(client_id, fy);
ALTER TABLE public.tb_lines ENABLE ROW LEVEL SECURITY;

-- 6. Client-specific mapping memory (YoY rule reuse)
CREATE TABLE IF NOT EXISTS public.mapping_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  ledger_pattern TEXT NOT NULL,
  target_cra1_head TEXT NOT NULL,
  allocation_driver TEXT CHECK (allocation_driver IN ('DIRECT','MACHINE_HRS','LABOR_HRS','FLOOR_AREA','OTHER')),
  usage_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_mapping_rules_unique ON public.mapping_rules(client_id, ledger_pattern);
ALTER TABLE public.mapping_rules ENABLE ROW LEVEL SECURITY;

-- 7. Financial vs Cost reconciliations
CREATE TABLE IF NOT EXISTS public.reconciliations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  fy TEXT NOT NULL,
  cost_profit NUMERIC(15,2) NOT NULL DEFAULT 0,
  financial_profit NUMERIC(15,2) NOT NULL DEFAULT 0,
  add_non_cost_incomes NUMERIC(15,2) NOT NULL DEFAULT 0,
  less_non_cost_expenses NUMERIC(15,2) NOT NULL DEFAULT 0,
  stock_valuation_diff NUMERIC(15,2) NOT NULL DEFAULT 0,
  unreconciled_diff NUMERIC(15,2) NOT NULL DEFAULT 0,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reconciliations_client_fy ON public.reconciliations(client_id, fy);
ALTER TABLE public.reconciliations ENABLE ROW LEVEL SECURITY;

-- 8. DSC tracking
CREATE TABLE IF NOT EXISTS public.dsc_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  holder_name TEXT NOT NULL,
  holder_role TEXT NOT NULL CHECK (holder_role IN ('partner','manager','article_staff')),
  expiry_date DATE NOT NULL,
  alerts_sent JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_dsc_tracking_expiry ON public.dsc_tracking(expiry_date);
ALTER TABLE public.dsc_tracking ENABLE ROW LEVEL SECURITY;

-- 9. UDIN / SRN log
CREATE TABLE IF NOT EXISTS public.uddin_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  udin TEXT NOT NULL,
  form_type TEXT NOT NULL CHECK (form_type IN ('CRA2','CRA3','CRA4','OTHER')),
  document_hash TEXT,
  filed_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_uddin_log_tenant ON public.uddin_log(tenant_id);
ALTER TABLE public.uddin_log ENABLE ROW LEVEL SECURITY;

-- 10. Invoices (billing matrix)
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  mandate_type TEXT NOT NULL,
  amount_inr INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'unbilled' CHECK (status IN ('unbilled','sent','paid','overdue')),
  upi_payment_link TEXT,
  paid_at TIMESTAMPTZ,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_invoices_client_status ON public.invoices(client_id, status);
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- 11. Audit log
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_log_tenant_created ON public.audit_log(tenant_id, created_at DESC);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- RLS policies: deny all by default; server uses SERVICE_ROLE_KEY.
-- Authenticated members scope by tenant_id via JWT claim.
DO $$
DECLARE
  tbl record;
BEGIN
  FOR tbl IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS "deny_all_%I" ON public.%I;',
      tbl.tablename, tbl.tablename
    );
    EXECUTE format(
      'CREATE POLICY "deny_all_%I" ON public.%I FOR ALL USING (false) WITH CHECK (false);',
      tbl.tablename, tbl.tablename
    );
  END LOOP;
END $$;
