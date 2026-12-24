import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const sitemap = (): MetadataRoute.Sitemap => [
  { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
  { url: `${SITE_URL}info/`, changeFrequency: 'monthly', priority: 0.8 },
  { url: `${SITE_URL}status/`, changeFrequency: 'weekly', priority: 0.7 },
];

export default sitemap;
