export const REFRESH_MS = 2 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 10_000;

// category -> service name -> statuspage API URL
export const SERVICES: Record<string, Record<string, string>> = {
  atlassian: {
    analytics: 'https://analytics.status.atlassian.com/api/v2/status.json',
    atlas: 'https://atlas.status.atlassian.com/api/v2/status.json',
    compass: 'https://compass.status.atlassian.com/api/v2/status.json',
    confluence: 'https://confluence.status.atlassian.com/api/v2/status.json',
    developer: 'https://developer.status.atlassian.com/api/v2/status.json',
    'jira-service-management':
      'https://jira-service-management.status.atlassian.com/api/v2/status.json',
    'jira-software':
      'https://jira-software.status.atlassian.com/api/v2/status.json',
    guard: 'https://guard.status.atlassian.com/api/v2/status.json',
    opsgenie: 'https://opsgenie.status.atlassian.com/api/v2/status.json',
    partners: 'https://partners.status.atlassian.com/api/v2/status.json',
    support: 'https://support.status.atlassian.com/api/v2/status.json',
    trello: 'https://trello.status.atlassian.com/api/v2/status.json',
  },
  serverless: {
    supabase: 'https://status.supabase.com/api/v2/status.json',
    render: 'https://status.render.com/api/v2/status.json',
    flyio: 'https://status.flyio.net/api/v2/status.json',
    cloudflare: 'https://www.cloudflarestatus.com/api/v2/status.json',
    netlify: 'https://www.netlifystatus.com/api/v2/status.json',
    vercel: 'https://www.vercel-status.com/api/v2/status.json',
  },
  crypto: {
    hedera: 'https://status.hedera.com/api/v2/status.json',
    solana: 'https://status.solana.com/api/v2/status.json',
    polygon: 'https://status.polygon.technology/api/v2/status.json',
  },
  'version control': {
    bitbucket: 'https://bitbucket.status.atlassian.com/api/v2/status.json',
    github: 'https://www.githubstatus.com/api/v2/status.json',
    npm: 'https://status.npmjs.org/api/v2/status.json',
  },
};

export const INDICATOR_STATE: Record<string, ServiceState> = {
  none: 'ok',
  minor: 'degraded',
  major: 'outage',
  critical: 'outage',
  maintenance: 'maintenance',
};

export type ServiceState =
  'ok' | 'degraded' | 'outage' | 'maintenance' | 'pending' | 'unknown';

export interface ServiceStatus {
  state: ServiceState;
  description: string;
  url: string;
  fetchedAt: number;
}

export type StatusMap = Record<string, ServiceStatus>;

interface StatusPageResponse {
  status?: {
    indicator?: unknown;
    description?: unknown;
  };
  page?: {
    url?: unknown;
  };
}

export const statusPageUrl = (apiUrl: string): string =>
  apiUrl.replace(/\/api\/v2\/status\.json$/, '/');

export const totalServices = (): number =>
  Object.values(SERVICES).reduce(
    (total, services) => total + Object.keys(services).length,
    0
  );

const normalizeSearch = (value: string): string =>
  value.toLowerCase().replace(/-/g, ' ');

export const matches = (
  name: string,
  category: string,
  query: string
): boolean => {
  const normalized = normalizeSearch(query.trim());
  if (!normalized) return true;
  return (
    normalizeSearch(name).includes(normalized) ||
    normalizeSearch(category).includes(normalized)
  );
};

export const fetchStatus = async (
  name: string,
  url: string
): Promise<{ name: string; status: ServiceStatus }> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as StatusPageResponse;
    const indicator =
      typeof data.status?.indicator === 'string' ? data.status.indicator : '';
    const description =
      typeof data.status?.description === 'string'
        ? data.status.description
        : '';
    const pageUrl =
      typeof data.page?.url === 'string' ? data.page.url : statusPageUrl(url);
    return {
      name,
      status: {
        state: INDICATOR_STATE[indicator] ?? 'unknown',
        description,
        url: pageUrl,
        fetchedAt: Date.now(),
      },
    };
  } catch {
    return {
      name,
      status: {
        state: 'unknown',
        description: 'status unavailable',
        url: statusPageUrl(url),
        fetchedAt: Date.now(),
      },
    };
  } finally {
    clearTimeout(timer);
  }
};

export const refreshAll = async (): Promise<StatusMap> => {
  const jobs = Object.values(SERVICES).flatMap((services) =>
    Object.entries(services).map(([name, url]) => fetchStatus(name, url))
  );
  const results = await Promise.all(jobs);
  const next: StatusMap = {};
  results.forEach(({ name, status }) => {
    next[name] = status;
  });
  return next;
};
