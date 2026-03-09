import { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertCircle, RefreshCw, Clock } from 'lucide-react';

interface Feed {
  id: string;
  name: string;
  category: string;
  status: 'online' | 'degraded' | 'offline';
  latency: number; // ms
  lastUpdate: string;
  uptime: number; // percentage
}

const initialFeeds: Feed[] = [
  { id: 'f1', name: 'River Sensors Network', category: 'Hydrology', status: 'online', latency: 120, lastUpdate: '12s ago', uptime: 99.8 },
  { id: 'f2', name: 'CHIRPS Satellite Precip', category: 'Weather', status: 'online', latency: 340, lastUpdate: '3m ago', uptime: 99.5 },
  { id: 'f3', name: 'GFS Weather Model', category: 'Weather', status: 'online', latency: 890, lastUpdate: '15m ago', uptime: 98.9 },
  { id: 'f4', name: 'ECMWF Forecast', category: 'Weather', status: 'online', latency: 1200, lastUpdate: '22m ago', uptime: 99.1 },
  { id: 'f5', name: 'Power Grid SCADA', category: 'Infrastructure', status: 'online', latency: 45, lastUpdate: '4s ago', uptime: 99.9 },
  { id: 'f6', name: 'NDVI Satellite Imagery', category: 'Agriculture', status: 'online', latency: 2100, lastUpdate: '2h ago', uptime: 97.2 },
  { id: 'f7', name: 'ACLED Conflict DB', category: 'Security', status: 'degraded', latency: 4500, lastUpdate: '45m ago', uptime: 94.3 },
  { id: 'f8', name: 'WFP Food Security', category: 'Humanitarian', status: 'online', latency: 1800, lastUpdate: '1h ago', uptime: 98.1 },
  { id: 'f9', name: 'UNHCR Migration', category: 'Humanitarian', status: 'online', latency: 2400, lastUpdate: '4h ago', uptime: 96.8 },
  { id: 'f10', name: 'Epidemiological Model', category: 'Health', status: 'online', latency: 670, lastUpdate: '30m ago', uptime: 99.0 },
  { id: 'f11', name: 'Traffic & Transport', category: 'Infrastructure', status: 'online', latency: 210, lastUpdate: '2m ago', uptime: 98.7 },
  { id: 'f12', name: 'Financial Markets API', category: 'Finance', status: 'online', latency: 55, lastUpdate: '1s ago', uptime: 99.95 },
  { id: 'f13', name: 'Social Media OSINT', category: 'Intelligence', status: 'degraded', latency: 3200, lastUpdate: '18m ago', uptime: 91.4 },
  { id: 'f14', name: 'Satellite Thermal', category: 'Climate', status: 'online', latency: 1500, lastUpdate: '1h ago', uptime: 98.4 },
  { id: 'f15', name: 'INPE Deforestation', category: 'Environment', status: 'online', latency: 3600, lastUpdate: '12h ago', uptime: 97.0 },
  { id: 'f16', name: 'Tide Gauge Network', category: 'Coastal', status: 'online', latency: 280, lastUpdate: '5m ago', uptime: 99.3 },
  { id: 'f17', name: 'Ground Weather Stations', category: 'Weather', status: 'online', latency: 150, lastUpdate: '1m ago', uptime: 99.6 },
  { id: 'f18', name: 'Border Monitoring', category: 'Security', status: 'offline', latency: 0, lastUpdate: '2d ago', uptime: 82.1 },
  { id: 'f19', name: 'Military SIGINT Feed', category: 'Intelligence', status: 'online', latency: 890, lastUpdate: '8m ago', uptime: 96.5 },
];

const statusConfig = {
  online: { icon: Wifi, color: 'text-severity-stable', bg: 'bg-severity-stable/10', label: 'Online' },
  degraded: { icon: AlertCircle, color: 'text-severity-watch', bg: 'bg-severity-watch/10', label: 'Degraded' },
  offline: { icon: WifiOff, color: 'text-severity-critical', bg: 'bg-severity-critical/10', label: 'Offline' },
};

function latencyColor(ms: number): string {
  if (ms === 0) return 'text-muted-foreground';
  if (ms < 500) return 'text-severity-stable';
  if (ms < 2000) return 'text-severity-watch';
  return 'text-severity-elevated';
}

