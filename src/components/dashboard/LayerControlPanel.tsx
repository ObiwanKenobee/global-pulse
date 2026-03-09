import { useState } from 'react';
import { Layers, Eye, EyeOff, ChevronDown, ChevronUp, GitCompare } from 'lucide-react';
import { systemOverlays } from '@/lib/mock-data';
import { assetTypeConfig, type AssetType } from '@/lib/infrastructure-data';

export interface LayerState {
  activeOverlays: string[];
  overlayOpacity: Record<string, number>;
  activeAssetTypes: AssetType[];
  showInfrastructure: boolean;
  mapStyle: 'dark' | 'satellite' | 'terrain';
  compareMode: boolean;
  compareLayer: string | null;
}

const defaultOpacity: Record<string, number> = {};
systemOverlays.forEach(o => { defaultOpacity[o] = 0.7; });

export function useLayerState() {
  const [state, setState] = useState<LayerState>({
    activeOverlays: ['System Tension'],
    overlayOpacity: defaultOpacity,
    activeAssetTypes: [],
    showInfrastructure: false,
    mapStyle: 'dark',
    compareMode: false,
    compareLayer: null,
  });

  const toggleOverlay = (overlay: string) => {
    setState(prev => ({
      ...prev,
      activeOverlays: prev.activeOverlays.includes(overlay)
        ? prev.activeOverlays.filter(o => o !== overlay)
        : [...prev.activeOverlays, overlay],
    }));
  };

  const setOpacity = (overlay: string, opacity: number) => {
    setState(prev => ({
      ...prev,
      overlayOpacity: { ...prev.overlayOpacity, [overlay]: opacity },
    }));
  };

  const toggleAssetType = (type: AssetType) => {
    setState(prev => ({
      ...prev,
      activeAssetTypes: prev.activeAssetTypes.includes(type)
        ? prev.activeAssetTypes.filter(t => t !== type)
        : [...prev.activeAssetTypes, type],
      showInfrastructure: true,
    }));
  };

  const setMapStyle = (style: LayerState['mapStyle']) => {
    setState(prev => ({ ...prev, mapStyle: style }));
  };

  const toggleCompareMode = () => {
    setState(prev => ({
      ...prev,
      compareMode: !prev.compareMode,
      compareLayer: prev.compareMode ? null : prev.activeOverlays[0] || null,
    }));
  };

  const setCompareLayer = (layer: string | null) => {
    setState(prev => ({ ...prev, compareLayer: layer }));
  };

  const toggleInfrastructure = () => {
    setState(prev => ({ ...prev, showInfrastructure: !prev.showInfrastructure }));
  };

  return {
    layerState: state,
    toggleOverlay,
    setOpacity,
    toggleAssetType,
    setMapStyle,
    toggleCompareMode,
    setCompareLayer,
    toggleInfrastructure,
  };
}

// Severity legend colors for the map
const legendStops = [
  { label: 'Low', color: 'hsl(var(--severity-stable))' },
  { label: 'Moderate', color: 'hsl(var(--severity-watch))' },
  { label: 'High', color: 'hsl(var(--severity-elevated))' },
  { label: 'Critical', color: 'hsl(var(--severity-critical))' },
];

interface Props {
  layerState: LayerState;
  onToggleOverlay: (overlay: string) => void;
  onSetOpacity: (overlay: string, opacity: number) => void;
  onToggleAssetType: (type: AssetType) => void;
  onSetMapStyle: (style: LayerState['mapStyle']) => void;
  onToggleCompareMode: () => void;
  onSetCompareLayer: (layer: string | null) => void;
  onToggleInfrastructure: () => void;
  onClose: () => void;
}

