import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createClient as createBrowserClient } from '@/lib/supabase/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { InquiryStore } from '@/features/inquiry/storage';
import type { Inquiry } from '@/features/inquiry/types';

describe('Supabase Client & Auth Helpers', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('createBrowserClient returns null gracefully when env vars are not set', () => {
    const client = createBrowserClient();
    expect(client).toBeNull();
  });

  it('createAdminClient returns null gracefully when service key is missing', () => {
    const admin = createAdminClient();
    expect(admin).toBeNull();
  });

  it('InquiryStore.persistToDatabase returns false gracefully without throwing when unconfigured', async () => {
    const store = new InquiryStore();
    const sampleInquiry: Inquiry = {
      name: 'Sarah Connor',
      email: 'sarah@cyberdyne.org',
      company: 'Resistance Ops',
      service: 'leads',
      message: 'Need automated lead intake from secure inbox.',
      consent: true,
    };

    const saveResult = store.save(sampleInquiry, 'test-hash');
    const record = store.get(saveResult.reference)!;

    const persisted = await store.persistToDatabase(record);
    expect(persisted).toBe(false);
  });
});
