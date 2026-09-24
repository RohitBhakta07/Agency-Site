import { ScenarioFixture } from './types';

export const demoScenarios: ScenarioFixture[] = [
  {
    id: 'leads',
    serviceId: 'leads',
    serviceName: 'Lead Intake & Follow-Up',
    badge: 'Sales Automation Demo',
    triggerEvent: 'Website form submission via HubSpot webhook',
    mockInput: {
      source: 'Website Contact Form',
      sender: 'Marcus Vance (COO, Horizon Creative Studio)',
      subject: 'Automation for 18-person agency pipeline',
      payloadText:
        'Hi Relay team, we are a digital agency with 18 staff. Our account executives spend 4 hours every Monday manually logging leads and drafting initial emails. We use HubSpot and Slack. Looking for a pilot.',
      metadata: {
        companySize: '11–25 employees',
        budgetIndicated: '$2,000–$5,000',
        receivedAt: '10:42:15 AM EST',
      },
    },
    steps: [
      {
        id: 'step-1',
        name: 'Webhook Ingestion',
        status: 'received',
        description: 'Received payload, verified HMAC SHA-256 webhook signature, parsed sender email.',
        timestamp: '10:42:15.120',
      },
      {
        id: 'step-2',
        name: 'CRM Deduplication',
        status: 'validated',
        description: 'Checked existing contacts. Match found: Horizon Creative domain; no active open deal in pipeline.',
        timestamp: '10:42:15.340',
      },
      {
        id: 'step-3',
        name: 'Draft Formulation',
        status: 'draft_ready',
        description: 'Contextually mapped agency size and CRM tooling. Prepared personalized meeting invitation draft.',
        timestamp: '10:42:16.890',
      },
      {
        id: 'step-4',
        name: 'Human Review Gate',
        status: 'approval_required',
        description: 'Draft saved to CRM pending rep authorization. Notification posted to #sales-pipeline.',
        timestamp: '10:42:17.050',
      },
    ],
    approvalMessage: {
      title: 'Human Review Requirement',
      explanation:
        'The automated system never sends bespoke sales messages directly. The email is stored in the sales rep draft queue with a Slack alert.',
      proposedAction: 'Send personalized 20-minute discovery call invitation via Marcus Vance CRM record.',
      humanRole: 'Account Executive checks territory and clicks "Approve & Send" in Slack.',
    },
    finalOutput: {
      destination: 'HubSpot Drafts & Slack #sales-leads',
      previewTitle: 'Generated CRM Email Draft (Pending Approval)',
      previewContent:
        'Hi Marcus,\n\nThanks for reaching out! Given Horizon Creative is operating on HubSpot and Slack with 18 team members, our Lead Intake Pilot is an exact fit for eliminating manual data entry.\n\nWould you have 20 minutes this Thursday at 2:00 PM EST to review a workflow map tailored to your pipeline?\n\nBest,\nSarah Jenkins — Relay Studio',
      statusBadge: 'Ready for Rep 1-Click Send',
    },
  },
  {
    id: 'support',
    serviceId: 'support',
    serviceName: 'Support Triage Assistant',
    badge: 'Helpdesk Triage Demo',
    triggerEvent: 'Customer ticket created in Zendesk shared queue',
    mockInput: {
      source: 'Helpdesk Ticket #4829',
      sender: 'Elena Rostova (Operations Lead, Apex Logistics)',
      subject: 'URGENT: Requesting full billing refund for weekend downtime',
      payloadText:
        'Our warehouse lost tracking data for 4 hours during your server maintenance on Sunday. This cost us $3,500 in delays. We demand an immediate $1,500 invoice credit on our next billing cycle.',
      metadata: {
        accountTier: 'Enterprise Retainer',
        slaLevel: '4-hour business response',
        receivedAt: '02:14:02 PM EST',
      },
    },
    steps: [
      {
        id: 'step-1',
        name: 'Ticket Ingestion',
        status: 'received',
        description: 'Captured ticket body, parsed enterprise account ID and sentiment score (-0.84).',
        timestamp: '02:14:02.100',
      },
      {
        id: 'step-2',
        name: 'Policy & SLA Check',
        status: 'validated',
        description: 'Cross-referenced SLA document: financial refund requests exceed autonomous authority.',
        timestamp: '02:14:02.450',
      },
      {
        id: 'step-3',
        name: 'Policy Exception Triggered',
        status: 'exception',
        description: 'Autonomous financial concessions blocked. Triggered priority human escalation rule.',
        timestamp: '02:14:03.110',
      },
      {
        id: 'step-4',
        name: 'Escalation & Context Assembly',
        status: 'approval_required',
        description: 'Compiled server status log from Sunday, SLA terms, and prepared director review packet.',
        timestamp: '02:14:03.540',
      },
    ],
    hasExceptionExample: true,
    exceptionNotice:
      'EXCEPTION RULE ACTIVATED: Financial concessions and refunds can NEVER be granted autonomously by AI. System flagged high urgency and assigned ticket to Billing Director with Sunday incident logs attached.',
    approvalMessage: {
      title: 'Safety Boundary: Zero Financial Autonomy',
      explanation:
        'The model recognized an adversarial demand for funds. Rather than apologizing or making false policy promises, it extracted incident logs and escalated to management.',
      proposedAction: 'Route ticket to Finance Director with Sunday incident logs attached.',
      humanRole: 'Support Director reviews SLA incident report and approves custom client resolution.',
    },
    finalOutput: {
      destination: 'Zendesk VIP Queue & Slack #incident-escalations',
      previewTitle: 'Director Escalation Summary (Safety Enforced)',
      previewContent:
        '[ESCALATED: Financial Concession Requested]\nAccount: Apex Logistics (Enterprise)\nIssue: Weekend scheduled maintenance window dispute.\nContract SLA: Maintenance was pre-notified 7 days prior.\nRecommendation: Do not issue auto-refund. Director review required before customer reply.\nDraft Acknowledgment Prepared: "Hi Elena, we have received your report and our leadership team is reviewing Sunday telemetry..."',
      statusBadge: 'Safety Enforced — Escalated to Director',
    },
  },
  {
    id: 'onboarding',
    serviceId: 'onboarding',
    serviceName: 'Client Onboarding Workflow',
    badge: 'Delivery Automation Demo',
    triggerEvent: 'Stripe invoice paid webhook + HubSpot deal "Closed-Won"',
    mockInput: {
      source: 'Stripe Webhook + CRM Deal Stage',
      sender: 'System Event: Invoice #INV-2026-089 Paid ($4,500)',
      subject: 'Deal Closed: Cascade Digital — 3-Workflow System',
      payloadText:
        'Contract executed. First milestone invoice settled. Deal terms: 3 connected workflows (Lead Intake, Support Triage, Client Onboarding). Primary stakeholder: David Chen (VP Ops).',
      metadata: {
        packagePurchased: 'Workflow System ($4,500)',
        dealOwner: 'Alex Rivera',
        timestamp: '04:05:11 PM EST',
      },
    },
    steps: [
      {
        id: 'step-1',
        name: 'Payment Webhook Verified',
        status: 'received',
        description: 'Validated Stripe event signature and confirmed idempotent transaction ID: evt_3N82...91',
        timestamp: '04:05:11.230',
      },
      {
        id: 'step-2',
        name: 'Workspace Scaffolded',
        status: 'validated',
        description: 'Cloned standardized Agency Project Board in Asana with 3 workflow delivery milestones.',
        timestamp: '04:05:12.600',
      },
      {
        id: 'step-3',
        name: 'Intake Package Prepared',
        status: 'draft_ready',
        description: 'Generated technical prerequisites checklist (API keys, tool access, Slack channel invite).',
        timestamp: '04:05:13.410',
      },
      {
        id: 'step-4',
        name: 'PM Authorization Gate',
        status: 'approval_required',
        description: 'Ready for Project Manager to confirm assigned delivery engineer before sending kickoff invite.',
        timestamp: '04:05:14.020',
      },
    ],
    approvalMessage: {
      title: 'Human Project Manager Gate',
      explanation:
        'Internal boards and folders are populated in 3 seconds, but the client invitation calendar link is reviewed by the human project lead.',
      proposedAction: 'Send official project kickoff calendar invitation and technical intake link to David Chen.',
      humanRole: 'Project Manager confirms assigned team capacity and clicks "Authorize Kickoff Invitation".',
    },
    finalOutput: {
      destination: 'Asana Project Board & Google Calendar',
      previewTitle: 'Generated Kickoff Package & Invitation Draft',
      previewContent:
        'Subject: Welcome to Relay Studio — Kickoff & Technical Prerequisites\nTo: David Chen (VP Ops, Cascade Digital)\n\nHi David,\n\nCongratulations on launching your Workflow System project! We have configured your project board and milestone schedule.\n\nNext Step: Please select a 45-minute kickoff slot from our engineering calendar below, and review our 1-page API credentials guide.\n\nProject Lead: Maya Lin (Senior Automation Architect)',
      statusBadge: 'Board Scaffolded — Kickoff Ready',
    },
  },
];

export const DEMO_SCENARIOS = demoScenarios;

