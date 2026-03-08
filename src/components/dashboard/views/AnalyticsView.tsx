import { useState, useEffect, useRef } from 'react';
import { Activity, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const regionStats: { name: string; tension: number; trend: 'up' | 'down' | 'stable'; alerts: number; signals: number; color: string }[] = [
  { name: 'Dhaka Metropolitan', tension: 89, trend: 'up', alerts: 1, signals: 2, color: 'hsl(0, 85%, 60%)' },
  { name: 'Nairobi Basin', tension: 84, trend: 'up', alerts: 2, signals: 4, color: 'hsl(25, 85%, 55%)' },
  { name: 'Black Sea Region', tension: 76, trend: 'stable', alerts: 1, signals: 2, color: 'hsl(45, 80%, 50%)' },
  { name: 'Sahel Belt', tension: 73, trend: 'up', alerts: 1, signals: 2, color: 'hsl(60, 70%, 50%)' },
  { name: 'Rift Valley', tension: 71, trend: 'up', alerts: 1, signals: 2, color: 'hsl(160, 60%, 45%)' },
  { name: 'Horn of Africa', tension: 68, trend: 'stable', alerts: 0, signals: 2, color: 'hsl(185, 70%, 45%)' },
  { name: 'Manila Bay', tension: 52, trend: 'up', alerts: 0, signals: 1, color: 'hsl(210, 60%, 55%)' },
  { name: 'Amazon Basin', tension: 48, trend: 'stable', alerts: 0, signals: 1, color: 'hsl(140, 50%, 50%)' },
];

const summaryCards = [
  { label: 'Avg Tension Score', value: '70.1', change: '+3.8', trend: 'up' as const },
  { label: 'Active Alerts', value: '6', change: '+2', trend: 'up' as const },
  { label: 'Regions Monitored', value: '8', change: '0', trend: 'stable' as const },
  { label: 'Signal Sources', value: '17', change: '-1', trend: 'down' as const },
];

function jitter(val: number, range: number) {
  return Math.max(0, Math.min(100, val + (Math.random() - 0.5) * range));
}

function generateInitialHistory(baseTension: number, points = 20) {
  const data: { time: string; value: number }[] = [];
  let val = baseTension;
  for (let i = 0; i < points; i++) {
    val = jitter(val, 6);
    data.push({ time: `${i * 3}m`, value: Math.round(val * 10) / 10 });
  }
  return data;
}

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
  const [trendData, setTrendData] = useState(() =>
    regionStats.map(r => ({
      name: r.name,
      color: r.color,
      history: generateInitialHistory(r.tension),
    }))
  );

  const tickRef = useRef(0);

  // Real-time update every 4s
  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current++;
      setTrendData(prev =>
        prev.map((region, i) => {
          const lastVal = region.history[region.history.length - 1].value;
          const newVal = Math.round(jitter(lastVal, 4) * 10) / 10;
          const newHistory = [
            ...region.history.slice(1),
            { time: `${tickRef.current * 3}m`, value: newVal },
          ];
          return { ...region, history: newHistory };
        })
      );
    }, 4000);
    return () => clearInterval(interval);
  }, []);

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

      {/* Real-time tension trend chart */}
      <div className="bg-surface-1 border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-primary" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Tension Score Trends (Live)</span>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                tickLine={false}
                allowDuplicatedCategory={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                axisLine={{ stroke: 'hsl(var(--border))' }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--surface-1))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '11px',
                  color: 'hsl(var(--foreground))',
                }}
              />
              {trendData.map(region => (
                <Line
                  key={region.name}
                  data={region.history}
                  dataKey="value"
                  name={region.name}
                  stroke={region.color}
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
          {trendData.map(r => (
            <div key={r.name} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: r.color }} />
              <span className="text-[10px] text-muted-foreground">{r.name}</span>
            </div>
          ))}
        </div>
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
