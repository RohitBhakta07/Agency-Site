export interface ConnectorResponse {
  success: boolean;
  provider: 'hubspot' | 'zendesk' | 'stripe' | 'slack' | 'asana';
  receiptId: string;
  data: Record<string, unknown>;
  latencyMs: number;
}

export class MockHubSpotConnector {
  static async createOrUpdateContact(payload: {
    email: string;
    name?: string;
    company?: string;
    qualificationScore?: string;
  }): Promise<ConnectorResponse> {
    const contactId = `hs_ct_${Math.random().toString(36).substring(2, 9)}`;
    return {
      success: true,
      provider: 'hubspot',
      receiptId: `HS-${contactId.toUpperCase()}`,
      data: {
        contactId,
        email: payload.email,
        company: payload.company || 'Unknown',
        lifecycleStage: 'marketingqualifiedlead',
        qualificationScore: payload.qualificationScore || 'Tier 2',
      },
      latencyMs: 145,
    };
  }
}

export class MockZendeskConnector {
  static async postTicketReply(payload: {
    ticketId?: string;
    replyText: string;
    internalNote?: boolean;
  }): Promise<ConnectorResponse> {
    const commentId = `zd_cmt_${Math.random().toString(36).substring(2, 9)}`;
    return {
      success: true,
      provider: 'zendesk',
      receiptId: `ZD-${commentId.toUpperCase()}`,
      data: {
        commentId,
        ticketId: payload.ticketId || 'ZD-99120',
        author: 'Relay Studio AI Operations Specialist',
        status: payload.internalNote ? 'pending_review' : 'solved',
      },
      latencyMs: 180,
    };
  }
}

export class MockStripeConnector {
  static async verifySubscriptionStatus(customerId: string): Promise<ConnectorResponse> {
    return {
      success: true,
      provider: 'stripe',
      receiptId: `ST_SUB_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      data: {
        customerId,
        status: 'active',
        currency: 'usd',
        plan: 'growth_automation_pack',
      },
      latencyMs: 95,
    };
  }
}

export class MockSlackConnector {
  static async sendChannelAlert(payload: {
    channel: string;
    title: string;
    summary: string;
    severity?: 'info' | 'warning' | 'alert';
  }): Promise<ConnectorResponse> {
    return {
      success: true,
      provider: 'slack',
      receiptId: `SLK_MSG_${Date.now()}`,
      data: {
        channel: payload.channel,
        delivered: true,
        timestamp: new Date().toISOString(),
      },
      latencyMs: 110,
    };
  }
}
