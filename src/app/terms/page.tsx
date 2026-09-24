import type { Metadata } from 'next';
import { TERMS_OF_SERVICE } from '@/content/legal';
import { AGENCY_PROFILE } from '@/content/agency';

export const metadata: Metadata = {
  title: 'Terms of Service | Relay Studio',
  description:
    'Commercial terms governing automation audits, implementation pilots, workflow systems, and monthly care retainers.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return (
    <div style={{ padding: 'var(--spacing-16) 0 var(--spacing-24)' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ marginBottom: 'var(--spacing-10)' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-primary)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 'var(--spacing-3)',
            }}
          >
            Commercial Agreement
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              marginBottom: 'var(--spacing-3)',
            }}
          >
            Terms of Service
          </h1>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-light)' }}>
            Last revised: {TERMS_OF_SERVICE.lastUpdated} · {AGENCY_PROFILE.legalEntity}
          </p>
        </div>

        <div
          style={{
            padding: 'var(--spacing-6)',
            background: 'var(--color-surface-subtle)',
            borderRadius: 'var(--radius-lg)',
            borderLeft: '4px solid var(--color-primary)',
            fontSize: 'var(--font-size-base)',
            color: 'var(--color-text-main)',
            lineHeight: 1.6,
            marginBottom: 'var(--spacing-12)',
          }}
        >
          {TERMS_OF_SERVICE.intro}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-10)' }}>
          {TERMS_OF_SERVICE.sections.map((section, idx) => (
            <div
              key={section.title}
              style={{
                borderBottom: idx === TERMS_OF_SERVICE.sections.length - 1 ? 'none' : '1px solid var(--color-border)',
                paddingBottom: 'var(--spacing-8)',
              }}
            >
              <h2
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--font-size-xl)',
                  fontWeight: 600,
                  marginBottom: 'var(--spacing-3)',
                }}
              >
                {idx + 1}. {section.title}
              </h2>
              <p
                style={{
                  fontSize: 'var(--font-size-base)',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.7,
                }}
              >
                {section.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
