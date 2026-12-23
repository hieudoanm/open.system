import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  collectAsyncGroups,
  detectBrowser,
  detectOS,
  fmtBytes,
  syncGroups,
  webglInfo,
} from '../system-info';

const define = (target: object, key: string, value: unknown) => {
  Object.defineProperty(target, key, {
    value,
    configurable: true,
    writable: true,
  });
};

const mockCanvas = (
  getContext: (type: string) => unknown,
  createImpl?: (tag: string) => unknown
) => {
  const originalCreate = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation(((
    tagName: string,
    options?: ElementCreationOptions
  ) => {
    if (tagName === 'canvas') {
      return createImpl ? createImpl(tagName) : { getContext };
    }
    return originalCreate(tagName, options);
  }) as typeof document.createElement);
};

afterEach(() => {
  vi.restoreAllMocks();
  for (const key of [
    'getBattery',
    'storage',
    'userAgentData',
    'connection',
    'deviceMemory',
  ]) {
    delete (navigator as unknown as Record<string, unknown>)[key];
  }
});

describe('fmtBytes', () => {
  it('formats missing, fractional and large byte values', () => {
    expect(fmtBytes(null)).toBe('—');
    expect(fmtBytes(undefined)).toBe('—');
    expect(fmtBytes(Number.NaN)).toBe('—');
    expect(fmtBytes(Number.POSITIVE_INFINITY)).toBe('—');
    expect(fmtBytes(0)).toBe('0 B');
    expect(fmtBytes(512)).toBe('512 B');
    expect(fmtBytes(1536)).toBe('1.5 KB');
    expect(fmtBytes(10 * 1024)).toBe('10 KB');
    expect(fmtBytes(2.25 * 1024 * 1024)).toBe('2.3 MB');
    expect(fmtBytes(3 * 1024 ** 3)).toBe('3.0 GB');
    expect(fmtBytes(2 * 1024 ** 4)).toBe('2.0 TB');
    expect(fmtBytes(2 * 1024 ** 5)).toBe('2048 TB');
  });
});

describe('detectBrowser', () => {
  it.each([
    ['Mozilla/5.0 Chrome/120.0 Safari/537.36 Edg/121', 'Edge', '121'],
    ['Mozilla/5.0 Chrome/120.0 Safari/537.36 OPR/110', 'Opera', '110'],
    ['Mozilla/5.0 Gecko/20100101 Firefox/122', 'Firefox', '122'],
    ['Mozilla/5.0 Chrome/119.0 Safari/537.36', 'Chrome', '119'],
    ['Mozilla/5.0 Version/17.2 Safari/605.1.15', 'Safari', '17'],
    ['curl/8.0', 'Unknown', '—'],
  ])('detects %s', (ua, name, version) => {
    expect(detectBrowser(ua)).toEqual({ name, version });
  });
});

describe('detectOS', () => {
  it.each([
    ['Windows NT 10.0', 'Windows'],
    ['Intel Mac OS X 14_2', 'macOS'],
    ['Linux Android 14', 'Android'],
    ['iPhone CPU iPhone OS 17_0', 'iOS'],
    ['X11; Linux x86_64', 'Linux'],
    ['Plan9', 'Unknown'],
  ])('detects %s', (ua, os) => {
    expect(detectOS(ua)).toBe(os);
  });
});

