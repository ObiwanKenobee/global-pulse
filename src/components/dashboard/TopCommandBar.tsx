import { Search, Bell, Globe, Radio, ChevronDown, User, Clock } from 'lucide-react';
import { feedStatus } from '@/lib/mock-data';
import { useState } from 'react';

const globalStatus = { label: 'Elevated', severity: 'elevated' as const };

const severityChipClasses = {
  stable: 'bg-severity-stable/15 text-severity-stable border-severity-stable/30',
  watch: 'bg-severity-watch/15 text-severity-watch border-severity-watch/30',
  elevated: 'bg-severity-elevated/15 text-severity-elevated border-severity-elevated/30',
  critical: 'bg-severity-critical/15 text-severity-critical border-severity-critical/30',
};

export default function TopCommandBar() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="h-12 flex items-center justify-between px-4 bg-surface-1 border-b border-border shrink-0 z-50">
      {/* Left */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          <span className="font-display font-semibold text-sm tracking-wide text-foreground">ATLAS</span>
        </div>

        <div className="h-5 w-px bg-border" />

        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${severityChipClasses[globalStatus.severity]}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-subtle-pulse" />
          {globalStatus.label}
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground">
          <Radio className="w-3 h-3 text-severity-stable" />
          <span>{feedStatus.active} feeds</span>
          {feedStatus.degraded > 0 && (
            <span className="text-severity-watch">• {feedStatus.degraded} degraded</span>
          )}
        </div>
      </div>

      {/* Center - Search */}
      <div className="hidden lg:flex items-center">
        <button
          onClick={() => setSearchOpen(!searchOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface-2 border border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors min-w-[280px]"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search region, basin, asset...</span>
          <kbd className="ml-auto text-[10px] bg-surface-3 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
        </button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
          <Clock className="w-3 h-3" />
          <span>{new Date().toISOString().slice(11, 19)} UTC</span>
        </div>

        <div className="h-5 w-px bg-border hidden md:block" />

        <button className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors">
          <span>Live</span>
          <ChevronDown className="w-3 h-3" />
        </button>

        <button className="relative p-1.5 rounded-md hover:bg-surface-2 transition-colors text-muted-foreground hover:text-foreground">
          <Bell className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-severity-critical rounded-full" />
        </button>

        <button className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
          <User className="w-3.5 h-3.5 text-primary" />
        </button>
      </div>
    </header>
  );
}
