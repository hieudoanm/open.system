import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HomePage, { metadata } from '../page';

describe('HomePage', () => {
  it('renders the hero, features, install, browser signals and CTA sections', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /macOS system information, without the clutter/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /everything important, nothing ornamental/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /one cargo command away/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /companion browser tools/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /understand the machine beneath the work/i,
      })
    ).toBeInTheDocument();
  });

  it('shows real build commands in the install terminal', () => {
    const { container } = render(<HomePage />);
    expect(container.textContent).toContain(
      'git clone https://github.com/hieudoanm/open.system'
    );
    expect(container.textContent).toContain(
      'cd open.system/packages/apps/desktop/rune'
    );
    expect(container.textContent).toContain('cargo run --release');
    expect(container.textContent).toContain(
      'Finished `release` profile [optimized]'
    );
  });

  it('links to GitHub and browser telemetry', () => {
    render(<HomePage />);
    expect(
      screen.getAllByRole('link', { name: /install opensystem/i })[0]
    ).toHaveAttribute('href', '#install');
    expect(
      screen.getAllByRole('link', { name: /inspect this browser/i })[0]
    ).toHaveAttribute('href', '/info');
    expect(
      screen.getByRole('link', { name: /view on github/i })
    ).toHaveAttribute('href', 'https://github.com/hieudoanm/open.system');
    expect(
      screen.getByRole('link', { name: /open service status/i })
    ).toHaveAttribute('href', '/status');
  });

  it('renders citation-friendly FAQ content and FAQ structured data', () => {
    const { container } = render(<HomePage />);
    expect(screen.getByText('What is OpenSystem?')).toBeInTheDocument();
    expect(
      screen.getByText('Does OpenSystem upload system information?')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/native macOS system information app written in Rust/)
    ).toBeInTheDocument();

    const scripts = [
      ...container.querySelectorAll('script[type="application/ld+json"]'),
    ];
    expect(scripts).toHaveLength(1);
    const jsonLd = JSON.parse(scripts[0].textContent ?? '{}') as {
      '@type': string;
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(jsonLd['@type']).toBe('FAQPage');
    expect(jsonLd.mainEntity).toHaveLength(5);
    expect(jsonLd.mainEntity.map((item) => item.name)).toContain(
      'Is OpenSystem built with Electron or a webview?'
    );
    expect(jsonLd.mainEntity.map((item) => item.name)).toContain(
      'Does the service status page use network requests?'
    );
  });

  it('exports canonical metadata for the home page', () => {
    expect(metadata.alternates).toMatchObject({
      canonical: '/',
      types: {
        'text/markdown': [
          { url: '/index.md', title: 'OpenSystem overview in Markdown' },
        ],
      },
    });
  });
});
