import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { WorkflowPlayer } from '@/features/demo/WorkflowPlayer';
import { agencyConfig } from '@/content/agency';

export function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          {/* Left Column: Direct Value Positioning */}
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge badge-accent">Operational AI Infrastructure</span>
            </div>

            <h1 className="hero-title">{agencyConfig.positioning}</h1>

            <p className="hero-lead">{agencyConfig.supportingCopy}</p>

            <ul className="hero-value-list">
              <li>
                <CheckCircle2 size={18} className="value-icon" />
                <span>Integrated into your existing CRM, helpdesk, and project tools</span>
              </li>
              <li>
                <CheckCircle2 size={18} className="value-icon" />
                <span>Strict human-in-the-loop authorization on all external actions</span>
              </li>
              <li>
                <CheckCircle2 size={18} className="value-icon" />
                <span>Zero model training on your proprietary data or customer tickets</span>
              </li>
            </ul>

            <div className="hero-actions">
              <Link href="/contact" className="btn btn-primary">
                Book a Discovery Call <ArrowRight size={16} />
              </Link>
              <a href="#workflow-demo" className="btn btn-secondary">
                See Live Simulation
              </a>
            </div>

            <p className="hero-audience-note">
              Designed for agencies and B2B startups of 5–30 staff. Fixed USD setup + monthly care.
            </p>
          </div>

          {/* Right Column: Interactive Demonstration */}
          <div className="hero-preview" id="workflow-demo">
            <div className="preview-label-row">
              <span className="preview-label">INTERACTIVE WORKFLOW SIMULATOR</span>
              <span className="preview-indicator">
                <span className="pulse-dot" /> 3 Launch Scenarios Active
              </span>
            </div>
            <WorkflowPlayer initialScenarioId="leads" showContactLink={true} />
          </div>
        </div>
      </div>
    </section>
  );
}
