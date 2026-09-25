import { StateGraph, START, END, Annotation, MemorySaver } from '@langchain/langgraph';
import { CouncilState, CouncilStatus, AgentRole, CouncilEvent } from './types';
import { runSupervisorPlanning } from './roles/supervisor';
import { runLeadQualifier } from './roles/lead-qualifier';
import { runSupportAnalyst } from './roles/support-analyst';
import { runOnboardingSpecialist } from './roles/onboarding-specialist';
import { globalActionGateway } from './action-gateway';

export const CouncilAnnotation = Annotation.Root({
  tenantId: Annotation<string>(),
  runId: Annotation<string>(),
  serviceKey: Annotation<'leads' | 'support' | 'onboarding'>(),
  input: Annotation<Record<string, unknown>>(),
  status: Annotation<CouncilStatus>(),
  currentRole: Annotation<AgentRole>(),
  specialistDraft: Annotation<{
    title: string;
    body: string;
    proposedDestination: string;
    payload: Record<string, unknown>;
    payloadHash: string;
  } | undefined>(),
  hasPolicyException: Annotation<boolean>(),
  exceptionNotice: Annotation<string | undefined>(),
  requiresApproval: Annotation<boolean>(),
  approvalDisposition: Annotation<'pending' | 'approved' | 'rejected' | undefined>(),
  finalOutput: Annotation<{
    success: boolean;
    reference: string;
    message: string;
    data: Record<string, unknown>;
  } | undefined>(),
  events: Annotation<CouncilEvent[]>({
    reducer: (curr, update) => update,
    default: () => [],
  }),
  costMicroUsd: Annotation<number>({
    reducer: (curr, update) => update,
    default: () => 0,
  }),
});

export function buildCouncilGraph() {
  const workflow = new StateGraph(CouncilAnnotation)
    // 1. Supervisor planning node
    .addNode('supervisor_node', (state) => {
      return runSupervisorPlanning(state as CouncilState);
    })

    // 2. Specialist nodes
    .addNode('lead_qualifier_node', (state) => {
      return runLeadQualifier(state as CouncilState);
    })
    .addNode('support_analyst_node', (state) => {
      return runSupportAnalyst(state as CouncilState);
    })
    .addNode('onboarding_specialist_node', (state) => {
      return runOnboardingSpecialist(state as CouncilState);
    })

    // 3. Action Dispatcher node (executes after approval is granted)
    .addNode('action_dispatch_node', async (state) => {
      const draft = state.specialistDraft;
      const now = new Date().toISOString();
      const nextSeq = state.events.length + 1;

      if (!draft) {
        return {
          status: 'failed',
          finalOutput: {
            success: false,
            reference: `REF-${state.runId.substring(0, 6)}`,
            message: 'No specialist draft found for execution.',
            data: {},
          },
        };
      }

      // Execute via Typed Action Gateway with cryptographic hash validation
      const actionResult = await globalActionGateway.executeAction({
        tenantId: state.tenantId,
        runId: state.runId,
        stepId: `step_${nextSeq}`,
        connector: state.serviceKey === 'leads' ? 'hubspot' : state.serviceKey === 'support' ? 'zendesk' : 'asana',
        operation: 'dispatch_draft',
        payload: draft.payload,
        payloadHash: draft.payloadHash,
        idempotencyKey: `idem_${state.runId}_${nextSeq}`,
      });

      if (!actionResult.success) {
        return {
          status: 'failed',
          finalOutput: {
            success: false,
            reference: `REF-${state.runId.substring(0, 6)}`,
            message: actionResult.error || 'Action Gateway execution failed.',
            data: { error: actionResult.error },
          },
        };
      }

      const dispatchEvent: CouncilEvent = {
        sequence: nextSeq,
        occurredAt: now,
        sourceRole: 'supervisor',
        eventType: 'action.dispatched',
        summary: `Action confirmed by Action Gateway. Provider Receipt: ${actionResult.providerReceipt}`,
        details: { receipt: actionResult.providerReceipt },
      };

      const finalEvent: CouncilEvent = {
        sequence: nextSeq + 1,
        occurredAt: now,
        sourceRole: 'supervisor',
        eventType: 'council.completed',
        summary: `Workflow ${state.serviceKey} successfully executed and recorded to ledger.`,
      };

      return {
        status: 'succeeded',
        events: [...state.events, dispatchEvent, finalEvent],
        costMicroUsd: state.costMicroUsd + actionResult.costMicroUsd,
        finalOutput: {
          success: true,
          reference: actionResult.providerReceipt || `REF-${state.runId.substring(0, 6)}`,
          message: 'Workflow successfully executed and recorded to ledger.',
          data: {
            destination: draft.proposedDestination,
            receipt: actionResult.providerReceipt,
          },
        },
      };
    })

    // Graph Edge Wiring
    .addEdge(START, 'supervisor_node')
    .addConditionalEdges('supervisor_node', (state) => {
      if (state.serviceKey === 'leads') return 'lead_qualifier_node';
      if (state.serviceKey === 'support') return 'support_analyst_node';
      return 'onboarding_specialist_node';
    })
    .addConditionalEdges('lead_qualifier_node', (state) => {
      if (state.requiresApproval && state.approvalDisposition !== 'approved') {
        return END; // Pauses for human approval
      }
      return 'action_dispatch_node';
    })
    .addConditionalEdges('support_analyst_node', (state) => {
      if (state.requiresApproval && state.approvalDisposition !== 'approved') {
        return END; // Pauses for human approval
      }
      return 'action_dispatch_node';
    })
    .addConditionalEdges('onboarding_specialist_node', (state) => {
      if (state.requiresApproval && state.approvalDisposition !== 'approved') {
        return END; // Pauses for human approval
      }
      return 'action_dispatch_node';
    })
    .addEdge('action_dispatch_node', END);

  // Compile graph with persistent memory saver checkpointer
  const checkpointer = new MemorySaver();
  return workflow.compile({ checkpointer });
}

export const globalCouncilGraph = buildCouncilGraph();
