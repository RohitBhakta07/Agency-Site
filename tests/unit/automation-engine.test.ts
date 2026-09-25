import { describe, it, expect, beforeEach } from 'vitest';
import crypto from 'crypto';
import { WebhookVerifier } from '@/features/automation/webhook-verifier';
import { WebhookDeduplicator } from '@/features/automation/deduplicator';
import { WorkerQueue } from '@/features/automation/queue';
import { N8nBridge } from '@/features/automation/n8n-bridge';
import {
  MockHubSpotConnector,
  MockZendeskConnector,
  MockStripeConnector,
  MockSlackConnector,
} from '@/features/automation/connectors/mock-connectors';

describe('Phase 3: Automation Engine, Webhooks, Queue & Connectors', () => {
  let deduplicator: WebhookDeduplicator;
  let queue: WorkerQueue;
  let n8nBridge: N8nBridge;

  beforeEach(() => {
    deduplicator = new WebhookDeduplicator();
    queue = new WorkerQueue();
    n8nBridge = new N8nBridge();
  });

  describe('Webhook Cryptographic Signature Verification', () => {
    const secret = 'whsec_test_secret_key_1234567890';
    const payload = JSON.stringify({ event: 'charge.succeeded', amount: 5000 });

    it('verifies valid Stripe HMAC-SHA256 signature with current timestamp', () => {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signedPayload = `${timestamp}.${payload}`;
      const sigHex = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');
      const stripeHeader = `t=${timestamp},v1=${sigHex}`;

      const result = WebhookVerifier.verifySignature('stripe', payload, stripeHeader, secret);
      expect(result.valid).toBe(true);
    });

    it('rejects Stripe webhook with expired timestamp (replay attack prevention)', () => {
      // 10 minutes ago
      const expiredTimestamp = (Math.floor(Date.now() / 1000) - 600).toString();
      const signedPayload = `${expiredTimestamp}.${payload}`;
      const sigHex = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');
      const stripeHeader = `t=${expiredTimestamp},v1=${sigHex}`;

      const result = WebhookVerifier.verifySignature('stripe', payload, stripeHeader, secret);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('expired or out of tolerance');
    });

    it('rejects tampered webhook payload where signature does not match', () => {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signedPayload = `${timestamp}.${payload}`;
      const sigHex = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');
      const stripeHeader = `t=${timestamp},v1=${sigHex}`;

      // Tampered payload
      const tamperedPayload = JSON.stringify({ event: 'charge.succeeded', amount: 999999 });

      const result = WebhookVerifier.verifySignature('stripe', tamperedPayload, stripeHeader, secret);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('mismatch');
    });

    it('verifies HubSpot webhook signature', () => {
      const hubspotPayload = JSON.stringify({ contactId: '101', email: 'lead@corp.com' });
      const computed = crypto.createHmac('sha256', secret).update(hubspotPayload, 'utf8').digest('hex');

      const result = WebhookVerifier.verifySignature('hubspot', hubspotPayload, computed, secret);
      expect(result.valid).toBe(true);
    });
  });

  describe('Webhook Deduplication & Replay Prevention', () => {
    it('detects duplicate webhook delivery by idempotency key', () => {
      const key = 'idem_stripe_evt_001';
      const body = { id: 'evt_001', type: 'lead.created' };

      // First delivery: not duplicate
      const firstCheck = deduplicator.isDuplicate(key, body);
      expect(firstCheck.duplicate).toBe(false);

      // Record first delivery
      deduplicator.record(key, body, { runId: 'run-100' });

      // Second delivery: detected as duplicate
      const secondCheck = deduplicator.isDuplicate(key, body);
      expect(secondCheck.duplicate).toBe(true);
      expect(secondCheck.conflict).toBe(false);
      expect(secondCheck.existingRecord?.result?.runId).toBe('run-100');

      // Third delivery with SAME key but DIFFERENT payload: detected as conflict
      const conflictingBody = { id: 'evt_001', type: 'lead.created', amount: 9999 };
      const conflictCheck = deduplicator.isDuplicate(key, conflictingBody);
      expect(conflictCheck.duplicate).toBe(false);
      expect(conflictCheck.conflict).toBe(true);
    });
  });

  describe('Durable Worker Queue & Exponential Backoff Retry Engine', () => {
    it('enqueues task with pending status and initial retry count of 0', () => {
      const item = queue.enqueue('tenant-a', 'run-q-01', 'hubspot', { lead: 'test' });
      expect(item.status).toBe('pending');
      expect(item.retryCount).toBe(0);

      const pending = queue.getPendingItems();
      expect(pending.length).toBe(1);
    });

    it('applies exponential backoff on retry failure and moves to DLQ on max retries', () => {
      const item = queue.enqueue('tenant-a', 'run-q-02', 'zendesk', { ticket: 't-1' });

      // Attempt 1 failure -> Backoff delay applied
      const fail1 = queue.markFailed(item.id, 'API Timeout');
      expect(fail1.status).toBe('pending');
      expect(fail1.nextAttemptInMs).toBe(1000); // 1s backoff

      // Attempt 2 failure -> Increased backoff delay
      const fail2 = queue.markFailed(item.id, 'Rate limit exceeded');
      expect(fail2.status).toBe('pending');
      expect(fail2.nextAttemptInMs).toBe(5000); // 5s backoff

      // Attempt 3 failure -> Reaches maxRetries, transitions to DLQ
      const fail3 = queue.markFailed(item.id, 'Permanent Auth Error');
      expect(fail3.status).toBe('dlq');

      const dlqItems = queue.getDLQItems();
      expect(dlqItems.length).toBe(1);
      expect(dlqItems[0].lastError).toBe('Permanent Auth Error');

      // Operator retries DLQ item
      const retried = queue.retryDLQItem(item.id);
      expect(retried).toBe(true);
      expect(queue.getItem(item.id)?.status).toBe('pending');
    });

    it('marks completed tasks accurately', () => {
      const item = queue.enqueue('tenant-b', 'run-q-03', 'generic', { msg: 'ping' });
      queue.markCompleted(item.id);
      expect(queue.getItem(item.id)?.status).toBe('completed');
    });
  });

  describe('n8n Automation Bridge', () => {
    it('triggers workflow dispatch in simulated mode when external URL is unset', async () => {
      const result = await n8nBridge.triggerN8nWorkflow({
        workflowId: 'n8n-wf-001',
        tenantId: 'tenant-a',
        runId: 'run-n8n-01',
        inputData: { customer: 'Globex' },
      });

      expect(result.dispatched).toBe(true);
      expect(result.mode).toBe('simulated');
      expect(result.executionId).toBeDefined();
    });

    it('handles n8n callback and records execution summary', async () => {
      const callbackResult = await n8nBridge.handleCallback({
        runId: 'run-n8n-01',
        workflowId: 'n8n-wf-001',
        status: 'success',
        executionId: 'exec-9876',
        outputData: { leadScore: 92 },
        executionTimeMs: 245,
      });

      expect(callbackResult.success).toBe(true);
      expect(callbackResult.message).toContain('exec-9876');
    });
  });

  describe('Mock Connectors (Zero-Cost Development Adapters)', () => {
    it('MockHubSpotConnector creates contact with confirmed receipt', async () => {
      const res = await MockHubSpotConnector.createOrUpdateContact({
        email: 'founder@saas.io',
        company: 'SaaS Inc',
        qualificationScore: 'Tier 1',
      });

      expect(res.success).toBe(true);
      expect(res.provider).toBe('hubspot');
      expect(res.receiptId).toMatch(/^HS-/);
      expect(res.data.lifecycleStage).toBe('marketingqualifiedlead');
    });

    it('MockZendeskConnector posts reply with ticket reference', async () => {
      const res = await MockZendeskConnector.postTicketReply({
        ticketId: 'ZD-4412',
        replyText: 'Troubleshooting steps sent to customer.',
      });

      expect(res.success).toBe(true);
      expect(res.provider).toBe('zendesk');
      expect(res.receiptId).toMatch(/^ZD-/);
    });

    it('MockStripeConnector verifies customer subscription status', async () => {
      const res = await MockStripeConnector.verifySubscriptionStatus('cus_test_99');
      expect(res.success).toBe(true);
      expect(res.provider).toBe('stripe');
      expect(res.data.status).toBe('active');
    });

    it('MockSlackConnector delivers channel notification', async () => {
      const res = await MockSlackConnector.sendChannelAlert({
        channel: '#ops-alerts',
        title: 'Action Requires Approval',
        summary: 'Supervisor flagged human boundary exception.',
      });

      expect(res.success).toBe(true);
      expect(res.provider).toBe('slack');
      expect(res.data.delivered).toBe(true);
    });
  });
});
