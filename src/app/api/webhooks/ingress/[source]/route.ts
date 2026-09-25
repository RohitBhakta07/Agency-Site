import { NextRequest, NextResponse } from 'next/server';
import { WebhookVerifier } from '@/features/automation/webhook-verifier';
import { globalDeduplicator } from '@/features/automation/deduplicator';
import { globalWorkerQueue } from '@/features/automation/queue';
import { startCouncilRun } from '@/features/agents/runner';
import { WebhookSource } from '@/features/automation/types';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ source: string }> }
) {
  try {
    const { source } = await params;
    const rawBody = await request.text();
    const signature =
      request.headers.get('stripe-signature') ||
      request.headers.get('x-hubspot-signature-v3') ||
      request.headers.get('x-webhook-signature') ||
      undefined;
    const timestamp = request.headers.get('x-webhook-timestamp') || undefined;

    // 1. Signature Verification
    const secret = process.env[`WEBHOOK_SECRET_${source.toUpperCase()}`] || '';
    const verification = WebhookVerifier.verifySignature(
      source as WebhookSource,
      rawBody,
      signature,
      secret,
      timestamp
    );

    if (!verification.valid) {
      return NextResponse.json(
        { ok: false, error: verification.reason || 'Invalid webhook signature.' },
        { status: 401 }
      );
    }

    // 2. Body Parsing
    let parsedBody: Record<string, unknown> = {};
    try {
      parsedBody = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      return NextResponse.json({ ok: false, error: 'Malformed JSON payload.' }, { status: 400 });
    }

    // 3. Idempotency & Deduplication Check
    const idempotencyKey =
      (request.headers.get('x-idempotency-key') as string) ||
      (parsedBody.idempotencyKey as string) ||
      (parsedBody.id as string) ||
      `idem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const dedup = globalDeduplicator.isDuplicate(idempotencyKey, parsedBody);
    if (dedup.conflict) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Idempotency conflict: idempotency key re-used with different payload parameters.',
        },
        { status: 409 }
      );
    }
    if (dedup.duplicate) {
      return NextResponse.json(
        {
          ok: true,
          accepted: true,
          duplicate: true,
          message: 'Webhook duplicate detected. Replay ignored.',
          cachedResult: dedup.existingRecord?.result,
        },
        { status: 200 }
      );
    }

    // 4. Enqueue in Durable Worker Queue
    const tenantId = (parsedBody.tenantId as string) || 'default-tenant';
    const runId = `run_${source}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const queueItem = globalWorkerQueue.enqueue(tenantId, runId, source as WebhookSource, parsedBody);

    // 5. Trigger LangGraph Council Orchestration
    const serviceKey =
      source === 'hubspot' ? 'leads' : source === 'zendesk' ? 'support' : 'leads';

    const councilRun = await startCouncilRun({
      tenantId,
      runId,
      serviceKey,
      rawPayload: parsedBody,
      idempotencyKey,
    });

    globalDeduplicator.record(idempotencyKey, parsedBody, {
      runId,
      status: councilRun.status,
    });

    return NextResponse.json(
      {
        ok: true,
        accepted: true,
        queueTaskId: queueItem.id,
        runId,
        serviceKey,
        status: councilRun.status,
        requiresApproval: councilRun.requiresApproval,
      },
      { status: 202 }
    );
  } catch (error) {
    console.error('[Webhook Ingress API] Error:', error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Internal webhook error.' },
      { status: 500 }
    );
  }
}
