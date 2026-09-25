import { NextRequest, NextResponse } from 'next/server';
import { globalN8nBridge } from '@/features/automation/n8n-bridge';
import { N8nCallbackPayload } from '@/features/automation/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as N8nCallbackPayload;

    if (!body.runId || !body.workflowId) {
      return NextResponse.json(
        { ok: false, error: 'Missing runId or workflowId in callback payload.' },
        { status: 400 }
      );
    }

    const result = await globalN8nBridge.handleCallback(body);

    return NextResponse.json({
      ok: true,
      message: result.message,
    });
  } catch (error) {
    console.error('[n8n Callback API] Error processing callback:', error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Callback processing failure.' },
      { status: 500 }
    );
  }
}
