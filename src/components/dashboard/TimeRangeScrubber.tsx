import { type TimeRange } from '@/hooks/use-simulation';

const ranges: { key: TimeRange; label: string }[] = [
  { key: 'live', label: 'Live' },
  { key: '24h', label: '24h' },
  { key: '7d', label: '7d' },
  { key: '30d', label: '30d' },
  { key: 'forecast', label: 'Forecast' },
];

interface Props {
  value: TimeRange;
  onChange: (v: TimeRange) => void;
}

export default function TimeRangeScrubber({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-0.5 sm:gap-1 px-2 sm:px-3 py-1.5 sm:py-2 bg-surface-1 border border-border rounded-lg shrink-0">
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mr-2 hidden sm:inline">Time</span>
      {ranges.map(r => (
        <button
          key={r.key}
          onClick={() => onChange(r.key)}
          className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-all ${
            value === r.key
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'text-muted-foreground hover:text-foreground hover:bg-surface-2'
          }`}
        >
          {r.key === 'live' && value === 'live' && (
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-severity-stable mr-1.5 animate-subtle-pulse" />
          )}
          {r.label}
        </button>
      ))}
    </div>
  );
}
