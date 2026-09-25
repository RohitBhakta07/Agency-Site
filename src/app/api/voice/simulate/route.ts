import { NextRequest, NextResponse } from 'next/server';
import { VoiceAgentEngine } from '@/features/voice/voice-agent';
import { VoiceSimulationInput } from '@/features/voice/types';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as VoiceSimulationInput;

    if (!body.callerMessage) {
      return NextResponse.json(
        { ok: false, error: 'callerMessage parameter is required.' },
        { status: 400 }
      );
    }

    const output = VoiceAgentEngine.processSpeechInput(body);

    return NextResponse.json({
      ok: true,
      ...output,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Simulation error' },
      { status: 500 }
    );
  }
}
