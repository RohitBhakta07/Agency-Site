import type { Metadata } from 'next';
import '@/styles/globals.css';
import '@/styles/components.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { agencyConfig } from '@/content/agency';

export const metadata: Metadata = {
  title: {
    default: `${agencyConfig.name} — ${agencyConfig.positioning}`,
    template: `%s | ${agencyConfig.name}`,
  },
  description: agencyConfig.supportingCopy,
  keywords: [
    'AI automation agency',
    'productized automations',
    'lead intake automation',
    'support triage assistant',
    'client onboarding workflow',
    'B2B agency workflows',
    'HubSpot automation',
    'Zendesk AI triage',
    'Make and n8n workflows',
  ],
  authors: [{ name: agencyConfig.name }],
  metadataBase: new URL('https://relaystudio.agency'),
  openGraph: {
    title: `${agencyConfig.name} — ${agencyConfig.positioning}`,
    description: agencyConfig.supportingCopy,
    siteName: agencyConfig.name,
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Header />
        <main id="main-content" style={{ flex: 1 }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
