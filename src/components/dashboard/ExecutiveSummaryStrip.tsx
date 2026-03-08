import { globalMetrics, type MetricCard as MetricCardType } from '@/lib/mock-data';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const severityBorderMap = {
  stable: 'border-severity-stable/20',
  watch: 'border-severity-watch/20',
  elevated: 'border-severity-elevated/20',
  critical: 'border-severity-critical/20',
};

const severityTextMap = {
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
    <svg width={w} height={h} className="overflow-visible">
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

function MetricCard({ metric }: { metric: MetricCardType }) {
  const TrendIcon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus;

  return (
    <div className={`flex flex-col gap-1.5 px-4 py-3 rounded-lg bg-surface-1 border ${severityBorderMap[metric.severity]} hover:bg-surface-2 transition-colors cursor-pointer min-w-[170px]`}>
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">{metric.label}</span>
      <div className="flex items-end justify-between gap-3">
        <div>
          <span className={`text-xl font-display font-bold ${severityTextMap[metric.severity]}`}>{metric.value}</span>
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

export default function ExecutiveSummaryStrip() {
  return (
    <div className="px-4 py-2 bg-surface-0 border-b border-border overflow-x-auto shrink-0">
      <div className="flex gap-3 min-w-max">
        {globalMetrics.map(m => (
          <MetricCard key={m.id} metric={m} />
        ))}
      </div>
    </div>
  );
}
