import { Search, Bell, Globe, Radio, User, Clock, Sun, Moon } from 'lucide-react';
import { feedStatus } from '@/lib/mock-data';
import { type TimeRange } from '@/hooks/use-simulation';
import { useState, useEffect } from 'react';

const severityChipClasses = {
  stable: 'bg-severity-stable/15 text-severity-stable border-severity-stable/30',
  watch: 'bg-severity-watch/15 text-severity-watch border-severity-watch/30',
  elevated: 'bg-severity-elevated/15 text-severity-elevated border-severity-elevated/30',
  critical: 'bg-severity-critical/15 text-severity-critical border-severity-critical/30',
};

interface Props {
  timeRange: TimeRange;
  lastUpdated: Date;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  alertCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function TopCommandBar({ timeRange, lastUpdated, onOpenSearch, onOpenNotifications, alertCount, theme, onToggleTheme }: Props) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // ⌘K handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onOpenSearch]);

  const globalStatus = timeRange === 'live'
    ? { label: 'Elevated', severity: 'elevated' as const }
    : { label: timeRange === 'forecast' ? 'Projected' : 'Historical', severity: 'watch' as const };

  return (
    <header className="h-12 flex items-center justify-between px-3 sm:px-4 bg-surface-1 border-b border-border shrink-0 z-50">
      {/* Left */}
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2 md:hidden">
          <Globe className="w-5 h-5 text-primary" />
          <span className="font-display font-semibold text-sm tracking-wide text-foreground">ATLAS</span>
        </div>

        <div className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-md border text-xs font-medium ${severityChipClasses[globalStatus.severity]}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-subtle-pulse" />
          <span className="hidden sm:inline">{globalStatus.label}</span>
        </div>

        <div className="hidden lg:flex items-center gap-1.5 text-xs text-muted-foreground">
          <Radio className="w-3 h-3 text-severity-stable" />
          <span>{feedStatus.active} feeds</span>
          {feedStatus.degraded > 0 && (
            <span className="text-severity-watch">• {feedStatus.degraded} degraded</span>
          )}
        </div>
      </div>

      {/* Center - Search */}
      <button
        onClick={onOpenSearch}
        className="lg:hidden p-1.5 rounded-md hover:bg-surface-2 transition-colors text-muted-foreground hover:text-foreground"
      >
        <Search className="w-4 h-4" />
      </button>
      <div className="hidden lg:flex items-center" data-tour="search">
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-2 border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors min-w-[280px]"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search region, basin, asset...</span>
          <kbd className="ml-auto text-[10px] bg-surface-3 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
          <Clock className="w-3 h-3" />
          <span>{now.toISOString().slice(11, 19)} UTC</span>
        </div>

        {timeRange === 'live' && (
          <div className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-severity-stable animate-subtle-pulse" />
            <span className="font-mono">updated {Math.round((now.getTime() - lastUpdated.getTime()) / 1000)}s ago</span>
          </div>
        )}

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="relative p-1.5 rounded-md hover:bg-surface-2 transition-colors text-muted-foreground hover:text-foreground overflow-hidden w-8 h-8 flex items-center justify-center"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <span
            className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out"
            style={{
              transform: theme === 'dark' ? 'rotate(0deg) scale(1)' : 'rotate(90deg) scale(0)',
              opacity: theme === 'dark' ? 1 : 0,
            }}
          >
            <Sun className="w-4 h-4" />
          </span>
          <span
            className="absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out"
            style={{
              transform: theme === 'light' ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0)',
              opacity: theme === 'light' ? 1 : 0,
            }}
          >
            <Moon className="w-4 h-4" />
          </span>
        </button>

        {/* Notification bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-1.5 rounded-md hover:bg-surface-2 transition-colors text-muted-foreground hover:text-foreground"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 flex items-center justify-center bg-severity-critical text-[9px] text-foreground font-mono font-bold rounded-full px-1 animate-subtle-pulse">
              {alertCount}
            </span>
          )}
        </button>

        <button className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
          <User className="w-3.5 h-3.5 text-primary" />
        </button>
      </div>
    </header>
  );
}
