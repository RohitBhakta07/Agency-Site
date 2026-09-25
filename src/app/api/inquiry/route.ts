import { NextRequest, NextResponse } from 'next/server';
import { validateInquiryPayload } from '@/features/inquiry/validator';
import { globalRateLimiter } from '@/features/inquiry/rate-limiter';
import { globalInquiryStore } from '@/features/inquiry/storage';
import { hashIp } from '@/lib/crypto';

const MAX_PAYLOAD_BYTES = 16384; // 16KB

/**
 * Safely reads the request body stream with a strict byte limit
 * without buffering unbounded input into memory.
 */
async function readBoundedBody(
  request: NextRequest,
  maxBytes: number
): Promise<{ text: string; byteLength: number; error?: 'PAYLOAD_TOO_LARGE' | 'STREAM_ERROR' }> {
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength, 10) > maxBytes) {
    return { text: '', byteLength: parseInt(contentLength, 10), error: 'PAYLOAD_TOO_LARGE' };
  }

  if (!request.body) {
    return { text: '', byteLength: 0 };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel();
          return { text: '', byteLength: totalBytes, error: 'PAYLOAD_TOO_LARGE' };
        }
        chunks.push(value);
      }
    }
  } catch {
    return { text: '', byteLength: totalBytes, error: 'STREAM_ERROR' };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return {
    text: new TextDecoder('utf-8').decode(combined),
    byteLength: totalBytes,
  };
}

export async function POST(request: NextRequest) {
  const eventId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  try {
    // 1. IP extraction & Salted Hashing
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';
    const ipHash = hashIp(ip);

    // Rate limit check
    const rateLimit = globalRateLimiter.isAllowed(ip);
    if (!rateLimit.allowed) {
      console.warn(`[Inquiry Security] event=${eventId} action=rate_limit_exceeded ip_hash=${ipHash.substring(0, 8)}...`);
      return NextResponse.json(
        {
          ok: false,
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait a moment before trying again.',
        },
        { status: 429 }
      );
    }

    // 2. Safe bounded stream reading (16KB max)
    const streamResult = await readBoundedBody(request, MAX_PAYLOAD_BYTES);

    if (streamResult.error === 'PAYLOAD_TOO_LARGE') {
      console.warn(`[Inquiry Security] event=${eventId} action=payload_too_large bytes=${streamResult.byteLength}`);
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID',
          message: 'Request payload exceeds maximum allowed size of 16KB.',
        },
        { status: 413 }
      );
    }

    if (streamResult.error === 'STREAM_ERROR') {
      return NextResponse.json(
        {
          ok: false,
          code: 'INVALID',
          message: 'Error reading request stream.',
        },
        { status: 400 }
      );
    }

    const rawText = streamResult.text;
    const byteLength = streamResult.byteLength;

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

    // 5. Durable storage & Idempotency check with salted hash
    const saveResult = globalInquiryStore.save(validation.sanitizedData, ipHash);

    // Asynchronous write to Supabase if configured (without blocking response)
    const storedRecord = globalInquiryStore.get(saveResult.reference);
    if (storedRecord && !saveResult.isDuplicate) {
      globalInquiryStore.persistToDatabase(storedRecord).catch(() => {});
    }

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
