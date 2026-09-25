import { NextRequest, NextResponse } from 'next/server';
import { startCouncilRun, getCouncilRunState } from '@/features/agents/runner';
import { AgentTaskInput } from '@/features/agents/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;
    const body = await request.json().catch(() => ({}));

    const tenantId = (body.tenantId as string) || 'default-tenant';
    const serviceKey = (body.serviceKey as 'leads' | 'support' | 'onboarding') || 'leads';
    const rawPayload = (body.rawPayload as Record<string, unknown>) || body.payload || {};
    const idempotencyKey = (body.idempotencyKey as string) || `idem_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const runId = (body.runId as string) || `run_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const taskInput: AgentTaskInput = {
      tenantId,
      runId,
      serviceKey,
      rawPayload: {
        ...rawPayload,
        workflowId,
      },
      idempotencyKey,
    };

    const runResult = await startCouncilRun(taskInput);

    return NextResponse.json(
      {
        ok: true,
        runId: runResult.runId,
        tenantId: runResult.tenantId,
        serviceKey: runResult.serviceKey,
        status: runResult.status,
        requiresApproval: runResult.requiresApproval,
        hasPolicyException: runResult.hasPolicyException,
        specialistDraft: runResult.specialistDraft,
        events: runResult.events,
        costMicroUsd: runResult.costMicroUsd,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API Workflow Runs] Run execution error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to execute workflow council run',
      },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const runId = searchParams.get('runId');

    if (!runId) {
      return NextResponse.json(
        { ok: false, error: 'runId query parameter required' },
        { status: 400 }
      );
    }

    const state = await getCouncilRunState(runId);
    if (!state) {
      return NextResponse.json(
        { ok: false, error: `Run with ID ${runId} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Error retrieving run' },
      { status: 500 }
    );
  }
}
