export type WebhookSource =
  | 'stripe'
  | 'hubspot'
  | 'zendesk'
  | 'asana'
  | 'n8n'
  | 'generic';

export interface IngressWebhookRequest {
  source: WebhookSource;
  tenantId: string;
  signatureHeader?: string;
  timestampHeader?: string;
  rawBody: string;
  parsedBody: Record<string, unknown>;
  idempotencyKey: string;
}

export interface IngressResult {
  accepted: boolean;
  code: 'OK' | 'DUPLICATE' | 'INVALID_SIGNATURE' | 'MALFORMED' | 'RATE_LIMITED';
  message: string;
  runId?: string;
  idempotencyKey: string;
}

export type QueueItemStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'dlq';

export interface QueueItem<T = Record<string, unknown>> {
  id: string;
  tenantId: string;
  runId: string;
  source: WebhookSource;
  payload: T;
  status: QueueItemStatus;
  retryCount: number;
  maxRetries: number;
  nextAttemptAt: number;
  lastError?: string;
  createdAt: number;
  updatedAt: number;
}

export interface N8nExecutionPayload {
  workflowId: string;
  tenantId: string;
  runId: string;
  inputData: Record<string, unknown>;
  callbackUrl?: string;
}

export interface N8nCallbackPayload {
  runId: string;
  workflowId: string;
  status: 'success' | 'error';
  executionId: string;
  outputData: Record<string, unknown>;
  errorMessage?: string;
  executionTimeMs: number;
}
