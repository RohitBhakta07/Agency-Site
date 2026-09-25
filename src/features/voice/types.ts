export type CallSentiment = 'positive' | 'neutral' | 'negative';
export type CallStatus = 'queued' | 'in_progress' | 'completed' | 'transferred' | 'failed';

export interface BookingDetails {
  customerName: string;
  customerPhone: string;
  partySize: number;
  dateTime: string;
  specialRequests?: string;
  confirmationCode: string;
}

export interface CallTranscriptSegment {
  speaker: 'agent' | 'caller' | 'system';
  text: string;
  timestampMs: number;
}

export interface VoiceCallRecord {
  id: string;
  tenantId: string;
  callerNumber: string;
  agentName: string;
  useCase: 'restaurant_reservation' | 'customer_support' | 'lead_qualification';
  status: CallStatus;
  durationSeconds: number;
  sentiment: CallSentiment;
  sentimentScore: number; // 0 to 100
  summary: string;
  transcript: CallTranscriptSegment[];
  booking?: BookingDetails;
  recordingUrl?: string;
  costMicroUsd: number;
  createdAt: string;
}

export interface VoiceSimulationInput {
  callerMessage: string;
  conversationHistory: { role: 'caller' | 'agent'; text: string }[];
  useCase?: 'restaurant_reservation' | 'customer_support';
  bookingDraft?: Partial<BookingDetails>;
}

export interface VoiceSimulationOutput {
  agentReply: string;
  intent: 'greeting' | 'collecting_info' | 'confirming_booking' | 'escalation' | 'closing';
  bookingCompleted: boolean;
  booking?: BookingDetails;
  shouldTransfer: boolean;
  sentiment: CallSentiment;
}
