'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Layers,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Cpu,
  Inbox,
  LifeBuoy,
  Users,
} from 'lucide-react';

export default function WorkspaceOfficePage() {
  const [viewMode, setViewMode] = useState<'3d' | 'list'>('3d');

  const summaryMetrics = [
    { label: 'Active Automations', value: '3', change: 'All healthy', icon: Cpu, color: 'var(--color-primary)' },
    { label: 'Work Units Completed', value: '142', change: '+24 this week', icon: CheckCircle, color: '#10b981' },
    { label: 'Pending Approvals', value: '1', change: 'Requires human sign-off', icon: Clock, color: '#f59e0b' },
    { label: 'Net Hours Recovered', value: '38.5 hrs', change: 'Capacity value: ~$960', icon: TrendingUp, color: '#6366f1' },
  ];

  const departments = [
    {
      name: 'Growth & Inbound House',
      slug: 'lead-intake',
      icon: Inbox,
      status: 'running',
      currentTask: 'Enriching inbound lead from ACME Corp via HubSpot',
      completedToday: 18,
      lastEvent: 'Lead qualified & reply draft prepared 4m ago',
    },
    {
      name: 'Customer Support House',
      slug: 'support-triage',
      icon: LifeBuoy,
      status: 'waiting_approval',
      currentTask: 'Drafting resolution for Ticket #4092 (Knowledge citation verified)',
      completedToday: 42,
      lastEvent: 'Approval requested for tier-1 account unlock draft',
    },
    {
      name: 'Client Onboarding House',
      slug: 'client-onboarding',
      icon: Users,
      status: 'idle',
      currentTask: 'Standing by for closed-won deal trigger from CRM',
      completedToday: 6,
      lastEvent: 'Onboarding board created for Nexus Labs 2h ago',
    },
  ];

  return (
    <div className="office-page">
      {/* Metrics Strip */}
      <div className="metrics-strip">
        {summaryMetrics.map((metric, i) => {
          const Icon = metric.icon;
          return (
            <div key={i} className="metric-card">
              <div className="metric-header">
                <span className="metric-label">{metric.label}</span>
                <Icon size={16} style={{ color: metric.color }} />
              </div>
              <div className="metric-value">{metric.value}</div>
              <div className="metric-footer">{metric.change}</div>
            </div>
          );
        })}
      </div>

      {/* Control Strip & View Switcher */}
      <div className="office-controls-strip">
        <div className="live-status">
          <span className="pulse-indicator"></span>
          <span className="live-text">Realtime Telemetry Connected</span>
          <span className="live-subtext">· Synced with Supabase RLS</span>
        </div>

        <div className="view-toggle">
          <button
            type="button"
            className={`toggle-btn ${viewMode === '3d' ? 'active' : ''}`}
            onClick={() => setViewMode('3d')}
          >
            <Layers size={14} />
            <span>3D Office View</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <Activity size={14} />
            <span>List Stream</span>
          </button>
        </div>
      </div>

      {/* Main Office Viewport */}
      {viewMode === '3d' ? (
        <div className="office-canvas-container">
          <div className="spatial-office-mock">
            <div className="spatial-overlay-header">
              <h3>ISOMETRIC AUTOMATION FLOOR</h3>
              <p>Phase 4 Three.js R3F Canvas Mount · Realtime Courier Events</p>
            </div>

            <div className="spatial-rooms-grid">
              {departments.map((dept, i) => {
                const Icon = dept.icon;
                return (
                  <div key={i} className={`spatial-room-box ${dept.status}`}>
                    <div className="room-box-header">
                      <Icon size={20} />
                      <h4>{dept.name}</h4>
                    </div>
                    <div className="room-worker-status">
                      <span className={`status-pill ${dept.status}`}>
                        {dept.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="room-task-desc">{dept.currentTask}</p>
                    <div className="room-courier-track">
                      <span className="courier-dot"></span>
                      <span className="courier-label">{dept.lastEvent}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="manager-desk-strip">
              <div className="manager-desk-box">
                <span className="manager-badge">COORDINATOR DESK</span>
                <p>Human-in-the-Loop Gateway: 1 Action Awaiting Authorization</p>
                <Link href="/workspace/demo/approvals" className="btn btn-secondary btn-sm">
                  <span>Review Approval</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="office-list-container">
          <div className="list-card">
            <h3>Active Department Streams</h3>
            <div className="department-table">
              {departments.map((dept, i) => (
                <div key={i} className="department-row">
                  <div className="dept-col-info">
                    <h4>{dept.name}</h4>
                    <p>{dept.currentTask}</p>
                  </div>
                  <div className="dept-col-status">
                    <span className={`status-pill ${dept.status}`}>
                      {dept.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="dept-col-count">
                    <span className="count-num">{dept.completedToday}</span>
                    <span className="count-label">done today</span>
                  </div>
                  <div className="dept-col-action">
                    <Link
                      href={`/workspace/demo/automations`}
                      className="btn-icon"
                      title="Inspect Workflow"
                    >
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
