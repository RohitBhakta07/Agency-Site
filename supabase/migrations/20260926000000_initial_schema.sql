-- ====================================================================
-- Relay Office: Multi-Tenant Initial Schema Migration
-- Designed for Supabase PostgreSQL with Strict Row-Level Security (RLS)
-- ====================================================================

-- 1. Private schema for sensitive secrets and unauthenticated inquiries
CREATE SCHEMA IF NOT EXISTS private;

-- 2. Tenants (Business Workspaces)
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  timezone TEXT DEFAULT 'UTC' NOT NULL,
  state TEXT DEFAULT 'active' NOT NULL CHECK (state IN ('active', 'suspended', 'archived')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Tenant Memberships & Roles
CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'operator', 'approver', 'billing_viewer', 'viewer')),
  active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(tenant_id, user_id)
);

-- 4. Workspace Visual & Department Configuration
CREATE TABLE IF NOT EXISTS public.workspace_configs (
  tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  schema_version INT DEFAULT 1 NOT NULL,
  theme_tokens JSONB DEFAULT '{}'::jsonb NOT NULL,
  department_config JSONB DEFAULT '{}'::jsonb NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 5. Standard Workflow Templates
CREATE TABLE IF NOT EXISTS public.workflow_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  version TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  definition JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 6. Configured Client Workflows
CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  template_key TEXT REFERENCES public.workflow_templates(key),
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  state TEXT DEFAULT 'active' NOT NULL CHECK (state IN ('active', 'paused', 'disabled')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(tenant_id, slug)
);

-- 7. Immutable Workflow Versions
CREATE TABLE IF NOT EXISTS public.workflow_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  version INT NOT NULL,
  definition JSONB NOT NULL,
  policy_version INT DEFAULT 1 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(workflow_id, version)
);

-- 8. Execution Runs
CREATE TABLE IF NOT EXISTS public.runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
  workflow_version_id UUID REFERENCES public.workflow_versions(id),
  status TEXT DEFAULT 'queued' NOT NULL CHECK (
    status IN ('queued', 'running', 'waiting_approval', 'waiting_external', 'retry_wait', 'succeeded', 'failed', 'cancelled')
  ),
  input_ref UUID,
  output_ref UUID,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  completed_at TIMESTAMPTZ
);

-- 9. Real-Time Run Events (Projector & 3D Office Event Stream)
CREATE TABLE IF NOT EXISTS public.run_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  run_id UUID NOT NULL REFERENCES public.runs(id) ON DELETE CASCADE,
  sequence INT NOT NULL,
  event_type TEXT NOT NULL,
  source_role TEXT,
  target_role TEXT,
  public_summary TEXT NOT NULL,
  occurred_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(run_id, sequence)
);

-- 10. Human-in-the-Loop Approvals
CREATE TABLE IF NOT EXISTS public.approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  run_id UUID NOT NULL REFERENCES public.runs(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  title TEXT NOT NULL,
  explanation TEXT NOT NULL,
  proposed_action TEXT NOT NULL,
  disposition TEXT DEFAULT 'pending' NOT NULL CHECK (disposition IN ('pending', 'approved', 'rejected', 'expired')),
  decided_by UUID REFERENCES auth.users(id),
  decided_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (now() + interval '24 hours') NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 11. Work Units (Delivered Business Milestones)
CREATE TABLE IF NOT EXISTS public.work_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  run_id UUID REFERENCES public.runs(id),
  service_key TEXT NOT NULL,
  business_reference TEXT NOT NULL,
  status TEXT DEFAULT 'completed' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 12. Direct Running Cost Records (in Micro-USD: 1,000,000 = $1.00)
CREATE TABLE IF NOT EXISTS public.cost_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  run_id UUID REFERENCES public.runs(id),
  provider TEXT NOT NULL,
  micro_usd_amount BIGINT NOT NULL,
  price_version TEXT DEFAULT 'v1' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 13. Private Inquiries (Contact Form Submissions)
CREATE TABLE IF NOT EXISTS private.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  service TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new' NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 14. Private Connector Secrets (Encrypted at rest)
CREATE TABLE IF NOT EXISTS private.connector_secrets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  connector_provider TEXT NOT NULL,
  ciphertext TEXT NOT NULL,
  key_version INT DEFAULT 1 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(tenant_id, connector_provider)
);

