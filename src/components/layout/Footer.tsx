import React from 'react';
import Link from 'next/link';
import { agencyConfig } from '@/content/agency';
import { Layers, ShieldCheck, Mail, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Brand info */}
          <div className="footer-col-brand">
            <Link href="/" className="brand-logo" aria-label="Relay Studio Homepage">
              <div className="logo-icon-wrap">
                <Layers size={18} />
              </div>
              <span className="brand-name">{agencyConfig.name}</span>
            </Link>
            <p className="footer-tagline">{agencyConfig.positioning}</p>
            <p className="footer-support-copy">{agencyConfig.supportingCopy}</p>

            <div className="footer-contact-badge">
              <Mail size={14} />
              <a href={`mailto:${agencyConfig.contactEmail}`}>{agencyConfig.contactEmail}</a>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="footer-col-nav">
            <h4 className="footer-col-heading">Navigation</h4>
            <ul className="footer-link-list">
              <li>
                <Link href="/services">Services Catalogue</Link>
              </li>
              <li>
                <Link href="/how-it-works">Delivery Process</Link>
              </li>
              <li>
                <Link href="/pricing">Commercial Packages</Link>
              </li>
              <li>
                <Link href="/contact">Book Discovery Call</Link>
              </li>
            </ul>
          </div>

          {/* Launch Services */}
          <div className="footer-col-nav">
            <h4 className="footer-col-heading">Launch Services</h4>
            <ul className="footer-link-list">
              <li>
                <Link href="/services/lead-intake">Lead Intake & Follow-Up</Link>
              </li>
              <li>
                <Link href="/services/support-triage">Support Triage Assistant</Link>
              </li>
              <li>
                <Link href="/services/client-onboarding">Client Onboarding Workflow</Link>
              </li>
            </ul>
          </div>

          {/* Governance & Compliance */}
          <div className="footer-col-nav">
            <h4 className="footer-col-heading">Governance</h4>
            <ul className="footer-link-list">
              <li>
                <Link href="/security">Security & Human Oversight</Link>
              </li>
              <li>
                <Link href="/privacy">Privacy Notice</Link>
              </li>
              <li>
                <Link href="/terms">Terms of Service</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="footer-disclaimer-box">
          <div className="disclaimer-icon-wrap">
            <ShieldCheck size={16} />
          </div>
          <p className="disclaimer-text">
            <strong>Operating Transparency:</strong> {agencyConfig.disclaimer} All workflows run in client-owned software accounts with strict human review gates. We do not sell open-ended or unsupervised autonomous systems.
          </p>
        </div>

        {/* Bottom Row */}
        <div className="footer-bottom-row">
          <p className="copyright-text">
            © {new Date().getFullYear()} {agencyConfig.name}. All rights reserved.
          </p>
          <div className="footer-extra-links">
            <span>USD Pricing</span>
            <span>•</span>
            <span>Remote Service Delivery</span>
            <span>•</span>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="external-source-link">
              GitHub Architecture <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
