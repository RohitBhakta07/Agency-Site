'use client';

import React, { useState } from 'react';
import {
  PhoneCall,
  Mic,
  Volume2,
  Calendar,
  CheckCircle,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  User,
  ShieldAlert,
  Send,
} from 'lucide-react';
import { CallAnalyzer } from '@/features/voice/call-analyzer';
import { VoiceCallRecord, VoiceSimulationOutput } from '@/features/voice/types';

export default function WorkspaceVoicePage() {
  const [calls, setCalls] = useState<VoiceCallRecord[]>(() => CallAnalyzer.getRecentCalls());
  const [callerInput, setCallerInput] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [expandedCallId, setExpandedCallId] = useState<string | null>(null);

  // Simulation chat state
  const [chatHistory, setChatHistory] = useState<
    { role: 'caller' | 'agent'; text: string; sentiment?: string }[]
  >([
    {
      role: 'agent',
      text: 'Hello! Thank you for calling The Grand Bistro. I can reserve a table for you right away. How many guests will be in your party?',
    },
  ]);
  const [currentBooking, setCurrentBooking] = useState<{
    partySize?: number;
    dateTime?: string;
    customerName?: string;
    confirmationCode?: string;
  }>({});

  const handleSimulateSpeech = async (textToSend?: string) => {
    const text = textToSend || callerInput;
    if (!text.trim()) return;

    setIsSimulating(true);
    const newHistory = [...chatHistory, { role: 'caller' as const, text }];
    setChatHistory(newHistory);
    setCallerInput('');

    try {
      const response = await fetch('/api/voice/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callerMessage: text,
          conversationHistory: newHistory,
          bookingDraft: currentBooking,
        }),
      });

      const data = (await response.json()) as { ok: boolean } & VoiceSimulationOutput;

      if (data.ok) {
        setChatHistory((prev) => [
          ...prev,
          { role: 'agent', text: data.agentReply, sentiment: data.sentiment },
        ]);

        if (data.booking) {
          setCurrentBooking(data.booking);

          // Add newly completed call to the top of call logs
          const newRecord: VoiceCallRecord = {
            id: `call_${Date.now()}`,
            tenantId: 'demo',
            callerNumber: '+1 (555) 412-8821',
            agentName: 'The Grand Bistro AI Host',
            useCase: 'restaurant_reservation',
            status: 'completed',
            durationSeconds: 105,
            sentiment: data.sentiment,
            sentimentScore: 92,
            summary: `Interactive simulation: Table for ${data.booking.partySize} booked for ${data.booking.customerName}. Ref: ${data.booking.confirmationCode}`,
            transcript: newHistory.map((h, i) => ({
              speaker: h.role,
              text: h.text,
              timestampMs: i * 2000,
            })),
            booking: data.booking,
            costMicroUsd: 40000,
            createdAt: new Date().toISOString(),
          };
          setCalls((prev) => [newRecord, ...prev]);
        }
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="workspace-subpage">
      {/* Header */}
      <div className="subpage-header">
        <div>
          <h2>Voice AI Telephony & Reservation Agent</h2>
          <p>Autonomous inbound call answering, table bookings, and human escalation guardrails</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-semibold text-slate-300">Twilio & Vapi Telephony Ready</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="metrics-strip">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Calls Answered Today</span>
            <PhoneCall size={16} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div className="metric-value">214</div>
          <div className="metric-footer">100% zero missed calls</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Autonomous Bookings</span>
            <Calendar size={16} style={{ color: '#10b981' }} />
          </div>
          <div className="metric-value">182</div>
          <div className="metric-footer">85.0% conversation conversion</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Average Call Time</span>
            <Clock size={16} style={{ color: '#6366f1' }} />
          </div>
          <div className="metric-value">1m 42s</div>
          <div className="metric-footer">~6x faster than human receptionist</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-label">Caller Sentiment</span>
            <Sparkles size={16} style={{ color: '#f59e0b' }} />
          </div>
          <div className="metric-value">94.2%</div>
          <div className="metric-footer">High satisfaction score</div>
        </div>
      </div>

      {/* Interactive In-Browser Voice Simulator */}
      <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Volume2 size={16} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Live Voice Agent Sandbox</h3>
              <p className="text-xs text-slate-400">
                Test speaking or typing to the restaurant reservation voice agent
              </p>
            </div>
          </div>

          {currentBooking.confirmationCode && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30">
              <CheckCircle size={14} className="text-emerald-400" />
              <span className="text-xs font-mono text-emerald-300 font-semibold">
                Booking Confirmed: {currentBooking.confirmationCode}
              </span>
            </div>
          )}
        </div>

        {/* Conversation Stream */}
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 mb-4">
          {chatHistory.map((item, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${item.role === 'caller' ? 'justify-end' : ''}`}
            >
              {item.role === 'agent' && (
                <div className="w-7 h-7 rounded-full bg-sky-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  AI
                </div>
              )}
              <div
                className={`max-w-[78%] rounded-xl px-4 py-2.5 text-xs leading-relaxed ${
                  item.role === 'caller'
                    ? 'bg-sky-600 text-white rounded-br-none'
                    : 'bg-slate-800/80 text-slate-200 border border-slate-700/60 rounded-bl-none'
                }`}
              >
                {item.text}
              </div>
              {item.role === 'caller' && (
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  <User size={13} />
                </div>
              )}
            </div>
          ))}
          {isSimulating && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic">
              <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping"></span>
              <span>Voice Agent synthesizing response...</span>
            </div>
          )}
        </div>

        {/* Quick Test Prompt Chips */}
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-[11px] text-slate-500 self-center">Quick Test Prompts:</span>
          <button
            type="button"
            onClick={() => handleSimulateSpeech('Table for 4 tomorrow at 7:30 PM')}
            className="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700 text-slate-300 hover:border-slate-500"
          >
            "Table for 4 at 7:30 PM"
          </button>
          <button
            type="button"
            onClick={() => handleSimulateSpeech('My name is Marcus Vance')}
            className="text-[11px] px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700 text-slate-300 hover:border-slate-500"
          >
            "My name is Marcus Vance"
          </button>
          <button
            type="button"
            onClick={() => handleSimulateSpeech('I want to speak with the manager right now')}
            className="text-[11px] px-2.5 py-1 rounded bg-amber-950/40 border border-amber-600/40 text-amber-300 hover:border-amber-400"
          >
            "I want to speak with the manager" (Escalation)
          </button>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSimulateSpeech();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={callerInput}
            onChange={(e) => setCallerInput(e.target.value)}
            placeholder="Type caller speech sentence (e.g. 'Can I reserve for 2 people tonight?')..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={!callerInput.trim() || isSimulating}
            className="btn btn-primary btn-sm flex items-center gap-1 text-xs"
          >
            <Send size={13} />
            <span>Send Speech</span>
          </button>
        </form>
      </div>

      {/* Telephony Call History Ledger Table */}
      <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">Live Inbound Call Records</h3>
            <p className="text-xs text-slate-400">
              Synced with Twilio / Vapi telephony stream with sentiment scoring
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {calls.length} Recorded Calls
          </span>
        </div>

        <div className="space-y-3">
          {calls.map((call) => (
            <div
              key={call.id}
              className="rounded-lg border border-slate-800/80 bg-slate-900/50 p-4 transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                    <PhoneCall size={14} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        {call.callerNumber}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          call.sentiment === 'positive'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                            : call.sentiment === 'negative'
                            ? 'bg-rose-950 text-rose-400 border border-rose-800/50'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {call.sentiment} ({call.sentimentScore}%)
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">{call.agentName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span>Duration: {Math.floor(call.durationSeconds / 60)}m {call.durationSeconds % 60}s</span>
                  {call.booking && (
                    <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-600/40 text-emerald-300 font-mono text-[11px]">
                      {call.booking.confirmationCode}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCallId(expandedCallId === call.id ? null : call.id)
                    }
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300"
                  >
                    <span>{expandedCallId === call.id ? 'Hide' : 'Transcript'}</span>
                    {expandedCallId === call.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-300 border-t border-slate-800/60 pt-2">
                {call.summary}
              </p>

              {/* Expandable Transcript Accordion */}
              {expandedCallId === call.id && (
                <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 bg-slate-950/60 p-3 rounded-lg">
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block mb-1">
                    Call Audio Transcript
                  </span>
                  {call.transcript.map((seg, i) => (
                    <div key={i} className="text-xs flex gap-2">
                      <span className="font-semibold text-slate-400 w-12 shrink-0 uppercase text-[10px] pt-0.5">
                        {seg.speaker}:
                      </span>
                      <span className="text-slate-300">{seg.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
