export interface SpecBox {
  label: string;
  value: string;
  wide?: boolean;
  tone?: 'default' | 'good' | 'warn';
}

export interface SpecGroup {
  title: string;
  eyebrow: string;
  boxes: SpecBox[];
}

export const fmtBytes = (bytes: number | null | undefined): string => {
  if (bytes == null || !Number.isFinite(bytes)) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unit = 0;
  let value = bytes;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
};

export const detectBrowser = (
  ua: string
): { name: string; version: string } => {
  let match: RegExpMatchArray | null;
  if ((match = ua.match(/Edg\/(\d+)/)))
    return { name: 'Edge', version: match[1] };
  if ((match = ua.match(/OPR\/(\d+)/)))
    return { name: 'Opera', version: match[1] };
  if ((match = ua.match(/Firefox\/(\d+)/)))
    return { name: 'Firefox', version: match[1] };
  if ((match = ua.match(/Chrome\/(\d+)/)))
    return { name: 'Chrome', version: match[1] };
  if ((match = ua.match(/Version\/(\d+).*Safari/)))
    return { name: 'Safari', version: match[1] };
  return { name: 'Unknown', version: '—' };
};

export const detectOS = (ua: string): string => {
  if (/Windows NT/.test(ua)) return 'Windows';
  if (/Mac OS X/.test(ua)) return 'macOS';
  if (/Android/.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Unknown';
};

export const webglInfo = (): {
  vendor: string;
  renderer: string;
  version: string;
} => {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return { vendor: '—', renderer: '—', version: '—' };
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    const vendor = debug
      ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL)
      : gl.getParameter(gl.VENDOR);
    const version = (gl.getParameter(gl.VERSION) as string) || '';
    return {
      vendor: (vendor as string) || '—',
      renderer: (renderer as string) || '—',
      version: version.split(' ')[0] || '—',
    };
  } catch {
    return { vendor: '—', renderer: '—', version: '—' };
  }
};

interface NetworkInformation {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface StorageEstimate {
  quota?: number;
  usage?: number;
}

interface NavigatorUAData {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<Record<string, string>>;
}

const nav = () =>
  navigator as Navigator & {
    connection?: NetworkInformation;
    deviceMemory?: number;
    getBattery?: () => Promise<BatteryManager>;
    storage?: { estimate: () => Promise<StorageEstimate> };
    userAgentData?: NavigatorUAData;
  };

const box = (
  label: string,
  value: string | number,
  wide?: boolean,
  tone?: SpecBox['tone']
): SpecBox => ({
  label,
  value: String(value),
  wide,
  tone,
});

const group = (
  title: string,
  eyebrow: string,
  boxes: SpecBox[]
): SpecGroup => ({
  title,
  eyebrow,
  boxes,
});

export const syncGroups = (): SpecGroup[] => {
  const ua = navigator.userAgent;
  const browser = detectBrowser(ua);
  const gl = webglInfo();
  const connection = nav().connection || {};
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  return [
    group('Device', 'identity', [
      box('Device type', coarse ? 'Mobile / tablet' : 'Desktop'),
      box('Operating system', detectOS(ua)),
      box('Browser', browser.name),
      box('Browser version', browser.version),
      box(
        'Engine',
        /AppleWebKit/.test(ua)
          ? 'WebKit / Blink'
          : /Gecko/.test(ua)
            ? 'Gecko'
            : '—'
      ),
      box('User agent', ua, true),
    ]),
    group('Display', 'pixels and input', [
      box('Screen resolution', `${screen.width} × ${screen.height}`),
      box('Viewport', `${window.innerWidth} × ${window.innerHeight}`),
      box('Pixel ratio', window.devicePixelRatio || 1),
      box('Color depth', `${screen.colorDepth || 0}-bit`),
      box('Orientation', screen.orientation ? screen.orientation.type : '—'),
      box('Touch points', navigator.maxTouchPoints || 0),
    ]),
    group('Hardware', 'compute', [
      box('CPU cores', navigator.hardwareConcurrency || '—'),
      box(
        'Device memory',
        nav().deviceMemory ? `${nav().deviceMemory} GB` : '—'
      ),
      box('GPU vendor', gl.vendor),
      box('GPU renderer', gl.renderer, true),
      box('WebGL version', gl.version),
    ]),
    group('Network', 'connectivity', [
      box(
        'Online',
        navigator.onLine ? 'Yes' : 'No',
        false,
        navigator.onLine ? 'good' : 'warn'
      ),
      box('Connection type', connection.effectiveType || '—'),
      box(
        'Downlink',
        connection.downlink ? `${connection.downlink} Mbps` : '—'
      ),
      box('RTT latency', connection.rtt != null ? `${connection.rtt} ms` : '—'),
      box('Data saver', connection.saveData ? 'On' : 'Off'),
    ]),
  ];
};

export const collectAsyncGroups = async (): Promise<SpecGroup[]> => {
  const n = nav();
  const jobs: Promise<SpecGroup | null>[] = [];

  if (n.getBattery) {
    jobs.push(
      n.getBattery().then((battery) => {
        const rows = [
          box(
            'Battery level',
            `${Math.round(battery.level * 100)}%`,
            false,
            'good'
          ),
          box('Charging', battery.charging ? 'Yes' : 'No'),
        ];
        if (battery.charging && battery.chargingTime > 0) {
          rows.push(
            box('Time to full', `${Math.round(battery.chargingTime / 60)} min`)
          );
        } else if (!battery.charging && battery.dischargingTime > 0) {
          rows.push(
            box(
              'Time remaining',
              `${Math.round(battery.dischargingTime / 3600)} h`
            )
          );
        }
        return group('Battery', 'power', rows);
      })
    );
  }

  if (n.storage?.estimate) {
    jobs.push(
      n.storage
        .estimate()
        .then((estimate) =>
          group('Storage', 'browser quota', [
            box('Storage quota', fmtBytes(estimate.quota)),
            box('Storage used', fmtBytes(estimate.usage)),
          ])
        )
    );
  }

  if (n.userAgentData?.getHighEntropyValues) {
    jobs.push(
      n.userAgentData
        .getHighEntropyValues([
          'architecture',
          'bitness',
          'model',
          'platformVersion',
          'uaFullVersion',
        ])
        .then((highEntropy) => {
          const architecture = [
            highEntropy.architecture,
            highEntropy.bitness ? `${highEntropy.bitness}-bit` : '',
          ]
            .filter(Boolean)
            .join(' ');
          return group('Client hints', 'high entropy', [
            box('Platform', n.userAgentData?.platform || '—'),
            box('Platform version', highEntropy.platformVersion || '—'),
            box('Architecture', architecture || '—'),
            box('Model', highEntropy.model || '—'),
            box('Full version', highEntropy.uaFullVersion || '—', true),
          ]);
        })
    );
  }

  const results = await Promise.allSettled(jobs);
  return results
    .filter(
      (result): result is PromiseFulfilledResult<SpecGroup | null> =>
        result.status === 'fulfilled'
    )
    .map((result) => result.value)
    .filter((value): value is SpecGroup => value !== null);
};
