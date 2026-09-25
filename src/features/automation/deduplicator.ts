import { hashPayload } from '@/lib/crypto';

interface DedupRecord {
  key: string;
  payloadHash: string;
  processedAt: number;
  result?: Record<string, unknown>;
}

export class WebhookDeduplicator {
  private cache = new Map<string, DedupRecord>();
  private readonly ttlMs: number = 86400000; // 24 hours

  /**
   * Checks if an idempotency key or payload has already been received.
   */
  isDuplicate(
    key: string,
    payload: Record<string, unknown>
  ): { duplicate: boolean; conflict?: boolean; existingRecord?: DedupRecord } {
    const payloadHash = hashPayload(payload);
    const existing = this.cache.get(key);

    if (existing) {
      // Check if expired
      if (Date.now() - existing.processedAt > this.ttlMs) {
        this.cache.delete(key);
        return { duplicate: false, conflict: false };
      }
      const isConflict = existing.payloadHash !== payloadHash;
      return { duplicate: !isConflict, conflict: isConflict, existingRecord: existing };
    }

    return { duplicate: false, conflict: false };
  }

  /**
   * Commits the key and payload to the deduplication registry.
   */
  record(key: string, payload: Record<string, unknown>, result?: Record<string, unknown>): void {
    const payloadHash = hashPayload(payload);
    this.cache.set(key, {
      key,
      payloadHash,
      processedAt: Date.now(),
      result,
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const globalDeduplicator = new WebhookDeduplicator();
