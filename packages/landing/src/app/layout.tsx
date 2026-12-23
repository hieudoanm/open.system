import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import { BASE } from '@/lib/paths';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('open-system-theme');if(!t){t='open-system-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/open.system';
const LOGO = `${BASE}/logo.svg`;

const NAV_LINKS: { label: string; href: string }[] = [
  { label: 'Features', href: '/#features' },
  { label: 'Install', href: '/#install' },
  { label: 'Browser info', href: '/info/' },
];

const DESCRIPTION =
  'OpenSystem is a native Rust system information app for macOS — live CPU, memory, storage, network, GPU and battery telemetry in a polished Linear-inspired interface.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/open.system/'),
  title: {
    default: 'OpenSystem — native macOS system information',
    template: '%s — OpenSystem',
  },
  description: DESCRIPTION,
  keywords: [
    'macOS',
    'system information',
    'Rust',
    'Rune',
    'CPU monitor',
    'memory monitor',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'developer tools',
  openGraph: {
    siteName: 'OpenSystem',
    type: 'website',
    title: 'OpenSystem — native macOS system information',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/open.system/',
  },
  twitter: { card: 'summary' },
  icons: {
    icon: [{ url: `${BASE}/favicon.svg`, type: 'image/svg+xml' }],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'OpenSystem',
      url: 'https://hieudoanm.github.io/open.system/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'OpenSystem',
      applicationCategory: 'SystemApplication',
      operatingSystem: 'macOS',
      url: 'https://hieudoanm.github.io/open.system/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareSourceCode',
      name: 'OpenSystem',
      codeRepository: GITHUB,
      programmingLanguage: 'Rust',
      license: 'https://opensource.org/licenses/MIT',
    },
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="open-system-light"
    className={inter.className}
    suppressHydrationWarning>
    <body
      suppressHydrationWarning
      className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="OpenSystem"
        logoSrc={LOGO}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="OpenSystem"
        tagline="macOS system information · MIT licensed"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
