import { globalCouncilGraph } from './council-graph';
import { AgentTaskInput, CouncilState, CouncilEvent } from './types';
import { createAdminClient } from '@/lib/supabase/admin';

// In-memory fallback ledger for test runs and offline development
const runStateRegistry = new Map<string, CouncilState>();

export async function startCouncilRun(input: AgentTaskInput): Promise<CouncilState> {
  const now = new Date().toISOString();
  const threadConfig = { configurable: { thread_id: input.runId } };

  const startEvent: CouncilEvent = {
    sequence: 1,
    occurredAt: now,
    sourceRole: 'supervisor',
    eventType: 'council.started',
    summary: `Council convened for tenant ${input.tenantId} on workflow ${input.serviceKey}.`,
    details: { idempotencyKey: input.idempotencyKey },
  };

  const initialState: CouncilState = {
    tenantId: input.tenantId,
    runId: input.runId,
    serviceKey: input.serviceKey,
    input: input.rawPayload,
    status: 'running',
    currentRole: 'supervisor',
    hasPolicyException: false,
    requiresApproval: false,
    events: [startEvent],
    costMicroUsd: 500, // Initial orchestration fee
  };

  // Run graph up to the first pause point (specialist draft / approval gate)
  const resultState = (await globalCouncilGraph.invoke(initialState, threadConfig)) as unknown as CouncilState;

  // Cache in-memory
  runStateRegistry.set(input.runId, resultState);

  // Sync with Supabase if admin client is available
  try {
    const admin = createAdminClient();
    if (admin) {
      // 1. Record run
      await admin.from('runs').upsert({
        id: resultState.runId,
        tenant_id: resultState.tenantId,
        status: resultState.status,
      });

      // 2. Record events
      for (const ev of resultState.events) {
        await admin.from('run_events').upsert({
          tenant_id: resultState.tenantId,
          run_id: resultState.runId,
          sequence: ev.sequence,
          event_type: ev.eventType,
          source_role: ev.sourceRole,
          target_role: ev.targetRole || null,
          public_summary: ev.summary,
          occurred_at: ev.occurredAt,
        });
      }

      // 3. If approval is required, register approval ticket
      if (resultState.requiresApproval && resultState.specialistDraft) {
        await admin.from('approvals').upsert({
          tenant_id: resultState.tenantId,
          run_id: resultState.runId,
          action_type: `${resultState.serviceKey}.dispatch`,
          payload_hash: resultState.specialistDraft.payloadHash,
          title: resultState.specialistDraft.title,
          explanation: resultState.exceptionNotice || 'Automated draft awaiting operator sign-off before external mutation.',
          proposed_action: resultState.specialistDraft.body,
          disposition: 'pending',
        });
      }
    }
  } catch (err) {
    console.warn('[CouncilRunner] Supabase sync skipped or failed:', err);
  }

  return resultState;
}

