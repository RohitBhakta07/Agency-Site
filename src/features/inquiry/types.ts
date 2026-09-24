export type ServiceInterest = 'leads' | 'support' | 'onboarding' | 'unsure';

export interface Inquiry {
  name: string; // trimmed, 2–80 characters
  email: string; // syntactically valid, maximum 254 characters
  company: string; // trimmed, 2–120 characters
  service: ServiceInterest;
  message: string; // trimmed, 20–2000 characters; no attachments
  consent: true; // acknowledgement of the actual privacy notice
  idempotencyKey?: string;
  honeypot?: string; // bot trap field
}

export type InquiryResult =
  | {
      ok: true;
      reference: string;
      message: string;
    }
  | {
      ok: false;
      code: 'INVALID' | 'RATE_LIMITED' | 'UNAVAILABLE';
      message: string;
      errors?: Record<string, string>;
    };

export interface StoredInquiry extends Omit<Inquiry, 'honeypot'> {
  id: string;
  reference: string;
  submittedAt: string;
  ipHash: string;
  status: 'new' | 'reviewed' | 'contacted';
}
