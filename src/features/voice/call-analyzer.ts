import { VoiceCallRecord, CallTranscriptSegment, CallSentiment } from './types';
import { createAdminClient } from '@/lib/supabase/admin';

export class CallAnalyzer {
  private static inMemoryCalls: VoiceCallRecord[] = [];

  /**
   * Analyzes an entire completed call transcript to generate executive summaries,
   * sentiment scores, and record to the database.
   */
  static async recordCompletedCall(data: {
    tenantId: string;
    callerNumber: string;
    durationSeconds: number;
    transcript: CallTranscriptSegment[];
    bookingDetails?: VoiceCallRecord['booking'];
  }): Promise<VoiceCallRecord> {
    const id = `call_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const fullText = data.transcript.map((t) => t.text).join(' ').toLowerCase();

    // Sentiment analysis calculation
    let sentiment: CallSentiment = 'neutral';
    let sentimentScore = 75; // baseline positive-neutral

    if (fullText.includes('great') || fullText.includes('thank') || fullText.includes('perfect')) {
      sentiment = 'positive';
      sentimentScore = 92;
    } else if (fullText.includes('manager') || fullText.includes('angry') || fullText.includes('complaint')) {
      sentiment = 'negative';
      sentimentScore = 34;
    }

    const summary = data.bookingDetails
      ? `Caller successfully booked table for ${data.bookingDetails.partySize} at ${data.bookingDetails.dateTime}. Ref: ${data.bookingDetails.confirmationCode}`
      : 'Inquiry handled by automated agent. Caller standing by.';

    // Telephony cost calculation: $0.02 / min (~20,000 micro-USD per minute)
    const minutes = Math.max(1, Math.ceil(data.durationSeconds / 60));
    const costMicroUsd = minutes * 20_000;

    const record: VoiceCallRecord = {
      id,
      tenantId: data.tenantId,
      callerNumber: data.callerNumber,
      agentName: 'The Grand Bistro AI Host',
      useCase: 'restaurant_reservation',
      status: 'completed',
      durationSeconds: data.durationSeconds,
      sentiment,
      sentimentScore,
      summary,
      transcript: data.transcript,
      booking: data.bookingDetails,
      costMicroUsd,
      createdAt: new Date().toISOString(),
    };

    this.inMemoryCalls.push(record);

    // Sync to Supabase if admin is available
    try {
      const admin = createAdminClient();
      if (admin) {
        await admin.from('cost_records').insert({
          tenant_id: data.tenantId,
          run_id: null,
          provider: 'twilio_voice',
          micro_usd_amount: costMicroUsd,
        });
      }
    } catch (err) {
      console.warn('[CallAnalyzer] Supabase call cost sync warning:', err);
    }

    return record;
  }

  static getRecentCalls(tenantId?: string): VoiceCallRecord[] {
    if (this.inMemoryCalls.length === 0) {
      // Return realistic seed records for demonstration
      return [
        {
          id: 'call_seed_01',
          tenantId: tenantId || 'default-tenant',
          callerNumber: '+1 (555) 782-9012',
          agentName: 'The Grand Bistro AI Host',
          useCase: 'restaurant_reservation',
          status: 'completed',
          durationSeconds: 142,
          sentiment: 'positive',
          sentimentScore: 94,
          summary: 'Party of 4 reserved for Friday 7:30 PM. Ref: BK-4821',
          transcript: [
            { speaker: 'caller', text: 'Hi, I need a table for four this Friday at 7:30.', timestampMs: 1200 },
            { speaker: 'agent', text: 'I have a great table available! May I have your name?', timestampMs: 3400 },
            { speaker: 'caller', text: 'Marcus Vance.', timestampMs: 5100 },
            { speaker: 'agent', text: 'All set Marcus! Confirmation code BK-4821.', timestampMs: 7200 },
          ],
          booking: {
            customerName: 'Marcus Vance',
            customerPhone: '+1 (555) 782-9012',
            partySize: 4,
            dateTime: 'Friday 7:30 PM',
            confirmationCode: 'BK-4821',
          },
          costMicroUsd: 60000,
          createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
        {
          id: 'call_seed_02',
          tenantId: tenantId || 'default-tenant',
          callerNumber: '+1 (555) 309-8812',
          agentName: 'The Grand Bistro AI Host',
          useCase: 'restaurant_reservation',
          status: 'transferred',
          durationSeconds: 68,
          sentiment: 'negative',
          sentimentScore: 38,
          summary: 'Caller requested live manager to discuss catering package for 50 people.',
          transcript: [
            { speaker: 'caller', text: 'Can I speak to the manager about a private buyout?', timestampMs: 1000 },
            { speaker: 'agent', text: 'Transferring you directly to our front desk manager.', timestampMs: 2500 },
          ],
          costMicroUsd: 30000,
          createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        },
      ];
    }
    return this.inMemoryCalls;
  }

  static clear(): void {
    this.inMemoryCalls = [];
  }
}
