'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { agencyConfig } from '@/content/agency';
import { Menu, X, ArrowRight, Layers } from 'lucide-react';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu whenever pathname changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="site-header">
      <div className="container header-container">
        {/* Brand Logo */}
        <Link href="/" className="brand-logo" aria-label="Relay Studio Homepage">
          <div className="logo-icon-wrap">
            <Layers size={20} className="logo-icon" />
          </div>
          <span className="brand-name">{agencyConfig.name}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          {agencyConfig.navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Primary Action Button */}
        <div className="header-actions">
          <Link href="/login" className="btn btn-sm btn-secondary header-login">
            Client Office
          </Link>
          <Link href="/contact" className="btn btn-sm btn-primary header-cta">
            Book Discovery <ArrowRight size={14} />
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu-drawer"
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-menu-drawer" className="mobile-drawer" role="dialog" aria-modal="true">
          <div className="container mobile-drawer-inner">
            <nav className="mobile-nav-links" aria-label="Mobile Navigation">
              {agencyConfig.navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="mobile-drawer-footer">
              <Link
                href="/contact"
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Book Discovery Call <ArrowRight size={16} />
              </Link>
              <p className="mobile-support-text">Direct email: {agencyConfig.contactEmail}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
