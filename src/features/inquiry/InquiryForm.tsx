'use client';

import React, { useState, useEffect } from 'react';
import { ServiceInterest, InquiryResult } from './types';
import { CheckCircle2, AlertCircle, Send, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface InquiryFormProps {
  initialService?: ServiceInterest;
}

export function InquiryForm({ initialService = 'unsure' }: InquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState<ServiceInterest>(initialService);
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionResult, setSubmissionResult] = useState<InquiryResult | null>(null);

  // Generate unique idempotency key once when form loads
  useEffect(() => {
    setIdempotencyKey(`idemp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  }, []);

  // Update service if prop changes
  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setSubmissionResult(null);

    // Client-side pre-validation
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Full name is required.';
    if (!email.trim() || !email.includes('@')) errors.email = 'Valid work email is required.';
    if (!company.trim()) errors.company = 'Company name is required.';
    if (!message.trim() || message.trim().length < 20) {
      errors.message = 'Please provide at least 20 characters about your current workflow.';
    }
    if (!consent) errors.consent = 'You must acknowledge the privacy notice.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          service,
          message: message.trim(),
          consent,
          honeypot,
          idempotencyKey,
        }),
      });

      const data: InquiryResult = await response.json();
      setSubmissionResult(data);

      if (!data.ok && data.errors) {
        setFormErrors(data.errors);
      }
    } catch {
      setSubmissionResult({
        ok: false,
        code: 'UNAVAILABLE',
        message: 'Network connection error. You can also email us directly at hello@relaystudio.agency.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submissionResult?.ok) {
    return (
      <div className="inquiry-success-card card" role="status" aria-live="polite">
        <div className="success-icon-wrap">
          <CheckCircle2 size={48} className="success-icon" />
        </div>
        <h3 className="success-title">Inquiry Received</h3>
        <p className="success-reference">
          Reference Code: <strong>{submissionResult.reference}</strong>
        </p>
        <p className="success-desc">
          Thank you, {name}. Our automation architects will review your workflow requirements against our launch patterns. You will receive an initial response within 1 business day.
        </p>
        <div className="success-actions">
          <Link href="/services" className="btn btn-secondary">
            Explore Services
          </Link>
          <Link href="/" className="btn btn-primary">
            Return to Homepage <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="inquiry-form card" onSubmit={handleSubmit} noValidate>
      {/* Top Error Summary Banner */}
      {submissionResult && !submissionResult.ok && (
        <div className="error-summary-banner" role="alert">
          <AlertCircle size={20} className="error-banner-icon" />
          <div className="error-banner-content">
            <strong>Submission Notice:</strong>
            <p>{submissionResult.message}</p>
          </div>
        </div>
      )}

      {/* Honeypot hidden field */}
      <input
        type="text"
        name="honeypot"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="form-grid">
        {/* Name */}
        <div className="form-group">
          <label htmlFor="inquiry-name" className="form-label">
            Full Name <span className="required">*</span>
          </label>
          <input
            id="inquiry-name"
            type="text"
            className={`form-input ${formErrors.name ? 'error' : ''}`}
            placeholder="e.g. Marcus Vance"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            required
            aria-describedby={formErrors.name ? 'inquiry-name-error' : undefined}
          />
          {formErrors.name && (
            <span id="inquiry-name-error" className="form-error">
              {formErrors.name}
            </span>
          )}
        </div>

        {/* Email */}
        <div className="form-group">
          <label htmlFor="inquiry-email" className="form-label">
            Work Email <span className="required">*</span>
          </label>
          <input
            id="inquiry-email"
            type="email"
            className={`form-input ${formErrors.email ? 'error' : ''}`}
            placeholder="marcus@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
            required
            aria-describedby={formErrors.email ? 'inquiry-email-error' : undefined}
          />
          {formErrors.email && (
            <span id="inquiry-email-error" className="form-error">
              {formErrors.email}
            </span>
          )}
        </div>
      </div>

      <div className="form-grid">
        {/* Company */}
        <div className="form-group">
          <label htmlFor="inquiry-company" className="form-label">
            Company / Agency <span className="required">*</span>
          </label>
          <input
            id="inquiry-company"
            type="text"
            className={`form-input ${formErrors.company ? 'error' : ''}`}
            placeholder="e.g. Horizon Creative"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            disabled={isSubmitting}
            required
            aria-describedby={formErrors.company ? 'inquiry-company-error' : undefined}
          />
          {formErrors.company && (
            <span id="inquiry-company-error" className="form-error">
              {formErrors.company}
            </span>
          )}
        </div>

        {/* Service Interest */}
        <div className="form-group">
          <label htmlFor="inquiry-service" className="form-label">
            Primary Workflow Focus <span className="required">*</span>
          </label>
          <select
            id="inquiry-service"
            className={`form-select ${formErrors.service ? 'error' : ''}`}
            value={service}
            onChange={(e) => setService(e.target.value as ServiceInterest)}
            disabled={isSubmitting}
          >
            <option value="leads">Lead Intake & Follow-Up ($1,500 Pilot)</option>
            <option value="support">Support Triage Assistant ($1,500 Pilot)</option>
            <option value="onboarding">Client Onboarding Workflow ($1,500 Pilot)</option>
            <option value="unsure">Need advice / Workflow Audit ($300)</option>
          </select>
          {formErrors.service && (
            <span id="inquiry-service-error" className="form-error">
              {formErrors.service}
            </span>
          )}
        </div>
      </div>

      {/* Message */}
      <div className="form-group">
        <label htmlFor="inquiry-message" className="form-label">
          Describe Your Current Manual Bottleneck <span className="required">*</span>
        </label>
        <textarea
          id="inquiry-message"
          rows={4}
          className={`form-textarea ${formErrors.message ? 'error' : ''}`}
          placeholder="Which tools does your team use (HubSpot, Zendesk, Slack, Asana)? How many hours per week are spent on manual copying, triage, or handoffs?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isSubmitting}
          required
          aria-describedby={formErrors.message ? 'inquiry-message-error' : 'inquiry-message-hint'}
        />
        <div className="message-meta-row">
          <span id="inquiry-message-hint" className="form-hint">
            Minimum 20 characters. Bounded to 2,000 characters.
          </span>
          <span className="char-count">{message.length} / 2000</span>
        </div>
        {formErrors.message && (
          <span id="inquiry-message-error" className="form-error">
            {formErrors.message}
          </span>
        )}
      </div>

      {/* Privacy Consent */}
      <div className="form-group consent-group">
        <label className="consent-label">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            disabled={isSubmitting}
            className="consent-checkbox"
          />
          <span>
            I acknowledge the{' '}
            <Link href="/privacy" target="_blank" className="consent-link">
              Privacy Policy
            </Link>
            . My details will be used solely for scheduling and proposing pilot automation scope.
          </span>
        </label>
        {formErrors.consent && <span className="form-error">{formErrors.consent}</span>}
      </div>

      {/* Submit Button */}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-lg submit-btn" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Validating & Submitting...
            </>
          ) : (
            <>
              <Send size={18} />
              Submit Discovery Request
            </>
          )}
        </button>
        <p className="fallback-note">
          Direct email inquiry: <a href="mailto:hello@relaystudio.agency">hello@relaystudio.agency</a>
        </p>
      </div>
    </form>
  );
}
