import { CouncilState, CouncilEvent } from '../types';
import { hashPayload } from '@/lib/crypto';

export function runLeadQualifier(state: CouncilState): Partial<CouncilState> {
  const now = new Date().toISOString();
  const input = state.input;
  const company = (input.company as string) || 'Undisclosed Corp';
  const name = (input.name as string) || 'Prospective Client';
  const email = (input.email as string) || 'client@example.com';
  const message = (input.message as string) || '';

  // Rule-based qualification score
  const isHighValue = message.toLowerCase().includes('enterprise') || message.toLowerCase().includes('annual') || message.length > 80;
  const score = isHighValue ? 'Tier 1 (High Priority)' : 'Tier 2 (Standard)';

  const proposedEmailBody = `Hi ${name},\n\nThank you for reaching out regarding our automation systems for ${company}. Based on your inquiry, our Lead Intake & Follow-Up workflow has prioritized your request (${score}).\n\nWould you have 20 minutes this Thursday or Friday for an engineering discovery walk-through?\n\nBest regards,\nRelay Studio Automation Team`;

  const draftPayload = {
    destination: 'HubSpot & Gmail Drafts',
    contact: { name, email, company, qualificationScore: score },
    replySubject: `Relay Studio — Follow-up for ${company}`,
    replyBody: proposedEmailBody,
  };

  const payloadHash = hashPayload(draftPayload);
  const nextSeq = state.events.length + 1;

  const analysisEvent: CouncilEvent = {
    sequence: nextSeq,
    occurredAt: now,
    sourceRole: 'lead_qualifier',
    targetRole: 'supervisor',
    eventType: 'analysis.completed',
    summary: `Lead qualified as ${score}. CRM contact ready and response draft created for approval.`,
    details: { score, contactEmail: email },
  };

  return {
    status: 'waiting_approval',
    requiresApproval: true,
    specialistDraft: {
      title: `Approve Outbound Reply to ${company}`,
      body: proposedEmailBody,
      proposedDestination: 'HubSpot CRM & Gmail Drafts',
      payload: draftPayload,
      payloadHash,
    },
    events: [...state.events, analysisEvent],
    costMicroUsd: state.costMicroUsd + 3500, // ~3,500 micro-USD for LLM drafting
  };
}
