import type { Metadata } from 'next';
import { SystemInfo } from '@/components/SystemInfo';

export const metadata: Metadata = {
  title: 'System information',
  description:
    'Inspect the device, browser, display, hardware, network, battery and storage signals exposed to your browser.',
  alternates: { canonical: '/info/' },
};

const InfoPage = () => <SystemInfo />;

export default InfoPage;
