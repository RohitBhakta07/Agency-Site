import { describe, it, expect } from 'vitest';
import { validateInquiryPayload } from '@/features/inquiry/validator';

describe('validateInquiryPayload', () => {
  const validBase = {
    name: 'Sarah Chen',
    email: 'sarah.chen@acmestartup.io',
    company: 'Acme Operations Ltd',
    service: 'leads',
    message: 'We are processing approximately 300 inbound partner requests a week manually in HubSpot and need automated lead qualification with human approval.',
    consent: true,
  };

  it('accepts a valid payload within all constraints', () => {
    const result = validateInquiryPayload(validBase);

    expect(result.isValid).toBe(true);
    if (result.isValid && result.sanitizedData) {
      expect(result.sanitizedData.name).toBe('Sarah Chen');
      expect(result.sanitizedData.email).toBe('sarah.chen@acmestartup.io');
      expect(result.sanitizedData.company).toBe('Acme Operations Ltd');
      expect(result.sanitizedData.service).toBe('leads');
      expect(result.sanitizedData.consent).toBe(true);
    }
  });

  it('rejects payload that exceeds 16KB max payload limit', () => {
    const result = validateInquiryPayload(validBase, 17000);

    expect(result.isValid).toBe(false);
    expect(result.errors._payload).toBeDefined();
    expect(result.errors._payload).toContain('exceeds maximum allowed size of 16KB');
  });

  it('rejects invalid or non-object raw data', () => {
    const result = validateInquiryPayload(null);
    expect(result.isValid).toBe(false);
    expect(result.errors._root).toBeDefined();

    const arrayResult = validateInquiryPayload(['not', 'an', 'object']);
    expect(arrayResult.isValid).toBe(false);
    expect(arrayResult.errors._root).toBeDefined();
  });

  it('rejects bot submission when honeypot field is populated', () => {
    const result = validateInquiryPayload({
      ...validBase,
      honeypot: 'spam-bot-value',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors._bot).toBeDefined();
  });

  it('rejects unexpected / unauthorized fields in the payload', () => {
    const result = validateInquiryPayload({
      ...validBase,
      malicious_param: 'injection',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.malicious_param).toBeDefined();
  });

  it('validates email syntax strictly', () => {
    const invalidEmails = [
      'not-an-email',
      '@nodomain.com',
      'user@.com',
      'user@domain..com',
      'spaces in@email.com',
    ];

    for (const badEmail of invalidEmails) {
      const result = validateInquiryPayload({ ...validBase, email: badEmail });
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBeDefined();
    }
  });

  it('enforces string length constraints on name, company, and message', () => {
    // Name too short (< 2)
    let res = validateInquiryPayload({ ...validBase, name: 'A' });
    expect(res.isValid).toBe(false);

    // Name too long (> 80)
    res = validateInquiryPayload({ ...validBase, name: 'A'.repeat(81) });
    expect(res.isValid).toBe(false);

    // Company too short (< 2)
    res = validateInquiryPayload({ ...validBase, company: 'X' });
    expect(res.isValid).toBe(false);

    // Message too short (< 20)
    res = validateInquiryPayload({ ...validBase, message: 'Too short' });
    expect(res.isValid).toBe(false);

    // Message too long (> 2000)
    res = validateInquiryPayload({ ...validBase, message: 'A'.repeat(2001) });
    expect(res.isValid).toBe(false);
  });

  it('requires explicit consent to true', () => {
    const res = validateInquiryPayload({ ...validBase, consent: false });
    expect(res.isValid).toBe(false);
    expect(res.errors.consent).toBeDefined();
  });

  it('rejects unsupported service enum value', () => {
    const res = validateInquiryPayload({ ...validBase, service: 'unsupported-service' });
    expect(res.isValid).toBe(false);
    expect(res.errors.service).toBeDefined();
  });
});
