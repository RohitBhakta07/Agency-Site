export interface WorkUnitRecord {
  id: string;
  tenantId: string;
  runId: string;
  serviceKey: 'leads' | 'support' | 'onboarding' | 'voice';
  businessReference: string;
  hoursRecovered: number;
  status: 'completed' | 'verified';
  createdAt: string;
}

export interface RoiSummary {
  tenantId: string;
  hourlyRateUsd: number;
  totalWorkUnits: number;
  totalHoursRecovered: number;
  grossValueRecoveredUsd: number;
  directRunningCostUsd: number;
  netValueGeneratedUsd: number;
  roiMultiplier: number;
  categoryBreakdown: {
    serviceKey: 'leads' | 'support' | 'onboarding' | 'voice';
    name: string;
    units: number;
    hours: number;
    valueUsd: number;
  }[];
}

export interface WorkerHeartbeat {
  role: string;
  name: string;
  status: 'healthy' | 'degraded' | 'offline';
  lastPing: string;
  activeTasks: number;
  uptimePercentage: number;
}
