export interface VapiToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: Record<string, unknown> | string;
  };
}

export class VapiHandler {
  /**
   * Generates the system prompt and tool definitions for Vapi voice assistant.
   */
  static getAssistantConfig() {
    return {
      model: {
        provider: 'openai',
        model: 'gpt-4o',
        temperature: 0.3,
        systemPrompt:
          'You are Relay Voice — an ultra-responsive, professional voice assistant handling restaurant reservations for The Grand Bistro. Be concise, polite, and confirm guest count, time, and customer name before booking. If the customer is angry or demands a manager, trigger the escalate_to_human tool immediately.',
        tools: [
          {
            type: 'function',
            function: {
              name: 'reserve_table',
              description: 'Finalize and record a table reservation.',
              parameters: {
                type: 'object',
                properties: {
                  customerName: { type: 'string' },
                  partySize: { type: 'number' },
                  dateTime: { type: 'string' },
                  specialRequests: { type: 'string' },
                },
                required: ['customerName', 'partySize', 'dateTime'],
              },
            },
          },
          {
            type: 'function',
            function: {
              name: 'escalate_to_human',
              description: 'Transfers the caller to the human manager.',
              parameters: {
                type: 'object',
                properties: {
                  reason: { type: 'string' },
                },
                required: ['reason'],
              },
            },
          },
        ],
      },
      voice: {
        provider: '11labs',
        voiceId: '21m00Tcm4TlvDq8ikWAM',
      },
    };
  }

  /**
   * Executes a tool call requested by the Vapi voice model during live speech.
   */
  static handleToolCall(toolCall: VapiToolCall): {
    toolCallId: string;
    result: Record<string, unknown>;
  } {
    const fnName = toolCall.function.name;
    const args =
      typeof toolCall.function.arguments === 'string'
        ? JSON.parse(toolCall.function.arguments)
        : toolCall.function.arguments;

    if (fnName === 'reserve_table') {
      const confirmationCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
      return {
        toolCallId: toolCall.id,
        result: {
          success: true,
          confirmationCode,
          message: `Reservation confirmed for ${args.customerName} on ${args.dateTime}.`,
        },
      };
    }

    if (fnName === 'escalate_to_human') {
      return {
        toolCallId: toolCall.id,
        result: {
          transferring: true,
          forwardingNumber: '+1 (800) 555-0199',
        },
      };
    }

    return {
      toolCallId: toolCall.id,
      result: { success: false, error: `Unknown function: ${fnName}` },
    };
  }
}