describe('webglInfo', () => {
  it('returns em dashes when WebGL is unavailable', () => {
    mockCanvas(() => null);
    expect(webglInfo()).toEqual({ vendor: '—', renderer: '—', version: '—' });
  });

  it('uses the debug renderer extension when available', () => {
    const gl = {
      RENDERER: 'fallback-renderer',
      VENDOR: 'fallback-vendor',
      VERSION: 'version',
      getExtension: vi.fn(() => ({
        UNMASKED_RENDERER_WEBGL: 'unmasked-renderer',
        UNMASKED_VENDOR_WEBGL: 'unmasked-vendor',
      })),
      getParameter: vi.fn(
        (key: string) =>
          (
            ({
              'unmasked-renderer': 'Apple M3 Pro Extra',
              'unmasked-vendor': 'Apple',
              version: 'WebGL 2.0 details',
            }) as Record<string, string>
          )[key]
      ),
    };
    mockCanvas((type) => (type === 'webgl' ? gl : null));
    expect(webglInfo()).toEqual({
      vendor: 'Apple',
      renderer: 'Apple M3 Pro Extra',
      version: 'WebGL',
    });
  });

  it('falls back to standard renderer parameters and the experimental context', () => {
    const gl = {
      RENDERER: 'renderer',
      VENDOR: 'vendor',
      VERSION: 'version',
      getExtension: vi.fn(() => null),
      getParameter: vi.fn(
        (key: string) =>
          (
            ({
              renderer: 'Mesa GPU',
              vendor: 'Mesa',
              version: '',
            }) as Record<string, string>
          )[key]
      ),
    };
    mockCanvas((type) => (type === 'experimental-webgl' ? gl : null));
    expect(webglInfo()).toEqual({
      vendor: 'Mesa',
      renderer: 'Mesa GPU',
      version: '—',
    });
  });

  it('returns em dashes when parameter values are missing', () => {
    const gl = {
      RENDERER: 'renderer',
      VENDOR: 'vendor',
      VERSION: 'version',
      getExtension: vi.fn(() => null),
      getParameter: vi.fn(() => null),
    };
    mockCanvas(() => gl);
    expect(webglInfo()).toEqual({ vendor: '—', renderer: '—', version: '—' });
  });

  it('catches WebGL probing errors', () => {
    mockCanvas(() => {
      throw new Error('canvas unavailable');
    });
    expect(webglInfo()).toEqual({ vendor: '—', renderer: '—', version: '—' });
  });
});

describe('syncGroups', () => {
  const setUserAgent = (ua: string) => define(navigator, 'userAgent', ua);

  it('collects desktop browser, display, hardware and network groups', () => {
    setUserAgent(
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2) AppleWebKit/537.36 Chrome/120.0 Safari/537.36'
    );
    define(window, 'innerWidth', 1440);
    define(window, 'innerHeight', 900);
    define(window, 'devicePixelRatio', 2);
    define(screen, 'width', 3024);
    define(screen, 'height', 1964);
    define(screen, 'colorDepth', 24);
    define(screen, 'orientation', { type: 'landscape-primary' });
    define(navigator, 'maxTouchPoints', 0);
    define(navigator, 'hardwareConcurrency', 10);
    define(navigator, 'onLine', true);
    define(navigator, 'deviceMemory', 16);
    define(navigator, 'connection', {
      effectiveType: '4g',
      downlink: 42,
      rtt: 25,
      saveData: false,
    });
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
    })) as unknown as typeof window.matchMedia;
    mockCanvas(() => null);

    const groups = syncGroups();
    expect(groups.map((group) => group.title)).toEqual([
      'Device',
      'Display',
      'Hardware',
      'Network',
    ]);
    const device = groups[0].boxes;
    expect(device).toContainEqual(
      expect.objectContaining({ label: 'Device type', value: 'Desktop' })
    );
    expect(device).toContainEqual(
      expect.objectContaining({ label: 'Browser', value: 'Chrome' })
    );
    expect(device).toContainEqual(
      expect.objectContaining({ label: 'Engine', value: 'WebKit / Blink' })
    );
    expect(device.at(-1)).toMatchObject({ label: 'User agent', wide: true });
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({
        label: 'Screen resolution',
        value: '3024 × 1964',
      })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({
        label: 'Orientation',
        value: 'landscape-primary',
      })
    );
    expect(groups[2].boxes).toContainEqual(
      expect.objectContaining({ label: 'Device memory', value: '16 GB' })
    );
    expect(groups[3].boxes).toContainEqual(
      expect.objectContaining({ label: 'Online', value: 'Yes', tone: 'good' })
    );
    expect(groups[3].boxes).toContainEqual(
      expect.objectContaining({ label: 'RTT latency', value: '25 ms' })
    );
  });

  it('collects mobile fallbacks and offline warning state', () => {
    setUserAgent('Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101 Firefox/122');
    define(window, 'innerWidth', 390);
    define(window, 'innerHeight', 844);
    define(window, 'devicePixelRatio', 0);
    define(screen, 'width', 390);
    define(screen, 'height', 844);
    define(screen, 'colorDepth', 0);
    define(navigator, 'maxTouchPoints', 5);
    define(navigator, 'hardwareConcurrency', 0);
    define(navigator, 'onLine', false);
    define(navigator, 'deviceMemory', 0);
    define(navigator, 'connection', {
      effectiveType: '',
      downlink: 0,
      rtt: null,
      saveData: true,
    });
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(pointer: coarse)',
      media: query,
    })) as unknown as typeof window.matchMedia;
    mockCanvas(() => null);

    const groups = syncGroups();
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({
        label: 'Device type',
        value: 'Mobile / tablet',
      })
    );
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Engine', value: 'Gecko' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Pixel ratio', value: '1' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Color depth', value: '0-bit' })
    );
    expect(groups[2].boxes).toContainEqual(
      expect.objectContaining({ label: 'CPU cores', value: '—' })
    );
    expect(groups[2].boxes).toContainEqual(
      expect.objectContaining({ label: 'Device memory', value: '—' })
    );
    expect(groups[3].boxes).toContainEqual(
      expect.objectContaining({ label: 'Online', value: 'No', tone: 'warn' })
    );
    expect(groups[3].boxes).toContainEqual(
      expect.objectContaining({ label: 'Data saver', value: 'On' })
    );
  });

  it('handles unknown browser engines and absent orientation', () => {
    setUserAgent('custom-agent');
    define(screen, 'orientation', undefined);
    define(navigator, 'connection', undefined);
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
    })) as unknown as typeof window.matchMedia;
    mockCanvas(() => null);

    const groups = syncGroups();
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Engine', value: '—' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Orientation', value: '—' })
    );
    expect(groups[3].boxes).toContainEqual(
      expect.objectContaining({ label: 'Connection type', value: '—' })
    );
  });
});

