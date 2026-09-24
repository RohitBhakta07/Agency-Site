import React from 'react';
import Link from 'next/link';
import { packagesData } from '@/content/packages';
import { Check, ArrowRight, HelpCircle, AlertCircle } from 'lucide-react';

export function PricingTable() {
  const setupPackages = packagesData.filter((p) => p.category === 'Setup');
  const carePackages = packagesData.filter((p) => p.category === 'Recurring Care');

  return (
    <section className="section pricing-section" id="pricing-plans">
      <div className="container">
        <div className="section-header">
          <span className="badge badge-accent">Transparent Commercial Model</span>
          <h2>Clear, Scoped Pricing in USD</h2>
          <p className="lead">
            Fixed-scope pilots with defined deliverables. Setup is separated from ongoing maintenance, and you pay software vendors directly with zero hidden markups.
          </p>
        </div>

        {/* Setup Packages Grid */}
        <div className="pricing-grid">
          {setupPackages.map((pkg) => (
            <div key={pkg.id} className={`pricing-card card ${pkg.badge ? 'featured' : ''}`}>
              {pkg.badge && <div className="pricing-featured-badge">{pkg.badge}</div>}
              <div className="pkg-header">
                <span className="pkg-category">Implementation Setup</span>
                <h3 className="pkg-name">{pkg.name}</h3>
                <div className="pkg-price-row">
                  <span className="pkg-price">{pkg.price}</span>
                  {pkg.billingPeriod && <span className="pkg-period">{pkg.billingPeriod}</span>}
                </div>
                <p className="pkg-summary">{pkg.summary}</p>
              </div>

              <div className="pkg-body">
                <span className="pkg-scope-title">Included Scope:</span>
                <ul className="pkg-list">
                  {pkg.exactScope.map((item, idx) => (
                    <li key={idx}>
                      <Check size={16} className="scope-icon included" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <span className="pkg-scope-title" style={{ marginTop: 'var(--space-3)' }}>Not Included:</span>
                <ul className="pkg-list excluded-list">
                  {pkg.notIncluded.map((item, idx) => (
                    <li key={idx}>
                      <span>• {item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pkg-footer">
                <Link href={pkg.primaryCtaHref} className={`btn btn-lg ${pkg.badge ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%', justifyContent: 'center' }}>
                  {pkg.primaryCtaText} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Care & Maintenance Banner */}
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-8)', marginBottom: 'var(--space-12)' }}>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <span className="badge">Post-Launch Support</span>
            <h3 style={{ fontSize: '1.4rem', marginTop: 'var(--space-2)', marginBottom: 'var(--space-1)' }}>Ongoing Workflow Care Packages</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Keep your automations resilient against third-party API deprecations, schema changes, and team shifts.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
            {carePackages.map((pkg) => (
              <div key={pkg.id} style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 'var(--space-6)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-3)' }}>
                  <h4 style={{ fontSize: '1.2rem' }}>{pkg.name}</h4>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--color-accent)' }}>
                    <span>{pkg.price}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{pkg.billingPeriod}</span>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>{pkg.summary}</p>
                <ul className="pkg-list" style={{ fontSize: '0.85rem' }}>
                  {pkg.exactScope.map((item, idx) => (
                    <li key={idx}>
                      <Check size={14} className="scope-icon included" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Unit Economics & Vendor Transparency Callout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-6)' }}>
          <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', padding: 'var(--space-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', color: 'var(--color-accent)' }}>
              <AlertCircle size={20} />
              <h4 style={{ color: 'var(--text-primary)' }}>Why We Don't Sell "Unlimited AI"</h4>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Agencies offering "unlimited AI" either throttle your usage or cut corners on engineering. We build on client-owned accounts (OpenAI, Anthropic, HubSpot) so you pay exact vendor costs with hard budget caps.
            </p>
          </div>

          <div className="card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', padding: 'var(--space-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', color: 'var(--color-accent)' }}>
              <HelpCircle size={20} />
              <h4 style={{ color: 'var(--text-primary)' }}>Unit Economics Transparency</h4>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              A $1,500 pilot is strictly allocated: 24 delivery hours × $35 internal cost = $840, plus $100 QA/tooling = $560 contribution margin. This discipline ensures every project receives dedicated senior attention.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
