import { createAdminClient } from '@/lib/supabase/admin';

export interface OfficeLedgerEvent {
  tenantId: string;
  runId: string;
  sequence: number;
  eventType: string;
  sourceRole: string;
  targetRole?: string;
  publicSummary: string;
  occurredAt: string;
}

export class EventLedger {
  private inMemoryLedger: OfficeLedgerEvent[] = [];

  /**
   * Appends an event to the auditable ledger and syncs to Supabase.
   */
  async appendEvent(event: OfficeLedgerEvent): Promise<void> {
    this.inMemoryLedger.push(event);

    try {
      const admin = createAdminClient();
      if (admin) {
        await admin.from('run_events').insert({
          tenant_id: event.tenantId,
          run_id: event.runId,
          sequence: event.sequence,
          event_type: event.eventType,
          source_role: event.sourceRole,
          target_role: event.targetRole || null,
          public_summary: event.publicSummary,
          occurred_at: event.occurredAt,
        });
      }
    } catch (err) {
      console.warn('[EventLedger] Supabase live ledger append warning:', err);
    }
  }

  /**
   * Retrieves all events for a given run ID.
   */
  getRunEvents(runId: string): OfficeLedgerEvent[] {
    return this.inMemoryLedger.filter((e) => e.runId === runId);
  }

  /**
   * Retrieves the most recent events for a given tenant.
   */
  getTenantEvents(tenantId: string, limit: number = 20): OfficeLedgerEvent[] {
    return this.inMemoryLedger
      .filter((e) => e.tenantId === tenantId)
      .slice(-limit);
  }

  clear(): void {
    this.inMemoryLedger = [];
  }
}

export const globalEventLedger = new EventLedger();