describe('collectAsyncGroups', () => {
  it('returns no asynchronous groups when browser APIs are unavailable', async () => {
    await expect(collectAsyncGroups()).resolves.toEqual([]);
  });

  it('collects charging battery, storage and complete client hints', async () => {
    define(navigator, 'getBattery', async () => ({
      level: 0.876,
      charging: true,
      chargingTime: 3660,
      dischargingTime: 0,
    }));
    define(navigator, 'storage', {
      estimate: async () => ({ quota: 1024 ** 3, usage: 512 * 1024 ** 2 }),
    });
    define(navigator, 'userAgentData', {
      platform: 'macOS',
      getHighEntropyValues: async () => ({
        architecture: 'arm',
        bitness: '64',
        model: 'MacBookPro18,3',
        platformVersion: '14.2.0',
        uaFullVersion: '120.0.0.0',
      }),
    });

    const groups = await collectAsyncGroups();
    expect(groups.map((group) => group.title)).toEqual([
      'Battery',
      'Storage',
      'Client hints',
    ]);
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({
        label: 'Battery level',
        value: '88%',
        tone: 'good',
      })
    );
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Time to full', value: '61 min' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Storage quota', value: '1.0 GB' })
    );
    expect(groups[2].boxes).toContainEqual(
      expect.objectContaining({ label: 'Architecture', value: 'arm 64-bit' })
    );
    expect(groups[2].boxes.at(-1)).toMatchObject({
      label: 'Full version',
      wide: true,
    });
  });

  it('collects discharging battery time and partial client hints', async () => {
    define(navigator, 'getBattery', async () => ({
      level: 0.2,
      charging: false,
      chargingTime: 0,
      dischargingTime: 7200,
    }));
    define(navigator, 'userAgentData', {
      platform: '',
      getHighEntropyValues: async () => ({
        architecture: '',
        model: '',
        platformVersion: '',
        uaFullVersion: '',
      }),
    });

    const groups = await collectAsyncGroups();
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Charging', value: 'No' })
    );
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Time remaining', value: '2 h' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Platform', value: '—' })
    );
    expect(groups[1].boxes).toContainEqual(
      expect.objectContaining({ label: 'Architecture', value: '—' })
    );
  });

  it('omits battery time rows when no estimate is exposed', async () => {
    define(navigator, 'getBattery', async () => ({
      level: 0,
      charging: false,
      chargingTime: 0,
      dischargingTime: 0,
    }));

    const [battery] = await collectAsyncGroups();
    expect(battery.boxes.map((box) => box.label)).toEqual([
      'Battery level',
      'Charging',
    ]);
  });

  it('drops rejected asynchronous probes and keeps fulfilled probes', async () => {
    define(navigator, 'getBattery', async () => {
      throw new Error('battery denied');
    });
    define(navigator, 'storage', {
      estimate: async () => ({}),
    });

    const groups = await collectAsyncGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0].title).toBe('Storage');
    expect(groups[0].boxes).toContainEqual(
      expect.objectContaining({ label: 'Storage quota', value: '—' })
    );
  });
});
