'use client';

import React, { useState } from 'react';
import { StationData, DepartmentKey } from './types';
import { StationDrawer } from './station-drawer';
import { Inbox, LifeBuoy, Users, Cpu, Send, Layers } from 'lucide-react';

interface OfficeSchematic2DProps {
  stations: StationData[];
}

export function OfficeSchematic2D({ stations }: OfficeSchematic2DProps) {
  const [selectedStation, setSelectedStation] = useState<StationData | null>(null);
  const [activeRoute, setActiveRoute] = useState<DepartmentKey | null>(null);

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

  const handleTrigger = (key: DepartmentKey) => {
    setActiveRoute(key);
    setTimeout(() => setActiveRoute(null), 3000);
  };

  return (
    <div className="relative w-full min-h-[520px] rounded-xl border border-slate-800 bg-[#090d16] p-6 flex flex-col justify-between">
      {/* Top Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            2D High-Speed Schematic Floorplan
          </span>
          <h3 className="text-base font-semibold text-slate-100">
            Agency House Orchestration Map
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-xs text-slate-400">Low-Latency Mode Active</span>
        </div>
      </div>

      {/* 2D Architectural Layout */}
      <div className="my-8 grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {stations.map((st) => {
          const Icon = getStationIcon(st.key);
          const isTarget = activeRoute === st.key;

          return (
            <div
              key={st.key}
              onClick={() => setSelectedStation(st)}
              className={`p-5 rounded-xl border transition-all cursor-pointer relative overflow-hidden ${
                isTarget
                  ? 'border-sky-400 bg-sky-950/30 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90'
              }`}
            >
              {isTarget && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent animate-pulse" />
              )}

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center border"
                    style={{
                      backgroundColor: `${st.color}15`,
                      borderColor: `${st.color}40`,
                      color: st.color,
                    }}
                  >
                    <Icon size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100">{st.name}</h4>
                    <span className="text-[11px] text-slate-400">{st.role}</span>
                  </div>
                </div>

                <span className={`status-pill ${st.activeStatus}`}>
                  {st.activeStatus.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 mb-3">{st.currentTask}</p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-800/80">
                <span>Completed: {st.tasksCompleted}</span>
                <span className="text-sky-400 hover:underline">Inspect Station →</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Dispatch Action Bar */}
      <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-400 font-medium">Test Dispatch Packet:</span>
        <button
          type="button"
          onClick={() => handleTrigger('leads')}
          className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-amber-400" />
          <span>Dispatch to Leads</span>
        </button>
        <button
          type="button"
          onClick={() => handleTrigger('support')}
          className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-emerald-400" />
          <span>Dispatch to Support</span>
        </button>
        <button
          type="button"
          onClick={() => handleTrigger('onboarding')}
          className="btn btn-secondary btn-sm text-xs flex items-center gap-1.5"
        >
          <Send size={13} className="text-purple-400" />
          <span>Dispatch to Onboarding</span>
        </button>
      </div>

      <StationDrawer
        station={selectedStation}
        onClose={() => setSelectedStation(null)}
        onTriggerMission={handleTrigger}
      />
    </div>
  );
}
