import { describe, it, expect } from 'vitest';
import { RoiCalculator } from '@/features/reporting/roi-calculator';
import { WorkUnitRecord } from '@/features/reporting/types';
import { globalWorkerQueue } from '@/features/automation/queue';

describe('Phase 6: Verifiable Value & ROI Ledger, CSV Export & Founder Admin Operations', () => {
  describe('RoiCalculator & Capacity Recovery Accounting', () => {
    it('computes baseline hours and gross capacity value with default hourly wage', () => {
      const units: WorkUnitRecord[] = [
        {
          id: 'u1',
          tenantId: 'tenant-abc',
          runId: 'r1',
          serviceKey: 'leads',
          businessReference: 'CRM-101',
          hoursRecovered: 0.25,
          status: 'verified',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'u2',
          tenantId: 'tenant-abc',
          runId: 'r2',
          serviceKey: 'support',
          businessReference: 'ZD-201',
          hoursRecovered: 0.35,
          status: 'verified',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'u3',
          tenantId: 'tenant-abc',
          runId: 'r3',
          serviceKey: 'onboarding',
          businessReference: 'ASANA-301',
          hoursRecovered: 2.5,
          status: 'verified',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'u4',
          tenantId: 'tenant-abc',
          runId: 'r4',
          serviceKey: 'voice',
          businessReference: 'BK-401',
          hoursRecovered: 0.15,
          status: 'verified',
          createdAt: new Date().toISOString(),
        },
      ];

      // Total hours = 0.25 + 0.35 + 2.5 + 0.15 = 3.25 hrs -> rounded to 3.3 or 3.25
      const summary = RoiCalculator.calculateRoi(units, {
        tenantId: 'tenant-abc',
        hourlyRateUsd: 40,
        totalCostMicroUsd: 5_000_000, // $5.00
      });

      expect(summary.totalWorkUnits).toBe(4);
      expect(summary.hourlyRateUsd).toBe(40);
      expect(summary.totalHoursRecovered).toBeCloseTo(3.3, 1);
      // Gross value = ~3.25 * 40 = 130
      expect(summary.grossValueRecoveredUsd).toBe(130);
      expect(summary.directRunningCostUsd).toBe(5.0);
      expect(summary.netValueGeneratedUsd).toBe(125); // 130 - 5
      expect(summary.roiMultiplier).toBe(26.0); // 130 / 5 = 26x
      expect(summary.categoryBreakdown.length).toBe(4);
    });

    it('dynamically adapts calculations when the user adjusts the operational wage slider', () => {
      const seedUnits = RoiCalculator.getSeedWorkUnits();
      expect(seedUnits.length).toBe(184); // 42 leads + 76 support + 14 onboarding + 52 voice

      const summaryAt25 = RoiCalculator.calculateRoi(seedUnits, { hourlyRateUsd: 25 });
      const summaryAt60 = RoiCalculator.calculateRoi(seedUnits, { hourlyRateUsd: 60 });

      expect(summaryAt60.grossValueRecoveredUsd).toBeGreaterThan(summaryAt25.grossValueRecoveredUsd);
      expect(summaryAt60.roiMultiplier).toBeGreaterThan(summaryAt25.roiMultiplier);
    });

    it('generates a well-formatted CSV suitable for executive QBR presentations', () => {
      const seedUnits = RoiCalculator.getSeedWorkUnits();
      const summary = RoiCalculator.calculateRoi(seedUnits, {
        tenantId: 'acme-corp',
        hourlyRateUsd: 50,
      });

      const csv = RoiCalculator.generateCsv(summary);
      expect(csv).toContain('Relay Office — Business Value & Capacity Recovery Report');
      expect(csv).toContain('Tenant ID,acme-corp');
      expect(csv).toContain('Hourly Operational Wage Rate,$50/hr');
      expect(csv).toContain('"Lead Intake & Qualification"');
      expect(csv).toContain('"Support Triage & Knowledge Drafting"');
      expect(csv).toContain('"Client Onboarding & Project Deployments"');
      expect(csv).toContain('"Autonomous Voice Telephony Bookings"');
    });
  });

  describe('Founder Admin DLQ & Recovery Operations', () => {
    it('manages Dead-Letter Queue items and allows manual requeue', () => {
      globalWorkerQueue.clear();

      // Enqueue a task
      const task = globalWorkerQueue.enqueue('tenant-test', 'run-123', 'hubspot', { leadId: 'lead-999' });

      expect(globalWorkerQueue.getPendingItems().some((t) => t.id === task.id)).toBe(true);

      // Simulate 3 failures to trigger Dead-Letter Queue
      globalWorkerQueue.markFailed(task.id, 'Failure attempt 1');
      globalWorkerQueue.markFailed(task.id, 'Failure attempt 2');
      const finalStatus = globalWorkerQueue.markFailed(task.id, 'Failure attempt 3: Downstream API down');

      expect(finalStatus.status).toBe('dlq');
      expect(globalWorkerQueue.getDLQItems().some((d) => d.id === task.id)).toBe(true);

      // Retry the DLQ item
      const retrySuccess = globalWorkerQueue.retryDLQItem(task.id);
      expect(retrySuccess).toBe(true);

      // Verify task was removed from DLQ and re-added to pending queue
      expect(globalWorkerQueue.getDLQItems().some((d) => d.id === task.id)).toBe(false);
      expect(globalWorkerQueue.getPendingItems().some((t) => t.id === task.id)).toBe(true);

      // Retrying a non-existent task returns false
      const nonExistentRetry = globalWorkerQueue.retryDLQItem('non_existent_task_id');
      expect(nonExistentRetry).toBe(false);
    });
  });
});
