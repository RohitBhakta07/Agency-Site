import { CouncilState, CouncilEvent } from '../types';
import { hashPayload } from '@/lib/crypto';

export function runOnboardingSpecialist(state: CouncilState): Partial<CouncilState> {
  const now = new Date().toISOString();
  const input = state.input;
  const clientName = (input.clientName as string) || (input.company as string) || 'New Enterprise Client';
  const plan = (input.plan as string) || (input.servicePackage as string) || 'Custom Pilot ($1,500)';

  const proposedProjectBoard = {
    title: `Kickoff: ${clientName} Automation Deployment`,
    milestones: [
      { id: 'm1', name: 'Security Audit & API Credential Exchange', dueDays: 2 },
      { id: 'm2', name: 'Webhook Configuration & Deduplication Testing', dueDays: 5 },
      { id: 'm3', name: 'Human-in-the-Loop Approval Boundary Verification', dueDays: 8 },
      { id: 'm4', name: 'End-to-End Production Go-Live Walkthrough', dueDays: 14 },
    ],
    invitationDraft: `Hi ${clientName} Team,\n\nCongratulations on launching your automation pilot with Relay Studio! We have provisioned your dedicated project board and drafted your kickoff calendar invitation.\n\nPlease confirm if this Thursday at 2:00 PM EST works for your kickoff call.`,
  };

  const payloadHash = hashPayload(proposedProjectBoard);
  const nextSeq = state.events.length + 1;

  const event: CouncilEvent = {
    sequence: nextSeq,
    occurredAt: now,
    sourceRole: 'onboarding_specialist',
    targetRole: 'supervisor',
    eventType: 'analysis.completed',
    summary: `Project board template and kickoff milestone schedule compiled for ${clientName} (${plan}).`,
    details: { clientName, plan },
  };

  return {
    status: 'waiting_approval',
    requiresApproval: true,
    hasPolicyException: false,
    specialistDraft: {
      title: `Approve Client Kickoff & Board Deployment for ${clientName}`,
      body: proposedProjectBoard.invitationDraft,
      proposedDestination: 'Asana / ClickUp Board & Google Calendar',
      payload: proposedProjectBoard,
      payloadHash,
    },
    events: [...state.events, event],
    costMicroUsd: state.costMicroUsd + 3100,
  };
}
