'use client';

import React, { useState } from 'react';
import { BarChart3, TrendingUp, DollarSign, Clock, Download, Info } from 'lucide-react';

export default function WorkspaceReportsPage() {
  const [hourlyRate, setHourlyRate] = useState<number>(30); // Default $30/hr loaded team cost

  // Authoritative ledger metrics for current 30-day reporting interval
  const totalWorkUnits = 142; // e.g., leads deduplicated, tickets triaged, boards setup
  const manualBaselineMinutes = 142 * 18; // 18 min manual baseline avg = 2,556 minutes (42.6 hrs)
  const humanReviewMinutes = 4.1 * 60; // 4.1 hrs human review & approval = 246 minutes
  const reworkMinutes = 0.5 * 60; // 30 minutes rework

  const netMinutes = manualBaselineMinutes - humanReviewMinutes - reworkMinutes;
  const netHours = (netMinutes / 60).toFixed(1);
  const capacityValue = ((netMinutes / 60) * hourlyRate).toFixed(2);
  const directUsageCost = (8.45).toFixed(2); // Incurred model/API cost in USD
  const monthlyServiceFee = (350.0).toFixed(2);
  const netOperatingValue = (
    parseFloat(capacityValue) -
    parseFloat(directUsageCost) -
    parseFloat(monthlyServiceFee)
  ).toFixed(2);

  return (
    <div className="workspace-subpage">
      <div className="subpage-header">
        <div>
          <h2>Auditable Value & ROI Ledger</h2>
          <p>
            Deterministic accounting of manual hours saved, human review overhead, and net operating
            capacity.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm">
          <Download size={14} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* ROI High-Level Grid */}
      <div className="reports-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">
            <span>Net Hours Recovered</span>
            <Clock size={16} color="#6366f1" />
          </div>
          <div className="kpi-val">{netHours} hrs</div>
          <div className="kpi-desc">Across {totalWorkUnits} distinct work units</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Capacity Value Created</span>
            <DollarSign size={16} color="#10b981" />
          </div>
          <div className="kpi-val">${capacityValue}</div>
          <div className="kpi-desc">Based on ${hourlyRate}/hr loaded staff cost</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-title">
            <span>Net Operating Value</span>
            <TrendingUp size={16} color="var(--color-primary)" />
          </div>
          <div className="kpi-val">${netOperatingValue}</div>
          <div className="kpi-desc">Net after $350 fee & ${directUsageCost} usage</div>
        </div>
      </div>

      {/* Formula & Breakdown Ledger */}
      <div className="ledger-card">
        <div className="ledger-header">
          <BarChart3 size={18} />
          <h3>Math Breakdown & Baseline Scrutiny</h3>
        </div>

        <div className="ledger-formula-box">
          <code>
            net_minutes = manual_baseline_minutes ({manualBaselineMinutes}m) - human_review_minutes (
            {humanReviewMinutes}m) - rework_minutes ({reworkMinutes}m)
          </code>
        </div>

        <div className="ledger-table">
          <div className="ledger-row">
            <span className="col-item">Total Completed Work Units</span>
            <span className="col-val">{totalWorkUnits} units</span>
          </div>
          <div className="ledger-row">
            <span className="col-item">Agreed Manual Baseline Time</span>
            <span className="col-val">18 minutes / unit (42.6 total hours)</span>
          </div>
          <div className="ledger-row">
            <span className="col-item">Observed Human Review & Approvals</span>
            <span className="col-val negative">-4.1 hours</span>
          </div>
          <div className="ledger-row">
            <span className="col-item">Observed Rework & Corrections</span>
            <span className="col-val negative">-0.5 hours</span>
          </div>
          <div className="ledger-row highlight">
            <span className="col-item">Net Staff Hours Recovered</span>
            <span className="col-val">{netHours} hours</span>
          </div>
          <div className="ledger-row">
            <span className="col-item">Direct Model / API Micro-Cost</span>
            <span className="col-val">${directUsageCost} (8,450,000 micro-USD)</span>
          </div>
        </div>

        <div className="ledger-footer-note">
          <Info size={14} />
          <span>
            Note: Capacity value is an estimate of recovered staff labor hours. It does not represent
            guaranteed cash savings unless overtime, contractor, or hiring budgets were directly
            reduced.
          </span>
        </div>
      </div>

      {/* Hourly Rate Customizer */}
      <div className="rate-adjuster-card">
        <label htmlFor="hourly-rate-input">Adjust Your Team Loaded Hourly Rate ($/hr):</label>
        <div className="rate-input-group">
          <span>$</span>
          <input
            id="hourly-rate-input"
            type="number"
            min={15}
            max={250}
            value={hourlyRate}
            onChange={(e) => setHourlyRate(Math.max(1, parseInt(e.target.value, 10) || 1))}
          />
          <span className="rate-suffix">/ hour</span>
        </div>
      </div>
    </div>
  );
}
