'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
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
  Grid,
} from 'lucide-react';
import { StationData } from '@/features/office-3d/types';
import { OfficeSchematic2D } from '@/features/office-3d/office-schematic-2d';
import { MiniMilitiaOffice } from '@/features/office-3d/mini-militia-office';

// Dynamically import Three.js 3D viewport without SSR to ensure pure WebGL client mounting
const OfficeViewport = dynamic(
  () => import('@/features/office-3d/office-viewport').then((mod) => mod.OfficeViewport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[580px] rounded-xl border border-slate-800 bg-[#090d16] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          <span className="text-xs text-slate-400 font-mono">Initializing 3D Virtual Office & WebGL Shaders...</span>
        </div>
      </div>
    ),
  }
);

export default function WorkspaceOfficePage() {
  const [viewMode, setViewMode] = useState<'militia' | '3d' | '2d' | 'list'>('militia');

  const summaryMetrics = [
    { label: 'Active Automations', value: '3', change: 'All healthy', icon: Cpu, color: 'var(--color-primary)' },
    { label: 'Work Units Completed', value: '142', change: '+24 this week', icon: CheckCircle, color: '#10b981' },
    { label: 'Pending Approvals', value: '1', change: 'Requires human sign-off', icon: Clock, color: '#f59e0b' },
    { label: 'Net Hours Recovered', value: '38.5 hrs', change: 'Capacity value: ~$960', icon: TrendingUp, color: '#6366f1' },
  ];

  const [stations, setStations] = useState<StationData[]>([
    {
      key: 'supervisor',
      name: 'Coordinator Desk',
      role: 'Strategy & Routing Supervisor',
      position: [0, 0, 1.8],
      color: '#38bdf8',
      activeStatus: 'working',
      currentTask: 'Routing inbound webhooks, managing token budgets & human approval gates',
      tasksCompleted: 88,
      lastEvent: 'Dispatched Tier-1 lead qualification to Lead Station',
    },
    {
      key: 'leads',
      name: 'Growth & Inbound House',
      role: 'Lead Qualifier Specialist',
      position: [-2.8, 0, -0.6],
      color: '#f59e0b',
      activeStatus: 'working',
      currentTask: 'Enriching inbound lead from ACME Corp via HubSpot and drafting outreach',
      tasksCompleted: 42,
      lastEvent: 'Lead qualified & reply draft prepared 4m ago',
    },
    {
      key: 'support',
      name: 'Customer Support House',
      role: 'Support Analyst Specialist',
      position: [2.8, 0, -0.6],
      color: '#10b981',
      activeStatus: 'waiting_approval',
      currentTask: 'Drafting resolution for Ticket #4092 (Knowledge citation verified)',
      tasksCompleted: 76,
      lastEvent: 'Approval requested for tier-1 account unlock draft',
    },
    {
      key: 'onboarding',
      name: 'Client Onboarding House',
      role: 'Onboarding & Deployment Specialist',
      position: [0, 0, -2.6],
      color: '#a855f7',
      activeStatus: 'idle',
      currentTask: 'Standing by for closed-won deal trigger from CRM to provision Asana boards',
      tasksCompleted: 14,
      lastEvent: 'Onboarding board created for Nexus Labs 2h ago',
    },
  ]);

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
            className={`toggle-btn ${viewMode === 'militia' ? 'active' : ''}`}
            onClick={() => setViewMode('militia')}
            title="Mini Militia 2D Tactical Game Map with Animated Soldiers"
          >
            <Grid size={14} />
            <span>🎮 2D Game Office (Mini Militia)</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === '3d' ? 'active' : ''}`}
            onClick={() => setViewMode('3d')}
            title="3D Virtual Isometric Office with Animated Courier"
          >
            <Layers size={14} />
            <span>3D Isometric Office</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === '2d' ? 'active' : ''}`}
            onClick={() => setViewMode('2d')}
            title="High-Performance 2D Schematic Floorplan"
          >
            <Grid size={14} />
            <span>2D Schematic</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            title="Tabular Event Feed"
          >
            <Activity size={14} />
            <span>List Stream</span>
          </button>
        </div>
      </div>

      {/* Main Office Viewport Mode */}
      {viewMode === 'militia' && (
        <div className="office-canvas-container">
          <MiniMilitiaOffice stations={stations} />
        </div>
      )}

      {viewMode === '3d' && (
        <div className="office-canvas-container">
          <OfficeViewport stations={stations} />
        </div>
      )}

      {viewMode === '2d' && (
        <div className="office-canvas-container">
          <OfficeSchematic2D stations={stations} />
        </div>
      )}

      {viewMode === 'list' && (
        <div className="office-list-container">
          <div className="list-card">
            <h3>Active Department Streams</h3>
            <div className="department-table">
              {stations.map((dept, i) => (
                <div key={i} className="department-row">
                  <div className="dept-col-info">
                    <h4>{dept.name}</h4>
                    <p>{dept.currentTask}</p>
                  </div>
                  <div className="dept-col-status">
                    <span className={`status-pill ${dept.activeStatus}`}>
                      {dept.activeStatus.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="dept-col-count">
                    <span className="count-num">{dept.tasksCompleted}</span>
                    <span className="count-label">done</span>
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
