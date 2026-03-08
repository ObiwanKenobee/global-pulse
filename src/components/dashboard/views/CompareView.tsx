import { useState } from 'react';
import { hotspots, type Region, type Signal } from '@/lib/mock-data';
import { Check, ChevronDown, GitCompareArrows, TrendingUp, TrendingDown, Minus, Shield } from 'lucide-react';

const severityText: Record<string, string> = {
  stable: 'text-severity-stable',
  watch: 'text-severity-watch',
  elevated: 'text-severity-elevated',
  critical: 'text-severity-critical',
};

const severityBg: Record<string, string> = {
  stable: 'bg-severity-stable/10 border-severity-stable/20',
  watch: 'bg-severity-watch/10 border-severity-watch/20',
  elevated: 'bg-severity-elevated/10 border-severity-elevated/20',
  critical: 'bg-severity-critical/10 border-severity-critical/20',
};

function RegionSelector({ selected, onChange, exclude }: { selected: string | null; onChange: (id: string) => void; exclude: string[] }) {
  const [open, setOpen] = useState(false);

  const selectedRegion = hotspots.find(h => h.id === selected);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-2 border border-border hover:border-primary/30 transition-colors text-sm w-full min-w-[180px]"
      >
        <span className={`flex-1 text-left truncate ${selectedRegion ? 'text-foreground' : 'text-muted-foreground'}`}>
          {selectedRegion?.name || 'Select region…'}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 mt-1 w-full bg-surface-1 border border-border rounded-lg shadow-xl z-50 py-1 max-h-[240px] overflow-y-auto">
            {hotspots
              .filter(h => !exclude.includes(h.id))
              .map(h => (
                <button
                  key={h.id}
                  onClick={() => { onChange(h.id); setOpen(false); }}
                  className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-surface-2 transition-colors text-left"
                >
                  <span className={`w-2 h-2 rounded-full ${h.severity === 'critical' ? 'bg-severity-critical' : h.severity === 'elevated' ? 'bg-severity-elevated' : h.severity === 'watch' ? 'bg-severity-watch' : 'bg-severity-stable'}`} />
                  <span className="flex-1 truncate">{h.name}</span>
                  {selected === h.id && <Check className="w-3.5 h-3.5 text-primary" />}
                </button>
              ))}
          </div>
        </>
      )}
    </div>
  );
}

// Get all unique signal categories across selected regions
function getAllCategories(regions: Region[]): string[] {
  const cats = new Set<string>();
  regions.forEach(r => r.signals.forEach(s => cats.add(s.category)));
  return Array.from(cats).sort();
}

function SignalCell({ signal }: { signal: Signal | undefined }) {
  if (!signal) {
    return (
      <div className="p-3 rounded-md bg-surface-2/30 border border-border/30 text-center">
        <span className="text-xs text-muted-foreground/50">—</span>
      </div>
    );
  }

  const TrendIcon = signal.trend === 'rising' ? TrendingUp : signal.trend === 'falling' ? TrendingDown : Minus;

  return (
    <div className={`p-3 rounded-md border ${severityBg[signal.severity]} transition-colors`}>
      <div className="flex items-center justify-between">
        <span className={`text-sm font-mono font-bold ${severityText[signal.severity]}`}>
          {signal.value}{signal.unit}
        </span>
        <TrendIcon className={`w-3.5 h-3.5 ${severityText[signal.severity]}`} />
      </div>
      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-0.5">
          <Shield className="w-2.5 h-2.5" />
          {signal.confidence}
        </span>
        <span>{signal.updatedAgo}</span>
      </div>
    </div>
  );
}

export default function CompareView() {
  const [selectedIds, setSelectedIds] = useState<(string | null)[]>([
    hotspots[0]?.id || null,
    hotspots[2]?.id || null,
    null,
  ]);

  const selectedRegions = selectedIds
    .map(id => hotspots.find(h => h.id === id))
    .filter((r): r is Region => !!r);

  const categories = getAllCategories(selectedRegions);

  const updateSelection = (index: number, id: string) => {
    setSelectedIds(prev => prev.map((v, i) => i === index ? id : v));
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
            <GitCompareArrows className="w-5 h-5 text-primary" />
            Region Comparison
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Compare signals across up to 3 regions side-by-side</p>
        </div>
      </div>

      {/* Region selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {selectedIds.map((id, i) => (
          <RegionSelector
            key={i}
            selected={id}
            onChange={(newId) => updateSelection(i, newId)}
            exclude={selectedIds.filter((_, j) => j !== i).filter((v): v is string => !!v)}
          />
        ))}
      </div>

      {/* Comparison overview cards */}
      {selectedRegions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {selectedRegions.map(region => (
            <div key={region.id} className={`bg-surface-1 border rounded-lg p-4 ${severityBg[region.severity]}`}>
              <h3 className="text-sm font-medium text-foreground">{region.name}</h3>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span className={`font-mono font-bold text-lg ${severityText[region.severity]}`}>{region.tensionScore}</span>
                <div>
                  <div>Tension Score</div>
                  <div>{region.population} pop · {region.alerts.length} alerts</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Signal comparison table */}
      {selectedRegions.length >= 2 && (
        <div className="flex-1 overflow-y-auto bg-surface-1 border border-border rounded-lg">
          <div className={`grid gap-3 p-4 border-b border-border sticky top-0 bg-surface-1 z-10`}
            style={{ gridTemplateColumns: `160px repeat(${selectedRegions.length}, 1fr)` }}
          >
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium self-center">Signal Category</span>
            {selectedRegions.map(r => (
              <span key={r.id} className="text-xs font-medium text-foreground text-center">{r.name}</span>
            ))}
          </div>

          <div className="p-4 space-y-2">
            {categories.map(cat => (
              <div
                key={cat}
                className="grid gap-3 items-center"
                style={{ gridTemplateColumns: `160px repeat(${selectedRegions.length}, 1fr)` }}
              >
                <span className="text-xs text-foreground font-medium">{cat}</span>
                {selectedRegions.map(r => {
                  const signal = r.signals.find(s => s.category === cat);
                  return <SignalCell key={r.id} signal={signal} />;
                })}
              </div>
            ))}

            {categories.length === 0 && (
              <div className="text-center py-8 text-sm text-muted-foreground">
                Select at least 2 regions to compare signals.
              </div>
            )}
          </div>
        </div>
      )}

      {selectedRegions.length < 2 && (
        <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
          Select at least 2 regions above to begin comparison.
        </div>
      )}
    </div>
  );
}