export default function LayerControlPanel({
  layerState,
  onToggleOverlay,
  onSetOpacity,
  onToggleAssetType,
  onSetMapStyle,
  onToggleCompareMode,
  onSetCompareLayer,
  onToggleInfrastructure,
  onClose,
}: Props) {
  const [expandedSection, setExpandedSection] = useState<string | null>('overlays');

  const toggleSection = (section: string) => {
    setExpandedSection(prev => prev === section ? null : section);
  };

  return (
    <div className="absolute top-3 left-14 z-20 w-64 max-h-[calc(100%-24px)] rounded-lg bg-surface-2/95 backdrop-blur-md border border-border animate-slide-in-right overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-display font-semibold text-foreground">Layer Controls</span>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-xs">✕</button>
      </div>

      <div className="overflow-y-auto flex-1">
        {/* Map Style */}
        <Section title="Map Style" expanded={expandedSection === 'style'} onToggle={() => toggleSection('style')}>
          <div className="flex gap-1.5">
            {(['dark', 'satellite', 'terrain'] as const).map(style => (
              <button
                key={style}
                onClick={() => onSetMapStyle(style)}
                className={`flex-1 px-2 py-1.5 rounded text-[10px] font-medium capitalize transition-colors ${
                  layerState.mapStyle === style
                    ? 'bg-primary/20 text-primary border border-primary/30'
                    : 'bg-surface-3/50 text-muted-foreground hover:text-foreground border border-transparent'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </Section>

        {/* Signal Overlays */}
        <Section title="Signal Overlays" expanded={expandedSection === 'overlays'} onToggle={() => toggleSection('overlays')}>
          <div className="flex flex-col gap-1">
            {systemOverlays.map(o => {
              const isActive = layerState.activeOverlays.includes(o);
              const opacity = layerState.overlayOpacity[o] ?? 0.7;
              return (
                <div key={o} className="group">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onToggleOverlay(o)}
                      className="text-muted-foreground hover:text-foreground shrink-0"
                    >
                      {isActive ? <Eye className="w-3 h-3 text-primary" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    <span className={`text-[11px] flex-1 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {o}
                    </span>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-2 ml-5 mt-1">
                      <input
                        type="range"
                        min="0.1"
                        max="1"
                        step="0.1"
                        value={opacity}
                        onChange={(e) => onSetOpacity(o, parseFloat(e.target.value))}
                        className="w-full h-1 appearance-none bg-surface-3 rounded-full accent-primary cursor-pointer [&::-webkit-slider-thumb]:w-2.5 [&::-webkit-slider-thumb]:h-2.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:appearance-none"
                      />
                      <span className="text-[9px] text-muted-foreground font-mono w-7 text-right">{Math.round(opacity * 100)}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Section>

        {/* Infrastructure Layer */}
        <Section title="Infrastructure" expanded={expandedSection === 'infra'} onToggle={() => toggleSection('infra')}>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={onToggleInfrastructure}
              className="text-muted-foreground hover:text-foreground shrink-0"
            >
              {layerState.showInfrastructure ? <Eye className="w-3 h-3 text-primary" /> : <EyeOff className="w-3 h-3" />}
            </button>
            <span className={`text-[11px] font-medium ${layerState.showInfrastructure ? 'text-foreground' : 'text-muted-foreground'}`}>
              Show All Assets
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {(Object.entries(assetTypeConfig) as [AssetType, typeof assetTypeConfig[AssetType]][]).map(([type, config]) => {
              const isActive = layerState.activeAssetTypes.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => onToggleAssetType(type)}
                  className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] transition-colors ${
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/20'
                      : 'bg-surface-3/30 text-muted-foreground hover:text-foreground border border-transparent'
                  }`}
                >
                  <span className="text-xs">{config.icon}</span>
                  <span className="truncate">{config.label}</span>
                </button>
              );
            })}
          </div>
        </Section>

        {/* Compare Mode */}
        <Section title="Compare Mode" expanded={expandedSection === 'compare'} onToggle={() => toggleSection('compare')}>
          <button
            onClick={onToggleCompareMode}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-[11px] font-medium transition-colors ${
              layerState.compareMode
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-surface-3/50 text-muted-foreground hover:text-foreground border border-transparent'
            }`}
          >
            <GitCompare className="w-3 h-3" />
            {layerState.compareMode ? 'Comparison Active' : 'Enable Split View'}
          </button>
          {layerState.compareMode && (
            <div className="mt-2 flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Compare Layer</span>
              {systemOverlays.filter(o => layerState.activeOverlays.includes(o)).map(o => (
                <label key={o} className="flex items-center gap-2 text-[11px] cursor-pointer">
                  <input
                    type="radio"
                    name="compare-layer"
                    checked={layerState.compareLayer === o}
                    onChange={() => onSetCompareLayer(o)}
                    className="w-3 h-3 accent-primary"
                  />
                  <span className={layerState.compareLayer === o ? 'text-primary' : 'text-muted-foreground'}>{o}</span>
                </label>
              ))}
            </div>
          )}
        </Section>

        {/* Legend */}
        <Section title="Legend" expanded={expandedSection === 'legend'} onToggle={() => toggleSection('legend')}>
          <div className="space-y-2">
            <div>
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Severity Scale</span>
              <div className="flex items-center gap-0 mt-1 h-2 rounded-full overflow-hidden">
                {legendStops.map((stop, i) => (
                  <div key={i} className="flex-1 h-full" style={{ backgroundColor: stop.color }} />
                ))}
              </div>
              <div className="flex justify-between mt-0.5">
                {legendStops.map((stop, i) => (
                  <span key={i} className="text-[8px] text-muted-foreground">{stop.label}</span>
                ))}
              </div>
            </div>

            {layerState.showInfrastructure && (
              <div>
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Asset Status</span>
                <div className="grid grid-cols-2 gap-1 mt-1">
                  {[
                    { label: 'Operational', cls: 'bg-severity-stable' },
                    { label: 'Degraded', cls: 'bg-severity-watch' },
                    { label: 'Disrupted', cls: 'bg-severity-elevated' },
                    { label: 'Offline', cls: 'bg-severity-critical' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-sm ${s.cls}`} />
                      <span className="text-[9px] text-muted-foreground">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {layerState.activeAssetTypes.length > 0 && (
              <div>
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Active Asset Types</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {layerState.activeAssetTypes.map(type => (
                    <span key={type} className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                      {assetTypeConfig[type].icon} {assetTypeConfig[type].label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, expanded, onToggle, children }: { title: string; expanded: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="border-b border-border/50">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 text-[10px] uppercase tracking-widest text-muted-foreground font-medium hover:text-foreground transition-colors"
      >
        {title}
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {expanded && <div className="px-3 pb-2.5">{children}</div>}
    </div>
  );
}
