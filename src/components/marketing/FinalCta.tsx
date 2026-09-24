import React from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, Clock, CheckCircle } from 'lucide-react';

export function FinalCta() {
  return (
    <section className="section final-cta-section">
      <div className="container container-narrow">
        <div className="cta-card card">
          <span className="badge badge-accent">Start With Discovery</span>
          <h2 className="cta-title">Ready to Stop Manually Triaging Workflows?</h2>
          <p className="cta-lead">
            Book a 20-minute operational review. We will evaluate your current manual tasks, verify API endpoints in your tools, and propose an exact pilot scope.
          </p>

          <div className="cta-benefits-row">
            <div className="benefit-item">
              <CheckCircle size={16} className="b-icon" />
              <span>No commitment or software overhaul</span>
            </div>
            <div className="benefit-item">
              <Clock size={16} className="b-icon" />
              <span>20-minute focused review</span>
            </div>
            <div className="benefit-item">
              <Mail size={16} className="b-icon" />
              <span>Direct engineer response</span>
            </div>
          </div>

          <div className="cta-actions">
            <Link href="/contact" className="btn btn-primary btn-lg">
              Book a Discovery Call <ArrowRight size={16} />
            </Link>
            <Link href="/pricing" className="btn btn-secondary btn-lg">
              View Commercial Packages
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
