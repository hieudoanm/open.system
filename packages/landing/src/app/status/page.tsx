import type { Metadata } from 'next';
import { ServiceStatus } from '@/components/ServiceStatus';
import { OG_IMAGE_URL, SITE_URL } from '@/lib/site';

const DESCRIPTION =
  'Search and monitor public service status signals for developer, serverless, crypto and version-control platforms — requested directly from your browser.';

export const metadata: Metadata = {
  title: 'Service status',
  description: DESCRIPTION,
  keywords: [
    'service status',
    'statuspage monitor',
    'developer service status',
    'GitHub status',
    'Cloudflare status',
    'Vercel status',
  ],
  alternates: {
    canonical: '/status/',
    types: {
      'text/markdown': [
        {
          url: '/status/index.md',
          title: 'Service status monitor in Markdown',
        },
      ],
    },
  },
  openGraph: {
    title: 'Service status — OpenSystem',
    description: DESCRIPTION,
    url: `${SITE_URL}status/`,
    type: 'website',
    images: [OG_IMAGE_URL],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Service status — OpenSystem',
    description: DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

const STATUS_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${SITE_URL}status/#webpage`,
  url: `${SITE_URL}status/`,
  name: 'Service status — OpenSystem',
  description: DESCRIPTION,
  inLanguage: 'en-US',
  isPartOf: { '@id': `${SITE_URL}#website` },
  about: {
    '@type': 'Thing',
    name: 'Public service status monitoring',
    description:
      'A browser-based statuspage monitor for developer, serverless, crypto and version-control services.',
  },
};

const StatusPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(STATUS_JSON_LD) }}
    />
    <ServiceStatus />
  </>
);

export default StatusPage;
