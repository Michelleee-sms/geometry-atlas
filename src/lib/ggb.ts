export interface GGBApi {
  evalCommand(cmd: string): boolean;
  evalCommandGetLabels(cmd: string): string;
  setValue(obj: string, value: number): void;
  getValue(obj: string): number;
  getValueString(obj: string): string;
  setVisible(obj: string, visible: boolean): void;
  setColor(obj: string, r: number, g: number, b: number): void;
  setLineThickness(obj: string, n: number): void;
  setPointSize(obj: string, n: number): void;
  setLabelVisible(obj: string, visible: boolean): void;
  setFixed(obj: string, fixed: boolean, selectionAllowed?: boolean): void;
  setCoords(obj: string, x: number, y: number, z?: number): void;
  setFilling(obj: string, n: number): void;
  setAxesVisible(view: number, x: boolean, y: boolean): void;
  setGridVisible(view: number, visible: boolean): void;
  registerObjectUpdateListener(obj: string, cb: () => void): void;
  unregisterObjectUpdateListener(obj: string, cb: () => void): void;
  setSize?(width: number, height: number): void;
  remove?(): void;
  [key: string]: unknown;
}

declare global {
  interface Window {
    GGBApplet?: new (params: Record<string, unknown>, html5NoWebSimple?: boolean) => {
      inject(id: string): void;
    };
  }
}

/**
 * Formats a number for a GeoGebra command. JavaScript prints tiny values as "6.1e-17",
 * which GeoGebra parses as 6.1·e − 17 (e being Euler's number), so always use plain decimals.
 */
export function ggbNumber(value: number): string {
  const text = value.toFixed(12).replace(/\.?0+$/, '');
  return text === '-0' ? '0' : text;
}

let loaderPromise: Promise<void> | null = null;

export function loadGeoGebra(): Promise<void> {
  if (loaderPromise) return loaderPromise;
  loaderPromise = new Promise<void>((resolve, reject) => {
    if (window.GGBApplet) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://www.geogebra.org/apps/deployggb.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loaderPromise = null;
      script.remove();
      reject(new Error('Could not load GeoGebra. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });
  return loaderPromise;
}
