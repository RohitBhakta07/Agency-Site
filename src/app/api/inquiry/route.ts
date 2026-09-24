import { NextRequest, NextResponse } from 'next/server';
import { validateInquiryPayload } from '@/features/inquiry/validator';
import { globalRateLimiter } from '@/features/inquiry/rate-limiter';
import { globalInquiryStore } from '@/features/inquiry/storage';

export async function POST(request: NextRequest) {
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  try {
    // 1. IP extraction & Rate limiting
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

    const rateLimit = globalRateLimiter.isAllowed(ip);
    if (!rateLimit.allowed) {
      console.warn(`[Inquiry Security] event=${eventId} action=rate_limit_exceeded ip_hash=${ip.substring(0, 4)}***`);
      return NextResponse.json(
        {
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait a moment before trying again.',
        },
        { status: 429 }
      );
    }

    // 2. Read raw text to check size (16KB max)
    const rawText = await request.text();
    const byteLength = Buffer.byteLength(rawText, 'utf8');

    if (byteLength > 16384) {
      console.warn(`[Inquiry Security] event=${eventId} action=payload_too_large bytes=${byteLength}`);
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID',
          message: 'Request payload exceeds maximum allowed size of 16KB.',
        },
        { status: 413 }
      );
    }

    // 3. Safe JSON parsing
    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID',
          message: 'Malformed JSON payload.',
        },
        { status: 400 }
      );
    }

    // 4. Schema validation & sanitization
    const validation = validateInquiryPayload(parsedBody, byteLength);
    if (!validation.isValid || !validation.sanitizedData) {
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID',
          message: 'Please correct the highlighted form errors.',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    // 5. Durable storage & Idempotency check
    const saveResult = globalInquiryStore.save(validation.sanitizedData, ip);

    // 6. Safe telemetry logging (no PII or message content)
    console.info(
      `[Inquiry Success] event=${eventId} ref=${saveResult.reference} service=${validation.sanitizedData.service} duplicate=${saveResult.isDuplicate}`
    );

    return NextResponse.json(
      {
        ok: true,
        reference: saveResult.reference,
        message: 'Your inquiry has been received. Our team will review your workflow requirements within 1 business day.',
      },
      { status: 200 }
    );
  } catch (error) {
    const errorClass = error instanceof Error ? error.constructor.name : 'UnknownError';
    console.error(`[Inquiry Error] event=${eventId} error_class=${errorClass}`);
    return NextResponse.json(
      {
        ok: false,
        code: 'UNAVAILABLE',
        message: 'Our submission system is temporarily unavailable. Please email us directly at hello@relaystudio.agency.',
      },
      { status: 500 }
    );
  }
}
