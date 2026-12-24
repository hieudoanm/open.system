import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StatusPage, { metadata } from '../status/page';

vi.mock('@/components/ServiceStatus', () => ({
  ServiceStatus: () => <div>Mock service status monitor</div>,
}));

describe('StatusPage', () => {
  it('renders the service monitor with page structured data', () => {
    const { container } = render(<StatusPage />);

    expect(screen.getByText('Mock service status monitor')).toBeInTheDocument();
    const script = container.querySelector(
      'script[type="application/ld+json"]'
    );
    expect(script).not.toBeNull();
    const jsonLd = JSON.parse(script?.textContent ?? '{}') as {
      '@type': string;
      name: string;
      about: { name: string };
    };
    expect(jsonLd['@type']).toBe('WebPage');
    expect(jsonLd.name).toBe('Service status — OpenSystem');
    expect(jsonLd.about.name).toBe('Public service status monitoring');
  });

  it('exports canonical, social and Markdown alternate metadata', () => {
    expect(metadata.title).toBe('Service status');
    expect(metadata.description).toContain('public service status');
    expect(metadata.alternates).toMatchObject({
      canonical: '/status/',
      types: {
        'text/markdown': [
          {
            url: '/status/index.md',
            title: 'Service status monitor in Markdown',
          },
        ],
      },
    });
    expect(metadata.openGraph).toMatchObject({
      title: 'Service status — OpenSystem',
      url: 'https://hieudoanm.github.io/open.system/status/',
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
  });
});
