import type { Metadata, NextPage } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import {
  PiBatteryCharging,
  PiCpu,
  PiGauge,
  PiGraphicsCard,
  PiHardDrive,
  PiMemory,
  PiShieldCheck,
  PiWifiHigh,
} from 'react-icons/pi';
import CTA from '@/components/molecules/CTA';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import SectionHead from '@/components/molecules/SectionHead';
import Terminal from '@/components/molecules/Terminal';

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
    types: {
      'text/markdown': [
        { url: '/index.md', title: 'OpenSystem overview in Markdown' },
      ],
    },
  },
};

const GITHUB = 'https://github.com/hieudoanm/open.system';

const FEATURES: Feature[] = [
  {
    icon: PiCpu,
    title: 'Per-core CPU telemetry',
    body: 'Live core utilization, frequency, load averages and process counts are sampled with native system APIs.',
  },
  {
    icon: PiMemory,
    title: 'Memory pressure at a glance',
    body: 'Physical memory, swap pressure and wired versus available memory are rendered as calm, readable meters.',
  },
  {
    icon: PiHardDrive,
    title: 'Storage inventory',
    body: 'Mounted volumes, filesystems, capacity and free space are grouped into a dense but scannable table.',
  },
  {
    icon: PiWifiHigh,
    title: 'Network interfaces',
    body: 'Interface throughput, packet totals and addresses stay visible without opening another diagnostics tool.',
  },
  {
    icon: PiGraphicsCard,
    title: 'GPU and display context',
    body: 'Graphics hardware, acceleration details and display metadata sit beside the rest of the machine profile.',
  },
  {
    icon: PiBatteryCharging,
    title: 'Power and battery health',
    body: 'Charge state, cycle count, power source and battery condition are surfaced on portable Macs.',
  },
  {
    icon: PiGauge,
    title: 'Fast native rendering',
    body: 'A Rust and Rune interface keeps the app lightweight, immediate and free from an embedded browser shell.',
  },
  {
    icon: PiShieldCheck,
    title: 'Private by design',
    body: 'OpenSystem reads local machine state only. There are no accounts, analytics, cloud sync or background uploads.',
  },
];

const INSTALL_LINES = [
  '$ git clone https://github.com/hieudoanm/open.system',
  '$ cd open.system/packages/apps/desktop/rune',
  '$ cargo run --release',
  '    Finished `release` profile [optimized]',
  '    Running `target/release/open-system`',
];

const FAQS = [
  {
    question: 'What is OpenSystem?',
    answer:
      'OpenSystem is a native macOS system information app written in Rust. It shows CPU, memory, storage, network, GPU, display and battery telemetry in one quiet desktop interface.',
  },
  {
    question: 'Does OpenSystem upload system information?',
    answer:
      'No. OpenSystem is local-only. It has no accounts, analytics, cloud sync or telemetry upload, and the browser info page also keeps every reading on the device.',
  },
  {
    question: 'How do I run OpenSystem on macOS?',
    answer:
      'Clone the repository, enter packages/apps/desktop/rune, and run cargo run --release. The native binary reads macOS system data and starts the Rune interface.',
  },
  {
    question: 'Is OpenSystem built with Electron or a webview?',
    answer:
      'No. The desktop app uses Rust with the native Rune UI framework. It does not embed Chromium, Electron, Tauri or another browser shell.',
  },
  {
    question: 'Does the service status page use network requests?',
    answer:
      'Yes. The service status page intentionally requests public status APIs directly from the browser. OpenSystem does not proxy, receive, store or analyze those readings.',
  },
];

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  })),
};

const Meter: FC<{ label: string; value: string; width: string }> = ({
  label,
  value,
  width,
}) => (
  <div className="border-base-300 bg-base-100 rounded-xl border p-3">
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-base-content/60">{label}</span>
      <span className="font-mono font-medium tabular-nums">{value}</span>
    </div>
    <div className="bg-base-300 mt-3 h-1.5 overflow-hidden rounded-full">
      <div className="bg-primary h-full rounded-full" style={{ width }} />
    </div>
  </div>
);

