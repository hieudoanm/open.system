import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FETCH_TIMEOUT_MS,
  INDICATOR_STATE,
  fetchStatus,
  matches,
  refreshAll,
  statusPageUrl,
  totalServices,
} from '../service-status';

const okResponse = (body: unknown) =>
  ({
    ok: true,
    json: () => Promise.resolve(body),
  }) as Response;

const errorResponse = (status = 503) =>
  ({
    ok: false,
    status,
    json: () => Promise.resolve({}),
  }) as Response;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('service registry helpers', () => {
  it('counts every service in every category', () => {
    expect(totalServices()).toBe(24);
  });

  it('derives canonical status page URLs from statuspage API URLs', () => {
    expect(statusPageUrl('https://example.com/api/v2/status.json')).toBe(
      'https://example.com/'
    );
    expect(statusPageUrl('https://example.com/custom')).toBe(
      'https://example.com/custom'
    );
  });

  it('matches empty queries, service names and categories case-insensitively', () => {
    expect(matches('github', 'version control', '')).toBe(true);
    expect(matches('github', 'version control', 'GIT')).toBe(true);
    expect(matches('github', 'version control', 'VERSION')).toBe(true);
    expect(matches('jira-software', 'atlassian', 'jira software')).toBe(true);
    expect(matches('jira-software', 'atlassian', 'JIRA-SOFTWARE')).toBe(true);
    expect(matches('vercel', 'serverless', 'vercel')).toBe(true);
    expect(matches('vercel', 'serverless', '   ')).toBe(true);
    expect(matches('vercel', 'serverless', 'atlassian')).toBe(false);
  });

  it('maps statuspage indicators to display states', () => {
    expect(INDICATOR_STATE.none).toBe('ok');
    expect(INDICATOR_STATE.minor).toBe('degraded');
    expect(INDICATOR_STATE.major).toBe('outage');
    expect(INDICATOR_STATE.critical).toBe('outage');
    expect(INDICATOR_STATE.maintenance).toBe('maintenance');
  });
});

describe('fetchStatus', () => {
  it('fetches and maps a complete statuspage response', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1234);
    const fetchMock = vi.fn().mockResolvedValue(
      okResponse({
        status: {
          indicator: 'minor',
          description: 'Partially degraded service',
        },
        page: { url: 'https://status.example.com' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchStatus('github', 'https://api.example.com/status.json')
    ).resolves.toEqual({
      name: 'github',
      status: {
        state: 'degraded',
        description: 'Partially degraded service',
        url: 'https://status.example.com',
        fetchedAt: 1234,
      },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/status.json',
      expect.objectContaining({
        cache: 'no-store',
        signal: expect.any(AbortSignal),
      })
    );
  });

  it.each([
    ['none', 'ok'],
    ['major', 'outage'],
    ['critical', 'outage'],
    ['maintenance', 'maintenance'],
    ['unexpected', 'unknown'],
  ])('maps indicator %s to %s', async (indicator, state) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        okResponse({
          status: { indicator, description: 'status' },
          page: {},
        })
      )
    );

    const result = await fetchStatus('service', 'https://example.com/status');
    expect(result.status.state).toBe(state);
    expect(result.status.url).toBe('https://example.com/status');
  });

  it('falls back for missing or malformed response fields', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({})));

    const result = await fetchStatus('service', 'https://example.com/status');
    expect(result.status).toMatchObject({
      state: 'unknown',
      description: '',
      url: 'https://example.com/status',
    });
  });

  it('uses the canonical status page URL when response fields are missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({})));

    const result = await fetchStatus(
      'service',
      'https://example.com/api/v2/status.json'
    );
    expect(result.status.url).toBe('https://example.com/');
  });

  it('returns an unavailable unknown status for HTTP errors', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(5678);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(errorResponse(502)));

    await expect(
      fetchStatus('service', 'https://example.com/status')
    ).resolves.toEqual({
      name: 'service',
      status: {
        state: 'unknown',
        description: 'status unavailable',
        url: 'https://example.com/status',
        fetchedAt: 5678,
      },
    });
  });

  it('uses the canonical status page URL for failed statuspage requests', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(errorResponse(503)));

    const result = await fetchStatus(
      'service',
      'https://example.com/api/v2/status.json'
    );
    expect(result.status).toMatchObject({
      state: 'unknown',
      url: 'https://example.com/',
    });
  });

  it('returns an unavailable unknown status for network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('network unavailable'))
    );

    const result = await fetchStatus('service', 'https://example.com/status');
    expect(result.status).toMatchObject({
      state: 'unknown',
      description: 'status unavailable',
    });
  });

  it('aborts requests that exceed the fetch timeout', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(42);
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new DOMException('aborted', 'AbortError'));
            });
          })
      )
    );

    const resultPromise = fetchStatus('service', 'https://example.com/status');
    await vi.advanceTimersByTimeAsync(FETCH_TIMEOUT_MS);

    await expect(resultPromise).resolves.toEqual({
      name: 'service',
      status: {
        state: 'unknown',
        description: 'status unavailable',
        url: 'https://example.com/status',
        fetchedAt: 10042,
      },
    });
  });
});

describe('refreshAll', () => {
  it('collects a status entry for every registered service', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(999);
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        const github = url.includes('githubstatus');
        return Promise.resolve(
          okResponse({
            status: {
              indicator: github ? 'critical' : 'none',
              description: github ? 'Major outage' : 'All systems operational',
            },
            page: { url: `https://page.example/${url.split('/')[2]}` },
          })
        );
      })
    );

    const statuses = await refreshAll();
    expect(Object.keys(statuses)).toHaveLength(totalServices());
    expect(statuses.github).toMatchObject({
      state: 'outage',
      description: 'Major outage',
      fetchedAt: 999,
    });
    expect(statuses.npm).toMatchObject({
      state: 'ok',
      description: 'All systems operational',
    });
    expect(statuses.vercel.url).toBe(
      'https://page.example/www.vercel-status.com'
    );
  });
});
