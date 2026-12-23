import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import InfoPage, { metadata } from '../info/page';

vi.mock('@/components/SystemInfo', () => ({
  SystemInfo: () => <div>system info component</div>,
}));

describe('InfoPage', () => {
  it('renders browser telemetry and page-level structured data', () => {
    const { container } = render(<InfoPage />);
    expect(screen.getByText('system info component')).toBeInTheDocument();

    const script = container.querySelector(
      'script[type="application/ld+json"]'
    );
    expect(script).not.toBeNull();
    const jsonLd = JSON.parse(script?.textContent ?? '{}') as {
      '@type': string;
      url: string;
      about: { name: string };
    };
    expect(jsonLd['@type']).toBe('WebPage');
    expect(jsonLd.url).toBe('https://hieudoanm.github.io/open.system/info/');
    expect(jsonLd.about.name).toBe('Browser-exposed system information');
  });

  it('exports SEO metadata for the telemetry route', () => {
    expect(metadata.title).toBe('Browser system information');
    expect(metadata.alternates).toMatchObject({
      canonical: '/info/',
      types: {
        'text/markdown': [
          {
            url: '/info/index.md',
            title: 'Browser system information in Markdown',
          },
        ],
      },
    });
    expect(metadata.description).toContain('never uploaded');
  });
});
