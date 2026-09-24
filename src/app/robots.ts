import type { MetadataRoute } from 'next';
import { AGENCY_PROFILE } from '@/content/agency';

export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.NODE_ENV === 'production' && !process.env.VERCEL_ENV?.includes('preview');

  if (!isProduction) {
    // Block web crawlers from indexing development/preview deployments
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    };
  }

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${AGENCY_PROFILE.siteUrl}/sitemap.xml`,
  };
}
