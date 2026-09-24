import React from 'react';
import Link from 'next/link';
import { ServiceItem } from '@/content/services';
import { ArrowRight, ShieldCheck, Zap, Layers, Clock } from 'lucide-react';

interface ServiceCardProps {
  service: ServiceItem;
  variant?: 'card' | 'detailed';
}

export function ServiceCard({ service, variant = 'card' }: ServiceCardProps) {
  return (
    <div className={`service-item-card ${variant === 'detailed' ? 'detailed' : ''}`}>
      <div className="card-top-header">
        <span className="badge badge-accent">{service.badge}</span>
        <div className="card-price-tag">
          <span className="price-label">Pilot Setup:</span>
          <span className="price-val">{service.setupFee}</span>
        </div>
      </div>

      <h3 className="card-title">
        <Link href={`/services/${service.slug}`}>{service.title}</Link>
      </h3>

      <p className="card-summary">{service.summary}</p>

      {/* Trigger -> Result Block */}
      <div className="trigger-result-box">
        <div className="tr-row">
          <Zap size={14} className="tr-icon trigger-icon" />
          <div>
            <strong>Trigger:</strong> {service.trigger}
          </div>
        </div>
        <div className="tr-row">
          <Layers size={14} className="tr-icon result-icon" />
          <div>
            <strong>Automated Result:</strong> {service.result}
          </div>
        </div>
      </div>

      {/* Human Boundary Callout */}
      <div className="human-boundary-callout">
        <ShieldCheck size={16} className="boundary-icon" />
        <div>
          <strong style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Human Oversight Boundary
          </strong>
          <p style={{ margin: '2px 0 0', fontSize: '0.85rem' }}>{service.humanBoundary}</p>
        </div>
      </div>

      {/* Supported Integrations List */}
      <div className="integrations-row">
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Connectors:</span>
        <div className="tag-list">
          {service.mainIntegrations.map((tool, idx) => (
            <span key={idx} className="service-tag">
              {tool}
            </span>
          ))}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="card-bottom-actions">
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
          <Clock size={13} />
          <span>{service.timelineWeeks}</span>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Link href={`/services/${service.slug}`} className="btn btn-sm btn-secondary">
            Details
          </Link>
          <Link href={`/contact?service=${service.id}`} className="btn btn-sm btn-primary">
            Discuss <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
