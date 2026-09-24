import type { Metadata } from 'next';
import Link from 'next/link';
import {
  SECURITY_PRINCIPLES,
  TECHNICAL_CONTROLS,
  OWASP_COMPLIANCE,
} from '@/content/security';
import { ShieldCheck, Lock, AlertTriangle, Terminal, CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Security Architecture & Safety Boundaries | Relay Studio',
  description:
    'Our security baseline: Human-in-the-loop gates, tenant credential isolation, prompt injection defenses, and strict OWASP Top 10 for LLM compliance.',
  alternates: {
    canonical: '/security',
  },
};

export default function SecurityPage() {
  return (
    <div style={{ padding: 'var(--spacing-16) 0 var(--spacing-24)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '820px', marginBottom: 'var(--spacing-16)' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--spacing-2)',
              padding: '4px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-surface-subtle)',
              border: '1px solid var(--color-border)',
              fontSize: 'var(--font-size-xs)',
              fontWeight: 600,
              color: 'var(--color-primary-dark)',
              marginBottom: 'var(--spacing-4)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Engineering Security Architecture
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.4rem, 4vw, 3.8rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              marginBottom: 'var(--spacing-6)',
            }}
          >
            Autonomous execution without uncontrolled risk.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-xl)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.6,
            }}
          >
            We do not sell black-box autonomous agents with open execution rights. Every automation is engineered with deterministic logic, strict privilege boundaries, and mandatory human authorization before destructive actions occur.
          </p>
        </div>

        {/* Core Principles */}
        <div style={{ marginBottom: 'var(--spacing-20)' }}>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              marginBottom: 'var(--spacing-8)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--spacing-3)',
            }}
          >
            <ShieldCheck size={28} style={{ color: 'var(--color-primary)' }} />
            Core Architectural Principles
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'var(--spacing-6)',
            }}
          >
            {SECURITY_PRINCIPLES.map((principle, idx) => (
              <div
                key={principle.title}
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--spacing-8)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--font-size-xs)',
                      color: 'var(--color-primary)',
                      fontWeight: 700,
                      marginBottom: 'var(--spacing-3)',
                    }}
                  >
                    RULE // 0{idx + 1}
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'var(--font-size-lg)',
                      fontWeight: 600,
                      marginBottom: 'var(--spacing-3)',
                    }}
                  >
                    {principle.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-text-muted)',
                      lineHeight: 1.6,
                      marginBottom: 'var(--spacing-6)',
                    }}
                  >
                    {principle.description}
                  </p>
                </div>
                <div
                  style={{
                    padding: 'var(--spacing-3) var(--spacing-4)',
                    background: 'var(--color-surface-subtle)',
                    borderRadius: 'var(--radius-md)',
                    borderLeft: '3px solid var(--color-primary)',
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  <strong style={{ color: 'var(--color-text-main)' }}>Standard: </strong>
                  {principle.enforcement}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Controls Matrix */}
        <div style={{ marginBottom: 'var(--spacing-20)' }}>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-2xl)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              marginBottom: 'var(--spacing-4)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--spacing-3)',
            }}
          >
            <Lock size={28} style={{ color: 'var(--color-primary)' }} />
            Application & System Safeguards
          </h2>
          <p
            style={{
              fontSize: 'var(--font-size-base)',
              color: 'var(--color-text-muted)',
              marginBottom: 'var(--spacing-8)',
              maxWidth: '720px',
            }}
          >
            Verified technical standards deployed across client workflow runners, webhook ingest points, and public marketing interfaces.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--spacing-6)',
            }}
          >
            {TECHNICAL_CONTROLS.map((control) => (
              <div
                key={control.category}
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--spacing-6)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-2)',
                    marginBottom: 'var(--spacing-3)',
                  }}
                >
                  <CheckCircle2 size={18} style={{ color: 'var(--color-primary)' }} />
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'var(--font-size-base)',
                      fontWeight: 600,
                    }}
                  >
                    {control.category}
                  </h3>
                </div>
                <p
                  style={{
                    fontSize: 'var(--font-size-sm)',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.6,
                    marginBottom: 'var(--spacing-4)',
                  }}
                >
                  {control.description}
                </p>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-primary-dark)',
                    background: 'var(--color-surface-subtle)',
                    padding: 'var(--spacing-2) var(--spacing-3)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  Evidence: {control.verification}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* OWASP LLM Top 10 Defensive Strategy */}
        <div
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-2xl)',
            padding: 'var(--spacing-10)',
            marginBottom: 'var(--spacing-16)',
          }}
        >
          <div style={{ maxWidth: '780px', marginBottom: 'var(--spacing-8)' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--spacing-2)',
                color: '#D97706',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--font-size-xs)',
                fontWeight: 600,
                marginBottom: 'var(--spacing-2)',
              }}
            >
              <AlertTriangle size={16} /> OWASP AI DEFENSE ALIGNMENT
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--font-size-2xl)',
                fontWeight: 700,
                marginBottom: 'var(--spacing-3)',
              }}
            >
              Mitigating OWASP Top 10 for Agentic AI
            </h2>
            <p style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
              Prompting an LLM to "be secure" is not a security architecture. We deploy multi-layered boundaries to neutralize hostile injections, privilege escalation, and unintended data exfiltration.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 'var(--spacing-6)',
            }}
          >
            {OWASP_COMPLIANCE.map((item) => (
              <div
                key={item.risk}
                style={{
                  background: 'var(--color-surface-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--spacing-6)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--color-text-light)',
                    marginBottom: 'var(--spacing-2)',
                  }}
                >
                  {item.code}
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'var(--font-size-md)',
                    fontWeight: 600,
                    marginBottom: 'var(--spacing-3)',
                  }}
                >
                  {item.risk}
                </h3>
                <p
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.6,
                    marginBottom: 'var(--spacing-3)',
                  }}
                >
                  <strong>Mitigation: </strong>
                  {item.mitigation}
                </p>
                <div
                  style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-primary-dark)',
                    fontWeight: 500,
                  }}
                >
                  Validation: {item.testApproach}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA / Link to Pilot */}
        <div
          style={{
            background: 'var(--color-surface-subtle)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--spacing-8) var(--spacing-10)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--spacing-6)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div>
            <h3
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--font-size-xl)',
                fontWeight: 700,
                marginBottom: 'var(--spacing-2)',
              }}
            >
              Review our supervised pilot methodology.
            </h3>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
              See how we test failure modes, prompt injection edge cases, and human escalation queues before live release.
            </p>
          </div>
          <Link href="/how-it-works" className="btn btn-primary">
            Explore 4-Stage Delivery <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
