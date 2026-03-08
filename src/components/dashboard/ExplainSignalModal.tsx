import { X, TrendingUp, TrendingDown, Minus, Shield, Clock, AlertTriangle, Info, Layers } from 'lucide-react';
import { type Signal, type Severity } from '@/lib/mock-data';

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

// Simulated explanation data per signal category
const explanations: Record<string, { factors: string[]; methodology: string; limitations: string }> = {
  'Flood Probability': {
    factors: [
      'River level sensors: 12 of 19 above threshold (63%)',
      'Rainfall anomaly: +38% above seasonal average',
      'Soil saturation index: 91% capacity',
      'Topographic drainage model: high retention zones active',
      'Historical pattern match: 2023 Nairobi flood event (r=0.82)',
    ],
    methodology: 'Ensemble model combining hydrological simulation, sensor telemetry, and satellite precipitation estimates. Weighted by recency and source reliability.',
    limitations: 'Ground sensor coverage gaps in informal settlements. Satellite revisit latency ~3h. Model trained on 2015-2025 flood events.',
  },
  'Rainfall Anomaly': {
    factors: [
      'CHIRPS satellite precipitation: +42% over 72h rolling average',
      'Ground station network: 8/12 reporting above P90 threshold',
      'Forecast convergence: GFS, ECMWF, and UKMO models aligned',
    ],
    methodology: 'Multi-source precipitation analysis using satellite estimates calibrated against ground truth stations. Anomaly calculated against 30-year climatological baseline.',
    limitations: 'Ground station density varies by county. Satellite estimates may underestimate orographic rainfall.',
  },
  'Cholera Risk': {
    factors: [
      'Flood co-occurrence detected in settlements with poor WASH infrastructure',
      'Historical cholera seasonality: peak month alignment',
      'Water quality sentinel sites: 3/7 showing elevated coliform counts',
    ],
    methodology: 'Epidemiological risk model combining environmental triggers, population vulnerability, and historical outbreak patterns. Bayesian updating with sentinel surveillance.',
    limitations: 'Sentinel site coverage incomplete. Model confidence decreases beyond 72h forecast horizon.',
  },
  'Grid Instability': {
    factors: [
      'SCADA frequency deviation: >0.5Hz for 12 minutes',
      'Load shedding events: 3 in past 4 hours',
      'Generation capacity: 2 units offline for maintenance',
      'Cross-border power import: reduced by 30%',
    ],
    methodology: 'Real-time SCADA telemetry analysis combined with generation capacity model and demand forecast.',
    limitations: 'SCADA data latency ~30s. Demand forecast accuracy degrades beyond 6h.',
  },
};

const defaultExplanation = {
  factors: [
    'Multiple sensor inputs aggregated above warning thresholds',
    'Trend analysis: sustained increase over 72h observation window',
    'Regional context: neighboring areas showing correlated signals',
  ],
  methodology: 'Multi-source composite analysis using weighted inputs from sensor networks, satellite observations, and model outputs.',
  limitations: 'Confidence may vary by data source coverage and recency. Always cross-reference with local situation reports.',
};

interface Props {
  signal: Signal | null;
  onClose: () => void;
}

export default function ExplainSignalModal({ signal, onClose }: Props) {
  if (!signal) return null;

  const explanation = explanations[signal.category] || defaultExplanation;
  const TrendIcon = signal.trend === 'rising' ? TrendingUp : signal.trend === 'falling' ? TrendingDown : Minus;

  // Confidence bar width
  const confWidth = signal.confidence === 'high' ? '85%' : signal.confidence === 'medium' ? '55%' : '30%';
  const confColor = signal.confidence === 'high' ? 'bg-severity-stable' : signal.confidence === 'medium' ? 'bg-severity-watch' : 'bg-severity-critical';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-[520px] rounded-xl bg-surface-1 border border-border shadow-2xl overflow-hidden animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" />
              <h2 className="font-display font-semibold text-sm text-foreground">Signal Explanation</h2>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-md hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Signal summary */}
          <div className={`mt-3 p-3 rounded-lg border ${severityBg[signal.severity]}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">{signal.category}</span>
              <span className={`text-lg font-mono font-bold ${severityText[signal.severity]}`}>
                {signal.value}{signal.unit}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendIcon className="w-3.5 h-3.5" />
                {signal.trend}
              </span>
              <span className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                {signal.confidence} confidence
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {signal.updatedAgo} ago
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-4 max-h-[60vh] overflow-y-auto space-y-5">
          {/* Confidence bar */}
          <div>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Confidence Level</span>
            <div className="mt-2 h-2 rounded-full bg-surface-3 overflow-hidden">
              <div className={`h-full rounded-full ${confColor} transition-all`} style={{ width: confWidth }} />
            </div>
            <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>

          {/* Contributing factors */}
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Why this score?</span>
            </div>
            <div className="space-y-2">
              {explanation.factors.map((factor, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-secondary-foreground">
                  <span className="w-4 h-4 rounded-full bg-surface-3 flex items-center justify-center shrink-0 text-[9px] font-mono text-muted-foreground mt-0.5">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{factor}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Methodology */}
          <div>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Methodology</span>
            <p className="mt-2 text-xs text-secondary-foreground leading-relaxed">{explanation.methodology}</p>
          </div>

          {/* Limitations */}
          <div className="p-3 rounded-lg bg-severity-watch/5 border border-severity-watch/10">
            <div className="flex items-center gap-1.5 mb-1.5">
              <AlertTriangle className="w-3 h-3 text-severity-watch" />
              <span className="text-[10px] uppercase tracking-widest text-severity-watch font-medium">Known Limitations</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{explanation.limitations}</p>
          </div>

          {/* Source */}
          <div className="text-[10px] text-muted-foreground italic">
            Source: {signal.source}
          </div>
        </div>
      </div>
    </div>
  );
}
