export interface SecurityPrinciple {
  title: string;
  description: string;
  enforcement: string;
}

export interface TechnicalControl {
  category: string;
  description: string;
  verification: string;
}

export interface OwaspItem {
  code: string;
  risk: string;
  mitigation: string;
  testApproach: string;
}

export const SECURITY_PRINCIPLES: SecurityPrinciple[] = [
  {
    title: 'Strict Human-in-the-Loop Authorization',
    description:
      'We separate perception and draft compilation from external execution. AI models analyze, deduplicate, and prepare draft communications or tasks; human managers authorize high-stakes actions.',
    enforcement: 'Deterministic approval gates intercept all destructive API calls before triggering external endpoints.',
  },
  {
    title: 'Client-Owned Keys & Zero Multi-Tenant Credential Pooling',
    description:
      'Every integration is built inside your organizational workspace (HubSpot, Slack, Zendesk, Make/n8n). We do not store or pool client API keys in a centralized agency database.',
    enforcement: 'Client revokes API keys at will directly from their tool dashboards; zero agency vendor lock-in.',
  },
  {
    title: 'Deterministic Workflows Over Open-Ended Prompts',
    description:
      'If logic can be written deterministically with TypeScript, regex, or standard routing rules, it is never outsourced to an LLM. Language models are reserved exclusively for extraction and drafting.',
    enforcement: 'Zero hallucinations in routing or data mapping; bounded deterministic error handling.',
  },
  {
    title: 'Principle of Least Privilege',
    description:
      'API tokens configured for automations receive strictly bounded scopes (e.g. create draft, read tickets) rather than administrative delete or organization-wide access.',
    enforcement: 'Role-based access token verification audited prior to pilot deployment sign-off.',
  },
  {
    title: 'Auditability & Structured Observability',
    description:
      'Every execution emits structured events with unique execution correlation IDs, tracking duration, schema validation outcomes, and approval timestamps.',
    enforcement: 'Customer PII and auth tokens are masked before hitting operational logging targets.',
  },
  {
    title: 'Zero Model Training on Client Data',
    description:
      'All inferences utilize commercial enterprise APIs with contractual zero-data-retention guarantees. Your proprietary tickets, documents, and contacts are never used for model training.',
    enforcement: 'Enterprise API agreements inspected and verified during workflow onboarding.',
  },
];

export const TECHNICAL_CONTROLS: TechnicalControl[] = [
  {
    category: 'Zero Browser Secrets',
    description:
      'Public client bundles contain no API keys, private tokens, or secret webhook endpoints. All credentials are isolated strictly on the server.',
    verification: 'Automated CI secret scanning and client-bundle inspection.',
  },
  {
    category: 'Content Security Policy (CSP)',
    description:
      'Strict HTTP response headers enforce default-src self, block unauthorized frame embedding, and disable external script injection.',
    verification: 'Automated header validation in Next.js security middleware.',
  },
  {
    category: 'Idempotency & Replay Protection',
    description:
      'All webhook receivers and workflow triggers enforce deduplication keys to ensure duplicate network events never create duplicate records or invitations.',
    verification: 'Adversarial synthetic replay tests in sandbox environment.',
  },
  {
    category: 'Strict Schema Sanitization (16KB Max)',
    description:
      'Input payloads are constrained to 16KB max and strictly parsed against expected schemas. Unexpected or malicious attributes are rejected immediately.',
    verification: 'Automated fuzz testing on all public and internal ingest endpoints.',
  },
];

export const OWASP_COMPLIANCE: OwaspItem[] = [
  {
    code: 'LLM01 / 2025',
    risk: 'Prompt Injection (Direct & Indirect)',
    mitigation:
      'External inputs from emails or tickets are treated as untrusted data strings. System instructions and allowed schemas are strictly separated from data payloads.',
    testApproach: 'Adversarial evaluation suite testing 40+ synthetic injection payloads before launch.',
  },
  {
    code: 'LLM02 / 2025',
    risk: 'Sensitive Information Disclosure',
    mitigation:
      'LLM context windows are populated only with documents permitted for the specific request. Responses are sanitized to prevent secret or system prompt leakage.',
    testApproach: 'Cross-client isolation and context-filtering boundary tests.',
  },
  {
    code: 'LLM06 / 2025',
    risk: 'Excessive Agency',
    mitigation:
      'Automations lack direct execution rights for refunds, account deletion, or external contract commitments without human review.',
    testApproach: 'Deterministic exception handlers verifying human sign-off on all high-impact actions.',
  },
  {
    code: 'LLM07 / 2025',
    risk: 'System & Tool Authorization Failures',
    mitigation:
      'Tools verify actor permissions independently of model intent before executing database writes or team alerts.',
    testApproach: 'Mock caller authorization tests across all integrated tools.',
  },
];

export const securityPillars = SECURITY_PRINCIPLES.map((p) => ({
  title: p.title,
  description: p.description,
}));