function LatencyValue({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const start = display;
    const diff = value - start;
    if (diff === 0) return;
    const duration = 400;
    const startTime = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setDisplay(Math.round(start + diff * progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{display}ms</>;
}

export default function FeedStatusPanel() {
  const [feeds, setFeeds] = useState(initialFeeds);

  // Simulate WebSocket-like latency updates every 2s
  useEffect(() => {
    const interval = setInterval(() => {
      setFeeds(prev => prev.map(f => {
        if (f.status === 'offline') return f;
        const jitter = f.latency + Math.round((Math.random() - 0.5) * f.latency * 0.4);
        const newLatency = Math.max(10, jitter);
        // Occasionally flip status
        let newStatus = f.status;
        const roll = Math.random();
        if (f.status === 'online' && roll < 0.01) newStatus = 'degraded';
        else if (f.status === 'degraded' && roll < 0.05) newStatus = 'online';
        return { ...f, latency: newLatency, status: newStatus };
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const onlineCount = feeds.filter(f => f.status === 'online').length;
  const degradedCount = feeds.filter(f => f.status === 'degraded').length;
  const offlineCount = feeds.filter(f => f.status === 'offline').length;
  const avgLatency = Math.round(feeds.filter(f => f.status !== 'offline').reduce((sum, f) => sum + f.latency, 0) / feeds.filter(f => f.status !== 'offline').length);

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-4">
      <div>
        <h1 className="text-lg font-display font-semibold text-foreground">Feed Status</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{feeds.length} data sources monitored in real-time</p>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface-1 border border-border rounded-lg p-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Online</span>
          <div className="flex items-end gap-2 mt-2">
            <span className="text-2xl font-display font-bold text-severity-stable">{onlineCount}</span>
            <span className="text-xs text-muted-foreground mb-1">/ {feeds.length}</span>
          </div>
        </div>
        <div className="bg-surface-1 border border-border rounded-lg p-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Degraded</span>
          <div className="mt-2">
            <span className="text-2xl font-display font-bold text-severity-watch">{degradedCount}</span>
          </div>
        </div>
        <div className="bg-surface-1 border border-border rounded-lg p-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Offline</span>
          <div className="mt-2">
            <span className="text-2xl font-display font-bold text-severity-critical">{offlineCount}</span>
          </div>
        </div>
        <div className="bg-surface-1 border border-border rounded-lg p-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Avg Latency</span>
          <div className="mt-2">
            <span className={`text-2xl font-display font-bold ${latencyColor(avgLatency)}`}>{avgLatency}ms</span>
          </div>
        </div>
      </div>

      {/* Feed list */}
      <div className="flex-1 overflow-y-auto bg-surface-1 border border-border rounded-lg">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_120px_80px_80px_80px_60px] gap-2 px-4 py-2.5 border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground font-medium sticky top-0 bg-surface-1 z-10">
          <span>Source</span>
          <span>Category</span>
          <span className="text-center">Status</span>
          <span className="text-right">Latency</span>
          <span className="text-right">Uptime</span>
          <span className="text-center">Last</span>
        </div>

        {feeds.map(feed => {
          const cfg = statusConfig[feed.status];
          const Icon = cfg.icon;
          return (
            <div key={feed.id} className="grid grid-cols-[1fr_120px_80px_80px_80px_60px] gap-2 px-4 py-3 border-b border-border/50 hover:bg-surface-2/50 transition-colors items-center">
              <span className="text-sm text-foreground truncate">{feed.name}</span>
              <span className="text-xs text-muted-foreground">{feed.category}</span>
              <div className="flex justify-center">
                <span className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                  <Icon className="w-3 h-3" />
                  {cfg.label}
                </span>
              </div>
              <span className={`text-xs font-mono text-right transition-colors duration-500 ${latencyColor(feed.latency)}`}>
                {feed.status === 'offline' ? '—' : <LatencyValue value={feed.latency} />}
              </span>
              <span className={`text-xs font-mono text-right ${feed.uptime >= 99 ? 'text-severity-stable' : feed.uptime >= 95 ? 'text-severity-watch' : 'text-severity-critical'}`}>
                {feed.uptime}%
              </span>
              <span className="text-[10px] text-muted-foreground text-center flex items-center justify-center gap-0.5">
                <Clock className="w-2.5 h-2.5" />
                {feed.lastUpdate.replace(' ago', '')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
