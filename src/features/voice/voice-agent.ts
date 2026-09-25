import {
  VoiceSimulationInput,
  VoiceSimulationOutput,
  BookingDetails,
  CallSentiment,
} from './types';

export class VoiceAgentEngine {
  /**
   * Processes caller speech input and generates real-time agent dialogue response.
   */
  static processSpeechInput(input: VoiceSimulationInput): VoiceSimulationOutput {
    const rawText = input.callerMessage.trim();
    const lower = rawText.toLowerCase();

    // 1. Sentiment Detection
    let sentiment: CallSentiment = 'neutral';
    if (
      lower.includes('great') ||
      lower.includes('awesome') ||
      lower.includes('thank') ||
      lower.includes('perfect') ||
      lower.includes('love')
    ) {
      sentiment = 'positive';
    } else if (
      lower.includes('terrible') ||
      lower.includes('bad') ||
      lower.includes('angry') ||
      lower.includes('horrible') ||
      lower.includes('ridiculous') ||
      lower.includes('hate')
    ) {
      sentiment = 'negative';
    }

    // 2. Human Escalation Boundary
    const isEscalation =
      lower.includes('manager') ||
      lower.includes('human') ||
      lower.includes('speak to a person') ||
      lower.includes('representative') ||
      lower.includes('complaint');

    if (isEscalation) {
      return {
        agentReply:
          'I completely understand. Let me transfer you directly to our front desk manager right now. Please hold for just a moment.',
        intent: 'escalation',
        bookingCompleted: false,
        shouldTransfer: true,
        sentiment: 'negative',
      };
    }

    // 3. Conversation Intent Matching & State Progression
    const history = input.conversationHistory || [];
    const draft: Partial<BookingDetails> = { ...(input.bookingDraft || {}) };

    // Extract party size if mentioned
    const partyMatch = lower.match(/(?:for\s+)?(\d+)\s*(?:people|guests|persons|table\s+for\s+(\d+))/);
    if (partyMatch) {
      draft.partySize = parseInt(partyMatch[1] || partyMatch[2], 10);
    }

    // Extract time if mentioned
    const timeMatch = lower.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm))/);
    if (timeMatch) {
      draft.dateTime = timeMatch[1].toUpperCase();
    }

    // Extract name if provided (e.g. "My name is John" or "Name is Sarah")
    const nameMatch = rawText.match(/(?:name is|i am|this is)\s+([A-Za-z]+)/i);
    if (nameMatch) {
      draft.customerName = nameMatch[1];
    }

    // Stage 1: Greeting
    if (history.length === 0 || lower.includes('hello') || lower.includes('hi')) {
      if (!draft.partySize) {
        return {
          agentReply:
            'Hello! Thank you for calling The Grand Bistro. I can reserve a table for you right away. How many guests will be in your party?',
          intent: 'greeting',
          bookingCompleted: false,
          shouldTransfer: false,
          sentiment,
        };
      }
    }

    // Stage 2: Missing Party Size
    if (!draft.partySize) {
      return {
        agentReply:
          'Certainly! How many guests should I reserve the table for?',
        intent: 'collecting_info',
        bookingCompleted: false,
        shouldTransfer: false,
        sentiment,
      };
    }

    // Stage 3: Missing Date / Time
    if (!draft.dateTime) {
      return {
        agentReply: `Perfect, a party of ${draft.partySize}. What day and time would you like to reserve?`,
        intent: 'collecting_info',
        bookingCompleted: false,
        shouldTransfer: false,
        sentiment,
      };
    }

    // Stage 4: Missing Name
    if (!draft.customerName) {
      return {
        agentReply: `Wonderful, I have availability for ${draft.partySize} guests at ${draft.dateTime}. May I have your name for the reservation?`,
        intent: 'collecting_info',
        bookingCompleted: false,
        shouldTransfer: false,
        sentiment,
      };
    }

    // Stage 5: Final Confirmation
    const confirmationCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullBooking: BookingDetails = {
      customerName: draft.customerName,
      customerPhone: draft.customerPhone || '+1 (555) 234-5678',
      partySize: draft.partySize,
      dateTime: draft.dateTime,
      confirmationCode,
    };

    return {
      agentReply: `All set, ${fullBooking.customerName}! Your table for ${fullBooking.partySize} at ${fullBooking.dateTime} is confirmed. Your confirmation code is ${confirmationCode}. We look forward to seeing you!`,
      intent: 'confirming_booking',
      bookingCompleted: true,
      booking: fullBooking,
      shouldTransfer: false,
      sentiment: 'positive',
    };
  }
}
