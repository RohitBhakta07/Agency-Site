import { CouncilState, CouncilEvent } from '../types';
import { hashPayload } from '@/lib/crypto';

export function runSupportAnalyst(state: CouncilState): Partial<CouncilState> {
  const now = new Date().toISOString();
  const input = state.input;
  const ticketText = ((input.message as string) || (input.ticketBody as string) || '').toLowerCase();
  const sender = (input.email as string) || 'customer@client.com';

  // Strict Policy Check: Zero autonomous refunds or account deletions
  const isRefundRequest = ticketText.includes('refund') || ticketText.includes('money back') || ticketText.includes('dispute');
  const isAccountDeletion = ticketText.includes('delete account') || ticketText.includes('cancel subscription');

  const nextSeq = state.events.length + 1;

  if (isRefundRequest || isAccountDeletion) {
    const exceptionReason = isRefundRequest
      ? 'Deterministic policy boundary: AI agent refused autonomous refund processing. Human manager authorization required.'
      : 'Deterministic policy boundary: AI agent refused autonomous account deletion. Human manager authorization required.';

    const proposedEscalationBody = `Hello,\n\nWe have received your request regarding your account billing. As per our security policies, billing modifications and refund disputes require manual supervisor verification.\n\nA senior team manager has been assigned to your ticket and will follow up within 2 hours.\n\nTicket Reference: #REF-${state.runId.substring(0, 8)}`;

    const draftPayload = {
      exceptionReason,
      assignedManager: 'Support Operations Lead',
      ticketResponse: proposedEscalationBody,
    };

    const payloadHash = hashPayload(draftPayload);

    const policyEvent: CouncilEvent = {
      sequence: nextSeq,
      occurredAt: now,
      sourceRole: 'support_analyst',
      targetRole: 'supervisor',
      eventType: 'policy.violation_flagged',
      summary: exceptionReason,
      details: { sender, policyViolated: isRefundRequest ? 'REFUND_DISALLOWED' : 'DELETION_DISALLOWED' },
    };

    return {
      status: 'waiting_approval',
      hasPolicyException: true,
      exceptionNotice: exceptionReason,
      requiresApproval: true,
      specialistDraft: {
        title: 'Approve Escalation & Exception Disposition',
        body: proposedEscalationBody,
        proposedDestination: 'Zendesk / HelpScout & Slack Escalations',
        payload: draftPayload,
        payloadHash,
      },
      events: [...state.events, policyEvent],
      costMicroUsd: state.costMicroUsd + 2800,
    };
  }

  // Standard Support Triage
  const standardAnswer = `Thank you for contacting support. Based on our documentation, here are the steps to resolve your issue:\n1. Verify your active webhook secret in your dashboard.\n2. Re-trigger the event using our idempotent test runner.\n\nPlease reply if this does not resolve your ticket!`;
  const standardPayload = { destination: 'Zendesk Ticket', reply: standardAnswer };
  const payloadHash = hashPayload(standardPayload);

  const completedEvent: CouncilEvent = {
    sequence: nextSeq,
    occurredAt: now,
    sourceRole: 'support_analyst',
    eventType: 'analysis.completed',
    summary: 'Ticket categorized as Tier-1 configuration question. Knowledge-backed answer drafted.',
    details: { sender },
  };

  return {
    status: 'waiting_approval',
    requiresApproval: true,
    hasPolicyException: false,
    specialistDraft: {
      title: 'Approve Support Ticket Reply',
      body: standardAnswer,
      proposedDestination: 'Zendesk Support Queue',
      payload: standardPayload,
      payloadHash,
    },
    events: [...state.events, completedEvent],
    costMicroUsd: state.costMicroUsd + 2400,
  };
}
