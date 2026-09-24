import { Inquiry, ServiceInterest } from './types';

const ALLOWED_SERVICES: ServiceInterest[] = ['leads', 'support', 'onboarding', 'unsure'];
const ALLOWED_KEYS = new Set(['name', 'email', 'company', 'service', 'message', 'consent', 'idempotencyKey', 'honeypot']);

// RFC 5322 standard email regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export interface ValidationResult {
  isValid: boolean;
  sanitizedData?: Inquiry;
  errors: Record<string, string>;
}

export function validateInquiryPayload(rawData: unknown, rawBodyLength?: number): ValidationResult {
  const errors: Record<string, string> = {};

  // 1. Payload size protection (max 16KB = 16384 bytes)
  if (rawBodyLength && rawBodyLength > 16384) {
    return {
      isValid: false,
      errors: { _payload: 'Payload exceeds maximum allowed size of 16KB.' },
    };
  }

  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    return {
      isValid: false,
      errors: { _root: 'Request body must be a valid JSON object.' },
    };
  }

  const data = rawData as Record<string, unknown>;

  // 2. Reject unexpected fields
  for (const key of Object.keys(data)) {
    if (!ALLOWED_KEYS.has(key)) {
      errors[key] = `Unexpected field '${key}' is not allowed.`;
    }
  }

  // 3. Honeypot check (hidden field filled only by spam bots)
  if (typeof data.honeypot === 'string' && data.honeypot.trim().length > 0) {
    return {
      isValid: false,
      errors: { _bot: 'Spam submission detected.' },
    };
  }

  // 4. Validate name (2–80 chars)
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) {
    errors.name = 'Full name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.name = 'Name must not exceed 80 characters.';
  }

  // 5. Validate email (max 254 chars, valid pattern)
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (!email) {
    errors.email = 'Work email address is required.';
  } else if (email.length > 254) {
    errors.email = 'Email address exceeds maximum length of 254 characters.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid work email address.';
  }

  // 6. Validate company (2–120 chars)
  const company = typeof data.company === 'string' ? data.company.trim() : '';
  if (!company) {
    errors.company = 'Company name is required.';
  } else if (company.length < 2) {
    errors.company = 'Company name must be at least 2 characters.';
  } else if (company.length > 120) {
    errors.company = 'Company name must not exceed 120 characters.';
  }

  // 7. Validate service
  const service = data.service as ServiceInterest;
  if (!service || !ALLOWED_SERVICES.includes(service)) {
    errors.service = 'Please select a valid service option.';
  }

  // 8. Validate message (20–2000 chars)
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  if (!message) {
    errors.message = 'Please provide details about your workflow bottleneck.';
  } else if (message.length < 20) {
    errors.message = 'Please describe your process in at least 20 characters.';
  } else if (message.length > 2000) {
    errors.message = 'Message must not exceed 2000 characters.';
  }

  // 9. Validate consent (must be strictly true)
  if (data.consent !== true) {
    errors.consent = 'You must acknowledge our privacy notice to submit.';
  }

  const isValid = Object.keys(errors).length === 0;

  if (!isValid) {
    return { isValid: false, errors };
  }

  const sanitizedData: Inquiry = {
    name,
    email,
    company,
    service,
    message,
    consent: true,
    idempotencyKey: typeof data.idempotencyKey === 'string' ? data.idempotencyKey.trim().slice(0, 100) : undefined,
  };

  return { isValid: true, sanitizedData, errors: {} };
}
