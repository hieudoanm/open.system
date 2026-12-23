import type { Metadata } from 'next';
import { SystemInfo } from '@/components/SystemInfo';
import { OG_IMAGE_URL, SITE_URL } from '@/lib/site';

const DESCRIPTION =
  'Inspect the device, browser, display, hardware, network, battery and storage signals exposed to your browser — collected locally and never uploaded.';

export const metadata: Metadata = {
  title: 'Browser system information',
  description: DESCRIPTION,
  keywords: [
    'browser system information',
    'browser telemetry',
    'device capabilities',
    'WebGL renderer',
    'battery status API',
    'storage estimate',
  ],
  alternates: {
    canonical: '/info/',
    types: {
      'text/markdown': [
        {
          url: '/info/index.md',
          title: 'Browser system information in Markdown',
        },
      ],
    },
  },
  openGraph: {
    title: 'Browser system information — OpenSystem',
    description: DESCRIPTION,
    url: `${SITE_URL}info/`,
    type: 'website',
    images: [OG_IMAGE_URL],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Browser system information — OpenSystem',
    description: DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
};

const INFO_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${SITE_URL}info/#webpage`,
  url: `${SITE_URL}info/`,
  name: 'Browser system information — OpenSystem',
  description: DESCRIPTION,
  inLanguage: 'en-US',
  isPartOf: { '@id': `${SITE_URL}#website` },
  about: {
    '@type': 'Thing',
    name: 'Browser-exposed system information',
    description:
      'Device, display, hardware, network, battery and storage capabilities exposed by a web browser.',
  },
};

const InfoPage = () => (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(INFO_JSON_LD) }}
    />
    <SystemInfo />
  </>
);

export default InfoPage;
