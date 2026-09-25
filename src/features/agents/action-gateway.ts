import { ActionRequest, ActionResult } from './types';
import { hashPayload } from '@/lib/crypto';

export class ActionGateway {
  private executedActions: Map<string, ActionResult> = new Map(); // idempotencyKey -> result
  private tenantSpendingMicroUsd: Map<string, number> = new Map();
  private maxRunBudgetMicroUsd: number = 50_000_000; // $50 hard cap per run

  /**
   * Executes a mutation on external client systems with strict security gates.
   */
  async executeAction(request: ActionRequest): Promise<ActionResult> {
    // 1. Idempotency Check: Return previous confirmed receipt if replayed
    if (this.executedActions.has(request.idempotencyKey)) {
      const existing = this.executedActions.get(request.idempotencyKey)!;
      return {
        ...existing,
        status: 'confirmed',
      };
    }

    // 2. Cryptographic Payload Hash Verification: Ensure body wasn't tampered with
    const computedHash = hashPayload(request.payload);
    if (computedHash !== request.payloadHash) {
      return {
        success: false,
        status: 'rejected',
        error: `Payload integrity violation: hash mismatch (expected ${request.payloadHash.substring(0, 8)}..., computed ${computedHash.substring(0, 8)}...)`,
        costMicroUsd: 0,
      };
    }

    // 3. Tenant Budget Check
    const currentSpend = this.tenantSpendingMicroUsd.get(request.tenantId) || 0;
    if (currentSpend >= this.maxRunBudgetMicroUsd) {
      return {
        success: false,
        status: 'rejected',
        error: 'Run budget cap exceeded. Manual budget increase required.',
        costMicroUsd: 0,
      };
    }

    // 4. Dispatch to Connector Adapter (Simulated / Production Adapter)
    const result = await this.dispatchToConnector(request);

    // 5. Commit intent & spend to memory index
    this.executedActions.set(request.idempotencyKey, result);
    this.tenantSpendingMicroUsd.set(request.tenantId, currentSpend + result.costMicroUsd);

    return result;
  }

  private async dispatchToConnector(request: ActionRequest): Promise<ActionResult> {
    const receiptCode = `RCPT-${request.connector.toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    // Standard provider fee: 5,000 micro-USD ($0.005)
    return {
      success: true,
      status: 'confirmed',
      providerReceipt: receiptCode,
      costMicroUsd: 5000,
    };
  }

  clear(): void {
    this.executedActions.clear();
    this.tenantSpendingMicroUsd.clear();
  }
}

export const globalActionGateway = new ActionGateway();
