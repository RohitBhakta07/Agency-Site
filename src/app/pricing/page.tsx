import React from 'react';
import { Metadata } from 'next';
import { PricingTable } from '@/components/marketing/PricingTable';
import { FaqSection } from '@/components/marketing/FaqSection';
import { FinalCta } from '@/components/marketing/FinalCta';
import { commercialPrinciples } from '@/content/packages';
import { ShieldCheck, DollarSign, Calculator, AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Commercial Pricing — Setup Pilots & Monthly Care Plans',
  description:
    'Transparent USD pricing for productized AI automations. Single workflow pilots from $1,500; monthly care from $350/mo. No hidden vendor markups.',
  alternates: {
    canonical: '/pricing',
  },
};

export default function PricingPage() {
  return (
    <div className="pricing-page">
      {/* Hero */}
      <section className="section page-hero">
        <div className="container">
          <div className="page-hero-content">
            <span className="badge badge-accent">Transparent Commercials</span>
            <h1>Clear USD Pricing for Productized Automations</h1>
            <p className="lead">
              We separate one-time implementation setup from optional ongoing Care. No hidden fees, no opaque hourly retainers, and zero markup on foundation model tokens.
            </p>
          </div>
        </div>
      </section>

      {/* Main Pricing Table */}
      <PricingTable />

      {/* Unit Economics Breakdown Deep Dive */}
      <section className="section economics-section">
        <div className="container">
          <div className="economics-card card">
            <div className="eco-header">
              <Calculator size={22} className="eco-icon" />
              <div>
                <span className="badge">Unit Economics Transparency</span>
                <h2>Why Our Pricing Is Realistic & Sustainable</h2>
              </div>
            </div>

            <p className="eco-desc">
              Many agencies either overcharge ($20k+ for simple Zapier scripts) or undercharge ($500 for complex bespoke AI agents) and burn out. Here is our exact internal cost accounting for a $1,500 Pilot:
            </p>

            <div className="eco-table-wrap">
              <table className="eco-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Allocation</th>
                    <th>Subtotal</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Engineering Delivery</strong></td>
                    <td>24 dedicated hours</td>
                    <td>$840</td>
                    <td>$35/hr internal engineering cost rate</td>
                  </tr>
                  <tr>
                    <td><strong>QA, Testing & Tooling</strong></td>
                    <td>Adversarial test harness</td>
                    <td>$100</td>
                    <td>Edge-case simulation & synthetic data generation</td>
                  </tr>
                  <tr>
                    <td><strong>Gross Contribution Margin</strong></td>
                    <td>Agency buffer</td>
                    <td>$560</td>
                    <td>Covers operations, customer support, and taxes (37% margin)</td>
                  </tr>
                  <tr className="eco-total-row">
                    <td><strong>Total Pilot Client Price</strong></td>
                    <td>Fixed Scope</td>
                    <td>$1,500</td>
                    <td>100% credited audit fee if conducted prior</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="eco-warning-box">
              <AlertTriangle size={18} className="eco-warn-icon" />
              <div>
                <strong>The Discipline of Scope:</strong> If an automation takes 40+ hours to build because of custom unstructured data, the same $1,500 leaves zero margin. This is why we pre-validate API availability during discovery and strictly bound initial scope.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial Terms & Principles */}
      <section className="section terms-section">
        <div className="container">
          <div className="terms-grid grid-3">
            <div className="term-card card">
              <DollarSign size={20} className="term-icon" />
              <h4>Billing Cadence</h4>
              <p>{commercialPrinciples.billingSchedule}</p>
            </div>

            <div className="term-card card">
              <ShieldCheck size={20} className="term-icon" />
              <h4>Account Ownership</h4>
              <p>{commercialPrinciples.vendorAccounts}</p>
            </div>

            <div className="term-card card">
              <AlertTriangle size={20} className="term-icon" />
              <h4>Zero Model Markup</h4>
              <p>{commercialPrinciples.noUnlimitedAi}</p>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />

      <FinalCta />
    </div>
  );
}
