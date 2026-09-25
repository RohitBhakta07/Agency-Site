export type TenantState = 'active' | 'suspended' | 'archived';
export type MembershipRole = 'owner' | 'operator' | 'approver' | 'billing_viewer' | 'viewer';
export type WorkflowState = 'active' | 'paused' | 'disabled';
export type RunState =
  | 'queued'
  | 'running'
  | 'waiting_approval'
  | 'waiting_external'
  | 'retry_wait'
  | 'succeeded'
  | 'failed'
  | 'cancelled';
export type ApprovalDisposition = 'pending' | 'approved' | 'rejected' | 'expired';

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  state: TenantState;
  created_at: string;
}

export interface Membership {
  id: string;
  tenant_id: string;
  user_id: string;
  role: MembershipRole;
  active: boolean;
  created_at: string;
}

export interface WorkspaceConfig {
  tenant_id: string;
  schema_version: number;
  theme_tokens: Record<string, unknown>;
  department_config: Record<string, unknown>;
  updated_at: string;
}

export interface Workflow {
  id: string;
  tenant_id: string;
  template_key?: string;
  title: string;
  slug: string;
  state: WorkflowState;
  created_at: string;
}

export interface WorkflowVersion {
  id: string;
  workflow_id: string;
  tenant_id: string;
  version: number;
  definition: Record<string, unknown>;
  policy_version: number;
  created_at: string;
}

export interface Run {
  id: string;
  tenant_id: string;
  workflow_id: string;
  workflow_version_id?: string;
  status: RunState;
  input_ref?: string;
  output_ref?: string;
  created_at: string;
  completed_at?: string;
}

export interface RunEvent {
  id: string;
  tenant_id: string;
  run_id: string;
  sequence: number;
  event_type: string;
  source_role?: string;
  target_role?: string;
  public_summary: string;
  occurred_at: string;
}

export interface Approval {
  id: string;
  tenant_id: string;
  run_id: string;
  action_type: string;
  payload_hash: string;
  title: string;
  explanation: string;
  proposed_action: string;
  disposition: ApprovalDisposition;
  decided_by?: string;
  decided_at?: string;
  expires_at: string;
  created_at: string;
}

export interface WorkUnit {
  id: string;
  tenant_id: string;
  run_id?: string;
  service_key: string;
  business_reference: string;
  status: string;
  created_at: string;
}

export interface CostRecord {
  id: string;
  tenant_id: string;
  run_id?: string;
  provider: string;
  micro_usd_amount: number;
  price_version: string;
  created_at: string;
}