-- ====================================================================
-- Indexes for Sub-Millisecond Tenant Filtering & Stream Performance
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_memberships_user ON public.memberships(user_id, active);
CREATE INDEX IF NOT EXISTS idx_memberships_tenant ON public.memberships(tenant_id, active);
CREATE INDEX IF NOT EXISTS idx_runs_tenant_status ON public.runs(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_run_events_stream ON public.run_events(tenant_id, run_id, sequence);
CREATE INDEX IF NOT EXISTS idx_approvals_tenant_pending ON public.approvals(tenant_id, disposition);
CREATE INDEX IF NOT EXISTS idx_work_units_tenant ON public.work_units(tenant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_cost_records_tenant ON public.cost_records(tenant_id, created_at);

-- ====================================================================
-- Row-Level Security (RLS) Isolation Functions & Policies
-- ====================================================================
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.run_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_records ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current authenticated user belongs to tenant
CREATE OR REPLACE FUNCTION public.is_tenant_member(lookup_tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.memberships
    WHERE tenant_id = lookup_tenant_id
      AND user_id = auth.uid()
      AND active = true
  );
$$;

-- Helper function: Check if user has an elevated role (owner or operator)
CREATE OR REPLACE FUNCTION public.is_tenant_operator(lookup_tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.memberships
    WHERE tenant_id = lookup_tenant_id
      AND user_id = auth.uid()
      AND role IN ('owner', 'operator')
      AND active = true
  );
$$;

-- RLS Policies
-- Memberships: User can view their own memberships
DROP POLICY IF EXISTS memberships_user_select ON public.memberships;
CREATE POLICY memberships_user_select ON public.memberships
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Tenants: Members can select the tenant
DROP POLICY IF EXISTS tenants_member_select ON public.tenants;
CREATE POLICY tenants_member_select ON public.tenants
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(id));

-- Workspace Configs: Members can view, operators can update
DROP POLICY IF EXISTS workspace_configs_member_select ON public.workspace_configs;
CREATE POLICY workspace_configs_member_select ON public.workspace_configs
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

DROP POLICY IF EXISTS workspace_configs_operator_update ON public.workspace_configs;
CREATE POLICY workspace_configs_operator_update ON public.workspace_configs
  FOR UPDATE TO authenticated
  USING (public.is_tenant_operator(tenant_id));

-- Workflows: Members can select, operators can insert/update
DROP POLICY IF EXISTS workflows_member_select ON public.workflows;
CREATE POLICY workflows_member_select ON public.workflows
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

DROP POLICY IF EXISTS workflows_operator_all ON public.workflows;
CREATE POLICY workflows_operator_all ON public.workflows
  FOR ALL TO authenticated
  USING (public.is_tenant_operator(tenant_id));

-- Workflow Versions: Members can select
DROP POLICY IF EXISTS workflow_versions_member_select ON public.workflow_versions;
CREATE POLICY workflow_versions_member_select ON public.workflow_versions
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

-- Runs: Members can view
DROP POLICY IF EXISTS runs_member_select ON public.runs;
CREATE POLICY runs_member_select ON public.runs
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

-- Run Events: Members can view
DROP POLICY IF EXISTS run_events_member_select ON public.run_events;
CREATE POLICY run_events_member_select ON public.run_events
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

-- Approvals: Members can view, approvers/owners can update disposition
DROP POLICY IF EXISTS approvals_member_select ON public.approvals;
CREATE POLICY approvals_member_select ON public.approvals
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

DROP POLICY IF EXISTS approvals_approver_update ON public.approvals;
CREATE POLICY approvals_approver_update ON public.approvals
  FOR UPDATE TO authenticated
  USING (
    public.is_tenant_member(tenant_id) AND
    EXISTS (
      SELECT 1 FROM public.memberships
      WHERE tenant_id = approvals.tenant_id
        AND user_id = auth.uid()
        AND role IN ('owner', 'operator', 'approver')
        AND active = true
    )
  );

-- Work Units: Members can view
DROP POLICY IF EXISTS work_units_member_select ON public.work_units;
CREATE POLICY work_units_member_select ON public.work_units
  FOR SELECT TO authenticated
  USING (public.is_tenant_member(tenant_id));

-- Cost Records: Members with billing access can view
DROP POLICY IF EXISTS cost_records_member_select ON public.cost_records;
CREATE POLICY cost_records_member_select ON public.cost_records
  FOR SELECT TO authenticated
  USING (
    public.is_tenant_member(tenant_id) AND
    EXISTS (
      SELECT 1 FROM public.memberships
      WHERE tenant_id = cost_records.tenant_id
        AND user_id = auth.uid()
        AND role IN ('owner', 'operator', 'billing_viewer')
        AND active = true
    )
  );
