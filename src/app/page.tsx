import React from 'react';
import Link from 'next/link';
import { Hero } from '@/components/marketing/Hero';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { ProcessSection } from '@/components/marketing/ProcessSection';
import { SecurityOverview } from '@/components/marketing/SecurityOverview';
import { PricingTable } from '@/components/marketing/PricingTable';
import { FaqSection } from '@/components/marketing/FaqSection';
import { FinalCta } from '@/components/marketing/FinalCta';
import { servicesData, plannedServices } from '@/content/services';
import { ArrowRight, CheckCircle2, Sliders, Layers } from 'lucide-react';
import { ScrollOffice3D } from '@/components/marketing/ScrollOffice3D';

export default function HomePage() {
  const supportedConnectors = [
    { name: 'HubSpot', type: 'CRM & Pipeline', status: 'Launch Tested' },
    { name: 'Pipedrive', type: 'CRM & Pipeline', status: 'Launch Tested' },
    { name: 'Zendesk', type: 'Support Helpdesk', status: 'Launch Tested' },
    { name: 'Freshdesk', type: 'Support Helpdesk', status: 'Launch Tested' },
    { name: 'Slack', type: 'Team Notifications', status: 'Launch Tested' },
    { name: 'Microsoft Teams', type: 'Team Notifications', status: 'Launch Tested' },
    { name: 'Asana', type: 'Project Management', status: 'Launch Tested' },
    { name: 'Stripe', type: 'Billing Webhooks', status: 'Launch Tested' },
    { name: 'ClickUp', type: 'Project Management', status: 'Planned' },
    { name: 'Linear', type: 'Project Management', status: 'Planned' },
    { name: 'Help Scout', type: 'Support Helpdesk', status: 'Planned' },
    { name: 'Notion', type: 'Internal Knowledge Base', status: 'Planned' },
  ];

  return (
    <div className="home-page">
      {/* 1. Hero with Integrated Interactive Workflow Player */}
      <Hero />

      {/* 2. 3D Scroll-Reactive Spatial Infrastructure Showcase */}
      <ScrollOffice3D />

      {/* 3. Fit and Operational Pain Section */}
      <section className="section fit-section">
        <div className="container">
          <div className="fit-header">
            <span className="badge badge-accent">Operational Fit</span>
            <h2>Built for Growing Service Teams, Not AI Hype</h2>
            <p className="lead">
              If your agency or B2B startup has 5–30 staff, you don't need a multi-million-dollar AI overhaul. You need specific repetitive bottlenecks removed from your day.
            </p>
          </div>

          <div className="fit-grid grid-3">
            <div className="fit-card card">
              <div className="fit-icon-wrap">
                <Sliders size={20} />
              </div>
              <h3>Fewer Missed Inquiries</h3>
              <p>
                Lead forms sitting in inboxes for 4+ hours lose deals. We automate instant CRM deduplication, enrichment, and a drafted reply so reps respond in minutes.
              </p>
            </div>

            <div className="fit-card card">
              <div className="fit-icon-wrap">
                <Layers size={20} />
              </div>
              <h3>Consistent Support Triage</h3>
              <p>
                Tier-1 queries clog senior queues. We cite your verified documentation to draft answers, while enforcing zero automated refunds or policy promises.
              </p>
            </div>

            <div className="fit-card card">
              <div className="fit-icon-wrap">
                <CheckCircle2 size={20} />
              </div>
              <h3>Zero-Delay Client Kickoffs</h3>
              <p>
                Closed sales should trigger immediate project setup. We generate project boards, checklists, and calendar drafts the second a deposit settles.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Three Launch Services Overview */}
      <section className="section services-section" id="launch-services">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-accent">Three Repeatable Services</span>
            <h2>Launch Service Catalogue</h2>
            <p className="lead">
              Every workflow is delivered with explicit triggers, boundaries, and acceptance tests. Starting from $1,500 fixed setup fee.
            </p>
          </div>

          <div className="services-grid grid-3">
            {servicesData.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>

          <div className="services-catalogue-cta">
            <Link href="/services" className="btn btn-secondary">
              View Detailed Scope & Planned Expansion Services <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Delivery Methodology Section */}
      <ProcessSection />

      {/* 5. Integration Ecosystem Coverage */}
      <section className="section integrations-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-accent">Tool Compatibility</span>
            <h2>Integrated Inside Your Existing Stack</h2>
            <p className="lead">
              We connect to your current tools via official REST and Webhook APIs. We build inside your accounts with revocable keys.
            </p>
          </div>

          <div className="connectors-grid grid-4">
            {supportedConnectors.map((c, idx) => (
              <div key={idx} className="connector-card card">
                <div className="connector-header">
                  <span className="connector-name">{c.name}</span>
                  <span className={`connector-status ${c.status === 'Launch Tested' ? 'tested' : 'planned'}`}>
                    {c.status}
                  </span>
                </div>
                <span className="connector-type">{c.type}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Security and Ownership Boundaries */}
      <SecurityOverview />

      {/* 7. Transparent Pricing */}
      <PricingTable />

      {/* 8. Frequently Asked Questions */}
      <FaqSection />

      {/* 9. Final Discovery Call CTA */}
      <FinalCta />
    </div>
  );
}
