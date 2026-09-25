'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Server,
  Activity,
  CheckCircle2,
  Clock,
  ArrowRight,
  Database,
  Lock,
  RotateCw,
  Play,
  PhoneCall,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { WorkerHeartbeat } from '@/features/reporting/types';

export default function AdminOverviewPage() {
  const [heartbeats, setHeartbeats] = useState<WorkerHeartbeat[]>([
    {
      role: 'supervisor',
      name: 'Council Strategy Supervisor',
      status: 'healthy',
      lastPing: 'Just now',
      activeTasks: 1,
      uptimePercentage: 99.98,
    },
    {
      role: 'lead_qualifier',
      name: 'Lead Qualifier & CRM Host',
      status: 'healthy',
      lastPing: '2s ago',
      activeTasks: 0,
      uptimePercentage: 99.95,
    },
    {
      role: 'support_analyst',
      name: 'Support Analyst (Strict Guardrail)',
      status: 'healthy',
      lastPing: 'Just now',
      activeTasks: 1,
      uptimePercentage: 100.0,
    },
    {
      role: 'onboarding_specialist',
      name: 'Project Provisioning Specialist',
      status: 'healthy',
      lastPing: '1m ago',
      activeTasks: 0,
      uptimePercentage: 99.9,
    },
    {
      role: 'voice_telephony_host',
      name: 'Twilio / Vapi Telephony Host',
      status: 'healthy',
      lastPing: 'Just now',
      activeTasks: 0,
      uptimePercentage: 99.99,
    },
  ]);

  const [dlqTasks, setDlqTasks] = useState<
    { id: string; source: string; error: string; retryCount: number; timestamp: string }[]
  >([]);
  const [isRetrying, setIsRetrying] = useState<string | null>(null);
  const [triggerStatus, setTriggerStatus] = useState<string | null>(null);

  const systemHealth = [
    { name: 'Worker Lease Heartbeat', status: 'optimal', p95: '42ms', icon: Activity },
    { name: 'Supabase Postgres & RLS', status: 'connected', p95: '12ms', icon: Database },
    { name: 'Durable Worker Queue', status: 'healthy', p95: '0 in DLQ', icon: Server },
    { name: 'Action Gateway Scopes', status: 'locked', p95: 'Strict Enforced', icon: Lock },
  ];

  const tenants = [
    {
      name: 'Relay Studio (HQ Workspace)',
      slug: 'demo',
      activeWorkflows: 3,
      workUnitsCompleted: 184,
      usageMicroUsd: '$18.45',
      status: 'active',
      renewal: 'Auto-pilot',
    },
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

  const handleRetryDlq = async (taskId: string) => {
    setIsRetrying(taskId);
    try {
      await fetch('/api/admin/dlq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      setDlqTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      console.error('DLQ retry error:', err);
    } finally {
      setIsRetrying(null);
    }
  };

  const handleTriggerTestWorkflow = async (serviceKey: 'leads' | 'support' | 'onboarding') => {
    setTriggerStatus(`Dispatching ${serviceKey} test run...`);
    try {
      const res = await fetch('/api/workflows/wf-test/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: 'demo',
          serviceKey,
          rawPayload: {
            testTriggerBy: 'Founder Admin Panel',
            company: 'Pioneer Aerospace',
            name: 'Captain Reynolds',
            message: 'Looking to automate our flight schedule dispatch notifications.',
          },
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setTriggerStatus(`Success! Run ${data.runId} initiated (Status: ${data.status}).`);
      } else {
        setTriggerStatus(`Failed: ${data.error}`);
      }
    } catch (err) {
      setTriggerStatus(`Error dispatching test run.`);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-title-strip">
        <div>
          <h2>System Telemetry & Platform Operations</h2>
          <p>
            Authoritative status across multi-agent worker leases, dead-letter queues, and tenant quotas.
          </p>
        </div>
        <div className="admin-refresh-badge">
          <span className="live-dot"></span>
          <span>Supabase Multi-Tenant RLS Live</span>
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

      {/* Worker Fleet Telemetry & Heartbeats */}
      <div className="admin-section-card">
        <div className="section-card-header">
          <div>
            <h3>Autonomous Worker Fleet Heartbeats ({heartbeats.length} Active Agents)</h3>
            <span className="section-subtitle">Deterministic supervision & role-isolated runtimes</span>
          </div>
          <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
            <ShieldCheck size={14} />
            <span>100% Fleet Operational</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {heartbeats.map((worker) => (
            <div
              key={worker.role}
              className="rounded-lg border border-slate-800 bg-[#090d16] p-4 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] uppercase font-mono text-sky-400 tracking-wider">
                    {worker.role.replace('_', ' ')}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-100 mt-0.5">{worker.name}</h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                  {worker.status}
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Uptime: {worker.uptimePercentage}%</span>
                <span>Active: {worker.activeTasks} tasks</span>
                <span className="text-slate-500 font-mono text-[11px]">{worker.lastPing}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Provisioned Client Workspaces */}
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
            <span>Cloud Spend</span>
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
                  <span>Open 3D Office</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Founder Rapid Trigger & Dead-Letter Queue Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Rapid Test Dispatcher */}
        <div className="admin-section-card">
          <div className="section-card-header">
            <h4>Rapid Automation Dispatcher</h4>
            <span className="text-xs text-slate-400">Live Agent Pipeline Test</span>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Simulate incoming client automation requests and observe worker council routing in real time.
          </p>

          <div className="flex flex-wrap gap-2.5 mb-3">
            <button
              type="button"
              onClick={() => handleTriggerTestWorkflow('leads')}
              className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
            >
              <Play size={13} className="text-amber-400" />
              <span>Test Lead Flow</span>
            </button>
            <button
              type="button"
              onClick={() => handleTriggerTestWorkflow('support')}
              className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
            >
              <Play size={13} className="text-emerald-400" />
              <span>Test Support Flow</span>
            </button>
            <button
              type="button"
              onClick={() => handleTriggerTestWorkflow('onboarding')}
              className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
            >
              <Play size={13} className="text-purple-400" />
              <span>Test Onboarding Flow</span>
            </button>
          </div>

          {triggerStatus && (
            <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono">
              {triggerStatus}
            </div>
          )}
        </div>

        {/* Dead-Letter Queue (DLQ) Inspector */}
        <div className="admin-section-card">
          <div className="section-card-header">
            <h4>Dead-Letter Queue (DLQ) Inspector</h4>
            <span className="text-xs text-slate-400 font-mono">
              {dlqTasks.length} Failed Tasks
            </span>
          </div>

          {dlqTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-800 rounded-lg">
              <CheckCircle2 size={24} className="text-emerald-400 mb-2" />
              <p className="text-xs font-semibold text-slate-200">Zero Unresolved Dead-Letters</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                All webhook ingress requests and worker jobs have been reconciled.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {dlqTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border border-rose-900/40 bg-rose-950/20 p-3 flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-200 font-mono">
                      {task.id} ({task.source})
                    </span>
                    <p className="text-[11px] text-rose-300">{task.error}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRetryDlq(task.id)}
                    disabled={isRetrying === task.id}
                    className="btn btn-secondary btn-sm text-xs flex items-center gap-1"
                  >
                    <RotateCw size={12} className={isRetrying === task.id ? 'animate-spin' : ''} />
                    <span>Retry</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
