import { useEffect, useId, useRef, useState } from 'react';
import { loadGeoGebra, type GGBApi } from '../lib/ggb';

type Props = {
  appName?: '3d' | 'geometry' | 'graphing' | 'classic';
  height?: number;
  showToolBar?: boolean;
  showAlgebraInput?: boolean;
  setup: (api: GGBApi) => void;
  onApi?: (api: GGBApi | null) => void;
};

export default function GeoGebraApplet({
  appName = '3d',
  height = 520,
  showToolBar = false,
  showAlgebraInput = false,
  setup,
  onApi,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<GGBApi | null>(null);
  const reactId = useId().replace(/:/g, '');
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const setupRef = useRef(setup);
  setupRef.current = setup;
  const onApiRef = useRef(onApi);
  onApiRef.current = onApi;

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    loadGeoGebra()
      .then(() => {
        if (cancelled || !hostRef.current || !window.GGBApplet) return;
        const host = hostRef.current;
        host.innerHTML = '';
        const target = document.createElement('div');
        target.id = `ggb-${reactId}`;
        host.appendChild(target);
        const applet = new window.GGBApplet(
          {
            appName,
            width: host.clientWidth || 800,
            height,
            showToolBar,
            showAlgebraInput,
            showMenuBar: false,
            showResetIcon: false,
            enableRightClick: false,
            enableShiftDragZoom: true,
            enableLabelDrags: false,
            errorDialogsActive: false,
            appletOnLoad: (api: GGBApi) => {
              if (cancelled) return;
              apiRef.current = api;
              setupRef.current(api);
              onApiRef.current?.(api);
              setStatus('ready');
            },
          },
          true,
        );
        applet.inject(target.id);
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
      onApiRef.current?.(null);
      try {
        apiRef.current?.remove?.();
      } catch {
        // applet teardown is best-effort
      }
      apiRef.current = null;
      if (hostRef.current) hostRef.current.innerHTML = '';
    };
  }, [attempt, appName, height, showToolBar, showAlgebraInput, reactId]);

  useEffect(() => {
    if (status !== 'ready' || !hostRef.current) return;
    const host = hostRef.current;
    const observer = new ResizeObserver(() => {
      const api = apiRef.current;
      if (api?.setSize && host.clientWidth > 0) {
        api.setSize(host.clientWidth, height);
      }
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [status, height]);

  return (
    <div className="relative w-full overflow-hidden rounded-b-xl bg-white" style={{ minHeight: height }}>
      <div ref={hostRef} className="w-full" />
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" />
          <p className="font-mono text-xs tracking-wide text-soft">Loading GeoGebra…</p>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white px-8 text-center">
          <p className="text-sm text-soft">
            GeoGebra could not be loaded. Its 3D engine is fetched from geogebra.org, so an internet
            connection is required.
          </p>
          <button
            onClick={() => setAttempt((n) => n + 1)}
            className="rounded-lg border border-line px-4 py-2 font-mono text-xs text-ink transition hover:border-accent hover:text-accent"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
