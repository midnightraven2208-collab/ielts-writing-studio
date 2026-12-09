import { useId } from "react";

export interface SliderStop<T extends string = string> {
  value: T;
  label: string;
  caption?: string;
}

export interface DiscreteSliderProps<T extends string> {
  stops: Array<SliderStop<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

export function DiscreteSlider<T extends string>({
  stops,
  value,
  onChange,
  label,
  className = "",
}: DiscreteSliderProps<T>) {
  const sliderId = useId();
  const activeIndex = Math.max(
    0,
    stops.findIndex((s) => s.value === value),
  );
  const percentage =
    stops.length > 1 ? (activeIndex / (stops.length - 1)) * 100 : 0;

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between gap-4 mb-3">
        <label
          htmlFor={sliderId}
          className="text-xs font-medium tracking-wide text-[var(--text-muted)]"
        >
          {label}
        </label>
        <span className="font-mono-num text-xs font-medium text-[var(--primary-forest)]">
          {stops[activeIndex]?.label}
        </span>
      </div>

      <div className="relative pt-2 pb-1">
        {/* Track backdrop */}
        <div className="relative h-2 rounded-full bg-[var(--surface-cream)] border border-[var(--border-hairline)]">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[var(--primary-forest)] transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Accessible native range input overlaid cleanly */}
        <input
          id={sliderId}
          type="range"
          min={0}
          max={Math.max(0, stops.length - 1)}
          step={1}
          value={activeIndex}
          aria-valuetext={stops[activeIndex]?.label ?? ""}
          onChange={(e) => {
            const idx = Number(e.target.value);
            const targetStop = stops[idx];
            if (targetStop) {
              onChange(targetStop.value);
            }
          }}
          className="absolute inset-0 w-full h-8 -top-1 opacity-0 cursor-pointer z-20"
        />

        {/* Visual thumb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-[var(--surface-elevated)] border-2 border-[var(--primary-forest)] shadow-sm transition-all duration-200"
          style={{ left: `${percentage}%` }}
        />

        {/* Stop buttons underneath */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {stops.map((stop, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={stop.value}
                type="button"
                onClick={() => onChange(stop.value)}
                className={`flex flex-col items-center justify-center py-2 px-2 rounded-lg text-center transition-colors duration-150 cursor-pointer min-h-[44px] ${
                  isActive
                    ? "bg-[var(--surface-elevated)] border border-[var(--primary-forest)] text-[var(--text-charcoal)]"
                    : "bg-transparent border border-transparent text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)]"
                }`}
              >
                <span className="font-mono-num text-xs font-medium whitespace-nowrap">
                  {stop.label}
                </span>
                {stop.caption && (
                  <span className="text-[11px] text-[var(--text-muted)] mt-0.5 hidden sm:block truncate max-w-full">
                    {stop.caption}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface RangeSliderProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function RangeSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  disabled = false,
  onChange,
}: RangeSliderProps) {
  const id = useId();
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="text-sm font-medium text-[var(--text-charcoal)]">
          {label}
        </label>
        <span className="font-mono-num text-xs text-[var(--text-muted)]">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--primary-forest)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </div>
  );
}
