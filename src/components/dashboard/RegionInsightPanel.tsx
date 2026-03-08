import { type Region, type Signal } from '@/lib/mock-data';
import { X, TrendingUp, TrendingDown, Minus, Shield, AlertTriangle, Clock, ChevronRight, Info } from 'lucide-react';
import { useState } from 'react';
import ExplainSignalModal from './ExplainSignalModal';

const severityBg: Record<string, string> = {
  stable: 'bg-severity-stable/10 border-severity-stable/20',
  watch: 'bg-severity-watch/10 border-severity-watch/20',
  elevated: 'bg-severity-elevated/10 border-severity-elevated/20',
  critical: 'bg-severity-critical/10 border-severity-critical/20',
};

const severityText: Record<string, string> = {
  stable: 'text-severity-stable',
  watch: 'text-severity-watch',
  elevated: 'text-severity-elevated',
  critical: 'text-severity-critical',
};

const confidenceColor: Record<string, string> = {
  low: 'text-severity-watch',
  medium: 'text-severity-watch',
  high: 'text-severity-stable',
};

function SignalRow({ signal, onExplain }: { signal: Signal; onExplain: (s: Signal) => void }) {
  const TrendIcon = signal.trend === 'rising' ? TrendingUp : signal.trend === 'falling' ? TrendingDown : Minus;

  return (
    <div className={`p-3 rounded-md border ${severityBg[signal.severity]} transition-colors group`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-foreground">{signal.category}</span>
        <div className="flex items-center gap-1.5">
          <span className={`text-xs font-mono font-bold ${severityText[signal.severity]}`}>
            {typeof signal.value === 'number' ? Math.round(signal.value * 10) / 10 : signal.value}{signal.unit}
          </span>
          <button
            onClick={() => onExplain(signal)}
            className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-surface-3 text-muted-foreground hover:text-primary transition-all"
            title="Why this score?"
          >
            <Info className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <TrendIcon className="w-3 h-3" />
          {signal.trend}
        </span>
        <span className={`flex items-center gap-1 ${confidenceColor[signal.confidence]}`}>
          <Shield className="w-3 h-3" />
          {signal.confidence}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {signal.updatedAgo}
        </span>
      </div>
      <div className="mt-1.5 text-[10px] text-muted-foreground/70 italic">
        Source: {signal.source}
      </div>
    </div>
  );
}

interface Props {
  region: Region | null;
  onClose: () => void;
}

export default function RegionInsightPanel({ region, onClose }: Props) {
  const [explainSignal, setExplainSignal] = useState<Signal | null>(null);

  if (!region) return null;

  return (
    <>
      <div className="w-full sm:w-[340px] shrink-0 bg-surface-1 border-l border-border flex flex-col animate-slide-in-right overflow-hidden h-full">
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-display font-semibold text-sm text-foreground">{region.name}</h2>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{region.type}</span>
            </div>
            <button onClick={onClose} className="p-1 rounded-md hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-bold ${severityBg[region.severity]} ${severityText[region.severity]}`}>
              Tension: {region.tensionScore}
            </div>
            <div className="text-xs text-muted-foreground">
              Pop: {region.population}
            </div>
          </div>
        </div>

        {/* Signals */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Contributing Signals</span>
            <span className="text-[10px] bg-surface-3 px-1.5 py-0.5 rounded text-muted-foreground font-mono">{region.signals.length}</span>
          </div>
          <div className="flex flex-col gap-2">
            {region.signals.map(s => (
              <SignalRow key={s.id} signal={s} onExplain={setExplainSignal} />
            ))}
          </div>

          {/* Alerts */}
          {region.alerts.length > 0 && (
            <>
              <div className="flex items-center gap-1.5 mt-6 mb-3">
                <AlertTriangle className="w-3.5 h-3.5 text-severity-critical" />
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Active Alerts</span>
                <span className="text-[10px] bg-severity-critical/20 text-severity-critical px-1.5 py-0.5 rounded font-mono">{region.alerts.length}</span>
              </div>
              <div className="flex flex-col gap-2">
                {region.alerts.map(a => (
                  <div key={a.id} className={`p-3 rounded-md border ${severityBg[a.severity]} cursor-pointer hover:bg-surface-2 transition-colors`}>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs text-foreground font-medium leading-tight">{a.title}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
                      <span>{a.timestamp}</span>
                      <span className={`capitalize ${severityText[a.severity]}`}>{a.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Actions */}
          <div className="mt-6">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Recommended Actions</span>
            <div className="mt-2 flex flex-col gap-1.5">
              {['Deploy rapid assessment team', 'Pre-position relief supplies', 'Activate early warning channels'].map((action, i) => (
                <button key={i} className="flex items-center gap-2 px-3 py-2 rounded-md bg-surface-2 border border-border text-xs text-secondary-foreground hover:text-foreground hover:border-primary/30 transition-colors text-left">
                  <ChevronRight className="w-3 h-3 text-primary shrink-0" />
                  {action}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Explain signal modal */}
      <ExplainSignalModal signal={explainSignal} onClose={() => setExplainSignal(null)} />
    </>
  );
}
