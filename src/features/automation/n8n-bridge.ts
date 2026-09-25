import { N8nExecutionPayload, N8nCallbackPayload } from './types';
import { resumeCouncilRunWithDecision } from '@/features/agents/runner';
import { createAdminClient } from '@/lib/supabase/admin';

export class N8nBridge {
  private executionRegistry = new Map<string, N8nExecutionPayload>();

  /**
   * Dispatches a workflow task to a self-hosted or cloud n8n instance.
   */
  async triggerN8nWorkflow(payload: N8nExecutionPayload): Promise<{
    dispatched: boolean;
    mode: 'live' | 'simulated';
    executionId: string;
  }> {
    this.executionRegistry.set(payload.runId, payload);
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;

    if (n8nWebhookUrl) {
      try {
        const response = await fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const resJson = await response.json().catch(() => ({}));
          return {
            dispatched: true,
            mode: 'live',
            executionId: (resJson.executionId as string) || `n8n_exec_${Date.now()}`,
          };
        }
      } catch (err) {
        console.warn('[N8nBridge] Live n8n webhook unreachable, falling back to simulated execution:', err);
      }
    }

    // Default simulated mode for local sandbox & test runs
    return {
      dispatched: true,
      mode: 'simulated',
      executionId: `sim_n8n_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
  }

  /**
   * Handles asynchronous webhook callback returned from n8n when execution completes.
   */
  async handleCallback(callback: N8nCallbackPayload): Promise<{ success: boolean; message: string }> {
    const original = this.executionRegistry.get(callback.runId);

    // Sync to Supabase if admin client available
    try {
      const admin = createAdminClient();
      if (admin) {
        await admin.from('run_events').insert({
          tenant_id: original?.tenantId || 'default-tenant',
          run_id: callback.runId,
          sequence: 99,
          event_type: callback.status === 'success' ? 'n8n.execution_completed' : 'n8n.execution_failed',
          source_role: 'supervisor',
          public_summary: `n8n workflow ${callback.workflowId} finished with status: ${callback.status} (${callback.executionTimeMs}ms).`,
          occurred_at: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn('[N8nBridge] Supabase callback event sync warning:', err);
    }

    return {
      success: true,
      message: `n8n execution ${callback.executionId} recorded for run ${callback.runId}.`,
    };
  }

  clear(): void {
    this.executionRegistry.clear();
  }
}

export const globalN8nBridge = new N8nBridge();
