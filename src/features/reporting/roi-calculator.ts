import { WorkUnitRecord, RoiSummary } from './types';

export class RoiCalculator {
  // Conservative baseline hours saved per delivered work unit
  private static readonly HOURS_SAVED_BENCHMARKS = {
    leads: 0.25, // 15 mins manual CRM entry & outreach draft
    support: 0.35, // 21 mins ticket categorization & knowledge synthesis
    onboarding: 2.5, // 150 mins board provisioning, milestone setup & kickoff call prep
    voice: 0.15, // 9 mins inbound call answering & calendar reservation entry
  };

  /**
   * Computes comprehensive business value & net ROI based on verified work units.
   */
  static calculateRoi(
    workUnits: WorkUnitRecord[],
    options?: {
      tenantId?: string;
      hourlyRateUsd?: number;
      totalCostMicroUsd?: number;
    }
  ): RoiSummary {
    const hourlyRate = options?.hourlyRateUsd ?? 35; // Default client operational wage: $35/hr
    const directCostUsd = (options?.totalCostMicroUsd ?? 18_450_000) / 1_000_000; // ~$18.45

    const breakdownMap: Record<
      'leads' | 'support' | 'onboarding' | 'voice',
      { name: string; units: number; hours: number; valueUsd: number }
    > = {
      leads: { name: 'Lead Intake & Qualification', units: 0, hours: 0, valueUsd: 0 },
      support: { name: 'Support Triage & Knowledge Drafting', units: 0, hours: 0, valueUsd: 0 },
      onboarding: { name: 'Client Onboarding & Project Deployments', units: 0, hours: 0, valueUsd: 0 },
      voice: { name: 'Autonomous Voice Telephony Bookings', units: 0, hours: 0, valueUsd: 0 },
    };

    let totalHours = 0;

    for (const unit of workUnits) {
      const benchmark = this.HOURS_SAVED_BENCHMARKS[unit.serviceKey] || 0.25;
      const hours = unit.hoursRecovered || benchmark;

      if (breakdownMap[unit.serviceKey]) {
        breakdownMap[unit.serviceKey].units += 1;
        breakdownMap[unit.serviceKey].hours += hours;
        breakdownMap[unit.serviceKey].valueUsd += hours * hourlyRate;
      }
      totalHours += hours;
    }

    const grossValue = totalHours * hourlyRate;
    const netValue = Math.max(0, grossValue - directCostUsd);
    const roiMultiplier = directCostUsd > 0 ? parseFloat((grossValue / directCostUsd).toFixed(1)) : 1.0;

    return {
      tenantId: options?.tenantId || 'default-tenant',
      hourlyRateUsd: hourlyRate,
      totalWorkUnits: workUnits.length,
      totalHoursRecovered: parseFloat(totalHours.toFixed(1)),
      grossValueRecoveredUsd: Math.round(grossValue),
      directRunningCostUsd: parseFloat(directCostUsd.toFixed(2)),
      netValueGeneratedUsd: Math.round(netValue),
      roiMultiplier,
      categoryBreakdown: Object.entries(breakdownMap).map(([key, val]) => ({
        serviceKey: key as 'leads' | 'support' | 'onboarding' | 'voice',
        name: val.name,
        units: val.units,
        hours: parseFloat(val.hours.toFixed(1)),
        valueUsd: Math.round(val.valueUsd),
      })),
    };
  }

  /**
   * Generates a clean CSV report suitable for Client Quarterly Business Reviews (QBR).
   */
  static generateCsv(summary: RoiSummary): string {
    const lines: string[] = [
      'Relay Office — Business Value & Capacity Recovery Report',
      `Tenant ID,${summary.tenantId}`,
      `Hourly Operational Wage Rate,$${summary.hourlyRateUsd}/hr`,
      `Total Hours Recovered,${summary.totalHoursRecovered} hrs`,
      `Gross Capacity Value Recovered,$${summary.grossValueRecoveredUsd}`,
      `Direct Cloud Running Cost,$${summary.directRunningCostUsd}`,
      `Net Economic Value Generated,$${summary.netValueGeneratedUsd}`,
      `Net ROI Ratio,${summary.roiMultiplier}x`,
      '',
      'Department,Work Units Completed,Hours Recovered,Value Recovered (USD)',
    ];

    for (const cat of summary.categoryBreakdown) {
      lines.push(`"${cat.name}",${cat.units},${cat.hours},$${cat.valueUsd}`);
    }

    return lines.join('\n');
  }

  /**
   * Generates realistic seed work units for demonstrations and initial client dashboards.
   */
  static getSeedWorkUnits(): WorkUnitRecord[] {
    const units: WorkUnitRecord[] = [];
    // 42 leads
    for (let i = 1; i <= 42; i++) {
      units.push({
        id: `unit_lead_${i}`,
        tenantId: 'demo',
        runId: `run_lead_${i}`,
        serviceKey: 'leads',
        businessReference: `CRM-LEAD-${1000 + i}`,
        hoursRecovered: 0.25,
        status: 'verified',
        createdAt: new Date(Date.now() - i * 3600000 * 3).toISOString(),
      });
    }
    // 76 support
    for (let i = 1; i <= 76; i++) {
      units.push({
        id: `unit_sup_${i}`,
        tenantId: 'demo',
        runId: `run_sup_${i}`,
        serviceKey: 'support',
        businessReference: `ZD-TICKET-${2000 + i}`,
        hoursRecovered: 0.35,
        status: 'verified',
        createdAt: new Date(Date.now() - i * 3600000 * 2).toISOString(),
      });
    }
    // 14 onboarding
    for (let i = 1; i <= 14; i++) {
      units.push({
        id: `unit_onb_${i}`,
        tenantId: 'demo',
        runId: `run_onb_${i}`,
        serviceKey: 'onboarding',
        businessReference: `ASANA-BOARD-${3000 + i}`,
        hoursRecovered: 2.5,
        status: 'verified',
        createdAt: new Date(Date.now() - i * 3600000 * 12).toISOString(),
      });
    }
    // 52 voice
    for (let i = 1; i <= 52; i++) {
      units.push({
        id: `unit_voc_${i}`,
        tenantId: 'demo',
        runId: `run_voc_${i}`,
        serviceKey: 'voice',
        businessReference: `BK-CONFIRM-${4000 + i}`,
        hoursRecovered: 0.15,
        status: 'verified',
        createdAt: new Date(Date.now() - i * 3600000 * 1.5).toISOString(),
      });
    }
    return units;
  }
}
