import { CouncilState, CouncilEvent } from '../types';

export function runSupervisorPlanning(state: CouncilState): Partial<CouncilState> {
  const now = new Date().toISOString();
  const nextSeq = state.events.length + 1;

  // Determine target specialist from serviceKey
  let targetRole: CouncilState['currentRole'] = 'lead_qualifier';
  if (state.serviceKey === 'support') targetRole = 'support_analyst';
  if (state.serviceKey === 'onboarding') targetRole = 'onboarding_specialist';

  const routingEvent: CouncilEvent = {
    sequence: nextSeq,
    occurredAt: now,
    sourceRole: 'supervisor',
    targetRole,
    eventType: 'task.routed',
    summary: `Supervisor evaluated ${state.serviceKey} request and delegated execution to ${targetRole}.`,
    details: { service: state.serviceKey, runId: state.runId },
  };

  return {
    status: 'running',
    currentRole: targetRole,
    events: [...state.events, routingEvent],
    // Charge micro-USD for supervisor routing token overhead (~1,000 tokens = $0.001 = 1,000 micro-USD)
    costMicroUsd: state.costMicroUsd + 1000,
  };
}
