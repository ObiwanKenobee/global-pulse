import { Activity, Zap, Heart, Droplets } from 'lucide-react';
import CorrelationMatrix from './CorrelationMatrix';

interface TrendData {
  label: string;
  data: number[];
  color: string;
}

const trendSeries: TrendData[] = [
  { label: 'Flood Risk', data: [32, 35, 38, 42, 48, 55, 62, 68, 72, 74], color: 'hsl(0, 80%, 55%)' },
  { label: 'Crop Stress', data: [20, 22, 25, 30, 35, 40, 45, 50, 55, 58], color: 'hsl(25, 90%, 52%)' },
  { label: 'Disease Risk', data: [15, 16, 18, 20, 22, 25, 28, 30, 30, 32], color: 'hsl(45, 90%, 52%)' },
  { label: 'Grid Load', data: [60, 58, 62, 65, 70, 72, 78, 82, 85, 88], color: 'hsl(185, 70%, 45%)' },
];

function MiniTrendChart({ series }: { series: TrendData[] }) {
  const h = 100;
  const w = 300;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[100px]">
      {[0, 25, 50, 75, 100].map(v => {
        const y = h - (v / 100) * h;
        return (
          <g key={v}>
            <line x1={0} y1={y} x2={w} y2={y} stroke="hsl(var(--map-grid))" strokeWidth="0.5" />
            <text x={2} y={y - 2} fill="hsl(var(--map-lat-text))" fontSize="7" fontFamily="JetBrains Mono">{v}</text>
          </g>
        );
      })}
      {series.map(s => {
        const points = s.data.map((v, i) => `${(i / (s.data.length - 1)) * w},${h - (v / 100) * h}`).join(' ');
        return (
          <polyline key={s.label} points={points} fill="none" stroke={s.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        );
      })}
    </svg>
  );
}

const systemStatusItems = [
  { label: 'Power Grid', status: 'elevated' as const, value: '88%', icon: Zap },
  { label: 'Water Systems', status: 'critical' as const, value: '74%', icon: Droplets },
  { label: 'Health Network', status: 'watch' as const, value: '62%', icon: Heart },
  { label: 'Transport', status: 'stable' as const, value: '45%', icon: Activity },
];

const statusColors: Record<string, string> = {
  stable: 'text-severity-stable bg-severity-stable/10 border-severity-stable/20',
  watch: 'text-severity-watch bg-severity-watch/10 border-severity-watch/20',
  elevated: 'text-severity-elevated bg-severity-elevated/10 border-severity-elevated/20',
  critical: 'text-severity-critical bg-severity-critical/10 border-severity-critical/20',
};

export default function InsightWidgets() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-4 bg-surface-0 border-t border-border shrink-0">
      {/* Trend Chart */}
      <div className="bg-surface-1 border border-border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Multi-Signal Trend (7d)</span>
        </div>
        <MiniTrendChart series={trendSeries} />
        <div className="flex flex-wrap gap-3 mt-3">
          {trendSeries.map(s => (
            <div key={s.label} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="w-2 h-0.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Correlation Matrix */}
      <CorrelationMatrix />

      {/* Infrastructure Status Grid */}
      <div className="bg-surface-1 border border-border rounded-lg p-4">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Infrastructure Status</span>
        <div className="grid grid-cols-2 gap-2 mt-3">
          {systemStatusItems.map(item => {
            const Icon = item.icon;
            return (
              <div key={item.label} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md border ${statusColors[item.status]} cursor-pointer hover:brightness-110 transition-all`}>
                <Icon className="w-4 h-4 shrink-0" />
                <div>
                  <span className="text-[10px] block opacity-70">{item.label}</span>
                  <span className="text-sm font-mono font-bold">{item.value}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Summary */}
      <div className="bg-surface-1 border border-border rounded-lg p-4">
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">AI Situation Summary</span>
        <div className="mt-3 space-y-2.5 text-xs text-secondary-foreground leading-relaxed">
          <p>
            <span className="text-severity-critical font-medium">Nairobi Basin</span> and{' '}
            <span className="text-severity-critical font-medium">Dhaka Metro</span> require immediate attention.
            Flood and grid signals are co-escalating with high confidence.
          </p>
          <p>
            <span className="text-severity-elevated font-medium">Sahel food insecurity</span> is worsening across 5 districts.
            Correlation detected between heat stress index and crop failure probability (r=0.87).
          </p>
          <p className="text-muted-foreground text-[10px] italic mt-3">
            Generated 3 min ago • Based on 17 active feeds • Confidence: high
          </p>
        </div>
      </div>
    </div>
  );
}
