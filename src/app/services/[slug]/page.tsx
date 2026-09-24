import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { servicesData } from '@/content/services';
import { WorkflowPlayer } from '@/features/demo/WorkflowPlayer';
import { FinalCta } from '@/components/marketing/FinalCta';
import {
  CheckCircle,
  XCircle,
  ShieldCheck,
  Zap,
  ArrowRight,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

interface ServicePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };

  return {
    title: `${service.title} — Fixed-Scope Pilot (${service.setupFee})`,
    description: service.summary,
    alternates: {
      canonical: `/services/${service.slug}`,
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <div className="service-detail-page">
      {/* Header Banner */}
      <section className="section detail-hero">
        <div className="container">
          <div className="detail-hero-content">
            <div className="breadcrumb-row">
              <Link href="/services">← All Services</Link>
              <span>/</span>
              <span>{service.badge}</span>
            </div>

            <h1 className="service-title">{service.title}</h1>
            <p className="lead service-lead">{service.summary}</p>

            <div className="hero-meta-row">
              <div className="meta-item">
                <span className="meta-label">Pilot Setup:</span>
                <span className="meta-val">{service.setupFee}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Monthly Care:</span>
                <span className="meta-val">{service.careFee}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Delivery Timeline:</span>
                <span className="meta-val">{service.timelineWeeks}</span>
              </div>
            </div>

            <div className="hero-cta-row">
              <Link href={`/contact?service=${service.id}`} className="btn btn-primary btn-lg">
                Discuss This Pilot <ArrowRight size={16} />
              </Link>
              <a href="#interactive-demo" className="btn btn-secondary btn-lg">
                Watch Demo Walkthrough
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Operational Solution */}
      <section className="section problem-section">
        <div className="container">
          <div className="problem-grid grid-2">
            <div className="problem-card card">
              <span className="badge">The Operational Bottleneck</span>
              <h3>What is currently breaking</h3>
              <p>{service.problemSolved}</p>
            </div>

            <div className="solution-card card">
              <span className="badge badge-accent">The Automated Resolution</span>
              <h3>How we resolve it</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                  <Zap size={16} style={{ color: '#D97706', marginTop: '3px', flexShrink: 0 }} />
                  <div>
                    <strong>Trigger:</strong> {service.trigger}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                  <Layers size={16} style={{ color: 'var(--color-accent)', marginTop: '3px', flexShrink: 0 }} />
                  <div>
                    <strong>Automated Result:</strong> {service.result}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demonstration Section */}
      <section className="section demo-section" id="interactive-demo">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <span className="badge badge-accent">Simulated Interactive Demonstration</span>
            <h2>Step-by-Step Workflow Walkthrough</h2>
            <p className="lead">
              See the exact data inputs, validation logic, and human approval boundary for {service.title}.
            </p>
          </div>

          <WorkflowPlayer initialScenarioId={service.id as 'leads' | 'support' | 'onboarding'} />
        </div>
      </section>

      {/* Human Oversight & Acceptance Evidence */}
      <section className="section governance-section">
        <div className="container">
          <div className="governance-grid grid-2">
            {/* Human Boundary */}
            <div className="card boundary-full-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: '#065F46' }}>
                <ShieldCheck size={20} />
                <h3 style={{ fontSize: '1.25rem' }}>Human Oversight Boundary</h3>
              </div>
              <p style={{ fontSize: '1rem', color: '#064E3B', lineHeight: 1.6 }}>{service.humanBoundary}</p>
              <div style={{ fontSize: '0.85rem', color: '#047857', borderTop: '1px solid rgba(5, 150, 105, 0.2)', paddingTop: 'var(--space-2)' }}>
                Our automations separate perception and drafting from execution. Your team retains final authority.
              </div>
            </div>

            {/* Acceptance Evidence */}
            <div className="card evidence-full-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: '#075985' }}>
                <CheckCircle size={20} />
                <h3 style={{ fontSize: '1.25rem' }}>Acceptance Evidence Criteria</h3>
              </div>
              <p style={{ fontSize: '1rem', color: '#0C4A6E', lineHeight: 1.6 }}>{service.acceptanceEvidence}</p>
              <div style={{ fontSize: '0.85rem', color: '#0369A1', borderTop: '1px solid rgba(2, 132, 199, 0.2)', paddingTop: 'var(--space-2)' }}>
                Formal acceptance testing is verified against synthetic test records before production launch.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables vs Not Included */}
      <section className="section scope-section">
        <div className="container">
          <div className="scope-grid grid-2">
            {/* Deliverables */}
            <div className="card" style={{ background: 'var(--bg-surface)' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-4)' }}>Included Pilot Deliverables</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 0 }}>
                {service.deliverables.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                    <CheckCircle size={16} style={{ color: 'var(--status-ok)', marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Excluded */}
            <div className="card" style={{ background: 'var(--bg-canvas)' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-4)' }}>Explicitly Not Included</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', padding: 0 }}>
                {service.notIncluded.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                    <XCircle size={16} style={{ color: 'var(--text-tertiary)', marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
