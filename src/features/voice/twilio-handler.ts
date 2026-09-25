import crypto from 'crypto';

export class TwilioHandler {
  /**
   * Validates Twilio cryptographic signature header.
   */
  static validateSignature(
    authToken: string,
    twilioSignature: string | null,
    url: string,
    params: Record<string, string>
  ): boolean {
    if (!authToken || !twilioSignature) {
      // In development / sandbox, allow testing without credentials
      if (process.env.NODE_ENV === 'production') return false;
      return true;
    }

    // Sort params alphabetically by key
    const sortedKeys = Object.keys(params).sort();
    let data = url;
    for (const key of sortedKeys) {
      data += `${key}${params[key]}`;
    }

    const expectedSignature = crypto
      .createHmac('sha1', authToken)
      .update(data, 'utf8')
      .digest('base64');

    return expectedSignature === twilioSignature;
  }

  /**
   * Generates standard Twilio TwiML XML response for speech gather and synthetic voice playback.
   */
  static generateTwiML(options: {
    message: string;
    gatherActionUrl?: string;
    transferNumber?: string;
  }): string {
    const { message, gatherActionUrl, transferNumber } = options;

    if (transferNumber) {
      return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">${escapeXml(message)}</Say>
  <Dial>${escapeXml(transferNumber)}</Dial>
</Response>`;
    }

    if (gatherActionUrl) {
      return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="${escapeXml(gatherActionUrl)}" method="POST" speechTimeout="auto">
    <Say voice="Polly.Joanna-Neural">${escapeXml(message)}</Say>
  </Gather>
  <Say voice="Polly.Joanna-Neural">We did not receive any input. Please call back soon. Goodbye!</Say>
  <Hangup/>
</Response>`;
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">${escapeXml(message)}</Say>
  <Hangup/>
</Response>`;
  }
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
