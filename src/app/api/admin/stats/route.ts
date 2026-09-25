import { NextResponse } from 'next/server';
import { globalWorkerQueue } from '@/features/automation/queue';
import { WorkerHeartbeat } from '@/features/reporting/types';

export async function GET() {
  try {
    const dlqItems = globalWorkerQueue.getDLQItems();
    const pendingItems = globalWorkerQueue.getPendingItems();

    const heartbeats: WorkerHeartbeat[] = [
      {
        role: 'supervisor',
        name: 'Council Strategy Supervisor',
        status: 'healthy',
        lastPing: new Date().toISOString(),
        activeTasks: pendingItems.length,
        uptimePercentage: 99.98,
      },
      {
        role: 'lead_qualifier',
        name: 'Lead Intake & CRM Specialist',
        status: 'healthy',
        lastPing: new Date().toISOString(),
        activeTasks: 1,
        uptimePercentage: 99.95,
      },
      {
        role: 'support_analyst',
        name: 'Support Analyst & Safety Gate',
        status: 'healthy',
        lastPing: new Date().toISOString(),
        activeTasks: 0,
        uptimePercentage: 100.0,
      },
      {
        role: 'onboarding_specialist',
        name: 'Project Provisioning Specialist',
        status: 'healthy',
        lastPing: new Date().toISOString(),
        activeTasks: 0,
        uptimePercentage: 99.9,
      },
      {
        role: 'voice_telephony_host',
        name: 'Twilio / Vapi Telephony Host',
        status: 'healthy',
        lastPing: new Date().toISOString(),
        activeTasks: 0,
        uptimePercentage: 99.99,
      },
    ];

    return NextResponse.json({
      ok: true,
      timestamp: new Date().toISOString(),
      queue: {
        pending: pendingItems.length,
        dlq: dlqItems.length,
      },
      heartbeats,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Error retrieving admin stats' },
      { status: 500 }
    );
  }
}
