import { Inquiry, StoredInquiry } from './types';

export class InquiryStore {
  private inquiries: Map<string, StoredInquiry> = new Map();
  private idempotencyIndex: Map<string, string> = new Map(); // idempotencyKey -> reference

  save(inquiry: Inquiry, ipHash: string): { reference: string; isDuplicate: boolean } {
    // 1. Check idempotency key for double-submit protection
    if (inquiry.idempotencyKey && this.idempotencyIndex.has(inquiry.idempotencyKey)) {
      const existingRef = this.idempotencyIndex.get(inquiry.idempotencyKey)!;
      return { reference: existingRef, isDuplicate: true };
    }

    // 2. Generate unique reference code
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const reference = `RELAY-2026-${randomHex}`;
    const id = `inq_${Date.now()}_${randomHex}`;

    const record: StoredInquiry = {
      id,
      reference,
      name: inquiry.name,
      email: inquiry.email,
      company: inquiry.company,
      service: inquiry.service,
      message: inquiry.message,
      consent: inquiry.consent,
      idempotencyKey: inquiry.idempotencyKey,
      submittedAt: new Date().toISOString(),
      ipHash,
      status: 'new',
    };

    this.inquiries.set(reference, record);

    if (inquiry.idempotencyKey) {
      this.idempotencyIndex.set(inquiry.idempotencyKey, reference);
    }

    return { reference, isDuplicate: false };
  }

  get(reference: string): StoredInquiry | undefined {
    return this.inquiries.get(reference);
  }

  getAll(): StoredInquiry[] {
    return Array.from(this.inquiries.values());
  }

  clear(): void {
    this.inquiries.clear();
    this.idempotencyIndex.clear();
  }
}

export const globalInquiryStore = new InquiryStore();
