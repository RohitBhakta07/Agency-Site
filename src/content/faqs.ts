export interface FaqItem {
  question: string;
  answer: string;
  category: 'Operations' | 'Pricing' | 'Security';
}

export const faqsData: FaqItem[] = [
  {
    category: 'Operations',
    question: 'Who owns the workflows and integrations once built?',
    answer:
      'You own 100% of everything we build. All workflows, configurations, and API connections are deployed directly inside your own software accounts (HubSpot, Make/n8n, Slack, etc.). If we ever part ways, your systems continue running without dependency on Relay Studio.',
  },
  {
    category: 'Pricing',
    question: 'How are third-party AI and software subscription costs handled?',
    answer:
      'You pay third-party vendors (OpenAI, Anthropic, Make, CRM) directly at cost. We never mark up token fees or bundle hidden software costs. During setup, we establish hard monthly billing spend caps (typically $20–$80/month for an agency of 15 people) with automated threshold alerts.',
  },
  {
    category: 'Operations',
    question: 'How long does a pilot deployment take from kickoff to handover?',
    answer:
      'A single workflow pilot (such as Lead Intake or Support Triage) takes 1 to 2 weeks. Week 1 is dedicated to workflow mapping, API connection, and sandbox testing. Week 2 covers team review, supervised pilot runs, and staff training.',
  },
  {
    category: 'Operations',
    question: 'What happens when a third-party tool changes its API or goes down?',
    answer:
      'Every automation is engineered with failure-handling queues: if your CRM or Slack goes offline temporarily, incoming webhooks are safely queued and retried with exponential backoff. Our monthly Care packages include ongoing monitoring and rapid fixes for vendor schema updates.',
  },
  {
    category: 'Security',
    question: 'How do you prevent AI from sending wrong, embarrassing, or hallucinated messages?',
    answer:
      'We enforce strict human-in-the-loop boundaries for all outward-facing or high-stakes actions. The AI categorizes, verifies against your internal documents, and prepares a draft inside your tools—but a human team member clicks "Send" or "Approve". Unanswerable questions are safely escalated, not hallucinated.',
  },
  {
    category: 'Security',
    question: 'Is client or customer data used to train public AI models?',
    answer:
      'No. We exclusively use business-tier API endpoints (such as OpenAI and Anthropic API platforms) that legally guarantee zero training on customer data. We never use consumer-grade interfaces that ingest prompt history for model training.',
  },
  {
    category: 'Pricing',
    question: 'How does cancellation work for monthly Care plans?',
    answer:
      'Monthly Care is billed on a straightforward month-to-month agreement with zero lock-in. You can cancel at any time with 14 days written notice. Because all workflows live in your own accounts, your automations will continue functioning after plan termination.',
  },
  {
    category: 'Security',
    question: 'What decisions are strictly excluded from automated handling?',
    answer:
      'We deliberately do not automate financial credit decisions, autonomous refund execution, employment hiring/firing choices, medical/clinical advice, or binding legal contract executions without human sign-off. AI assists with intake, structuring, and drafting; your leadership retains decision-making authority.',
  },
];

export const AGENCY_FAQS = faqsData;

