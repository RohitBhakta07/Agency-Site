export type WorkflowStepStatus =
  | 'received'
  | 'validated'
  | 'draft_ready'
  | 'approval_required'
  | 'completed_demo'
  | 'exception';

export interface WorkflowStep {
  id: string;
  name: string;
  status: WorkflowStepStatus;
  description: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

export interface ScenarioFixture {
  id: string;
  serviceId: 'leads' | 'support' | 'onboarding';
  serviceName: string;
  badge: string;
  triggerEvent: string;
  mockInput: {
    source: string;
    sender: string;
    subject: string;
    payloadText: string;
    metadata: Record<string, string>;
  };
  steps: WorkflowStep[];
  approvalMessage: {
    title: string;
    explanation: string;
    proposedAction: string;
    humanRole: string;
  };
  finalOutput: {
    destination: string;
    previewTitle: string;
    previewContent: string;
    statusBadge: string;
  };
  hasExceptionExample?: boolean;
  exceptionNotice?: string;
}
