import { describe, it, expect, beforeEach } from 'vitest';
import crypto from 'crypto';
import { VoiceAgentEngine } from '@/features/voice/voice-agent';
import { TwilioHandler } from '@/features/voice/twilio-handler';
import { VapiHandler } from '@/features/voice/vapi-handler';
import { CallAnalyzer } from '@/features/voice/call-analyzer';

describe('Phase 5: Voice Agents, Telephony Integration & Call Analytics', () => {
  beforeEach(() => {
    CallAnalyzer.clear();
  });

  describe('Voice Conversation Engine & Reservation Dialogue', () => {
    it('greets caller and prompts for party size on initial greeting', () => {
      const res = VoiceAgentEngine.processSpeechInput({
        callerMessage: 'Hi there, good evening',
        conversationHistory: [],
      });

      expect(res.intent).toBe('greeting');
      expect(res.agentReply).toContain('How many guests');
      expect(res.bookingCompleted).toBe(false);
      expect(res.shouldTransfer).toBe(false);
    });

    it('progresses through party size, time, and customer name to finalize booking', () => {
      // Step 1: Provide party size and time
      const step1 = VoiceAgentEngine.processSpeechInput({
        callerMessage: 'Table for 4 people at 8:00 PM please',
        conversationHistory: [{ role: 'agent', text: 'How many guests?' }],
      });

      expect(step1.intent).toBe('collecting_info');
      expect(step1.agentReply).toContain('May I have your name');

      // Step 2: Provide customer name
      const step2 = VoiceAgentEngine.processSpeechInput({
        callerMessage: 'My name is Sarah Connor',
        conversationHistory: [{ role: 'agent', text: 'May I have your name?' }],
        bookingDraft: { partySize: 4, dateTime: '8:00 PM' },
      });

      expect(step2.intent).toBe('confirming_booking');
      expect(step2.bookingCompleted).toBe(true);
      expect(step2.booking?.customerName).toBe('Sarah');
      expect(step2.booking?.partySize).toBe(4);
      expect(step2.booking?.confirmationCode).toMatch(/^BK-/);
      expect(step2.sentiment).toBe('positive');
    });

    it('strictly enforces human escalation boundary when caller demands a manager', () => {
      const res = VoiceAgentEngine.processSpeechInput({
        callerMessage: 'This is ridiculous, I demand to speak with the manager right now!',
        conversationHistory: [],
      });

      expect(res.intent).toBe('escalation');
      expect(res.shouldTransfer).toBe(true);
      expect(res.sentiment).toBe('negative');
      expect(res.agentReply).toContain('transfer you directly to our front desk manager');
    });
  });

  describe('Twilio Telephony & TwiML Generation', () => {
    it('validates Twilio HMAC signature correctly', () => {
      const authToken = 'twilio_auth_secret_xyz123';
      const url = 'https://agency.example.com/api/voice/twilio/inbound';
      const params = { CallSid: 'CA123', From: '+15551234567' };

      // Compute valid signature
      const data = `${url}CallSidCA123From+15551234567`;
      const validSig = crypto.createHmac('sha1', authToken).update(data, 'utf8').digest('base64');

      const isValid = TwilioHandler.validateSignature(authToken, validSig, url, params);
      expect(isValid).toBe(true);

      const isInvalid = TwilioHandler.validateSignature(authToken, 'invalid_sig', url, params);
      expect(isInvalid).toBe(false);
    });

    it('generates speech gather TwiML with neural voice', () => {
      const xml = TwilioHandler.generateTwiML({
        message: 'Welcome to The Grand Bistro. How many guests?',
        gatherActionUrl: '/api/voice/twilio/inbound',
      });

      expect(xml).toContain('<Gather');
      expect(xml).toContain('action="/api/voice/twilio/inbound"');
      expect(xml).toContain('voice="Polly.Joanna-Neural"');
      expect(xml).toContain('Welcome to The Grand Bistro');
    });

    it('generates dial transfer TwiML on human escalation', () => {
      const xml = TwilioHandler.generateTwiML({
        message: 'Transferring to human manager.',
        transferNumber: '+18005550199',
      });

      expect(xml).toContain('<Dial>+18005550199</Dial>');
      expect(xml).not.toContain('<Gather');
    });
  });

  describe('Vapi Voice Assistant Tools & Function Calling', () => {
    it('provides tool schemas including reserve_table and escalate_to_human', () => {
      const config = VapiHandler.getAssistantConfig();
      expect(config.model.tools.length).toBe(2);
      const toolNames = config.model.tools.map((t) => t.function.name);
      expect(toolNames).toContain('reserve_table');
      expect(toolNames).toContain('escalate_to_human');
    });

    it('handles live reserve_table tool execution with confirmation code', () => {
      const result = VapiHandler.handleToolCall({
        id: 'call_123',
        type: 'function',
        function: {
          name: 'reserve_table',
          arguments: { customerName: 'David Lee', partySize: 2, dateTime: '7 PM' },
        },
      });

      expect(result.toolCallId).toBe('call_123');
      expect(result.result.success).toBe(true);
      expect(result.result.confirmationCode).toMatch(/^BK-/);
    });
  });

  describe('Call Analyzer & Sentiment Telemetry', () => {
    it('computes call duration, sentiment score, and telephony micro-USD cost', async () => {
      const record = await CallAnalyzer.recordCompletedCall({
        tenantId: 'tenant-demo',
        callerNumber: '+1 (555) 891-2345',
        durationSeconds: 125, // ~3 minutes rounded up
        transcript: [
          { speaker: 'caller', text: 'Thank you so much, this was great and very quick!', timestampMs: 1000 },
          { speaker: 'agent', text: 'You are very welcome! Have a wonderful evening.', timestampMs: 3000 },
        ],
        bookingDetails: {
          customerName: 'Elena Rostova',
          customerPhone: '+1 (555) 891-2345',
          partySize: 3,
          dateTime: 'Tonight at 9 PM',
          confirmationCode: 'BK-9912',
        },
      });

      expect(record.sentiment).toBe('positive');
      expect(record.sentimentScore).toBeGreaterThanOrEqual(90);
      expect(record.durationSeconds).toBe(125);
      // 3 mins * $0.02 = 60,000 micro-USD
      expect(record.costMicroUsd).toBe(60000);
      expect(record.booking?.confirmationCode).toBe('BK-9912');
    });
  });
});
