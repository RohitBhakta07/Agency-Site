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
  Sparkles,
} from 'lucide-react';
import { StationData } from '@/features/office-3d/types';
import { OfficeSchematic2D } from '@/features/office-3d/office-schematic-2d';
import { MiniMilitiaOffice } from '@/features/office-3d/mini-militia-office';
import { OfficeFallbackList } from '@/features/office-3d/OfficeFallbackList';

// Dynamically import Three.js 3D viewport without SSR to ensure pure WebGL client mounting
const OfficeViewport = dynamic(
  () => import('@/features/office-3d/office-viewport').then((mod) => mod.OfficeViewport),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[620px] rounded-xl border border-slate-800 bg-[#090d16] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
          <span className="text-xs text-slate-400 font-mono">Initializing 3D Walking-Worker Spatial Campus...</span>
        </div>
      </div>
    ),
  }
);

export default function WorkspaceOfficePage() {
  const [viewMode, setViewMode] = useState<'3d' | 'militia' | '2d' | 'list'>('3d');

  const summaryMetrics = [
    { label: 'Active Automations', value: '3', change: 'All healthy', icon: Cpu, color: 'var(--color-primary)' },
    { label: 'Work Units Completed', value: '142', change: '+24 this week', icon: CheckCircle, color: '#10b981' },
    { label: 'Pending Approvals', value: '1', change: 'Requires human sign-off', icon: Clock, color: '#f59e0b' },
    { label: 'Net Hours Recovered', value: '38.5 hrs', change: 'Capacity value: ~$960', icon: TrendingUp, color: '#6366f1' },
  ];

  const [stations, setStations] = useState<StationData[]>([
    {
      key: 'reception',
      name: 'Intake Reception Desk',
      role: 'Inbound Ingestion & Webhook Sentry',
      houseType: 'reception',
      position: [0, 0, 4.4],
      color: '#38bdf8',
      activeStatus: 'working',
      currentTask: 'Ingesting and validating inbound inquiries from Web Forms, HubSpot, and Twilio voice calls',
      tasksCompleted: 112,
      lastEvent: 'Inbound lead ingested from ACME Corp (Enterprise Tier)',
    },
    {
      key: 'supervisor',
      name: 'Manager Command Desk',
      role: 'Strategy & Routing Supervisor',
      houseType: 'management',
      position: [0, 0, 1.4],
      color: '#eab308',
      activeStatus: 'waiting_approval',
      currentTask: 'Supervising council graph, token budget caps, and holding $450 refund dispute in Pending Approvals Tray',
      tasksCompleted: 88,
      lastEvent: 'Received escalation dossier from Support Sentry on Pending Approvals tray',
      pendingApprovalsCount: 1,
    },
    {
      key: 'leads',
      name: 'Growth & Inbound House',
      role: 'Lead Qualifier Specialist',
      houseType: 'growth',
      position: [-3.8, 0, -1.0],
      color: '#f59e0b',
      activeStatus: 'working',
      currentTask: 'Enriching company domain metadata via HubSpot & drafting customized Tier-1 sales outreach',
      tasksCompleted: 42,
      lastEvent: 'Lead scored 94/100 · Personalized pitch drafted',
    },
    {
      key: 'support',
      name: 'Customer Support House',
      role: 'Support Analyst Specialist',
      houseType: 'support',
      position: [3.8, 0, -1.0],
      color: '#10b981',
      activeStatus: 'waiting_approval',
      currentTask: 'Resolving Zendesk tickets with strict safety limits. Refund > $50 flagged and couriered to Manager',
      tasksCompleted: 76,
      lastEvent: 'Dispute dossier dispatched to Manager tray for sign-off',
    },
    {
      key: 'onboarding',
      name: 'Client Onboarding Bay',
      role: 'Onboarding & Deployment Specialist',
      houseType: 'operations',
      position: [0, 0, -3.6],
      color: '#a855f7',
      activeStatus: 'idle',
      currentTask: 'Standing by for closed-won Stripe webhooks to provision client Slack channels & Asana boards',
      tasksCompleted: 14,
      lastEvent: 'Client launch workspace deployed for Nexus Labs',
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
            className={`toggle-btn ${viewMode === '3d' ? 'active' : ''}`}
            onClick={() => setViewMode('3d')}
            title="3D Isometric Virtual Office with Walking Workers Carrying Folders"
          >
            <Layers size={14} />
            <span>🏢 3D Walking Office</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === 'militia' ? 'active' : ''}`}
            onClick={() => setViewMode('militia')}
            title="Mini Militia 2D Tactical Battle Map with Animated Soldiers"
          >
            <Grid size={14} />
            <span>🎮 2D Game Office (Mini Militia)</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === '2d' ? 'active' : ''}`}
            onClick={() => setViewMode('2d')}
            title="High-Performance 2D Schematic Floorplan"
          >
            <Grid size={14} />
            <span>📐 2D Schematic</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            title="Accessible 1-Click Tabular Event Feed"
          >
            <Activity size={14} />
            <span>📋 Accessible 2D List</span>
          </button>
        </div>
      </div>

      {/* Main Office Viewport Mode */}
      {viewMode === '3d' && (
        <div className="office-canvas-container">
          <OfficeViewport stations={stations} />
        </div>
      )}

      {viewMode === 'militia' && (
        <div className="office-canvas-container">
          <MiniMilitiaOffice stations={stations} />
        </div>
      )}

      {viewMode === '2d' && (
        <div className="office-canvas-container">
          <OfficeSchematic2D stations={stations} />
        </div>
      )}

      {viewMode === 'list' && (
        <div className="office-list-container">
          <OfficeFallbackList stations={stations} />
        </div>
      )}
    </div>
  );
}
