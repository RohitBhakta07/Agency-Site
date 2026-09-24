import React from 'react';
import { GitBranch, Wrench, Eye, ShieldCheck, CheckCircle } from 'lucide-react';

export function ProcessSection() {
  const steps = [
    {
      num: '01',
      title: 'Map & Scope',
      duration: 'Days 1–3',
      icon: <GitBranch size={22} className="process-icon" />,
      description:
        'We diagnose your manual bottleneck, inspect existing API endpoints, and produce a fixed-price statement of work with exact acceptance criteria.',
      clientGives: 'API access permissions and 5–10 real past task examples.',
    },
    {
      num: '02',
      title: 'Build & Adversarial Test',
      duration: 'Days 4–7',
      icon: <Wrench size={22} className="process-icon" />,
      description:
        'We engineer the pipeline inside your tools. Before opening it to real data, we run edge cases, prompt injection attempts, and simulated third-party outages.',
      clientGives: 'Reviewing initial prompt formatting and sample draft tone.',
    },
    {
      num: '03',
      title: 'Supervised Pilot Run',
      duration: 'Week 2',
      icon: <Eye size={22} className="process-icon" />,
      description:
        'The workflow runs in production under strict human oversight. Your team verifies each output with 1-click approvals, while we monitor execution telemetry.',
      clientGives: 'Daily 5-minute feedback on draft quality and routing accuracy.',
    },
    {
      num: '04',
      title: 'Handover & Care',
      duration: 'Ongoing',
      icon: <ShieldCheck size={22} className="process-icon" />,
      description:
        'We provide a complete written runbook, record a 60-minute staff training session, and transition into monthly Care monitoring.',
      clientGives: 'Autonomous ownership of all workflows inside your accounts.',
    },
  ];

  return (
    <section className="section process-section">
      <div className="container">
        <div className="section-header">
          <span className="badge badge-accent">Our Engineering Methodology</span>
          <h2>How Delivery Actually Works</h2>
          <p className="lead">
            No endless consulting engagements or vague "AI transformations". We deliver bounded, tested workflows into your tools with clear milestones.
          </p>
        </div>

        <div className="process-grid">
          {steps.map((step) => (
            <div key={step.num} className="process-card card">
              <div className="process-top-row">
                <span className="process-num">{step.num}</span>
                <span className="process-duration">{step.duration}</span>
              </div>
              <div className="process-icon-wrap">{step.icon}</div>
              <h3 className="process-card-title">{step.title}</h3>
              <p className="process-card-desc">{step.description}</p>
              <div className="process-client-req">
                <strong>Client Contributes:</strong> {step.clientGives}
              </div>
            </div>
          ))}
        </div>

        {/* Client Contribution Box */}
        <div className="client-commitment-banner">
          <div className="banner-icon-col">
            <CheckCircle size={20} className="banner-icon" />
          </div>
          <div className="banner-text-col">
            <strong>The Partnership Agreement:</strong> Successful automations require clean boundaries. You provide software access and domain knowledge; we deliver deterministic architecture, testing, and documentation.
          </div>
        </div>
      </div>
    </section>
  );
}
