import React from 'react';
import { Metadata } from 'next';
import { ProcessSection } from '@/components/marketing/ProcessSection';
import { FinalCta } from '@/components/marketing/FinalCta';
import { CheckCircle2, FileText, Video, Key, Terminal } from 'lucide-react';

export const metadata: Metadata = {
  title: 'How Delivery Works — 4-Step Engineering Lifecycle',
  description:
    'Our repeatable 4-step automation delivery methodology: Map & Scope, Build & Adversarial Test, Supervised Pilot Run, and Handover & Care.',
  alternates: {
    canonical: '/how-it-works',
  },
};

export default function HowItWorksPage() {
  return (
    <div className="how-it-works-page">
      {/* Hero */}
      <section className="section page-hero">
        <div className="container">
          <div className="page-hero-content">
            <span className="badge badge-accent">Operational Methodology</span>
            <h1>How We Deliver Automations Into Your Tools</h1>
            <p className="lead">
              We treat automation as software engineering, not prompt tinkering. Every project follows a strict 4-step delivery lifecycle designed to prevent scope creep, protect customer data, and ensure reliable execution.
            </p>
          </div>
        </div>
      </section>

      {/* Main Process Breakdown */}
      <ProcessSection />

      {/* Handover & Artifacts Section */}
      <section className="section handover-section">
        <div className="container">
          <div className="section-header">
            <span className="badge">Clear Handover Artifacts</span>
            <h2>What You Receive at Completion</h2>
            <p className="lead">
              We never leave you with undocumented scripts or black-box dependencies. Every pilot concludes with full documentation.
            </p>
          </div>

          <div className="artifacts-grid grid-3">
            <div className="artifact-card card">
              <div className="artifact-icon-wrap">
                <FileText size={22} />
              </div>
              <h3>Operations Runbook</h3>
              <p>
                A comprehensive Markdown/PDF document detailing every trigger, routing rule, fallback queue, and webhook signature verification mechanism.
              </p>
            </div>

            <div className="artifact-card card">
              <div className="artifact-icon-wrap">
                <Video size={22} />
              </div>
              <h3>60-Minute Handover Video</h3>
              <p>
                A recorded walkthrough training your team on how to observe execution logs, tweak template wording, and manage exception alerts.
              </p>
            </div>

            <div className="artifact-card card">
              <div className="artifact-icon-wrap">
                <Terminal size={22} />
              </div>
              <h3>Automated Test Suite</h3>
              <p>
                A repeatable test harness containing synthetic edge cases, malformed payloads, and adversarial prompt injection checks to verify resilience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Client Prerequisites */}
      <section className="section prerequisites-section">
        <div className="container container-narrow">
          <div className="prereq-card card">
            <div className="prereq-header">
              <Key size={20} className="prereq-icon" />
              <h3>Technical Prerequisites Checklist</h3>
            </div>
            <p className="prereq-desc">
              To ensure a rapid 1–2 week delivery timeline, we ask clients to prepare these items prior to day 1:
            </p>
            <ul className="prereq-list">
              <li>
                <CheckCircle2 size={16} className="check-icon" />
                <span>Admin or Developer API access to target systems (e.g. HubSpot, Zendesk, Slack)</span>
              </li>
              <li>
                <CheckCircle2 size={16} className="check-icon" />
                <span>Commercial API credentials for foundation models (OpenAI or Anthropic organization account)</span>
              </li>
              <li>
                <CheckCircle2 size={16} className="check-icon" />
                <span>5 to 10 real (anonymized) past task examples representing typical and edge-case inputs</span>
              </li>
              <li>
                <CheckCircle2 size={16} className="check-icon" />
                <span>Designated internal team champion to review draft templates and test runs</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
