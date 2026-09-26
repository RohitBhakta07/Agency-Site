'use client';

import React from 'react';
import Link from 'next/link';
import { StationData, DepartmentKey } from './types';
import {
  Inbox,
  LifeBuoy,
  Users,
  Cpu,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  Play,
  Shield,
  Layers,
} from 'lucide-react';

interface OfficeFallbackListProps {
  stations: StationData[];
  onTriggerMission?: (source: DepartmentKey, target: DepartmentKey) => void;
}

export function OfficeFallbackList({ stations, onTriggerMission }: OfficeFallbackListProps) {
  const getStationIcon = (key: DepartmentKey) => {
    switch (key) {
      case 'reception':
        return Inbox;
      case 'supervisor':
        return Cpu;
      case 'leads':
        return Inbox;
      case 'support':
        return LifeBuoy;
      case 'onboarding':
        return Users;
      default:
        return Cpu;
    }
  };

  return (
    <div
      className="accessible-fallback-card"
      role="region"
      aria-label="Accessible 2D Virtual Office Department Feed"
    >
      {/* Header */}
      <div className="fallback-header">
        <div className="fallback-title-wrap">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-accent">Accessible 2D View</span>
            <span style={{ fontSize: '12px', color: '#94a3b8', fontFamily: 'monospace' }}>
              1-Click Mobile Fallback
            </span>
          </div>
          <h3>Department Operations & Work Unit Streams</h3>
          <p>
            High-speed tabular feed of all 5 agency workstations, active tasks, and approval trays.
          </p>
        </div>

        <div className="fallback-actions">
          <Link href="/workspace/demo/approvals" className="btn-approvals-alert">
            <AlertTriangle size={14} />
            <span>1 Pending Approval</span>
          </Link>
          <Link href="/workspace/demo/automations" className="btn btn-secondary btn-sm flex items-center gap-1.5">
            <Layers size={14} />
            <span>Configure Workflows</span>
          </Link>
        </div>
      </div>

      {/* Accessible Table */}
      <div className="fallback-table-wrap">
        <table className="fallback-table" role="table">
          <thead>
            <tr>
              <th>Department / Workstation</th>
              <th>Active Task & Autonomous Role</th>
              <th style={{ textAlign: 'center' }}>Status</th>
              <th style={{ textAlign: 'center' }}>Units Done</th>
              <th style={{ textAlign: 'right' }}>Quick Sortie</th>
            </tr>
          </thead>
          <tbody>
            {stations.map((st) => {
              const Icon = getStationIcon(st.key);
              return (
                <tr key={st.key}>
                  <td>
                    <div className="dept-cell">
                      <div
                        className="dept-icon-square"
                        style={{
                          borderColor: `${st.color}40`,
                          backgroundColor: `${st.color}15`,
                          color: st.color,
                        }}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="dept-title-row">
                          <span className="dept-name">{st.name}</span>
                          {st.key === 'supervisor' && (
                            <span className="dept-tray-tag">APPROVAL TRAY</span>
                          )}
                        </div>
                        <div className="dept-role-sub">{st.role}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ maxWidth: '440px' }}>
                    <p className="task-cell-p">{st.currentTask}</p>
                    <span className="task-event-mono">Last Event: {st.lastEvent}</span>
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    <span className={`status-pill-sub status-${st.activeStatus}`}>
                      <span
                        className={`pill-dot ${
                          st.activeStatus === 'working'
                            ? 'pulse-emerald'
                            : st.activeStatus === 'waiting_approval'
                            ? 'pulse-amber'
                            : 'pulse-slate'
                        }`}
                      />
                      <span>{st.activeStatus.replace('_', ' ')}</span>
                    </span>
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    <span className="units-count">{st.tasksCompleted}</span>
                  </td>

                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="btn-table-dispatch"
                      onClick={() => onTriggerMission?.('supervisor', st.key)}
                      title={`Dispatch courier from Manager to ${st.name}`}
                    >
                      <Play size={12} style={{ color: '#38bdf8' }} />
                      <span>Dispatch</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
