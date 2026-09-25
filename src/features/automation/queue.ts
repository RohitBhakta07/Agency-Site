import { QueueItem, QueueItemStatus, WebhookSource } from './types';

export class WorkerQueue {
  private items = new Map<string, QueueItem>();
  private readonly defaultMaxRetries = 3;
  private readonly backoffDelaysMs = [1000, 5000, 25000]; // 1s, 5s, 25s

  /**
   * Enqueues a new webhook or automation task for background execution.
   */
  enqueue<T extends Record<string, unknown>>(
    tenantId: string,
    runId: string,
    source: WebhookSource,
    payload: T
  ): QueueItem<T> {
    const id = `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = Date.now();

    const item: QueueItem<T> = {
      id,
      tenantId,
      runId,
      source,
      payload,
      status: 'pending',
      retryCount: 0,
      maxRetries: this.defaultMaxRetries,
      nextAttemptAt: now,
      createdAt: now,
      updatedAt: now,
    };

    this.items.set(id, item as unknown as QueueItem);
    return item;
  }

  /**
   * Retrieves pending items ready for processing based on nextAttemptAt timestamp.
   */
  getPendingItems(): QueueItem[] {
    const now = Date.now();
    return Array.from(this.items.values()).filter(
      (item) => (item.status === 'pending' || item.status === 'processing') && item.nextAttemptAt <= now
    );
  }

  /**
   * Marks task execution as succeeded.
   */
  markCompleted(id: string): void {
    const item = this.items.get(id);
    if (item) {
      item.status = 'completed';
      item.updatedAt = Date.now();
    }
  }

  /**
   * Handles task failure: computes exponential backoff or routes to DLQ if max retries reached.
   */
  markFailed(id: string, error: string): { status: QueueItemStatus; nextAttemptInMs?: number } {
    const item = this.items.get(id);
    if (!item) return { status: 'failed' };

    item.retryCount += 1;
    item.lastError = error;
    item.updatedAt = Date.now();

    if (item.retryCount >= item.maxRetries) {
      item.status = 'dlq';
      return { status: 'dlq' };
    }

    // Exponential backoff
    const delay = this.backoffDelaysMs[item.retryCount - 1] || 25000;
    item.status = 'pending';
    item.nextAttemptAt = Date.now() + delay;

    return { status: 'pending', nextAttemptInMs: delay };
  }

  /**
   * Retrieves Dead-Letter Queue items for manual inspection or admin retry.
   */
  getDLQItems(): QueueItem[] {
    return Array.from(this.items.values()).filter((item) => item.status === 'dlq');
  }

  /**
   * Resets a DLQ item for re-attempt.
   */
  retryDLQItem(id: string): boolean {
    const item = this.items.get(id);
    if (item && item.status === 'dlq') {
      item.status = 'pending';
      item.retryCount = 0;
      item.nextAttemptAt = Date.now();
      item.updatedAt = Date.now();
      return true;
    }
    return false;
  }

  getItem(id: string): QueueItem | undefined {
    return this.items.get(id);
  }

  clear(): void {
    this.items.clear();
  }
}

export const globalWorkerQueue = new WorkerQueue();
