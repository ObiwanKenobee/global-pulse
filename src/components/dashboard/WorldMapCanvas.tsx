import { hotspots as defaultHotspots, systemOverlays, type Region } from '@/lib/mock-data';
import { infrastructureAssets, assetTypeConfig, statusColorMap, type AssetType, type InfrastructureAsset } from '@/lib/infrastructure-data';
import { useState } from 'react';
import { Layers, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import LayerControlPanel, { useLayerState, type LayerState } from './LayerControlPanel';

function project(lat: number, lng: number, width: number, height: number): [number, number] {
  const x = ((lng + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

const severityColor: Record<string, string> = {
  stable: 'hsl(var(--severity-stable))',
  watch: 'hsl(var(--severity-watch))',
  elevated: 'hsl(var(--severity-elevated))',
  critical: 'hsl(var(--severity-critical))',
};

const continents = `
M 90,55 L 95,45 L 100,42 L 108,42 L 115,38 L 125,35 L 135,38 L 140,42 L 145,48 L 148,55 L 150,62 L 148,70 L 140,75 L 130,78 L 120,80 L 110,78 L 100,72 L 95,65 Z
M 155,40 L 170,35 L 180,32 L 195,30 L 210,28 L 225,25 L 240,22 L 255,20 L 270,22 L 285,28 L 295,35 L 300,42 L 305,50 L 300,55 L 290,52 L 280,48 L 270,45 L 260,42 L 250,38 L 240,35 L 230,32 L 220,30 L 210,32 L 200,35 L 190,38 L 180,42 L 170,45 L 162,45 Z
M 155,65 L 170,60 L 185,58 L 200,60 L 210,65 L 215,72 L 218,80 L 220,88 L 218,95 L 210,100 L 200,102 L 190,100 L 180,95 L 170,88 L 165,80 L 160,72 Z
M 310,55 L 330,48 L 350,42 L 370,38 L 390,35 L 410,32 L 430,35 L 445,40 L 455,48 L 458,55 L 455,62 L 445,68 L 430,72 L 420,75 L 405,78 L 390,80 L 375,78 L 360,72 L 345,68 L 330,65 L 320,60 Z
M 460,42 L 480,38 L 500,35 L 520,38 L 540,42 L 555,48 L 565,55 L 570,62 L 575,70 L 570,78 L 555,82 L 540,85 L 520,88 L 500,90 L 480,88 L 465,82 L 458,72 L 455,62 L 458,52 Z
M 580,85 L 600,78 L 620,75 L 640,78 L 655,85 L 660,92 L 655,100 L 640,105 L 620,108 L 600,105 L 590,98 L 585,92 Z
`;

const filterToSignalCategory: Record<string, string[]> = {
  tension: [],
  flood: ['Flood Probability', 'Storm Surge Risk'],
  grid: ['Grid Instability'],
  disease: ['Disease Risk', 'Cholera Risk'],
  population: [],
  infra: ['Transport Disruption', 'Grid Instability'],
};

const mapStyleConfig: Record<LayerState['mapStyle'], { bg: string; land: string; landStroke: string; grid: string }> = {
  dark: {
    bg: 'hsl(var(--map-bg))',
    land: 'hsl(var(--map-land))',
    landStroke: 'hsl(var(--map-land-stroke))',
    grid: 'hsl(var(--map-grid))',
  },
  satellite: {
    bg: 'hsl(210, 30%, 12%)',
    land: 'hsl(140, 25%, 22%)',
    landStroke: 'hsl(140, 20%, 30%)',
    grid: 'hsl(210, 20%, 18%)',
  },
  terrain: {
    bg: 'hsl(40, 15%, 88%)',
    land: 'hsl(90, 20%, 70%)',
    landStroke: 'hsl(90, 15%, 55%)',
    grid: 'hsl(40, 10%, 80%)',
  },
};

// Asset shape renderers
function AssetMarker({ asset, x, y, onClick }: { asset: InfrastructureAsset; x: number; y: number; onClick: () => void }) {
  const statusColor = statusColorMap[asset.status];
  const size = 3;

  return (
    <g className="cursor-pointer" onClick={onClick}>
      {/* Status ring */}
      <circle cx={x} cy={y} r={size + 1.5} fill="none" stroke={statusColor} strokeWidth="0.8" opacity="0.5" />
      {/* Marker */}
      <rect x={x - size} y={y - size} width={size * 2} height={size * 2} rx={1} fill={statusColor} opacity="0.85" />
      {/* Label on hover — always show for disrupted/offline */}
      {(asset.status === 'disrupted' || asset.status === 'offline') && (
        <>
          <rect x={x + 6} y={y - 6} width={Math.max(asset.name.length * 3.5, 40)} height={12} rx={2} fill="hsl(var(--surface-2))" stroke={statusColor} strokeWidth="0.5" opacity="0.95" />
          <text x={x + 8} y={y + 2} fill={statusColor} fontSize="5.5" fontFamily="Inter" fontWeight="500">
            {asset.name}
          </text>
        </>
      )}
    </g>
  );
}

interface Props {
  selectedRegion: Region | null;
  onSelectRegion: (r: Region) => void;
  hotspots?: Region[];
  activeFilter?: string | null;
  animationEffects?: boolean;
}

export default function WorldMapCanvas({ selectedRegion, onSelectRegion, hotspots = defaultHotspots, activeFilter, animationEffects = true }: Props) {
  const {
    layerState, toggleOverlay, setOpacity, toggleAssetType,
    setMapStyle, toggleCompareMode, setCompareLayer, toggleInfrastructure,
  } = useLayerState();
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [hoveredAsset, setHoveredAsset] = useState<InfrastructureAsset | null>(null);
  const mapW = 720;
  const mapH = 400;

  const highlightedIds = new Set<string>();
  if (activeFilter && filterToSignalCategory[activeFilter]) {
    const cats = filterToSignalCategory[activeFilter];
    if (cats.length === 0) {
      hotspots.forEach(h => highlightedIds.add(h.id));
    } else {
      hotspots.forEach(h => {
        if (h.signals.some(s => cats.includes(s.category))) {
          highlightedIds.add(h.id);
        }
      });
    }
  }

  const hasFilter = activeFilter !== null && activeFilter !== undefined;
  const styleConfig = mapStyleConfig[layerState.mapStyle];

  // Filter infrastructure assets by active types
  const visibleAssets = layerState.showInfrastructure
    ? infrastructureAssets.filter(a =>
        layerState.activeAssetTypes.length === 0 || layerState.activeAssetTypes.includes(a.type)
      )
    : [];

  return (
    <div className="relative flex-1 bg-surface-0 overflow-hidden rounded-lg border border-border">
      {/* Map controls */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
        <button
          onClick={() => setShowLayerPanel(!showLayerPanel)}
          className={`w-8 h-8 flex items-center justify-center rounded-md backdrop-blur border transition-colors ${
            showLayerPanel
              ? 'bg-primary/20 border-primary/30 text-primary'
              : 'bg-surface-2/90 border-border text-muted-foreground hover:text-foreground hover:bg-surface-3'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>
        <button className="w-8 h-8 flex items-center justify-center rounded-md bg-surface-2/90 backdrop-blur border border-border text-muted-foreground hover:text-foreground hover:bg-surface-3 transition-colors">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button className="w-8 h-8 flex items-center justify-center rounded-md bg-surface-2/90 backdrop-blur border border-border text-muted-foreground hover:text-foreground hover:bg-surface-3 transition-colors">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button className="hidden sm:flex w-8 h-8 items-center justify-center rounded-md bg-surface-2/90 backdrop-blur border border-border text-muted-foreground hover:text-foreground hover:bg-surface-3 transition-colors">
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Enhanced Layer Control Panel */}
      {showLayerPanel && (
        <LayerControlPanel
          layerState={layerState}
          onToggleOverlay={toggleOverlay}
          onSetOpacity={setOpacity}
          onToggleAssetType={toggleAssetType}
          onSetMapStyle={setMapStyle}
          onToggleCompareMode={toggleCompareMode}
          onSetCompareLayer={setCompareLayer}
          onToggleInfrastructure={toggleInfrastructure}
          onClose={() => setShowLayerPanel(false)}
        />
      )}

      {/* Active overlays chips */}
      <div className="absolute top-3 right-3 z-20 flex gap-1.5 flex-wrap justify-end max-w-[200px]">
        {layerState.activeOverlays.map(o => (
          <span key={o} className="px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 text-[10px] font-medium">
            {o}
          </span>
        ))}
        {layerState.showInfrastructure && (
          <span className="px-2 py-0.5 rounded-full bg-severity-watch/15 text-severity-watch border border-severity-watch/20 text-[10px] font-medium">
            Infrastructure
          </span>
        )}
        {layerState.compareMode && (
          <span className="px-2 py-0.5 rounded-full bg-severity-elevated/15 text-severity-elevated border border-severity-elevated/20 text-[10px] font-medium">
            Compare
          </span>
        )}
      </div>

      {/* SVG Map */}
      <svg viewBox={`0 0 ${mapW} ${mapH}`} className="w-full h-full" style={{ minHeight: 250 }}>
        <defs>
          <pattern id="grid" width="36" height="40" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 40" fill="none" stroke={styleConfig.grid} strokeWidth="0.5" />
          </pattern>
          {(['critical', 'elevated', 'watch', 'stable'] as const).map(sev => (
            <radialGradient key={sev} id={`hotspot-glow-${sev}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={severityColor[sev]} stopOpacity={sev === 'critical' ? '0.3' : sev === 'elevated' ? '0.25' : sev === 'watch' ? '0.2' : '0.15'} />
              <stop offset="100%" stopColor={severityColor[sev]} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        <rect width={mapW} height={mapH} fill={styleConfig.bg} />
        <rect width={mapW} height={mapH} fill="url(#grid)" />
        <path d={continents} fill={styleConfig.land} stroke={styleConfig.landStroke} strokeWidth="0.5" opacity="0.6" />

        {[-60, -30, 0, 30, 60].map(lat => {
          const y = ((90 - lat) / 180) * mapH;
          return (
            <g key={lat}>
              <line x1={0} y1={y} x2={mapW} y2={y} stroke="hsl(var(--map-lat-line))" strokeWidth="0.3" strokeDasharray="4,4" />
              <text x={4} y={y - 3} fill="hsl(var(--map-lat-text))" fontSize="7" fontFamily="JetBrains Mono">{lat}°</text>
            </g>
          );
        })}

        {/* Compare mode divider */}
        {layerState.compareMode && (
          <g>
            <line x1={mapW / 2} y1={0} x2={mapW / 2} y2={mapH} stroke="hsl(var(--primary))" strokeWidth="1.5" strokeDasharray="6,3" />
            <rect x={mapW / 2 - 30} y={2} width={60} height={12} rx={4} fill="hsl(var(--primary))" opacity="0.2" />
            <text x={mapW / 2} y={10} fill="hsl(var(--primary))" fontSize="6" fontFamily="Inter" fontWeight="600" textAnchor="middle">
              COMPARE
            </text>
          </g>
        )}

        {/* Hotspots */}
        {hotspots.map(h => {
          const [x, y] = project(h.lat, h.lng, mapW, mapH);
          const isSelected = selectedRegion?.id === h.id;
          const color = severityColor[h.severity];
          const glowId = `hotspot-glow-${h.severity}`;
          const isDimmed = hasFilter && !highlightedIds.has(h.id);

          return (
            <g key={h.id} className="cursor-pointer transition-opacity" onClick={() => onSelectRegion(h)} opacity={isDimmed ? 0.2 : 1}>
              <circle cx={x} cy={y} r={isSelected ? 28 : 22} fill={`url(#${glowId})`} />
              {(h.severity === 'critical' || h.severity === 'elevated') && !isDimmed && animationEffects && (
                <circle cx={x} cy={y} r="6" fill="none" stroke={color} strokeWidth="1" opacity="0.6" className="animate-hotspot-pulse" />
              )}
              <circle cx={x} cy={y} r={isSelected ? 5 : 4} fill={color} stroke={isSelected ? 'hsl(var(--map-label))' : 'none'} strokeWidth={isSelected ? 1.5 : 0} />
              <text x={x + 8} y={y + 3} fill="hsl(var(--map-label))" fontSize="7" fontFamily="Inter" opacity={isSelected ? 1 : 0.7} fontWeight={isSelected ? 600 : 400}>
                {h.name}
              </text>
              <rect x={x + 8} y={y + 6} width={20} height={10} rx={3} fill={color} opacity={0.2} />
              <text x={x + 12} y={y + 13} fill={color} fontSize="6" fontFamily="JetBrains Mono" fontWeight="600">
                {h.tensionScore}
              </text>
            </g>
          );
        })}

        {/* Infrastructure Assets */}
        {visibleAssets.map(asset => {
          const [x, y] = project(asset.lat, asset.lng, mapW, mapH);
          return (
            <AssetMarker
              key={asset.id}
              asset={asset}
              x={x}
              y={y}
              onClick={() => setHoveredAsset(hoveredAsset?.id === asset.id ? null : asset)}
            />
          );
        })}
      </svg>

      {/* Asset detail tooltip */}
      {hoveredAsset && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-72 rounded-lg bg-surface-2/95 backdrop-blur-md border border-border p-3 animate-scale-in">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm">{assetTypeConfig[hoveredAsset.type].icon}</span>
              <span className="text-xs font-display font-semibold text-foreground">{hoveredAsset.name}</span>
            </div>
            <button onClick={() => setHoveredAsset(null)} className="text-muted-foreground hover:text-foreground text-xs">✕</button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-muted-foreground">Status</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColorMap[hoveredAsset.status] }} />
                <span className="capitalize font-medium" style={{ color: statusColorMap[hoveredAsset.status] }}>{hoveredAsset.status}</span>
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Capacity</span>
              <div className="mt-0.5 font-mono text-foreground">{hoveredAsset.capacity}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Last Checked</span>
              <div className="mt-0.5 font-mono text-foreground">{hoveredAsset.lastChecked}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Type</span>
              <div className="mt-0.5 text-foreground">{assetTypeConfig[hoveredAsset.type].label}</div>
            </div>
          </div>
          {hoveredAsset.exposedTo.length > 0 && (
            <div className="mt-2 pt-2 border-t border-border/50">
              <span className="text-[9px] uppercase tracking-widest text-muted-foreground">Exposed To</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {hoveredAsset.exposedTo.map(risk => (
                  <span key={risk} className="px-1.5 py-0.5 rounded text-[9px] bg-severity-elevated/10 text-severity-elevated border border-severity-elevated/20">
                    {risk}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom legend */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-4 px-3 py-1.5 rounded-md bg-surface-2/90 backdrop-blur border border-border">
          {(['stable', 'watch', 'elevated', 'critical'] as const).map(s => (
            <div key={s} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: severityColor[s] }} />
              <span className="capitalize hidden sm:inline">{s}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {visibleAssets.length > 0 && (
            <div className="px-3 py-1.5 rounded-md bg-surface-2/90 backdrop-blur border border-border text-[10px] text-muted-foreground font-mono">
              {visibleAssets.length} assets
            </div>
          )}
          <div className="px-3 py-1.5 rounded-md bg-surface-2/90 backdrop-blur border border-border text-[10px] text-muted-foreground font-mono">
            {hotspots.length} hotspots
          </div>
        </div>
      </div>
    </div>
  );
}
