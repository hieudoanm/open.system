import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SystemInfo } from '@/components/SystemInfo';
import { collectAsyncGroups, syncGroups } from '@/lib/system-info';

vi.mock('@/lib/system-info', () => ({
  syncGroups: vi.fn(),
  collectAsyncGroups: vi.fn(),
}));

const syncGroupsMock = vi.mocked(syncGroups);
const collectAsyncGroupsMock = vi.mocked(collectAsyncGroups);

const syncFixture = [
  {
    title: 'Device',
    eyebrow: 'identity',
    boxes: [
      { label: 'Operating system', value: 'macOS' },
      { label: 'Online', value: 'Yes', tone: 'good' as const },
      { label: 'Offline risk', value: 'No', tone: 'warn' as const },
      { label: 'User agent', value: 'agent', wide: true },
    ],
  },
];

const asyncFixture = [
  {
    title: 'Battery',
    eyebrow: 'power',
    boxes: [
      { label: 'Battery level', value: '88%', tone: 'good' as const },
      { label: 'Charging', value: 'Yes' },
    ],
  },
];

describe('SystemInfo', () => {
  beforeEach(() => {
    syncGroupsMock.mockReturnValue(syncFixture);
    collectAsyncGroupsMock.mockResolvedValue(asyncFixture);
  });

  it('collects and renders synchronous and asynchronous telemetry groups', async () => {
    render(<SystemInfo />);

    expect(
      screen.getByRole('heading', { name: 'Your system, decoded live.' })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Battery' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Device' })).toBeInTheDocument();
    expect(screen.getByText('identity')).toBeInTheDocument();
    expect(screen.getByText('power')).toBeInTheDocument();
    expect(screen.getByText('macOS')).toHaveClass('text-base-content');
    expect(screen.getAllByText('Yes')[0]).toHaveClass('text-success');
    expect(screen.getByText('No')).toHaveClass('text-warning');
    expect(screen.getByText('agent').parentElement).toHaveClass(
      'sm:col-span-2'
    );
    expect(screen.getAllByText('2')[0]).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('signals')).toBeInTheDocument();
    expect(screen.getByText('requests')).toBeInTheDocument();
    expect(syncGroupsMock).toHaveBeenCalledTimes(1);
    expect(collectAsyncGroupsMock).toHaveBeenCalledTimes(1);
  });

  it('does not run the synchronous collection after an immediate unmount', async () => {
    syncGroupsMock.mockClear();
    const { unmount } = render(<SystemInfo />);
    unmount();
    await Promise.resolve();
    await Promise.resolve();

    expect(syncGroupsMock).not.toHaveBeenCalled();
  });

  it('does not apply asynchronous collection results after unmounting', async () => {
    syncGroupsMock.mockClear();
    collectAsyncGroupsMock.mockClear();
    let resolveCollection: (value: typeof asyncFixture) => void = () => {};
    collectAsyncGroupsMock.mockReturnValue(
      new Promise((resolve) => {
        resolveCollection = resolve;
      })
    );
    const { unmount } = render(<SystemInfo />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(collectAsyncGroupsMock).toHaveBeenCalledTimes(1);
    unmount();
    await act(async () => {
      resolveCollection(asyncFixture);
      await Promise.resolve();
    });

    expect(syncGroupsMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('heading', { name: 'Battery' })).toBeNull();
  });

  it('refreshes telemetry on demand', async () => {
    render(<SystemInfo />);
    await screen.findByRole('heading', { name: 'Battery' });
    syncGroupsMock.mockClear();
    collectAsyncGroupsMock.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /Refresh/ }));
    await waitFor(() =>
      expect(collectAsyncGroupsMock).toHaveBeenCalledTimes(1)
    );
    expect(syncGroupsMock).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /Refresh/ })
      ).toBeInTheDocument()
    );
  });

  it('copies a plain-text report and restores the button label', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    vi.useFakeTimers();
    try {
      render(<SystemInfo />);
      await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
      });
      fireEvent.click(screen.getByRole('button', { name: /Copy report/ }));
      await act(async () => {
        await Promise.resolve();
      });

      expect(writeText).toHaveBeenCalledWith(
        '# Device\nOperating system: macOS\nOnline: Yes\nOffline risk: No\nUser agent: agent\n\n# Battery\nBattery level: 88%\nCharging: Yes'
      );
      expect(
        screen.getByRole('button', { name: /Copied/ })
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1600);
      });
      expect(
        screen.getByRole('button', { name: /Copy report/ })
      ).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
