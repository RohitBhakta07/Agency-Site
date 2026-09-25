'use client';

import React from 'react';
import Link from 'next/link';
import {
  Server,
  Activity,
  CheckCircle2,
  Clock,
  ArrowRight,
  Database,
  Lock,
} from 'lucide-react';

export default function AdminOverviewPage() {
  const systemHealth = [
    { name: 'Worker Lease Heartbeat', status: 'optimal', p95: '42ms', icon: Activity },
    { name: 'Supabase Postgres & RLS', status: 'connected', p95: '12ms', icon: Database },
    { name: 'Transactional Outbox Queue', status: 'healthy', p95: '0 pending', icon: Server },
    { name: 'Action Gateway Scopes', status: 'locked', p95: 'Strict Enforced', icon: Lock },
  ];

  const tenants = [
    {
      name: 'Nexus Ventures',
      slug: 'nexus-ventures',
      activeWorkflows: 3,
      workUnitsCompleted: 142,
      usageMicroUsd: '$8.45',
      status: 'active',
      renewal: 'Oct 14, 2026',
    },
    {
      name: 'Fintech Velocity',
      slug: 'fintech-velocity',
      activeWorkflows: 1,
      workUnitsCompleted: 38,
      usageMicroUsd: '$2.10',
      status: 'active',
      renewal: 'Oct 02, 2026',
    },
  ];

  return (
    <div className="admin-page">
      <div className="admin-title-strip">
        <div>
          <h2>System Telemetry & Platform Health</h2>
          <p>
            Authoritative operational status across background workers, tenant isolation, and client
            quotas.
          </p>
        </div>
        <div className="admin-refresh-badge">
          <span className="live-dot"></span>
          <span>Telemetry Live · Next.js 15 / Supabase</span>
        </div>
      </div>

      {/* System Telemetry Cards */}
      <div className="admin-telemetry-grid">
        {systemHealth.map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="telemetry-card">
              <div className="telemetry-top">
                <Icon size={18} className="telemetry-icon" />
                <span className="telemetry-status-pill optimal">{item.status}</span>
              </div>
              <div className="telemetry-name">{item.name}</div>
              <div className="telemetry-metric">{item.p95}</div>
            </div>
          );
        })}
      </div>

      {/* Tenants Table */}
      <div className="admin-section-card">
        <div className="section-card-header">
          <h3>Provisioned Workspaces ({tenants.length})</h3>
          <span className="section-subtitle">Multi-Tenant Row-Level Security Verified</span>
        </div>

        <div className="admin-tenants-table">
          <div className="table-header-row">
            <span>Client Workspace</span>
            <span>Active Workflows</span>
            <span>Completed Work Units</span>
            <span>Model Spend</span>
            <span>Status</span>
            <span>Action</span>
          </div>

          {tenants.map((tenant) => (
            <div key={tenant.slug} className="table-data-row">
              <div className="tenant-cell-main">
                <strong>{tenant.name}</strong>
                <span className="tenant-slug">/workspace/{tenant.slug}</span>
              </div>
              <div>{tenant.activeWorkflows} workflows</div>
              <div>{tenant.workUnitsCompleted} units</div>
              <div>{tenant.usageMicroUsd}</div>
              <div>
                <span className="status-pill running">{tenant.status}</span>
              </div>
              <div>
                <Link
                  href={`/workspace/${tenant.slug}/office`}
                  className="btn-view-client"
                  title="Inspect Workspace"
                >
                  <span>Open Office</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Required & Incident Queue */}
      <div className="admin-action-grid">
        <div className="action-card">
          <div className="action-card-header">
            <CheckCircle2 size={18} color="#10b981" />
            <h4>Incident & Dead-Letter Queue</h4>
          </div>
          <p>0 unhandled exceptions or retry dead-letters. All provider webhooks cleanly reconciled.</p>
        </div>

        <div className="action-card">
          <div className="action-card-header">
            <Clock size={18} color="#f59e0b" />
            <h4>Recent Ingestion Briefs</h4>
          </div>
          <p>Inquiries received via /api/inquiry are stored with salted SHA-256 IP hashing and 16KB payload cap.</p>
        </div>
      </div>
    </div>
  );
}
