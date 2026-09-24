import { describe, it, expect, beforeEach } from 'vitest';
import { InquiryStore } from '@/features/inquiry/storage';
import type { Inquiry } from '@/features/inquiry/types';

describe('InquiryStore', () => {
  let store: InquiryStore;

  const sampleInquiry: Inquiry = {
    name: 'David Kim',
    email: 'david.kim@fintechstartup.co',
    company: 'Fintech Velocity',
    service: 'support',
    message: 'Seeking a triage assistant to categorize customer tickets and draft responses from documentation.',
    consent: true,
  };

  beforeEach(() => {
    store = new InquiryStore();
  });

  it('generates a unique reference starting with RELAY-2026- on save', () => {
    const result = store.save(sampleInquiry, 'hashed-ip-1');

    expect(result.reference).toMatch(/^RELAY-2026-[A-Z0-9]+$/);
    expect(result.isDuplicate).toBe(false);

    const record = store.get(result.reference);
    expect(record).toBeDefined();
    expect(record?.name).toBe('David Kim');
    expect(record?.status).toBe('new');
    expect(record?.submittedAt).toBeDefined();
  });

  it('prevents duplicate processing using idempotency key', () => {
    const key = 'idem-unique-key-xyz';
    const payloadWithKey: Inquiry = { ...sampleInquiry, idempotencyKey: key };

    const firstCall = store.save(payloadWithKey, 'hashed-ip-1');
    const secondCall = store.save(payloadWithKey, 'hashed-ip-1');

    // Should return the exact same reference and mark as duplicate
    expect(secondCall.reference).toBe(firstCall.reference);
    expect(secondCall.isDuplicate).toBe(true);

    // Total records stored should be only 1
    const all = store.getAll();
    expect(all.length).toBe(1);
  });

  it('generates separate records for distinct idempotency keys', () => {
    const rec1 = store.save({ ...sampleInquiry, idempotencyKey: 'key-alpha' }, 'ip-1');
    const rec2 = store.save(
      { ...sampleInquiry, name: 'Alice Walker', email: 'alice@example.com', idempotencyKey: 'key-beta' },
      'ip-2'
    );

    expect(rec1.reference).not.toBe(rec2.reference);
    const all = store.getAll();
    expect(all.length).toBe(2);
  });
});
