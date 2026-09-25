import { NextRequest, NextResponse } from 'next/server';
import { VoiceAgentEngine } from '@/features/voice/voice-agent';
import { TwilioHandler } from '@/features/voice/twilio-handler';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const speechResult = (formData.get('SpeechResult') as string) || '';
    const callerNumber = (formData.get('From') as string) || '+1 (555) 000-0000';

    if (!speechResult) {
      // Initial call greeting
      const twiml = TwilioHandler.generateTwiML({
        message: 'Hello! Thank you for calling The Grand Bistro. How many guests would you like to reserve a table for?',
        gatherActionUrl: '/api/voice/twilio/inbound',
      });
      return new NextResponse(twiml, {
        headers: { 'Content-Type': 'text/xml' },
        status: 200,
      });
    }

    // Process speech through Voice Agent
    const result = VoiceAgentEngine.processSpeechInput({
      callerMessage: speechResult,
      conversationHistory: [{ role: 'caller', text: speechResult }],
    });

    if (result.shouldTransfer) {
      const twiml = TwilioHandler.generateTwiML({
        message: result.agentReply,
        transferNumber: process.env.TWILIO_MANAGER_PHONE || '+18005550199',
      });
      return new NextResponse(twiml, {
        headers: { 'Content-Type': 'text/xml' },
        status: 200,
      });
    }

    // If booking completed or continuing gather
    const twiml = TwilioHandler.generateTwiML({
      message: result.agentReply,
      gatherActionUrl: result.bookingCompleted ? undefined : '/api/voice/twilio/inbound',
    });

    return new NextResponse(twiml, {
      headers: { 'Content-Type': 'text/xml' },
      status: 200,
    });
  } catch (error) {
    console.error('[Twilio Inbound API] Error:', error);
    const fallbackTwiml = TwilioHandler.generateTwiML({
      message: 'We are experiencing high call volumes. Please visit our website to reserve online.',
    });
    return new NextResponse(fallbackTwiml, {
      headers: { 'Content-Type': 'text/xml' },
      status: 200,
    });
  }
}
