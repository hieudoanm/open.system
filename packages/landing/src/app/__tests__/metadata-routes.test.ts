import { readFileSync } from 'node:fs';
import type { MetadataRoute } from 'next';
import { describe, expect, it } from 'vitest';
import manifest from '../manifest';
import robots from '../robots';
import sitemap from '../sitemap';

describe('sitemap', () => {
  it('contains the canonical home and info routes exactly once', () => {
    const entries: MetadataRoute.Sitemap = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toEqual([
      'https://hieudoanm.github.io/open.system/',
      'https://hieudoanm.github.io/open.system/info/',
    ]);
    expect(new Set(urls).size).toBe(urls.length);
    expect(entries[0]).toMatchObject({
      changeFrequency: 'weekly',
      priority: 1,
    });
    expect(entries[1]).toMatchObject({
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  });
});

describe('robots', () => {
  it('welcomes search and AI crawlers and points to the sitemap', () => {
    const result = robots();
    expect(result.sitemap).toBe(
      'https://hieudoanm.github.io/open.system/sitemap.xml'
    );
    expect(result.rules).toEqual([
      { userAgent: '*', allow: '/' },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-User',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
          'CCBot',
        ],
        allow: '/',
      },
    ]);
  });
});

describe('manifest', () => {
  it('describes the installable application with production scoped URLs', () => {
    const result = manifest();
    expect(result).toMatchObject({
      name: 'OpenSystem — native macOS system information',
      short_name: 'OpenSystem',
      id: '/open.system/',
      start_url: '/open.system/',
      scope: '/open.system/',
      display: 'standalone',
    });
    expect(result.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: '/open.system/favicon.ico' }),
        expect.objectContaining({
          src: '/open.system/logo.svg',
          purpose: 'any',
        }),
      ])
    );
  });
});

describe('GEO text files', () => {
  it('ships llms.txt with canonical links and direct facts', () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    expect(llms).toContain('# OpenSystem');
    expect(llms).toContain('https://github.com/hieudoanm/open.system');
    expect(llms).toContain('https://hieudoanm.github.io/open.system/info/');
    expect(llms).toContain('local-first and privacy-first');
    expect(llms).toContain(
      '[OpenSystem overview](https://hieudoanm.github.io/open.system/index.md)'
    );
    expect(llms).toContain(
      '[Browser telemetry](https://hieudoanm.github.io/open.system/info/index.md)'
    );
  });

  it('ships Markdown alternates for the home and info pages', () => {
    const home = readFileSync('public/index.md', 'utf8');
    const info = readFileSync('public/info/index.md', 'utf8');
    expect(home).toContain('# OpenSystem');
    expect(home).toContain('## Frequently asked questions');
    expect(home).toContain('cargo run --release');
    expect(info).toContain('# Browser system information');
    expect(info).toContain('zero network requests');
  });

  it('ships an expanded llms-full.txt with concise answers for AI systems', () => {
    const full = readFileSync('public/llms-full.txt', 'utf8');
    expect(full).toContain('## Direct answers');
    expect(full).toContain('### Does OpenSystem upload system information?');
    expect(full).toContain('No. OpenSystem is local-only.');
    expect(full).toContain('cargo run --release');
  });

  it('ships humans.txt attribution', () => {
    const humans = readFileSync('public/humans.txt', 'utf8');
    expect(humans).toContain('Project: OpenSystem');
    expect(humans).toContain(
      'Source: https://github.com/hieudoanm/open.system'
    );
  });
});
