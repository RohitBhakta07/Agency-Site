export interface PricingPackage {
  id: string;
  name: string;
  category: 'Engagement' | 'Setup' | 'Recurring Care';
  price: string;
  billingPeriod?: string;
  badge?: string;
  summary: string;
  exactScope: string[];
  notIncluded: string[];
  primaryCtaText: string;
  primaryCtaHref: string;
}

export const packagesData: PricingPackage[] = [
  {
    id: 'discovery',
    name: 'Discovery Session',
    category: 'Engagement',
    price: 'Free',
    summary: 'A 20-minute operational review to evaluate repeatable workflows, software stack, and volume.',
    exactScope: [
      'Evaluate your current manual bottleneck against our launch patterns',
      'Verify API availability in your existing software stack',
      'Confirm whether an automation or simple process change is best',
      'Actionable next step recommendation with no obligation',
    ],
    notIncluded: [
      'Free custom code or bespoke architecture diagrams',
      'Full organization audit',
    ],
    primaryCtaText: 'Book 20-Min Call',
    primaryCtaHref: '/contact',
  },
  {
    id: 'audit',
    name: 'Workflow Audit',
    category: 'Engagement',
    price: '$300',
    billingPeriod: 'fixed fee',
    summary: 'A deep 60-minute process diagnostic with an architecture map, risk analysis, and fixed-price pilot proposal.',
    exactScope: [
      '60-minute deep-dive process mapping session with your team',
      'End-to-end workflow schematic identifying data bottlenecks',
      'Failure-mode and edge-case assessment',
      'Fixed-price implementation scope document',
      '100% credited against your build if signed within 30 days',
    ],
    notIncluded: [
      'Enterprise organization-wide multi-department assessment',
      'Writing custom code before pilot contract sign-off',
    ],
    primaryCtaText: 'Request Audit',
    primaryCtaHref: '/contact?service=audit',
  },
  {
    id: 'pilot',
    name: 'Single Workflow Pilot',
    category: 'Setup',
    price: 'From $1,500',
    billingPeriod: 'one-time setup',
    badge: 'Most Popular',
    summary: 'One production-grade workflow deployed directly into your tools, with strict human approval gates and testing.',
    exactScope: [
      'One end-to-end automation (Lead Intake, Support Triage, or Onboarding)',
      'Up to two external software connectors plus one team alert channel',
      'Dedicated sandbox validation with synthetic edge cases',
      'Fail-safe human approval gate built for high-stakes actions',
      'Written operations runbook and 60-minute staff training handover',
      'Two weeks post-launch observation and tuning',
    ],
    notIncluded: [
      'Custom connector development for tools without REST/Webhook APIs',
      'Historical data migration over 10,000 records',
      'Unlimited revisions outside agreed acceptance criteria',
    ],
    primaryCtaText: 'Discuss a Pilot',
    primaryCtaHref: '/contact?service=pilot',
  },
  {
    id: 'system',
    name: 'Workflow System',
    category: 'Setup',
    price: 'From $4,500',
    billingPeriod: 'one-time setup',
    summary: 'A complete multi-workflow operational spine connecting your pipeline from lead arrival to onboarding.',
    exactScope: [
      'Three interconnected launch workflows operating together',
      'Up to four external software integrations with centralized error logging',
      'Shared operations monitoring view for your leadership team',
      'Two comprehensive staff handover and training sessions',
      '30-day post-launch warranty and parameter optimization',
    ],
    notIncluded: [
      'Full custom multi-tenant SaaS development',
      'Clinical, financial credit, or legal autonomy workflows',
    ],
    primaryCtaText: 'Discuss System Build',
    primaryCtaHref: '/contact?service=system',
  },
  {
    id: 'care-single',
    name: 'Workflow Care',
    category: 'Recurring Care',
    price: 'From $350',
    billingPeriod: '/month',
    summary: 'Continuous monitoring, error triage, and minor prompt/schema adjustments during business hours.',
    exactScope: [
      'Ongoing health and exception monitoring for one live workflow',
      'Rapid response to API deprecations or third-party schema shifts',
      'Up to 2 hours of monthly support, adjustments, or prompt tuning',
      'Monthly operational health and execution reliability report',
      'Dedicated support email with business-hours response target',
    ],
    notIncluded: [
      'Building new workflows from scratch (scoped separately)',
      '24/7 emergency pager duty or live chat agents',
      'Third-party model usage or SaaS platform subscription fees',
    ],
    primaryCtaText: 'Include in Proposal',
    primaryCtaHref: '/contact',
  },
  {
    id: 'care-system',
    name: 'System Care',
    category: 'Recurring Care',
    price: 'From $750',
    billingPeriod: '/month',
    summary: 'Comprehensive operational maintenance for up to three interconnected agency workflows.',
    exactScope: [
      'Continuous health monitoring across up to three live workflows',
      'Up to 5 hours of monthly engineering support, updates, or tweaks',
      'Monthly optimization review to identify newly repeatable manual tasks',
      'Priority business-hour queue with dedicated engineer contact',
    ],
    notIncluded: [
      'Enterprise SLA with penalty clauses or round-the-clock staffing',
      'Client vendor billings or external model infrastructure costs',
    ],
    primaryCtaText: 'Include in Proposal',
    primaryCtaHref: '/contact',
  },
];

export const commercialPrinciples = {
  billingSchedule: '50% deposit upon signed scope document, 50% upon verified acceptance criteria completion.',
  vendorAccounts:
    'All automations run in client-owned accounts (Make, n8n, OpenAI, Anthropic, CRM). You retain 100% ownership of your data, credentials, and workflow architecture at all times.',
  noUnlimitedAi:
    'We do not sell "unlimited AI". Clients pay raw third-party model and connector fees directly to vendors at cost, with spend caps and threshold alerts configured during setup.',
  unitEconomicsExample: {
    pilotFee: 1500,
    deliveryHours: 24,
    hourlyInternalCost: 35,
    toolingAndTesting: 100,
    contributionMargin: 560,
    explanation:
      'Our fixed-scope pilots are strictly bounded at 24 delivery hours to guarantee high craft and reliable margins. Scope expansion is quoted transparently before work begins.',
  },
};
