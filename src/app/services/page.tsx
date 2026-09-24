import React from 'react';
import { Metadata } from 'next';
import { servicesData, plannedServices } from '@/content/services';
import { ServiceCard } from '@/components/marketing/ServiceCard';
import { FinalCta } from '@/components/marketing/FinalCta';
import { CheckCircle2, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Services Catalogue — Launch & Expansion Workflows',
  description:
    'Explore our three launch automations: Lead Intake, Support Triage, and Client Onboarding. Fixed-scope setup from $1,500 with strict human oversight.',
};

export default function ServicesPage() {
  return (
    <div className="services-catalogue-page">
      {/* Header Banner */}
      <section className="section services-hero">
        <div className="container">
          <div className="services-hero-content">
            <span className="badge badge-accent">Service Catalogue</span>
            <h1>Three Repeatable Workflows Built Inside Your Tools</h1>
            <p className="lead">
              We specialize in bounded, dependable automations rather than open-ended "do everything" AI promises. Every service has clear trigger conditions, defined deliverables, and guaranteed human approval gates.
            </p>
          </div>
        </div>
      </section>

      {/* Launch Services Grid */}
      <section className="section launch-grid-section">
        <div className="container">
          <div className="section-title-row">
            <div>
              <span className="badge">Launch Tier</span>
              <h2>Available for Immediate Client Pilots</h2>
              <p>Tested blueprints ready for deployment into your organizational software accounts.</p>
            </div>
          </div>

          <div className="services-grid grid-3">
            {servicesData.map((service) => (
              <ServiceCard key={service.id} service={service} variant="detailed" />
            ))}
          </div>
        </div>
      </section>

      {/* Planned Expansion Catalogue */}
      <section className="section planned-section">
        <div className="container">
          <div className="section-title-row">
            <div>
              <span className="badge">Roadmap Expansion</span>
              <h2>Future Repeatable Workflow Catalogue</h2>
              <p>Planned for subsequent releases once repeatable client demand is established.</p>
            </div>
          </div>

          <div className="planned-grid grid-2">
            {plannedServices.map((p, idx) => (
              <div key={idx} className="planned-card card">
                <div className="planned-top">
                  <span className="planned-badge">{p.status}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <div className="planned-footer">
                  <Link href={`/contact?service=unsure`} className="planned-inquire-link">
                    Inquire about early pilot →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Standards Table */}
      <section className="section standards-section">
        <div className="container">
          <div className="standards-card card">
            <h3>Our Non-Negotiable Engineering Standards</h3>
            <p>Every single service we build adheres to strict operational boundaries:</p>

            <div className="standards-grid grid-3">
              <div className="std-item">
                <CheckCircle2 size={18} className="std-icon" />
                <div>
                  <strong>Zero Client Lock-In</strong>
                  <p>All flows reside in your accounts. You retain full access to code and credentials.</p>
                </div>
              </div>
              <div className="std-item">
                <ShieldCheck size={18} className="std-icon" />
                <div>
                  <strong>Strict Human Boundary</strong>
                  <p>External messages and financial modifications require human 1-click authorization.</p>
                </div>
              </div>
              <div className="std-item">
                <Clock size={18} className="std-icon" />
                <div>
                  <strong>Measured Delivery</strong>
                  <p>1–2 week bounded implementation milestones with formal staff handover training.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
