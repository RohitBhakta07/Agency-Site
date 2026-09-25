'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Shield, Mail, CheckCircle2, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const supabase = createClient();

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      setMessage({
        type: 'error',
        text: 'Authentication service is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and anon key.',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/api/auth/callback`,
        },
      });

      if (error) {
        setMessage({
          type: 'error',
          text: `Google OAuth error: ${error.message}. (Tip: Enable Google provider in Supabase Dashboard, or click the Instant Access button below).`,
        });
        setLoading(false);
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Google OAuth failed to initialize.',
      });
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    if (!supabase) {
      setMessage({
        type: 'error',
        text: 'Authentication service is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and anon key.',
      });
      return;
    }

    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });

    setLoading(false);
    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({
        type: 'success',
        text: 'Magic link dispatched! Note: Please click the link on THIS computer (not on your mobile phone), because the dev server is running on localhost:3000.',
      });
      setEmail('');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <Link href="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>

        <div className="login-header">
          <div className="brand-badge">
            <Shield size={16} className="brand-icon" />
            <span>Relay Office</span>
          </div>
          <h1>Sign In to Workspace</h1>
          <p>Access your automated client office, review approvals, and monitor live ROI.</p>
        </div>

        {message && (
          <div className={`message-banner ${message.type}`}>
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="login-actions">
          {/* Quick Demo Access Bypass */}
          <Link
            href="/workspace/demo/office"
            className="btn btn-primary demo-access-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              width: '100%',
              marginBottom: '1.25rem',
              background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
              fontWeight: 600,
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              color: '#ffffff',
              textDecoration: 'none',
            }}
          >
            <Sparkles size={16} />
            <span>Enter Demo Client Office (Instant Access)</span>
            <ArrowRight size={16} />
          </Link>

          <button
            type="button"
            className="btn btn-secondary google-btn"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="divider">
            <span>OR EMAIL</span>
          </div>

          <form onSubmit={handleMagicLink} className="magic-link-form">
            <div className="form-group">
              <label htmlFor="login-email">Work Email</label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
              {loading ? 'Sending link...' : 'Send Magic Link'}
            </button>
          </form>
        </div>

        <div className="login-footer">
          <p>
            By signing in, you agree to our{' '}
            <Link href="/terms">Terms of Service</Link> and{' '}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
