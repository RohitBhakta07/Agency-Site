import { NextRequest, NextResponse } from 'next/server';
import { globalWorkerQueue } from '@/features/automation/queue';

export async function GET() {
  try {
    const items = globalWorkerQueue.getDLQItems();
    return NextResponse.json({
      ok: true,
      dlqCount: items.length,
      items,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Failed to retrieve DLQ' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const taskId = body.taskId as string;

    if (!taskId) {
      return NextResponse.json({ ok: false, error: 'taskId parameter required.' }, { status: 400 });
    }

    const retried = globalWorkerQueue.retryDLQItem(taskId);
    if (!retried) {
      return NextResponse.json(
        { ok: false, error: `Task ${taskId} not found in DLQ or could not be retried.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: `Task ${taskId} successfully requeued for execution.`,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Error retrying DLQ task' },
      { status: 500 }
    );
  }
}
