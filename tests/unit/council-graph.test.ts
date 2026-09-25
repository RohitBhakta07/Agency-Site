import { describe, it, expect, beforeEach } from 'vitest';
import { startCouncilRun, resumeCouncilRunWithDecision, getCouncilRunState, clearCouncilRegistry } from '@/features/agents/runner';
import { globalActionGateway } from '@/features/agents/action-gateway';
import { hashPayload } from '@/lib/crypto';
import { AgentTaskInput } from '@/features/agents/types';

describe('LangGraph Multi-Agent Council & Hierarchy (Phase 2)', () => {
  beforeEach(() => {
    clearCouncilRegistry();
    globalActionGateway.clear();
  });

  it('Supervisor routes lead intake to Lead Qualifier specialist and creates draft awaiting approval', async () => {
    const input: AgentTaskInput = {
      tenantId: 'tenant-acme',
      runId: 'run-lead-001',
      serviceKey: 'leads',
      rawPayload: {
        name: 'Alice Johnson',
        company: 'Acme Robotics',
        email: 'alice@acmerobotics.com',
        message: 'Looking for an enterprise automation setup for our sales pipeline.',
      },
      idempotencyKey: 'idem-001',
    };

    const result = await startCouncilRun(input);

    expect(result.status).toBe('waiting_approval');
    expect(result.requiresApproval).toBe(true);
    expect(result.currentRole).toBe('lead_qualifier');
    expect(result.specialistDraft).toBeDefined();
    expect(result.specialistDraft?.proposedDestination).toContain('HubSpot');
    expect(result.specialistDraft?.payloadHash).toBeDefined();

    // Verify event trajectory
    const eventTypes = result.events.map((e) => e.eventType);
    expect(eventTypes).toContain('council.started');
    expect(eventTypes).toContain('task.routed');
    expect(eventTypes).toContain('analysis.completed');
  });

  it('Enforces deterministic safety boundary: Support Analyst refuses autonomous refund', async () => {
    const input: AgentTaskInput = {
      tenantId: 'tenant-acme',
      runId: 'run-support-refund-002',
      serviceKey: 'support',
      rawPayload: {
        email: 'angry_user@domain.com',
        message: 'I demand an immediate refund and money back for my last subscription charge!',
      },
      idempotencyKey: 'idem-002',
    };

    const result = await startCouncilRun(input);

    expect(result.status).toBe('waiting_approval');
    expect(result.hasPolicyException).toBe(true);
    expect(result.requiresApproval).toBe(true);
    expect(result.exceptionNotice).toContain('refused autonomous refund processing');

    const violationEvent = result.events.find((e) => e.eventType === 'policy.violation_flagged');
    expect(violationEvent).toBeDefined();
    expect(violationEvent?.summary).toContain('Deterministic policy boundary');
  });

  it('Supervisor routes onboarding task to Onboarding Specialist with milestone schedule', async () => {
    const input: AgentTaskInput = {
      tenantId: 'tenant-acme',
      runId: 'run-onboarding-003',
      serviceKey: 'onboarding',
      rawPayload: {
        clientName: 'Nova Health Systems',
        plan: 'Growth Workflow Pack',
      },
      idempotencyKey: 'idem-003',
    };

    const result = await startCouncilRun(input);

    expect(result.status).toBe('waiting_approval');
    expect(result.currentRole).toBe('onboarding_specialist');
    expect(result.specialistDraft?.proposedDestination).toContain('Asana');
  });

  it('Resumes execution when operator approves: dispatches to Action Gateway with provider receipt', async () => {
    const input: AgentTaskInput = {
      tenantId: 'tenant-acme',
      runId: 'run-approval-flow-004',
      serviceKey: 'leads',
      rawPayload: {
        name: 'David Miller',
        company: 'Fintech Solutions',
        email: 'david@fintech.co',
        message: 'Need automated lead qualification.',
      },
      idempotencyKey: 'idem-004',
    };

    // 1. Initial run pauses at approval
    const initialRun = await startCouncilRun(input);
    expect(initialRun.status).toBe('waiting_approval');

    // 2. Operator grants approval
    const resumedRun = await resumeCouncilRunWithDecision('run-approval-flow-004', 'approved', {
      decidedBy: 'ops-lead-uuid',
    });

    expect(resumedRun.status).toBe('succeeded');
    expect(resumedRun.finalOutput?.success).toBe(true);
    expect(resumedRun.finalOutput?.reference).toMatch(/^RCPT-/);

    // Verify events include approval.granted, action.dispatched, and council.completed
    const eventTypes = resumedRun.events.map((e) => e.eventType);
    expect(eventTypes).toContain('approval.granted');
    expect(eventTypes).toContain('action.dispatched');
    expect(eventTypes).toContain('council.completed');
  });

  it('Halts execution cleanly without downstream actions when operator rejects', async () => {
    const input: AgentTaskInput = {
      tenantId: 'tenant-acme',
      runId: 'run-rejection-flow-005',
      serviceKey: 'support',
      rawPayload: {
        email: 'user@example.com',
        message: 'Please delete account and cancel everything.',
      },
      idempotencyKey: 'idem-005',
    };

    await startCouncilRun(input);

    const rejectedRun = await resumeCouncilRunWithDecision('run-rejection-flow-005', 'rejected', {
      decidedBy: 'security-lead-uuid',
      notes: 'Customer has active enterprise contract. Account deletion prohibited.',
    });

    expect(rejectedRun.status).toBe('failed');
    expect(rejectedRun.finalOutput?.success).toBe(false);
    expect(rejectedRun.finalOutput?.message).toContain('rejected by operator');

    const eventTypes = rejectedRun.events.map((e) => e.eventType);
    expect(eventTypes).toContain('approval.rejected');
    expect(eventTypes).not.toContain('action.dispatched');
  });

  it('Action Gateway validates cryptographic payload hash and prevents tampering', async () => {
    const payload = { recipient: 'target@corp.com', action: 'send_email' };
    const correctHash = hashPayload(payload);

    // 1. Valid hash executes successfully
    const validResult = await globalActionGateway.executeAction({
      tenantId: 't-1',
      runId: 'r-1',
      stepId: 's-1',
      connector: 'gmail',
      operation: 'send_email',
      payload,
      payloadHash: correctHash,
      idempotencyKey: 'idem-gateway-01',
    });

    expect(validResult.success).toBe(true);
    expect(validResult.status).toBe('confirmed');

    // 2. Tampered hash is rejected
    const tamperedResult = await globalActionGateway.executeAction({
      tenantId: 't-1',
      runId: 'r-1',
      stepId: 's-2',
      connector: 'gmail',
      operation: 'send_email',
      payload: { ...payload, recipient: 'attacker@evil.com' }, // tampered payload
      payloadHash: correctHash, // original hash mismatch
      idempotencyKey: 'idem-gateway-02',
    });

    expect(tamperedResult.success).toBe(false);
    expect(tamperedResult.status).toBe('rejected');
    expect(tamperedResult.error).toContain('Payload integrity violation');
  });

  it('Action Gateway enforces idempotency: replayed requests return confirmed receipt', async () => {
    const payload = { ticket: 'T-100', reply: 'Resolving ticket' };
    const hash = hashPayload(payload);

    const firstRun = await globalActionGateway.executeAction({
      tenantId: 't-1',
      runId: 'r-1',
      stepId: 's-1',
      connector: 'zendesk',
      operation: 'reply',
      payload,
      payloadHash: hash,
      idempotencyKey: 'idem-repeat-key',
    });

    const secondRun = await globalActionGateway.executeAction({
      tenantId: 't-1',
      runId: 'r-1',
      stepId: 's-1',
      connector: 'zendesk',
      operation: 'reply',
      payload,
      payloadHash: hash,
      idempotencyKey: 'idem-repeat-key',
    });

    expect(secondRun.providerReceipt).toBe(firstRun.providerReceipt);
    expect(secondRun.status).toBe('confirmed');
  });
});
