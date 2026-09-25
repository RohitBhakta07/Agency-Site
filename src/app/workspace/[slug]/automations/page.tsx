'use client';

import React, { useState } from 'react';
import { Cpu, Play, Pause, ExternalLink, CheckCircle2, History } from 'lucide-react';
import { LAUNCH_SERVICES } from '@/content/services';

export default function WorkspaceAutomationsPage() {
  const [activeStates, setActiveStates] = useState<Record<string, boolean>>({
    leads: true,
    support: true,
    onboarding: true,
  });

  const toggleService = (id: string) => {
    setActiveStates((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="workspace-subpage">
      <div className="subpage-header">
        <div>
          <h2>Configured Workflow Houses</h2>
          <p>Inspect immutable workflow definitions, active triggers, and pause controls.</p>
        </div>
      </div>

      <div className="automations-grid">
        {LAUNCH_SERVICES.map((service) => {
          const isRunning = activeStates[service.id] ?? true;

          return (
            <div key={service.id} className="automation-card">
              <div className="automation-card-top">
                <div className="automation-icon-box">
                  <Cpu size={20} />
                </div>
                <div className="automation-title-box">
                  <h3>{service.title}</h3>
                  <span className="automation-slug">/workflows/{service.slug}</span>
                </div>
                <div className="automation-toggle">
                  <button
                    type="button"
                    className={`toggle-switch ${isRunning ? 'active' : 'paused'}`}
                    onClick={() => toggleService(service.id)}
                    title={isRunning ? 'Pause Workflow' : 'Resume Workflow'}
                  >
                    {isRunning ? <Pause size={14} /> : <Play size={14} />}
                    <span>{isRunning ? 'Active' : 'Paused'}</span>
                  </button>
                </div>
              </div>

              <p className="automation-summary">{service.summary}</p>

              <div className="automation-details-grid">
                <div className="detail-item">
                  <span className="detail-label">Trigger</span>
                  <span className="detail-val">{service.trigger}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Human Boundary</span>
                  <span className="detail-val">{service.humanBoundary}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Integrations</span>
                  <span className="detail-val">{service.mainIntegrations.join(', ')}</span>
                </div>
              </div>

              <div className="automation-card-footer">
                <div className="status-badge-inline">
                  <CheckCircle2 size={14} color="#10b981" />
                  <span>Version 1.0 (Locked)</span>
                </div>
                <div className="history-link">
                  <History size={14} />
                  <span>42 runs today</span>
                  <ExternalLink size={12} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
