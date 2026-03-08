import { Map, AlertTriangle, BarChart3, Settings, MoreHorizontal, Rss, GitCompareArrows, Download } from 'lucide-react';
import { type DashboardView } from './DashboardSidebar';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const primaryNav: { key: DashboardView; label: string; icon: typeof Map }[] = [
  { key: 'overview', label: 'Overview', icon: Map },
  { key: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'settings', label: 'Settings', icon: Settings },
];

const moreNav: { key: DashboardView; label: string; icon: typeof Map }[] = [
  { key: 'feeds', label: 'Feed Status', icon: Rss },
  { key: 'compare', label: 'Compare', icon: GitCompareArrows },
  { key: 'export', label: 'Export', icon: Download },
];

interface Props {
  activeView: DashboardView;
  onViewChange: (view: DashboardView) => void;
  alertCount?: number;
}

export default function MobileBottomNav({ activeView, onViewChange, alertCount = 0 }: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const isMoreActive = moreNav.some(m => m.key === activeView);

  return (
    <>
      {/* More menu overlay */}
      {moreOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-40 bg-black/30" onClick={() => setMoreOpen(false)} />
          <div className="md:hidden fixed bottom-14 right-2 z-50 bg-surface-1 border border-border rounded-lg shadow-xl py-1 w-44">
            {moreNav.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => { onViewChange(item.key); setMoreOpen(false); }}
                  className={cn(
                    'flex items-center gap-3 w-full px-4 py-2.5 text-sm transition-colors',
                    activeView === item.key ? 'text-primary bg-primary/5' : 'text-foreground hover:bg-surface-2'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </>
      )}

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-1 border-t border-border flex items-center justify-around h-14 px-1 safe-area-bottom">
        {primaryNav.map(item => {
          const Icon = item.icon;
          const active = activeView === item.key;
          return (
            <button
              key={item.key}
              onClick={() => { onViewChange(item.key); setMoreOpen(false); }}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-md transition-colors relative',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.key === 'alerts' && alertCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[14px] h-3.5 flex items-center justify-center bg-severity-critical text-[8px] text-foreground font-mono font-bold rounded-full px-1">
                    {alertCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
              {active && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />}
            </button>
          );
        })}

        {/* More button */}
        <button
          onClick={() => setMoreOpen(!moreOpen)}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-md transition-colors relative',
            isMoreActive || moreOpen ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-medium">More</span>
          {isMoreActive && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />}
        </button>
      </nav>
    </>
  );
}
