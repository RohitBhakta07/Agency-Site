import React from 'react';
import { securityPillars } from '@/content/security';
import { ShieldAlert, ShieldCheck, Lock, Eye, Key, FileText } from 'lucide-react';
import Link from 'next/link';

export function SecurityOverview() {
  const icons = [
    <Eye key="1" size={20} className="sec-icon" />,
    <Lock key="2" size={20} className="sec-icon" />,
    <Key key="3" size={20} className="sec-icon" />,
    <ShieldAlert key="4" size={20} className="sec-icon" />,
    <FileText key="5" size={20} className="sec-icon" />,
  ];

  return (
    <section className="section security-overview-section">
      <div className="container">
        <div className="section-header">
          <span className="badge badge-accent">Trust & Risk Architecture</span>
          <h2>Security & Human Oversight Boundaries</h2>
          <p className="lead">
            We reject the idea of uncontrolled autonomous agents making irreversible company decisions. Here is how we guarantee safety inside your software stack.
          </p>
        </div>

        {/* Comparison: Our Approach vs Dangerous Open Agents */}
        <div className="security-comparison-card card">
          <div className="comparison-col safe-col">
            <div className="comp-badge safe">
              <ShieldCheck size={16} /> Relay Studio Standard
            </div>
            <h4>Deterministic Logic + Human Verification</h4>
            <ul className="comp-list">
              <li>All external messaging requires human 1-click sign-off.</li>
              <li>Workflows run in client-owned accounts with revocable keys.</li>
              <li>Zero training on your private customer or sales data.</li>
              <li>Strict fallback queues when APIs shift or models fail.</li>
            </ul>
          </div>

          <div className="comparison-divider" />

          <div className="comparison-col risky-col">
            <div className="comp-badge risky">
              <ShieldAlert size={16} /> Uncontrolled "Autonomous" AI (We Avoid)
            </div>
            <h4>Unbounded Agents with Database Access</h4>
            <ul className="comp-list">
              <li>Autonomous email sends without human review.</li>
              <li>Stored credentials in third-party black-box tools.</li>
              <li>Unrestricted database write permissions.</li>
              <li>No prompt injection or hallucination protection.</li>
            </ul>
          </div>
        </div>

        {/* 5 Security Pillars */}
        <div className="pillars-grid">
          {securityPillars.map((pillar, idx) => (
            <div key={idx} className="pillar-card card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <div style={{ color: 'var(--color-accent)' }}>{icons[idx] || <ShieldCheck size={20} />}</div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-tertiary)', fontWeight: 700 }}>
                  0{idx + 1}
                </span>
              </div>
              <h4 style={{ fontSize: '1.15rem', marginBottom: 'var(--space-1)' }}>{pillar.title}</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{pillar.description}</p>
            </div>
          ))}
        </div>

        <div className="security-footer-cta">
          <Link href="/security" className="btn btn-secondary">
            Read Complete Security & Privacy Specifications
          </Link>
        </div>
      </div>
    </section>
  );
}
