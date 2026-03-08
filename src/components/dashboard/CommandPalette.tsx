import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, AlertTriangle, Activity, Zap, X } from 'lucide-react';
import { hotspots, type Region, systemOverlays } from '@/lib/mock-data';

interface SearchItem {
  id: string;
  label: string;
  type: 'region' | 'signal' | 'overlay' | 'action';
  icon: typeof MapPin;
  meta?: string;
  severity?: string;
}

const allItems: SearchItem[] = [
  ...hotspots.map(h => ({
    id: h.id,
    label: h.name,
    type: 'region' as const,
    icon: MapPin,
    meta: `${h.type} • Pop: ${h.population}`,
    severity: h.severity,
  })),
  ...systemOverlays.map(o => ({
    id: `overlay-${o}`,
    label: o,
    type: 'overlay' as const,
    icon: Activity,
    meta: 'Map overlay',
  })),
  ...['Deploy assessment team', 'Pre-position supplies', 'Activate early warning', 'Generate situation report'].map((a, i) => ({
    id: `action-${i}`,
    label: a,
    type: 'action' as const,
    icon: Zap,
    meta: 'Quick action',
  })),
];

const severityDot: Record<string, string> = {
  stable: 'bg-severity-stable',
  watch: 'bg-severity-watch',
  elevated: 'bg-severity-elevated',
  critical: 'bg-severity-critical',
};

const typeLabel: Record<string, string> = {
  region: 'Regions',
  overlay: 'Overlays',
  action: 'Actions',
  signal: 'Signals',
};

interface Props {
  open: boolean;
  onClose: () => void;
  onSelectRegion: (region: Region) => void;
}

export default function CommandPalette({ open, onClose, onSelectRegion }: Props) {
  const [query, setQuery] = useState('');

  const filtered = query.length === 0
    ? allItems
    : allItems.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.meta?.toLowerCase().includes(query.toLowerCase())
      );

  const grouped = filtered.reduce<Record<string, SearchItem[]>>((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {});

  const handleSelect = useCallback((item: SearchItem) => {
    if (item.type === 'region') {
      const region = hotspots.find(h => h.id === item.id);
      if (region) onSelectRegion(region);
    }
    onClose();
  }, [onClose, onSelectRegion]);

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (open) onClose();
        else {
          // Parent handles opening
        }
      }
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Reset query on open
  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Palette */}
      <div
        className="relative w-full max-w-[560px] mx-4 rounded-xl bg-surface-1 border border-border shadow-2xl overflow-hidden animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search regions, overlays, actions..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none font-body"
          />
          <button onClick={onClose} className="p-1 rounded-md hover:bg-surface-2 text-muted-foreground">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto p-2">
          {Object.entries(grouped).map(([type, items]) => (
            <div key={type} className="mb-2">
              <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                {typeLabel[type] || type}
              </div>
              {items.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-surface-2 transition-colors group"
                  >
                    <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-foreground font-medium truncate">{item.label}</span>
                        {item.severity && (
                          <span className={`w-2 h-2 rounded-full ${severityDot[item.severity]} shrink-0`} />
                        )}
                      </div>
                      {item.meta && (
                        <span className="text-[10px] text-muted-foreground">{item.meta}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              No results for "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border flex items-center gap-4 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><kbd className="bg-surface-3 px-1.5 py-0.5 rounded font-mono">↑↓</kbd> navigate</span>
          <span className="flex items-center gap-1"><kbd className="bg-surface-3 px-1.5 py-0.5 rounded font-mono">↵</kbd> select</span>
          <span className="flex items-center gap-1"><kbd className="bg-surface-3 px-1.5 py-0.5 rounded font-mono">esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
