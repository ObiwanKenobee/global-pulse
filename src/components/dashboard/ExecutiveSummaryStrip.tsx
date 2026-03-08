import { type MetricCard as MetricCardType } from '@/lib/mock-data';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const severityBorderMap: Record<string, string> = {
  stable: 'border-severity-stable/20',
  watch: 'border-severity-watch/20',
  elevated: 'border-severity-elevated/20',
  critical: 'border-severity-critical/20',
};

const severityTextMap: Record<string, string> = {
  stable: 'text-severity-stable',
  watch: 'text-severity-watch',
  elevated: 'text-severity-elevated',
  critical: 'text-severity-critical',
};

function Sparkline({ data, severity }: { data: number[]; severity: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const h = 24;
  const w = 80;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');

  const colorMap: Record<string, string> = {
    stable: 'hsl(145, 60%, 42%)',
    watch: 'hsl(45, 90%, 52%)',
    elevated: 'hsl(25, 90%, 52%)',
    critical: 'hsl(0, 80%, 55%)',
  };

  return (
    <svg width={w} height={h} className="overflow-visible shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={colorMap[severity] || colorMap.stable}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
    </svg>
  );
}

function MetricCard({ metric, onClick, isActive }: { metric: MetricCardType; onClick?: () => void; isActive?: boolean }) {
  const TrendIcon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus;

  return (
    <div
      onClick={onClick}
      className={`flex flex-col gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 sm:py-3 rounded-lg bg-surface-1 border transition-all cursor-pointer min-w-[140px] sm:min-w-[170px] ${severityBorderMap[metric.severity]} ${
        isActive ? 'ring-1 ring-primary/50 glow-primary' : 'hover:bg-surface-2'
      }`}
    >
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">{metric.label}</span>
      <div className="flex items-end justify-between gap-3">
        <div>
          <span className={`text-xl font-display font-bold ${severityTextMap[metric.severity]} transition-all`}>{metric.value}</span>
          <div className={`flex items-center gap-1 mt-0.5 text-[11px] ${severityTextMap[metric.severity]}`}>
            <TrendIcon className="w-3 h-3" />
            <span>{metric.trendValue}</span>
          </div>
        </div>
        <Sparkline data={metric.sparkline} severity={metric.severity} />
      </div>
    </div>
  );
}

interface Props {
  metrics: MetricCardType[];
  activeFilter: string | null;
  onFilterChange: (filter: string | null) => void;
}

export default function ExecutiveSummaryStrip({ metrics = [], activeFilter, onFilterChange }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-surface-0 border-b border-border shrink-0">
      {/* Mobile collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="md:hidden w-full flex items-center justify-between px-4 py-2 text-[10px] uppercase tracking-widest text-muted-foreground font-medium"
      >
        <span>Executive Summary</span>
        {collapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
      </button>

      <div className={`px-3 sm:px-4 py-2 overflow-x-auto ${collapsed ? 'hidden md:block' : ''}`}>
        <div className="flex gap-2 sm:gap-3 min-w-max">
          {metrics.map(m => (
            <MetricCard
              key={m.id}
              metric={m}
              isActive={activeFilter === m.id}
              onClick={() => onFilterChange(activeFilter === m.id ? null : m.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