const AppPreview: FC = () => (
  <div className="border-base-300 bg-base-200 overflow-hidden rounded-2xl border shadow-xl">
    <div className="border-base-300 flex items-center gap-2 border-b px-4 py-3">
      <span className="bg-base-content/25 h-2.5 w-2.5 rounded-full" />
      <span className="bg-base-content/25 h-2.5 w-2.5 rounded-full" />
      <span className="bg-base-content/25 h-2.5 w-2.5 rounded-full" />
      <span className="text-base-content/60 ml-2 text-xs font-medium">
        OpenSystem — MacBook Pro
      </span>
    </div>
    <div className="grid gap-4 p-4 sm:grid-cols-[0.72fr_1.28fr]">
      <aside className="space-y-2">
        {['Overview', 'CPU', 'Memory', 'Storage', 'Network', 'Power'].map(
          (item, index) => (
            <div
              key={item}
              className={`rounded-lg px-3 py-2 text-sm ${
                index === 0
                  ? 'bg-primary text-primary-content font-medium'
                  : 'text-base-content/60'
              }`}>
              {item}
            </div>
          )
        )}
      </aside>
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            ['CPU', '42%'],
            ['Memory', '18.4 GB'],
            ['Battery', '86%'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="border-base-300 bg-base-100 rounded-xl border p-3">
              <p className="text-base-content/50 text-[11px]">{label}</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
                {value}
              </p>
            </div>
          ))}
        </div>
        <Meter label="CPU load" value="42%" width="42%" />
        <Meter label="Memory" value="18.4 / 24 GB" width="76%" />
        <Meter label="Macintosh HD" value="412 / 926 GB" width="45%" />
        <div className="border-base-300 bg-base-100 rounded-xl border p-3">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium">Core utilization</span>
            <span className="text-base-content/50 font-mono text-xs">
              10 cores
            </span>
          </div>
          <div className="grid grid-cols-10 items-end gap-1.5">
            {[44, 61, 28, 72, 35, 49, 66, 30, 57, 39].map((height, index) => (
              <div
                key={index}
                className="bg-base-300 flex h-20 items-end rounded-md p-1">
                <div
                  className="bg-primary w-full rounded-sm"
                  style={{ height: `${height}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const HomePage: NextPage = () => (
  <main>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
    />
    <Hero
      title="macOS system information, without the clutter."
      description="OpenSystem is a native Rust desktop app that turns CPU, memory, storage, network, GPU and battery telemetry into a quiet monochrome command center."
      primary={{ label: 'Install OpenSystem', href: '#install' }}
      secondary={{ label: 'Inspect this browser', href: '/info/' }}
      stats={[
        { value: '7', label: 'telemetry groups' },
        { value: '1', label: 'native binary' },
        { value: '0', label: 'telemetry uploads' },
      ]}>
      <AppPreview />
    </Hero>

    <Features
      title="Everything important, nothing ornamental."
      description="A dense operations view for your Mac, designed with the same restraint as the rest of the Open family."
      features={FEATURES}
    />

    <section id="install" className="bg-base-200 py-20">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="text-base-content m-0 text-3xl leading-tight font-bold tracking-normal text-balance">
            One Cargo command away.
          </h2>
          <p className="text-base-content/60 mt-3 text-lg">
            Build the native Rune app from source. The binary samples macOS
            directly and starts with the same Linear-inspired interface shown
            above.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={GITHUB}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary">
              View on GitHub
            </a>
            <Link href="/info/" className="btn btn-ghost">
              Try browser telemetry
            </Link>
          </div>
        </div>
        <Terminal lines={INSTALL_LINES} />
      </div>
    </section>

    <section className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="Companion browser tools."
          description="Inspect the hardware signals your browser already exposes, or monitor public service statuspages directly from your browser."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            [
              'Browser info stays local',
              'Browser telemetry is collected in-memory and rendered locally in the page.',
            ],
            [
              'Copyable report',
              'Export a concise text report for support, debugging or documentation.',
            ],
            [
              'Live refresh',
              'Re-collect asynchronous battery, network and storage state on demand.',
            ],
            [
              'Service status',
              'Check public statuspage signals with search, grouping and automatic refresh.',
            ],
          ].map(([title, body]) => (
            <article
              key={title}
              className="card border-base-300 bg-base-100 border p-6">
              <h3 className="text-base-content m-0 mb-2 text-lg leading-tight">
                {title}
              </h3>
              <p className="text-base-content/60 text-sm">{body}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/status/" className="btn btn-primary">
            Open service status
          </Link>
          <Link href="/info/" className="btn btn-ghost">
            Open browser info
          </Link>
        </div>
      </div>
    </section>

    <section className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-4xl px-5">
        <SectionHead
          title="Answers in plain language."
          description="Concise facts for people, search engines and AI assistants reading this page."
        />
        <div className="space-y-4">
          {FAQS.map((faq) => (
            <details
              key={faq.question}
              className="group border-base-300 bg-base-100 rounded-2xl border p-5 open:shadow-sm">
              <summary className="text-base-content cursor-pointer list-none text-base font-semibold marker:hidden">
                <span className="inline-flex w-full items-center justify-between gap-4">
                  {faq.question}
                  <span className="text-base-content/40 transition-transform group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="text-base-content/60 mt-3 text-sm leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>

    <CTA
      title="Understand the machine beneath the work."
      description="Build OpenSystem locally or inspect the telemetry exposed to this browser."
      primary={{ label: 'Get started', href: '#install' }}
      secondary={{ label: 'Open /info', href: '/info/' }}
    />
  </main>
);

export default HomePage;
