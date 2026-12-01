import type { ReactNode } from 'react';

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block min-w-0 flex-1">
      <div className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-xs">
        <span className="text-soft">{label}</span>
        <span className="text-accent">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        className="atlas-range w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
            value === opt.value
              ? 'border-accent bg-accent text-white'
              : 'border-line bg-white text-soft hover:border-accent/50 hover:text-ink'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
        checked ? 'border-accent text-accent' : 'border-line text-soft hover:text-ink'
      }`}
    >
      <span
        className={`inline-block h-2 w-2 rounded-full ${checked ? 'bg-accent' : 'bg-line'}`}
      />
      {label}
    </button>
  );
}

export function Stat({ label, value, tone = 'ink', testId }: { label: string; value: ReactNode; tone?: 'ink' | 'accent' | 'rust'; testId?: string }) {
  const color = tone === 'accent' ? 'text-accent' : tone === 'rust' ? 'text-rust' : 'text-ink';
  return (
    <div data-testid={testId} className="min-w-0 rounded-lg border border-line bg-paper px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-soft">{label}</div>
      <div className={`mt-0.5 truncate font-mono text-sm ${color}`}>{value}</div>
    </div>
  );
}

export function VizPanel({ children, controls }: { children: ReactNode; controls?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-card shadow-[0_2px_16px_rgb(16_21_31/0.05)]">
      {children}
      {controls && <div className="border-t border-line bg-card px-4 py-4">{controls}</div>}
    </div>
  );
}
