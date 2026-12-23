'use client';

import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { PiArrowClockwise, PiCheck, PiCopy } from 'react-icons/pi';
import { collectAsyncGroups, SpecGroup, syncGroups } from '@/lib/system-info';

const toneClass = (tone?: string): string => {
  if (tone === 'good') return 'text-success';
  if (tone === 'warn') return 'text-warning';
  return 'text-base-content';
};

export const SystemInfo: FC = () => {
  const [sync, setSync] = useState<SpecGroup[]>([]);
  const [asyncGroups, setAsyncGroups] = useState<SpecGroup[]>([]);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const collect = useCallback(async () => {
    setRefreshing(true);
    setAsyncGroups([]);
    setSync(syncGroups());
    const groups = await collectAsyncGroups();
    setAsyncGroups(groups);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setSync(syncGroups());
        return collectAsyncGroups();
      })
      .then((groups) => {
        if (!cancelled) setAsyncGroups(groups);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = useMemo(() => [...sync, ...asyncGroups], [sync, asyncGroups]);
  const specCount = groups.reduce(
    (count, group) => count + group.boxes.length,
    0
  );

  const copyReport = async () => {
    const report = groups
      .map((group) => [
        `# ${group.title}`,
        ...group.boxes.map((box) => `${box.label}: ${box.value}`),
      ])
      .map((lines) => lines.join('\n'))
      .join('\n\n');
    await navigator.clipboard.writeText(report);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-16">
      <header className="mb-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
        <div>
          <p className="text-base-content/50 mb-4 font-mono text-xs tracking-[0.22em] uppercase">
            Browser telemetry
          </p>
          <h1 className="text-base-content m-0 max-w-3xl text-4xl leading-tight font-bold tracking-tight text-balance md:text-6xl">
            Your system, decoded live.
          </h1>
          <p className="text-base-content/60 mt-5 max-w-2xl text-lg">
            A privacy-first readout of the browser, display, hardware, network,
            battery and storage capabilities exposed to this page. Nothing
            leaves your device.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={collect} className="btn btn-primary">
              <PiArrowClockwise className={refreshing ? 'animate-spin' : ''} />{' '}
              Refresh
            </button>
            <button
              type="button"
              onClick={copyReport}
              className="btn btn-ghost">
              {copied ? <PiCheck /> : <PiCopy />}{' '}
              {copied ? 'Copied' : 'Copy report'}
            </button>
          </div>
        </div>
        <div className="card border-base-300 bg-base-100 border p-6">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-base-content font-mono text-3xl font-semibold tabular-nums">
                {groups.length}
              </p>
              <p className="text-base-content/50 mt-1 text-xs">groups</p>
            </div>
            <div>
              <p className="text-base-content font-mono text-3xl font-semibold tabular-nums">
                {specCount}
              </p>
              <p className="text-base-content/50 mt-1 text-xs">signals</p>
            </div>
            <div>
              <p className="text-success font-mono text-3xl font-semibold tabular-nums">
                0
              </p>
              <p className="text-base-content/50 mt-1 text-xs">requests</p>
            </div>
          </div>
          <div className="bg-base-300 mt-6 h-1.5 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, specCount * 2.5)}%` }}
            />
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((group) => (
          <section
            key={group.title}
            className="card border-base-300 bg-base-100 border p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-base-content/50 font-mono text-[11px] tracking-[0.2em] uppercase">
                  {group.eyebrow}
                </p>
                <h2 className="text-base-content m-0 mt-1 text-xl leading-tight font-semibold">
                  {group.title}
                </h2>
              </div>
              <span className="border-base-300 text-base-content/60 rounded-full border px-2.5 py-1 text-xs whitespace-nowrap">
                {group.boxes.length} fields
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {group.boxes.map((box) => (
                <div
                  key={box.label}
                  className={`border-base-300 bg-base-200 rounded-xl border p-4 ${
                    box.wide ? 'sm:col-span-2' : ''
                  }`}>
                  <p className="text-base-content/50 mb-2 text-[10px] font-medium tracking-[0.18em] uppercase">
                    {box.label}
                  </p>
                  <p
                    className={`font-mono text-sm break-words ${toneClass(box.tone)}`}>
                    {box.value}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
};
