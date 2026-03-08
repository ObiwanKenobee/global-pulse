import { Activity, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

const regionStats: { name: string; tension: number; trend: 'up' | 'down' | 'stable'; alerts: number; signals: number }[] = [
  { name: 'Dhaka Metropolitan', tension: 89, trend: 'up' as const, alerts: 1, signals: 2 },
  { name: 'Nairobi Basin', tension: 84, trend: 'up' as const, alerts: 2, signals: 4 },
  { name: 'Black Sea Region', tension: 76, trend: 'stable' as const, alerts: 1, signals: 2 },
  { name: 'Sahel Belt', tension: 73, trend: 'up' as const, alerts: 1, signals: 2 },
  { name: 'Rift Valley', tension: 71, trend: 'up' as const, alerts: 1, signals: 2 },
  { name: 'Horn of Africa', tension: 68, trend: 'stable' as const, alerts: 0, signals: 2 },
  { name: 'Manila Bay', tension: 52, trend: 'up' as const, alerts: 0, signals: 1 },
  { name: 'Amazon Basin', tension: 48, trend: 'stable' as const, alerts: 0, signals: 1 },
];

const summaryCards = [
  { label: 'Avg Tension Score', value: '70.1', change: '+3.8', trend: 'up' as const },
  { label: 'Active Alerts', value: '6', change: '+2', trend: 'up' as const },
  { label: 'Regions Monitored', value: '8', change: '0', trend: 'stable' as const },
  { label: 'Signal Sources', value: '17', change: '-1', trend: 'down' as const },
];

function TensionBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = (value / max) * 100;
  const color = value >= 80 ? 'bg-severity-critical' : value >= 65 ? 'bg-severity-elevated' : value >= 50 ? 'bg-severity-watch' : 'bg-severity-stable';
  return (
    <div className="flex-1 h-2 bg-surface-2 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function AnalyticsView() {
  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-3 sm:p-4 gap-4">
      <div>
        <h1 className="text-lg font-display font-semibold text-foreground">Analytics</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Regional tension analysis and signal metrics</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summaryCards.map(card => (
          <div key={card.label} className="bg-surface-1 border border-border rounded-lg p-4">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">{card.label}</span>
            <div className="flex items-end gap-2 mt-2">
              <span className="text-2xl font-display font-bold text-foreground">{card.value}</span>
              <span className={`text-xs font-mono mb-1 ${
                card.trend === 'up' ? 'text-severity-elevated' : card.trend === 'down' ? 'text-severity-stable' : 'text-muted-foreground'
              }`}>
                {card.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Region ranking */}
      <div className="bg-surface-1 border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-primary" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Region Tension Ranking</span>
        </div>
        <div className="space-y-3">
          {regionStats.map((r, i) => (
            <div key={r.name} className="flex items-center gap-3">
              <span className="text-xs font-mono text-muted-foreground w-5 text-right">{i + 1}</span>
              <span className="text-sm text-foreground w-44 truncate">{r.name}</span>
              <TensionBar value={r.tension} />
              <span className="text-xs font-mono text-foreground w-8 text-right">{r.tension}</span>
              <div className="w-4">
                {r.trend === 'up' ? (
                  <TrendingUp className="w-3.5 h-3.5 text-severity-elevated" />
                ) : r.trend === 'down' ? (
                  <TrendingDown className="w-3.5 h-3.5 text-severity-stable" />
                ) : (
                  <Activity className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </div>
              <span className="text-[10px] text-muted-foreground w-16">{r.alerts} alerts</span>
              <span className="text-[10px] text-muted-foreground w-20">{r.signals} signals</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
