import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AGENCY_PROFILE } from '@/content/agency';
import { InquiryForm } from '@/features/inquiry/InquiryForm';
import { Calendar, Clock, ShieldCheck, Mail, ArrowUpRight, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Book a Discovery Call & Inquire | Relay Studio',
  description:
    'Schedule a 20-minute operational assessment or submit your automation requirements. Clear scope, verified human boundaries, fixed USD pricing.',
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  return (
    <div style={{ padding: 'var(--spacing-16) 0 var(--spacing-24)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '780px', marginBottom: 'var(--spacing-12)' }}>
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
            Direct Engagement
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(2.2rem, 4vw, 3.4rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
              marginBottom: 'var(--spacing-4)',
            }}
          >
            Start with an operational discovery call.
          </h1>
          <p
            style={{
              fontSize: 'var(--font-size-lg)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.6,
            }}
          >
            No sales pitches or vague AI promises. We examine your recurring workflows, determine if automation is viable, and outline exact scope and human safety boundaries.
          </p>
        </div>

        {/* Two-Column Grid: Left (Inquiry Form), Right (Booking & Expectations) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 'var(--spacing-10)',
            alignItems: 'start',
          }}
        >
          {/* Left Column: Inquiry Form with Suspense Boundary */}
          <div>
            <div
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--spacing-8)',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ marginBottom: 'var(--spacing-6)' }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: 'var(--font-size-xl)',
                    fontWeight: 600,
                    marginBottom: 'var(--spacing-2)',
                  }}
                >
                  Send an Inquiry Brief
                </h2>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>
                  Submit your workflow context. We review within one business day ({AGENCY_PROFILE.timezone}).
                </p>
              </div>

              <Suspense
                fallback={
                  <div style={{ padding: 'var(--spacing-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    Loading inquiry brief...
                  </div>
                }
              >
                <InquiryForm />
              </Suspense>
            </div>
          </div>

          {/* Right Column: 20-min Discovery Booking & Standards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
            {/* Direct Booking Card */}
            <div
              style={{
                background: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--spacing-8)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-3)',
                  marginBottom: 'var(--spacing-4)',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-primary-dark)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <Calendar size={20} />
                </div>
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'var(--font-size-lg)',
                      fontWeight: 600,
                    }}
                  >
                    Prefer a direct conversation?
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                    20-minute fit & feasibility assessment
                  </p>
                </div>
              </div>

              <p
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.6,
                  marginBottom: 'var(--spacing-6)',
                }}
              >
                Book directly on the founder calendar. We evaluate task volume, system APIs, and whether a deterministic or model-assisted workflow fits your budget.
              </p>

              <div
                style={{
                  padding: 'var(--spacing-4)',
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  marginBottom: 'var(--spacing-6)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--spacing-2)',
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                  <Clock size={14} style={{ color: 'var(--color-primary)' }} />
                  <span>Duration: 20 minutes (remote video call)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                  <ShieldCheck size={14} style={{ color: 'var(--color-primary)' }} />
                  <span>Timezone: Displayed in your local browser time</span>
                </div>
              </div>

              <a
                href="https://cal.com/relay-studio/discovery"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Open Discovery Calendar <ArrowUpRight size={16} />
              </a>
              <span
                style={{
                  display: 'block',
                  textAlign: 'center',
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-light)',
                  marginTop: 'var(--spacing-2)',
                }}
              >
                External booking hosted on Cal.com
              </span>
            </div>

            {/* What Happens on the Call Card */}
            <div
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--spacing-8)',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'var(--font-size-md)',
                  fontWeight: 600,
                  marginBottom: 'var(--spacing-4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-2)',
                }}
              >
                <HelpCircle size={18} style={{ color: 'var(--color-primary)' }} />
                What happens during discovery:
              </h3>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--spacing-3)',
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <li style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>1.</span>
                  <span><strong>Process Breakdown:</strong> We map the exact manual steps and time spent per week.</span>
                </li>
                <li style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>2.</span>
                  <span><strong>API Feasibility:</strong> We inspect your CRM, inbox, and ticketing tool accessibility.</span>
                </li>
                <li style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>3.</span>
                  <span><strong>Boundary Definition:</strong> We agree on where human review is required before external actions fire.</span>
                </li>
                <li style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>4.</span>
                  <span><strong>Decision:</strong> If there is a fit, we issue a bounded $1,500 pilot proposal. If not, we tell you candidly.</span>
                </li>
              </ul>
            </div>

            {/* Direct Contact & Fallback */}
            <div
              style={{
                padding: 'var(--spacing-4) var(--spacing-6)',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 'var(--font-size-sm)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)' }}>
                <Mail size={16} style={{ color: 'var(--color-text-light)' }} />
                <span style={{ color: 'var(--color-text-muted)' }}>Direct Founder Inquiries:</span>
              </div>
              <a
                href={`mailto:${AGENCY_PROFILE.contactEmail}`}
                style={{
                  fontWeight: 600,
                  color: 'var(--color-primary-dark)',
                  textDecoration: 'none',
                }}
              >
                {AGENCY_PROFILE.contactEmail}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
