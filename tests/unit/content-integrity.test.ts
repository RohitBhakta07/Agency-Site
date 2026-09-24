import { describe, it, expect } from 'vitest';
import { AGENCY_SERVICES, LAUNCH_SERVICES, EXPANSION_SERVICES } from '@/content/services';
import { packagesData, commercialPrinciples } from '@/content/packages';
import { AGENCY_FAQS } from '@/content/faqs';
import { DEMO_SCENARIOS } from '@/features/demo/fixtures';

describe('Content and Blueprint Integrity', () => {
  it('defines exactly 3 launch services as mandated by the blueprint', () => {
    expect(LAUNCH_SERVICES.length).toBe(3);
    const slugs = LAUNCH_SERVICES.map((s) => s.slug);
    expect(slugs).toContain('lead-intake');
    expect(slugs).toContain('support-triage');
    expect(slugs).toContain('client-onboarding');
  });

  it('ensures each service has clear human boundaries and acceptance criteria', () => {
    for (const service of AGENCY_SERVICES) {
      expect(service.humanBoundary).toBeDefined();
      expect(service.humanBoundary.length).toBeGreaterThan(15);
      expect(service.acceptanceEvidence).toBeDefined();
      expect(service.acceptanceEvidence.length).toBeGreaterThan(15);
      expect(service.setupFee).toBeDefined();
    }
  });

  it('verifies implementation packages match USD hypotheses', () => {
    const audit = packagesData.find((p) => p.id === 'audit');
    expect(audit).toBeDefined();
    expect(audit?.price).toContain('300');

    const pilot = packagesData.find((p) => p.id === 'pilot');
    expect(pilot).toBeDefined();
    expect(pilot?.price).toContain('1,500');

    const system = packagesData.find((p) => p.id === 'system');
    expect(system).toBeDefined();
    expect(system?.price).toContain('4,500');
  });

  it('verifies care retainers match USD hypotheses', () => {
    const care = packagesData.find((p) => p.id === 'care-single');
    expect(care).toBeDefined();
    expect(care?.price).toContain('350');

    const systemCare = packagesData.find((p) => p.id === 'care-system');
    expect(systemCare).toBeDefined();
    expect(systemCare?.price).toContain('750');
  });

  it('contains zero fake customer claims, no fabricated badges or unbacked claims in FAQs', () => {
    for (const faq of AGENCY_FAQS) {
      const text = (faq.question + ' ' + faq.answer).toLowerCase();
      expect(text).not.toContain('guaranteed 100% accuracy');
      expect(text).not.toContain('unlimited ai');
      expect(text).not.toContain('fortune 500 clients');
    }
  });

  it('verifies commercial principles declare client data ownership and no unlimited AI', () => {
    expect(commercialPrinciples.noUnlimitedAi).toContain('We do not sell "unlimited AI"');
    expect(commercialPrinciples.vendorAccounts).toContain('client-owned accounts');
  });

  it('demo scenarios strictly cover the 3 launch workflows with explicit failure handling', () => {
    expect(DEMO_SCENARIOS.length).toBe(3);
    const supportScenario = DEMO_SCENARIOS.find((s) => s.id === 'support');
    expect(supportScenario).toBeDefined();
    // Verify that support scenario includes an exception branch
    expect(supportScenario?.hasExceptionExample).toBe(true);
    expect(supportScenario?.steps.some((st) => st.status === 'exception')).toBe(true);
  });
});

