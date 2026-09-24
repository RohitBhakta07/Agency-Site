export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  badge: string;
  summary: string;
  stage: 'Launch' | 'Expansion' | 'Later';
  trigger: string;
  result: string;
  mainIntegrations: string[];
  humanBoundary: string;
  acceptanceEvidence: string;
  setupFee: string;
  careFee: string;
  timelineWeeks: string;
  problemSolved: string;
  deliverables: string[];
  notIncluded: string[];
}

export const servicesData: ServiceItem[] = [
  {
    id: 'leads',
    slug: 'lead-intake',
    title: 'Lead Intake & Follow-Up',
    badge: 'Launch Service 1',
    summary:
      'Deduplicates inbound form/inbox leads, enriches key company details, routes by rule, and prepares a tailored reply draft for rep approval.',
    stage: 'Launch',
    trigger: 'Inbound web form submission or sales inbox message',
    result: 'Deduplicated CRM lead, rules-based routing, tailored reply draft, and Slack owner alert',
    mainIntegrations: ['HubSpot or Pipedrive', 'Gmail / Outlook', 'Slack or Microsoft Teams'],
    humanBoundary:
      'Human approves all generated external email replies. Only pre-approved acknowledgment receipt templates auto-send.',
    acceptanceEvidence:
      'Duplicate and retry test cases; valid leads stored exactly once; measured owner notification latency under 60 seconds.',
    setupFee: '$1,500',
    careFee: '$350/mo',
    timelineWeeks: '1–2 weeks',
    problemSolved:
      'Sales reps spend 20–40 minutes manually researching incoming leads, checking for duplicate contacts, and copy-pasting notification messages into internal channels.',
    deliverables: [
      'Webhook listener with signature verification and retry queue',
      'Contact deduplication logic against your existing CRM database',
      'Rules-based territory/rep assignment engine',
      'AI-drafted contextual initial response stored in CRM draft box',
      'Internal team alert with quick-action approval link',
      'Comprehensive test suite with simulated messy form entries',
      'Operations runbook and 60-minute staff handover session',
    ],
    notIncluded: [
      'Cold lead scraping or unconsented outbound messaging',
      'Automatic sending of unreviewed custom sales promises',
      'Full CRM migration or historical data cleansing over 10k records',
    ],
  },
  {
    id: 'support',
    slug: 'support-triage',
    title: 'Support Triage Assistant',
    badge: 'Launch Service 2',
    summary:
      'Categorizes incoming tickets by urgency, cross-references permitted knowledge documents, drafts answers, and escalates complex issues.',
    stage: 'Launch',
    trigger: 'New ticket or customer email received in support desk',
    result:
      'Urgency tag, category classification, cited knowledge-backed response draft, and escalation routing',
    mainIntegrations: ['Zendesk, Freshdesk, or Help Scout', 'Notion / Drive / Docs knowledge base', 'Slack'],
    humanBoundary:
      'Zero autonomous refunds, account changes, policy promises, or unreviewed outbound resolutions.',
    acceptanceEvidence:
      'Evaluation set includes unanswerable and adversarial requests; escalation accuracy and source citations verified before launch.',
    setupFee: '$1,500',
    careFee: '$350/mo',
    timelineWeeks: '2 weeks',
    problemSolved:
      'Support teams drown in recurring tier-1 tickets, causing slow response times on high-value escalations and inconsistent answers across agents.',
    deliverables: [
      'Ticket listener with deduplication and thread tracking',
      'Urgency and sentiment classification module',
      'Knowledge retrieval connector with strict citation requirement',
      'Safe draft generator that abstains when no documented answer exists',
      'Urgent/VIP escalation alert into designated team channel',
      'Adversarial prompt injection test harness with logged outcomes',
      'Handover documentation and operator feedback guide',
    ],
    notIncluded: [
      'Automated refunds, account cancellations, or database modifications',
      'Voice or phone support answering',
      'Writing helpdesk documentation from scratch (client provides knowledge base)',
    ],
  },
  {
    id: 'onboarding',
    slug: 'client-onboarding',
    title: 'Client Onboarding Workflow',
    badge: 'Launch Service 3',
    summary:
      'Transforms closed-won sales into structured project boards, assigned milestone checklists, and kickoff invitation drafts.',
    stage: 'Launch',
    trigger: 'Closed-won deal stage in CRM or confirmed initial payment webhook',
    result:
      'Project board cloned from template, role assignments, kickoff checklist, and draft invitation to client',
    mainIntegrations: ['HubSpot / Stripe', 'Asana / ClickUp / Linear / Trello', 'Google Calendar / Outlook'],
    humanBoundary:
      'Human project manager reviews and clicks send on external invitations and sensitive intake document requests.',
    acceptanceEvidence:
      'Replayed sale events do not create duplicate project workspaces or redundant calendar invitations.',
    setupFee: '$1,500',
    careFee: '$350/mo',
    timelineWeeks: '1–2 weeks',
    problemSolved:
      'After closing a deal, account executives often delay 48+ hours creating project folders, missing crucial kickoff momentum and making clients feel forgotten.',
    deliverables: [
      'Deal won / payment success event listener with idempotency key',
      'Template-based project board creation with standardized deliverables',
      'Automated assignment of team roles based on service package purchased',
      'Draft kickoff meeting invitation prepared in executive calendar',
      'Client welcome package checklist compiled into account record',
      'Multi-event replay validation testing',
      'Handover video guide and team training session',
    ],
    notIncluded: [
      'Automatic sending of contracts without legal/founder sign-off',
      'Custom project management tool development',
      'Direct customer chat during onboarding',
    ],
  },
];

export const plannedServices = [
  {
    title: 'Meeting-to-Actions Workflow',
    summary: 'Approved transcript → clean action items, owner assignment drafts, and CRM deal notes.',
    status: 'Planned Expansion',
  },
  {
    title: 'Proposal Draft Assistant',
    summary: 'Discovery brief → structured scope and pricing draft with human approval required.',
    status: 'Planned Expansion',
  },
  {
    title: 'Invoice Due & Exception Tracker',
    summary: 'Accounting due dates → reminder draft queue and exceptions list (zero fund moving).',
    status: 'Planned Expansion',
  },
  {
    title: 'Weekly Ops KPI Digest',
    summary: 'Scheduled CRM and project snapshot → executive summary with source-linked data.',
    status: 'Planned Expansion',
  },
];

export const AGENCY_SERVICES = servicesData;
export const LAUNCH_SERVICES = servicesData.filter((s) => s.stage === 'Launch');
export const EXPANSION_SERVICES = plannedServices;

