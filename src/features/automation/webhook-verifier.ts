import crypto from 'crypto';
import { WebhookSource } from './types';

export class WebhookVerifier {
  /**
   * Verifies the cryptographic HMAC signature of incoming webhooks.
   * Prevents webhook spoofing and replay attacks.
   */
  static verifySignature(
    source: WebhookSource,
    rawBody: string,
    signatureHeader: string | undefined,
    secret: string,
    timestampHeader?: string
  ): { valid: boolean; reason?: string } {
    if (!secret) {
      // In development or when unconfigured, warn but allow in sandbox mode
      if (process.env.NODE_ENV === 'production') {
        return { valid: false, reason: 'Webhook signing secret not configured in production.' };
      }
      return { valid: true };
    }

    if (!signatureHeader) {
      return { valid: false, reason: 'Missing webhook signature header.' };
    }

    try {
      if (source === 'stripe') {
        return this.verifyStripeSignature(rawBody, signatureHeader, secret);
      }

      if (source === 'hubspot') {
        return this.verifyHubspotSignature(rawBody, signatureHeader, secret);
      }

      // Generic HMAC-SHA256 signature check
      return this.verifyGenericHmac(rawBody, signatureHeader, secret, timestampHeader);
    } catch (err) {
      return { valid: false, reason: `Verification error: ${err instanceof Error ? err.message : 'Unknown'}` };
    }
  }

  private static verifyStripeSignature(
    rawBody: string,
    signatureHeader: string,
    secret: string
  ): { valid: boolean; reason?: string } {
    // Stripe format: t=1612345678,v1=signature_hash
    const parts = signatureHeader.split(',');
    let timestamp: string | undefined;
    let expectedSig: string | undefined;

    for (const part of parts) {
      const [key, val] = part.trim().split('=');
      if (key === 't') timestamp = val;
      if (key === 'v1') expectedSig = val;
    }

    if (!timestamp || !expectedSig) {
      return { valid: false, reason: 'Malformed Stripe signature header structure.' };
    }

    // Replay attack prevention: 5-minute (300s) timestamp tolerance
    const nowSeconds = Math.floor(Date.now() / 1000);
    const tsNumber = parseInt(timestamp, 10);
    if (isNaN(tsNumber) || Math.abs(nowSeconds - tsNumber) > 300) {
      return { valid: false, reason: 'Webhook timestamp expired or out of tolerance.' };
    }

    const signedPayload = `${timestamp}.${rawBody}`;
    const computedSig = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');

    const expectedBuf = Buffer.from(expectedSig, 'hex');
    const computedBuf = Buffer.from(computedSig, 'hex');

    if (expectedBuf.length !== computedBuf.length || !crypto.timingSafeEqual(expectedBuf, computedBuf)) {
      return { valid: false, reason: 'Stripe signature mismatch.' };
    }

    return { valid: true };
  }

  private static verifyHubspotSignature(
    rawBody: string,
    signatureHeader: string,
    secret: string
  ): { valid: boolean; reason?: string } {
    const computed = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
    const expectedBuf = Buffer.from(signatureHeader.replace(/^sha256=/, ''), 'hex');
    const computedBuf = Buffer.from(computed, 'hex');

    if (expectedBuf.length !== computedBuf.length || !crypto.timingSafeEqual(expectedBuf, computedBuf)) {
      return { valid: false, reason: 'HubSpot signature mismatch.' };
    }

    return { valid: true };
  }

  private static verifyGenericHmac(
    rawBody: string,
    signatureHeader: string,
    secret: string,
    timestampHeader?: string
  ): { valid: boolean; reason?: string } {
    const payloadToSign = timestampHeader ? `${timestampHeader}.${rawBody}` : rawBody;
    const computed = crypto.createHmac('sha256', secret).update(payloadToSign, 'utf8').digest('hex');

    const cleanSig = signatureHeader.replace(/^sha256=/, '').trim();
    const expectedBuf = Buffer.from(cleanSig, 'hex');
    const computedBuf = Buffer.from(computed, 'hex');

    if (expectedBuf.length !== computedBuf.length || !crypto.timingSafeEqual(expectedBuf, computedBuf)) {
      return { valid: false, reason: 'HMAC signature mismatch.' };
    }

    return { valid: true };
  }
}
