'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import {
  Shield,
  Building2,
  Cpu,
  CheckSquare,
  BarChart3,
  LogOut,
  ExternalLink,
  PhoneCall,
} from 'lucide-react';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const params = useParams();
  const slug = (params?.slug as string) || 'demo';

  const navItems = [
    { label: '3D Office', href: `/workspace/${slug}/office`, icon: Building2 },
    { label: 'Automations', href: `/workspace/${slug}/automations`, icon: Cpu },
    { label: 'Voice AI', href: `/workspace/${slug}/voice`, icon: PhoneCall },
    { label: 'Approvals', href: `/workspace/${slug}/approvals`, icon: CheckSquare, badge: '1' },
    { label: 'Value & ROI', href: `/workspace/${slug}/reports`, icon: BarChart3 },
  ];

  return (
    <div className="workspace-shell">
      {/* Top Bar */}
      <header className="workspace-header">
        <div className="workspace-header-left">
          <Link href="/" className="workspace-brand">
            <Shield size={18} className="brand-icon" />
            <span className="brand-name">Relay Office</span>
          </Link>
          <div className="workspace-badge">
            <span className="tenant-name">{slug.toUpperCase()} WORKSPACE</span>
            <span className="status-dot"></span>
          </div>
        </div>

        <nav className="workspace-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`workspace-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="workspace-header-right">
          <Link href="/admin" className="btn-admin-switch">
            <span>Admin</span>
            <ExternalLink size={14} />
          </Link>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className="btn-signout" title="Sign Out">
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="workspace-main">{children}</main>
    </div>
  );
}
