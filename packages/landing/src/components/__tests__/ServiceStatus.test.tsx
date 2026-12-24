import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ServiceStatus } from '@/components/ServiceStatus';
import {
  REFRESH_MS,
  type ServiceState,
  type StatusMap,
  refreshAll,
  totalServices,
} from '@/lib/service-status';

vi.mock('@/lib/service-status', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/service-status')>();
  return {
    ...actual,
    refreshAll: vi.fn(),
  };
});

const refreshAllMock = vi.mocked(refreshAll);
const FETCHED_AT = 1_700_000_000_000;

const status = (
  state: ServiceState,
  description: string,
  url: string
): StatusMap[string] => ({
  state,
  description,
  url,
  fetchedAt: FETCHED_AT,
});

const fixture: StatusMap = {
  github: status('ok', 'All systems operational', 'https://github.example'),
  vercel: status('degraded', 'Partially degraded', 'https://vercel.example'),
  cloudflare: status('outage', 'Major outage', 'https://cloudflare.example'),
  trello: status(
    'maintenance',
    'Scheduled maintenance',
    'https://trello.example'
  ),
  npm: status('unknown', 'status unavailable', 'https://npm.example'),
};

describe('ServiceStatus', () => {
  beforeEach(() => {
    refreshAllMock.mockClear();
    refreshAllMock.mockResolvedValue(fixture);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders grouped services, state summaries and update metadata', async () => {
    const { container } = render(<ServiceStatus />);

    expect(
      screen.getByRole('heading', {
        name: 'Service status, without the tab sprawl.',
      })
    ).toBeInTheDocument();
    expect(await screen.findByText('Major outage')).toBeInTheDocument();
    expect(screen.getByText('github')).toBeInTheDocument();
    expect(screen.getByText('jira service management')).toBeInTheDocument();
    expect(screen.getByText('atlassian')).toBeInTheDocument();
    expect(screen.getByText('serverless')).toBeInTheDocument();
    expect(screen.getByText('version control')).toBeInTheDocument();
    expect(screen.getByText('Operational')).toBeInTheDocument();
    expect(screen.getByText('Degraded')).toBeInTheDocument();
    expect(screen.getByText('Outage')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();
    expect(screen.getByText('Checking')).toBeInTheDocument();
    expect(screen.getByText('Unknown')).toBeInTheDocument();
    expect(screen.getByText(String(totalServices()))).toBeInTheDocument();
    expect(
      screen.getByText(
        `Last updated ${new Date(FETCHED_AT).toLocaleTimeString()}`
      )
    ).toBeInTheDocument();
    expect(
      container.querySelector('a[href="https://github.example"]')
    ).toBeInTheDocument();
    expect(
      container.querySelector('a[href="https://vercel.example"]')
    ).toBeInTheDocument();
    expect(screen.getByText(/services checked/)).toHaveTextContent(
      `${Object.keys(fixture).length} / ${totalServices()} services checked`
    );
    expect(refreshAllMock).toHaveBeenCalledTimes(1);
  });

  it('filters services by name and shows the empty state', async () => {
    render(<ServiceStatus />);
    await screen.findByText('Major outage');

    fireEvent.change(screen.getByLabelText('Search services'), {
      target: { value: 'github' },
    });
    expect(screen.getByText('github')).toBeInTheDocument();
    expect(screen.queryByText('vercel')).toBeNull();

    fireEvent.change(screen.getByLabelText('Search services'), {
      target: { value: 'serverless' },
    });
    expect(screen.getByText('vercel')).toBeInTheDocument();
    expect(screen.getByText('cloudflare')).toBeInTheDocument();
    expect(screen.queryByText('github')).toBeNull();

    fireEvent.change(screen.getByLabelText('Search services'), {
      target: { value: 'nothing matches this' },
    });
    expect(screen.getByText('No matching services.')).toBeInTheDocument();
  });

  it('refreshes statuses on demand', async () => {
    render(<ServiceStatus />);
    await screen.findByText('Major outage');
    refreshAllMock.mockClear();

    fireEvent.click(screen.getByRole('button', { name: /Refresh/ }));
    await waitFor(() => expect(refreshAllMock).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /Refresh/ })
      ).toBeInTheDocument()
    );
  });

  it('ignores a manual refresh while another check is in flight', async () => {
    let resolveInitial: (value: StatusMap) => void = () => {};
    refreshAllMock.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveInitial = resolve;
      })
    );
    render(<ServiceStatus />);

    fireEvent.click(screen.getByRole('button', { name: /Checking/ }));
    expect(refreshAllMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveInitial(fixture);
      await Promise.resolve();
    });
    expect(await screen.findByText('Major outage')).toBeInTheDocument();
  });

  it('refreshes automatically on the configured interval', async () => {
    vi.useFakeTimers();
    try {
      render(<ServiceStatus />);
      await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(refreshAllMock).toHaveBeenCalledTimes(1);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(REFRESH_MS);
      });
      expect(refreshAllMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows direct provider links and pending placeholders before the first result', () => {
    let resolveInitial: (value: StatusMap) => void = () => {};
    refreshAllMock.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveInitial = resolve;
      })
    );
    const { container } = render(<ServiceStatus />);

    expect(screen.getByText('Last updated not yet')).toBeInTheDocument();
    expect(screen.getByText('github')).toBeInTheDocument();
    expect(
      container.querySelector('a[href="https://www.githubstatus.com/"]')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /GitHub status/ })).toHaveAttribute(
      'href',
      'https://www.githubstatus.com/'
    );

    act(() => {
      resolveInitial({});
    });
  });
});
