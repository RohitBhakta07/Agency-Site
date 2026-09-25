import { NextRequest, NextResponse } from 'next/server';
import { resumeCouncilRunWithDecision, getCouncilRunState } from '@/features/agents/runner';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: approvalOrRunId } = await params;
    const body = await request.json().catch(() => ({}));

    const decision = body.decision as 'approved' | 'rejected';
    if (decision !== 'approved' && decision !== 'rejected') {
      return NextResponse.json(
        { ok: false, error: "Decision must be 'approved' or 'rejected'." },
        { status: 400 }
      );
    }

    const runId = (body.runId as string) || approvalOrRunId;
    const existingState = await getCouncilRunState(runId);
    if (!existingState) {
      return NextResponse.json(
        { ok: false, error: `Run ${runId} not found.` },
        { status: 404 }
      );
    }

    // Cryptographic hash validation check if payloadHash provided
    if (body.payloadHash && existingState.specialistDraft) {
      if (body.payloadHash !== existingState.specialistDraft.payloadHash) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Payload hash mismatch. The action draft has changed or has been tampered with.',
          },
          { status: 409 }
        );
      }
    }

    const updatedState = await resumeCouncilRunWithDecision(runId, decision, {
      decidedBy: (body.decidedBy as string) || 'operator',
      notes: body.notes as string | undefined,
    });

    return NextResponse.json({
      ok: true,
      decision,
      status: updatedState.status,
      finalOutput: updatedState.finalOutput,
      events: updatedState.events,
      costMicroUsd: updatedState.costMicroUsd,
    });
  } catch (error) {
    console.error('[API Approvals] Decision error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to process approval decision.',
      },
      { status: 500 }
    );
  }
}
