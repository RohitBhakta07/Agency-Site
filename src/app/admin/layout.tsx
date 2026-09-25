'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldAlert,
  Server,
  Users,
  GitBranch,
  Terminal,
  ArrowLeft,
} from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { label: 'System Overview', href: '/admin', icon: Server },
    { label: 'Tenants & Workspaces', href: '/admin/tenants', icon: Users },
    { label: 'Active Runs & Queue', href: '/admin/runs', icon: GitBranch },
    { label: 'Incident Triage', href: '/admin/incidents', icon: ShieldAlert, badge: '0' },
  ];

  return (
    <div className="admin-shell">
      {/* Admin Top Header */}
      <header className="admin-header">
        <div className="admin-header-left">
          <Link href="/" className="admin-back-link">
            <ArrowLeft size={16} />
            <span>Public Site</span>
          </Link>
          <div className="admin-brand">
            <Terminal size={18} className="admin-icon" />
            <span className="admin-title">FOUNDER CONTROL ROOM</span>
          </div>
          <span className="admin-badge">SYSTEM OPERATOR</span>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.badge && <span className="admin-pill">{item.badge}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="admin-header-right">
          <Link href="/workspace/demo/office" className="btn btn-secondary btn-sm">
            <span>Client Office View</span>
          </Link>
        </div>
      </header>

      {/* Main Admin View */}
      <main className="admin-main">{children}</main>
    </div>
  );
}
