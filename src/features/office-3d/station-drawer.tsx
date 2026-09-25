'use client';

import React from 'react';
import { X, Play, ShieldAlert, Cpu, ArrowUpRight } from 'lucide-react';
import { StationData } from './types';

interface StationDrawerProps {
  station: StationData | null;
  onClose: () => void;
  onTriggerMission: (key: StationData['key']) => void;
}

export function StationDrawer({ station, onClose, onTriggerMission }: StationDrawerProps) {
  if (!station) return null;

  return (
    <div className="station-drawer-overlay">
      <div className="station-drawer">
        <div className="drawer-header">
          <div>
            <span className="station-badge">{station.role}</span>
            <h3>{station.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="btn-close" aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="status-banner">
            <span className={`status-dot ${station.activeStatus}`}></span>
            <span className="status-title">Status: {station.activeStatus.replace('_', ' ').toUpperCase()}</span>
          </div>

          <div className="info-block">
            <label>Current Autonomous Assignment</label>
            <p className="task-desc">{station.currentTask}</p>
          </div>

          <div className="metrics-grid-mini">
            <div className="metric-mini-card">
              <span className="metric-mini-label">Tasks Completed</span>
              <span className="metric-mini-val">{station.tasksCompleted}</span>
            </div>
            <div className="metric-mini-card">
              <span className="metric-mini-label">Gateway Integrity</span>
              <span className="metric-mini-val" style={{ color: '#10b981' }}>100% SHA256</span>
            </div>
          </div>

          <div className="info-block">
            <label>Last Verified Milestone</label>
            <p className="last-event-text">{station.lastEvent}</p>
          </div>

          <div className="action-buttons-strip">
            <button
              type="button"
              className="btn btn-primary btn-sm w-full"
              onClick={() => {
                onTriggerMission(station.key);
                onClose();
              }}
            >
              <Play size={14} />
              <span>Dispatch Courier Worker To This Desk</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
