'use client';

import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PiArrowClockwise,
  PiArrowSquareOut,
  PiMagnifyingGlass,
} from 'react-icons/pi';
import {
  REFRESH_MS,
  SERVICES,
  ServiceState,
  StatusMap,
  matches,
  refreshAll,
  statusPageUrl,
  totalServices,
} from '@/lib/service-status';

const STATE_LABELS: { state: ServiceState; label: string }[] = [
  { state: 'ok', label: 'Operational' },
  { state: 'degraded', label: 'Degraded' },
  { state: 'outage', label: 'Outage' },
  { state: 'maintenance', label: 'Maintenance' },
  { state: 'pending', label: 'Checking' },
  { state: 'unknown', label: 'Unknown' },
];

const STATE_TEXT = Object.fromEntries(
  STATE_LABELS.map(({ state, label }) => [state, label])
) as Record<ServiceState, string>;

const DOT_CLASSES: Record<ServiceState, string> = {
  ok: 'bg-success',
  degraded: 'bg-warning',
  outage: 'bg-error',
  maintenance: 'bg-info',
  pending: 'bg-base-content/30',
  unknown: 'bg-base-content/50',
};

const serviceName = (name: string): string => name.replace(/-/g, ' ');

export const ServiceStatus: FC = () => {
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [query, setQuery] = useState('');
  const [updatedAt, setUpdatedAt] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const refreshingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const next = await refreshAll();
      setStatuses(next);
      const times = Object.values(next).map((status) => status.fetchedAt);
      setUpdatedAt(times.length ? Math.max(...times) : 0);
    } finally {
      refreshingRef.current = false;
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const counts = useMemo(() => {
    const next = Object.fromEntries(
      STATE_LABELS.map(({ state }) => [state, 0])
    ) as Record<ServiceState, number>;
    Object.values(statuses).forEach((status) => {
      next[status.state] += 1;
    });
    next.pending += Math.max(0, totalServices() - Object.keys(statuses).length);
    return next;
  }, [statuses]);

  const groups = useMemo(
    () =>
      Object.entries(SERVICES)
        .map(([category, services]) => ({
          category,
          entries: Object.keys(services)
            .filter((name) => matches(name, category, query))
            .map((name) => ({
              name,
              url: services[name],
              status: statuses[name],
            })),
        }))
        .filter((group) => group.entries.length > 0),
    [statuses, query]
  );

  const fetched = Object.keys(statuses).length;
  const shown = groups.reduce(
    (total, group) => total + group.entries.length,
    0
  );
  const updatedLabel = updatedAt
    ? new Date(updatedAt).toLocaleTimeString()
    : 'not yet';

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-16">
      <header className="mb-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <p className="text-base-content/50 mb-4 font-mono text-xs tracking-[0.22em] uppercase">
            Service monitor
          </p>
          <h1 className="text-base-content m-0 max-w-3xl text-4xl leading-tight font-bold tracking-tight text-balance md:text-6xl">
            Service status, without the tab sprawl.
          </h1>
          <p className="text-base-content/60 mt-5 max-w-2xl text-lg">
            Search and refresh public statuspage signals for developer,
            serverless, crypto and version-control services. Requests go
            directly from your browser to each provider — never through an
            OpenSystem server.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void refresh()}
              className="btn btn-primary">
              <PiArrowClockwise className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Checking' : 'Refresh'}
            </button>
            <a
              href="https://www.githubstatus.com/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost">
              GitHub status <PiArrowSquareOut />
            </a>
          </div>
        </div>
        <div className="card border-base-300 bg-base-100 border p-6">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-base-content font-mono text-3xl font-semibold tabular-nums">
                {totalServices()}
              </p>
              <p className="text-base-content/50 mt-1 text-xs">services</p>
            </div>
            <div>
              <p className="text-success font-mono text-3xl font-semibold tabular-nums">
                {counts.ok}
              </p>
              <p className="text-base-content/50 mt-1 text-xs">operational</p>
            </div>
            <div>
              <p className="text-base-content font-mono text-3xl font-semibold tabular-nums">
                {Math.round(REFRESH_MS / 60000)}
              </p>
              <p className="text-base-content/50 mt-1 text-xs">min refresh</p>
            </div>
          </div>
          <p className="text-base-content/50 mt-6 text-center text-xs">
            Last updated {updatedLabel}
          </p>
        </div>
      </header>

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <PiMagnifyingGlass className="text-base-content/40" />
          <input
            type="search"
            aria-label="Search services"
            placeholder="Search services or categories…"
            autoComplete="off"
            className="grow"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2" aria-live="polite">
          {STATE_LABELS.map(({ state, label }) =>
            counts[state] ? (
              <span key={state} className="badge badge-lg gap-1.5">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${DOT_CLASSES[state]}`}
                />
                {label}
                <span className="font-mono">{counts[state]}</span>
              </span>
            ) : null
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {groups.map(({ category, entries }) => (
          <section
            key={category}
            className="card border-base-300 bg-base-100 border p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-base-content/60 m-0 text-xs font-semibold tracking-[0.2em] uppercase">
                {category}
              </h2>
              <span className="text-base-content/50 font-mono text-xs">
                {entries.length}
              </span>
            </div>
            <div className="divide-base-300 divide-y rounded-xl">
              {entries.map(({ name, url, status }) => {
                const current = status ?? {
                  state: 'pending' as ServiceState,
                  description: '',
                  url: statusPageUrl(url),
                  fetchedAt: 0,
                };
                return (
                  <a
                    key={name}
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:bg-base-200 flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors">
                    <span
                      role="img"
                      aria-label={STATE_TEXT[current.state]}
                      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${DOT_CLASSES[current.state]}`}
                    />
                    <span className="text-sm font-medium first-letter:uppercase">
                      {serviceName(name)}
                    </span>
                    {current.description && (
                      <span className="text-base-content/50 ml-auto truncate text-xs">
                        {current.description}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {shown === 0 && (
        <p className="text-base-content/50 mt-6 text-sm">
          No matching services.
        </p>
      )}
      <p className="text-base-content/40 mt-8 text-xs">
        {fetched} / {totalServices()} services checked · refreshes every{' '}
        {REFRESH_MS / 60000} minutes
      </p>
    </main>
  );
};