export async function resumeCouncilRunWithDecision(
  runId: string,
  decision: 'approved' | 'rejected',
  options?: { decidedBy?: string; notes?: string }
): Promise<CouncilState> {
  const threadConfig = { configurable: { thread_id: runId } };
  const currentState = (await globalCouncilGraph.getState(threadConfig))?.values as unknown as CouncilState | undefined;
  const state = currentState || runStateRegistry.get(runId);

  if (!state) {
    throw new Error(`Council run ${runId} not found in state store.`);
  }

  const now = new Date().toISOString();
  const nextSeq = (state.events?.length || 0) + 1;

  if (decision === 'rejected') {
    const rejectionEvent: CouncilEvent = {
      sequence: nextSeq,
      occurredAt: now,
      sourceRole: 'supervisor',
      eventType: 'approval.rejected',
      summary: `Operator rejected proposed action. Execution halted. Notes: ${options?.notes || 'No notes provided.'}`,
      details: { rejectedBy: options?.decidedBy, notes: options?.notes },
    };

    const finalState: CouncilState = {
      ...state,
      status: 'failed',
      approvalDisposition: 'rejected',
      events: [...(state.events || []), rejectionEvent],
      finalOutput: {
        success: false,
        reference: `REF-${state.runId.substring(0, 6)}`,
        message: `Execution rejected by operator: ${options?.notes || 'Action cancelled.'}`,
        data: { rejected: true, reason: options?.notes },
      },
    };

    runStateRegistry.set(runId, finalState);

    // Sync rejection to Supabase
    try {
      const admin = createAdminClient();
      if (admin) {
        await admin.from('runs').update({ status: 'failed', completed_at: now }).eq('id', runId);
        await admin.from('approvals').update({ disposition: 'rejected', decided_at: now }).eq('run_id', runId);
        await admin.from('run_events').insert({
          tenant_id: state.tenantId,
          run_id: state.runId,
          sequence: nextSeq,
          event_type: 'approval.rejected',
          source_role: 'supervisor',
          public_summary: rejectionEvent.summary,
          occurred_at: now,
        });
      }
    } catch (err) {
      console.warn('[CouncilRunner] Supabase rejection sync error:', err);
    }

    return finalState;
  }

  // Decision === 'approved'
  const approvalEvent: CouncilEvent = {
    sequence: nextSeq,
    occurredAt: now,
    sourceRole: 'supervisor',
    eventType: 'approval.granted',
    summary: `Operator approved execution draft. Dispatching to action gateway.`,
    details: { approvedBy: options?.decidedBy },
  };

  // Determine which specialist node to resume from
  const specialistNode =
    state.serviceKey === 'leads'
      ? 'lead_qualifier_node'
      : state.serviceKey === 'support'
      ? 'support_analyst_node'
      : 'onboarding_specialist_node';

  // Update state in LangGraph to pass the conditional edge
  await globalCouncilGraph.updateState(
    threadConfig,
    {
      approvalDisposition: 'approved',
      events: [...(state.events || []), approvalEvent],
    },
    specialistNode
  );

  // Resume graph execution to trigger action_dispatch_node and complete
  const finalGraphState = (await globalCouncilGraph.invoke(null, threadConfig)) as unknown as CouncilState;
  runStateRegistry.set(runId, finalGraphState);

  // Sync to Supabase
  try {
    const admin = createAdminClient();
    if (admin) {
      await admin.from('runs').update({
        status: finalGraphState.status,
        completed_at: now,
      }).eq('id', runId);

      await admin.from('approvals').update({
        disposition: 'approved',
        decided_at: now,
      }).eq('run_id', runId);

      if (finalGraphState.finalOutput?.success) {
        await admin.from('work_units').insert({
          tenant_id: finalGraphState.tenantId,
          run_id: finalGraphState.runId,
          service_key: finalGraphState.serviceKey,
          business_reference: finalGraphState.finalOutput.reference,
          status: 'completed',
        });

        await admin.from('cost_records').insert({
          tenant_id: finalGraphState.tenantId,
          run_id: finalGraphState.runId,
          provider: 'relay_council',
          micro_usd_amount: finalGraphState.costMicroUsd,
        });
      }
    }
  } catch (err) {
    console.warn('[CouncilRunner] Supabase approval sync error:', err);
  }

  return finalGraphState;
}

export async function getCouncilRunState(runId: string): Promise<CouncilState | null> {
  const threadConfig = { configurable: { thread_id: runId } };
  try {
    const snapshot = await globalCouncilGraph.getState(threadConfig);
    if (snapshot && snapshot.values && Object.keys(snapshot.values).length > 0) {
      return snapshot.values as unknown as CouncilState;
    }
  } catch {
    // If not found in LangGraph checkpointer, fall back to memory registry
  }
  return runStateRegistry.get(runId) || null;
}

export function clearCouncilRegistry(): void {
  runStateRegistry.clear();
}
