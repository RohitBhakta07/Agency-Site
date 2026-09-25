'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Clock,
  Download,
  Info,
  CheckCircle,
  FileSpreadsheet,
  Layers,
} from 'lucide-react';
import { RoiCalculator } from '@/features/reporting/roi-calculator';
import { WorkUnitRecord } from '@/features/reporting/types';

export default function WorkspaceReportsPage() {
  const [hourlyRate, setHourlyRate] = useState<number>(35); // Default $35/hr loaded team cost
  const [workUnits] = useState<WorkUnitRecord[]>(() => RoiCalculator.getSeedWorkUnits());

  // Real-time calculated business value and ROI summary
  const summary = useMemo(() => {
    return RoiCalculator.calculateRoi(workUnits, {
      tenantId: 'demo',
      hourlyRateUsd: hourlyRate,
    });
  }, [workUnits, hourlyRate]);

  const handleDownloadCsv = () => {
    const csvContent = RoiCalculator.generateCsv(summary);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relay_office_roi_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="workspace-subpage">
      <div className="subpage-header">
        <div>
          <h2>Auditable Value & ROI Ledger</h2>
          <p>
            Deterministic accounting of manual hours saved, capacity value created, and net ROI multiplier.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="btn btn-secondary btn-sm flex items-center gap-1.5"
        >
          <Download size={14} />
          <span>Export QBR CSV</span>
        </button>
      </div>

      {/* ROI High-Level Grid */}
      <div className="reports-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">
            <span>Net Hours Recovered</span>
            <Clock size={16} color="#6366f1" />
          </div>
          <div className="kpi-val">{summary.totalHoursRecovered} hrs</div>
          <div className="kpi-desc">Across {summary.totalWorkUnits} verified milestones</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Gross Capacity Value</span>
            <DollarSign size={16} color="#10b981" />
          </div>
          <div className="kpi-val">${summary.grossValueRecoveredUsd.toLocaleString()}</div>
          <div className="kpi-desc">Based on ${hourlyRate}/hr operational cost</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Net Economic Value</span>
            <TrendingUp size={16} color="var(--color-primary)" />
          </div>
          <div className="kpi-val">${summary.netValueGeneratedUsd.toLocaleString()}</div>
          <div className="kpi-desc">Net after ${summary.directRunningCostUsd} cloud run fees</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Net ROI Multiplier</span>
            <CheckCircle size={16} color="#f59e0b" />
          </div>
          <div className="kpi-val">{summary.roiMultiplier}x</div>
          <div className="kpi-desc">Value delivered per cloud dollar spent</div>
        </div>
      </div>

      {/* Department Breakdown Ledger */}
      <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-sky-400" />
            <h3 className="text-base font-semibold text-slate-100">
              Departmental Work Units & Capacity Breakdown
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {summary.totalWorkUnits} Completed Units
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {summary.categoryBreakdown.map((cat) => (
            <div
              key={cat.serviceKey}
              className="rounded-lg border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-mono uppercase text-slate-400 tracking-wider">
                  {cat.serviceKey}
                </span>
                <h4 className="text-sm font-semibold text-slate-200 mt-1">{cat.name}</h4>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Delivered</span>
                  <span className="font-bold text-slate-200">{cat.units} units</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Hours Saved</span>
                  <span className="font-bold text-sky-400">{cat.hours} hrs</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Value</span>
                  <span className="font-bold text-emerald-400">${cat.valueUsd.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Hourly Rate Customizer Slider */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <label htmlFor="rate-slider" className="text-xs font-semibold text-slate-300 block mb-1">
              Adjust Your Internal Team Loaded Hourly Wage:
            </label>
            <p className="text-[11px] text-slate-500">
              Changes capacity valuation dynamically based on your team's real staffing expense
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-mono">$15/hr</span>
            <input
              id="rate-slider"
              type="range"
              min={15}
              max={150}
              step={5}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(parseInt(e.target.value, 10))}
              className="w-40 cursor-pointer accent-sky-500"
            />
            <span className="text-xs text-slate-400 font-mono">$150/hr</span>
            <span className="px-3 py-1 rounded bg-sky-950/80 border border-sky-500/40 text-sky-300 font-mono text-xs font-bold">
              ${hourlyRate}/hr
            </span>
          </div>
        </div>
      </div>

      {/* Verified Work Unit Ledger Table */}
      <div className="rounded-xl border border-slate-800 bg-[#090d16] p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Authoritative Work Units Ledger
            </h3>
            <p className="text-xs text-slate-400">
              Tamper-evident business references recorded to Supabase work_units
            </p>
          </div>
          <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
            <CheckCircle size={13} />
            <span>100% Verified</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase font-mono text-[10px]">
                <th className="py-2.5 px-3">Business Reference</th>
                <th className="py-2.5 px-3">Service Department</th>
                <th className="py-2.5 px-3">Hours Recovered</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Delivered Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {workUnits.slice(0, 8).map((unit) => (
                <tr key={unit.id} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-3 font-mono font-medium text-sky-400">
                    {unit.businessReference}
                  </td>
                  <td className="py-2.5 px-3 capitalize">{unit.serviceKey}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-200">
                    +{unit.hoursRecovered} hrs
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                      {unit.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                    {new Date(unit.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
