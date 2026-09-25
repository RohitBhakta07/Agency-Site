export type AgentRole =
  | 'supervisor'
  | 'lead_qualifier'
  | 'support_analyst'
  | 'onboarding_specialist';

export type CouncilStatus =
  | 'queued'
  | 'running'
  | 'waiting_approval'
  | 'waiting_external'
  | 'succeeded'
  | 'failed'
  | 'exception';

export interface AgentTaskInput {
  tenantId: string;
  runId: string;
  serviceKey: 'leads' | 'support' | 'onboarding';
  rawPayload: Record<string, unknown>;
  idempotencyKey: string;
}

export interface CouncilEvent {
  sequence: number;
  occurredAt: string;
  sourceRole: AgentRole;
  targetRole?: AgentRole;
  eventType:
    | 'council.started'
    | 'task.routed'
    | 'analysis.completed'
    | 'policy.violation_flagged'
    | 'approval.requested'
    | 'approval.granted'
    | 'approval.rejected'
    | 'action.dispatched'
    | 'council.completed';
  summary: string;
  details?: Record<string, unknown>;
}

export interface CouncilState {
  tenantId: string;
  runId: string;
  serviceKey: 'leads' | 'support' | 'onboarding';
  input: Record<string, unknown>;
  status: CouncilStatus;
  currentRole: AgentRole;
  specialistDraft?: {
    title: string;
    body: string;
    proposedDestination: string;
    payload: Record<string, unknown>;
    payloadHash: string;
  };
  hasPolicyException: boolean;
  exceptionNotice?: string;
  requiresApproval: boolean;
  approvalDisposition?: 'pending' | 'approved' | 'rejected';
  finalOutput?: {
    success: boolean;
    reference: string;
    message: string;
    data: Record<string, unknown>;
  };
  events: CouncilEvent[];
  costMicroUsd: number;
}

export interface ActionRequest {
  tenantId: string;
  runId: string;
  stepId: string;
  connector: 'hubspot' | 'zendesk' | 'asana' | 'gmail' | 'slack' | 'stripe';
  operation: string;
  payload: Record<string, unknown>;
  payloadHash: string;
  idempotencyKey: string;
}

export interface ActionResult {
  success: boolean;
  status: 'confirmed' | 'rejected' | 'retryable';
  providerReceipt?: string;
  error?: string;
  costMicroUsd: number;
}
