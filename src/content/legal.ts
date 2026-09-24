export interface LegalSection {
  title: string;
  content: string;
}

export interface LegalDocument {
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
}

export const PRIVACY_POLICY: LegalDocument = {
  lastUpdated: 'September 25, 2026',
  intro:
    'Relay Studio operates with strict data minimization principles. We do not sell data, do not use customer records for model training, and ensure all automations reside inside client-controlled infrastructure.',
  sections: [
    {
      title: 'Information We Collect',
      content:
        'When you submit an inquiry brief or book an operational discovery session, we collect your name, business email address, company name, selected service interest, and process description. We use this information solely to evaluate operational fit and deliver our services.',
    },
    {
      title: 'No Model Training on Client Records',
      content:
        'All client automations leverage dedicated enterprise API tier connections (OpenAI, Anthropic) that explicitly guarantee zero model training or retention of customer data. Client data remains client property at all times.',
    },
    {
      title: 'Credential Isolation & Tenancy',
      content:
        'We do not store client CRM, inbox, or project tool credentials in a shared multi-tenant database. Workflows execute inside client-owned instances (Make, n8n, Zapier) and access keys can be revoked immediately by the client.',
    },
    {
      title: 'Telemetry & Masked Error Logging',
      content:
        'Operational logs capture execution timestamps, latency metrics, and failure status codes. Personal Identifiable Information (PII) and payload tokens are sanitized and masked before transmission to logging endpoints.',
    },
    {
      title: 'Data Retention & Deletion Rights',
      content:
        'Discovery inquiries are retained for up to 90 days following evaluation. You can request complete deletion or inspection of your contact records at any time by contacting privacy@relaystudio.agency.',
    },
  ],
};

export const TERMS_OF_SERVICE: LegalDocument = {
  lastUpdated: 'September 25, 2026',
  intro:
    'These commercial terms govern workflow audits, fixed-price implementation pilots, workflow systems, and monthly care retainers provided by Relay Studio.',
  sections: [
    {
      title: 'Engagement & Scope of Work',
      content:
        'All implementation work is executed under an agreed Statement of Work (SOW) specifying systems, trigger volume, human authorization gates, and acceptance tests. Work outside the written SOW requires a separate change quote.',
    },
    {
      title: 'Client-Owned Infrastructure & Subscriptions',
      content:
        'Workflows are deployed inside software accounts owned and paid for directly by the client. Client is solely responsible for third-party SaaS subscription fees, LLM token costs, and platform API limits.',
    },
    {
      title: 'Human-in-the-Loop Boundaries & Prohibited Autonomy',
      content:
        'Our automations are engineered as assistive accelerators. Relay Studio strictly excludes autonomous financial refund issuance, legal decision-making, clinical diagnosis, and hiring selections without explicit human review and authorization.',
    },
    {
      title: 'Commercial Billing & Payment Terms',
      content:
        'Fixed-scope pilots are billed 50% upon contract execution and 50% upon mutual acceptance sign-off. Monthly Care retainers are billed on a 30-day recurring basis and may be cancelled with 14 days written notice prior to renewal.',
    },
    {
      title: 'Warranty & Third-Party Outage Boundaries',
      content:
        'We provide a 14-day warranty following pilot handover to resolve unexpected edge cases within scope. Relay Studio is not liable for upstream outages or sudden breaking schema deprecations caused by third-party SaaS providers.',
    },
  ],
};

export const privacyContent = {
  effectiveDate: PRIVACY_POLICY.lastUpdated,
  sections: PRIVACY_POLICY.sections.map((s) => ({ heading: s.title, body: s.content })),
};

export const termsContent = {
  effectiveDate: TERMS_OF_SERVICE.lastUpdated,
  sections: TERMS_OF_SERVICE.sections.map((s) => ({ heading: s.title, body: s.content })),
};
