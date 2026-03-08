import { hotspots as defaultHotspots, systemOverlays, type Region } from '@/lib/mock-data';
import { useState } from 'react';
import { Layers, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

function project(lat: number, lng: number, width: number, height: number): [number, number] {
  const x = ((lng + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

const severityColor: Record<string, string> = {
  stable: 'hsl(145, 60%, 42%)',
  watch: 'hsl(45, 90%, 52%)',
  elevated: 'hsl(25, 90%, 52%)',
  critical: 'hsl(0, 80%, 55%)',
};

const continents = `
M 90,55 L 95,45 L 100,42 L 108,42 L 115,38 L 125,35 L 135,38 L 140,42 L 145,48 L 148,55 L 150,62 L 148,70 L 140,75 L 130,78 L 120,80 L 110,78 L 100,72 L 95,65 Z
M 155,40 L 170,35 L 180,32 L 195,30 L 210,28 L 225,25 L 240,22 L 255,20 L 270,22 L 285,28 L 295,35 L 300,42 L 305,50 L 300,55 L 290,52 L 280,48 L 270,45 L 260,42 L 250,38 L 240,35 L 230,32 L 220,30 L 210,32 L 200,35 L 190,38 L 180,42 L 170,45 L 162,45 Z
M 155,65 L 170,60 L 185,58 L 200,60 L 210,65 L 215,72 L 218,80 L 220,88 L 218,95 L 210,100 L 200,102 L 190,100 L 180,95 L 170,88 L 165,80 L 160,72 Z
M 310,55 L 330,48 L 350,42 L 370,38 L 390,35 L 410,32 L 430,35 L 445,40 L 455,48 L 458,55 L 455,62 L 445,68 L 430,72 L 420,75 L 405,78 L 390,80 L 375,78 L 360,72 L 345,68 L 330,65 L 320,60 Z
M 460,42 L 480,38 L 500,35 L 520,38 L 540,42 L 555,48 L 565,55 L 570,62 L 575,70 L 570,78 L 555,82 L 540,85 L 520,88 L 500,90 L 480,88 L 465,82 L 458,72 L 455,62 L 458,52 Z
M 580,85 L 600,78 L 620,75 L 640,78 L 655,85 L 660,92 L 655,100 L 640,105 L 620,108 L 600,105 L 590,98 L 585,92 Z
`;

// Cross-filter category to signal mapping
const filterToSignalCategory: Record<string, string[]> = {
  tension: [],
  flood: ['Flood Probability', 'Storm Surge Risk'],
  grid: ['Grid Instability'],
  disease: ['Disease Risk', 'Cholera Risk'],
  population: [],
  infra: ['Transport Disruption', 'Grid Instability'],
};

interface Props {
  selectedRegion: Region | null;
  onSelectRegion: (r: Region) => void;
  hotspots?: Region[];
  activeFilter?: string | null;
}

export default function WorldMapCanvas({ selectedRegion, onSelectRegion, hotspots = defaultHotspots, activeFilter }: Props) {
  const [activeOverlays, setActiveOverlays] = useState<string[]>(['System Tension']);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const mapW = 720;
  const mapH = 400;

  const toggleOverlay = (overlay: string) => {
    setActiveOverlays(prev =>
      prev.includes(overlay) ? prev.filter(o => o !== overlay) : [...prev, overlay]
    );
  };

  // Determine which hotspots are highlighted by the active filter
  const highlightedIds = new Set<string>();
  if (activeFilter && filterToSignalCategory[activeFilter]) {
    const cats = filterToSignalCategory[activeFilter];
    if (cats.length === 0) {
      // No specific category filter = highlight all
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

  return (
    <div className="relative flex-1 bg-surface-0 overflow-hidden rounded-lg border border-border">
      {/* Map controls */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
        <button
          onClick={() => setShowLayerPanel(!showLayerPanel)}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-surface-2/90 backdrop-blur border border-border text-muted-foreground hover:text-foreground hover:bg-surface-3 transition-colors"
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

      {/* Layer panel */}
      {showLayerPanel && (
        <div className="absolute top-3 left-14 z-20 w-52 rounded-lg bg-surface-2/95 backdrop-blur border border-border p-3 animate-slide-in-right">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Overlays</span>
          <div className="mt-2 flex flex-col gap-1.5">
            {systemOverlays.map(o => (
              <label key={o} className="flex items-center gap-2 text-xs cursor-pointer hover:text-foreground text-secondary-foreground">
                <input
                  type="checkbox"
                  checked={activeOverlays.includes(o)}
                  onChange={() => toggleOverlay(o)}
                  className="w-3 h-3 rounded accent-primary"
                />
                {o}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Active overlays chips */}
      <div className="absolute top-3 right-3 z-20 flex gap-1.5 flex-wrap justify-end max-w-[200px]">
        {activeOverlays.map(o => (
          <span key={o} className="px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 text-[10px] font-medium">
            {o}
          </span>
        ))}
      </div>

      {/* SVG Map */}
      <svg viewBox={`0 0 ${mapW} ${mapH}`} className="w-full h-full" style={{ minHeight: 250 }}>
        <defs>
          <pattern id="grid" width="36" height="40" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 40" fill="none" stroke="hsl(220, 15%, 12%)" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="hotspot-glow-critical" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(0, 80%, 55%)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="hsl(0, 80%, 55%)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hotspot-glow-elevated" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(25, 90%, 52%)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="hsl(25, 90%, 52%)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hotspot-glow-watch" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(45, 90%, 52%)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="hsl(45, 90%, 52%)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hotspot-glow-stable" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(145, 60%, 42%)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="hsl(145, 60%, 42%)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={mapW} height={mapH} fill="hsl(220, 20%, 7%)" />
        <rect width={mapW} height={mapH} fill="url(#grid)" />

        <path d={continents} fill="hsl(220, 16%, 14%)" stroke="hsl(220, 15%, 20%)" strokeWidth="0.5" opacity="0.6" />

        {[-60, -30, 0, 30, 60].map(lat => {
          const y = ((90 - lat) / 180) * mapH;
          return (
            <g key={lat}>
              <line x1={0} y1={y} x2={mapW} y2={y} stroke="hsl(220, 15%, 14%)" strokeWidth="0.3" strokeDasharray="4,4" />
              <text x={4} y={y - 3} fill="hsl(215, 15%, 30%)" fontSize="7" fontFamily="JetBrains Mono">{lat}°</text>
            </g>
          );
        })}

        {hotspots.map(h => {
          const [x, y] = project(h.lat, h.lng, mapW, mapH);
          const isSelected = selectedRegion?.id === h.id;
          const color = severityColor[h.severity];
          const glowId = `hotspot-glow-${h.severity}`;
          const isDimmed = hasFilter && !highlightedIds.has(h.id);

          return (
            <g
              key={h.id}
              className="cursor-pointer transition-opacity"
              onClick={() => onSelectRegion(h)}
              opacity={isDimmed ? 0.2 : 1}
            >
              <circle cx={x} cy={y} r={isSelected ? 28 : 22} fill={`url(#${glowId})`} />

              {(h.severity === 'critical' || h.severity === 'elevated') && !isDimmed && (
                <circle cx={x} cy={y} r="6" fill="none" stroke={color} strokeWidth="1" opacity="0.6" className="animate-hotspot-pulse" />
              )}

              <circle
                cx={x} cy={y} r={isSelected ? 5 : 4}
                fill={color}
                stroke={isSelected ? 'hsl(210, 20%, 90%)' : 'none'}
                strokeWidth={isSelected ? 1.5 : 0}
              />

              <text
                x={x + 8} y={y + 3}
                fill="hsl(210, 20%, 80%)"
                fontSize="7"
                fontFamily="Inter"
                opacity={isSelected ? 1 : 0.7}
                fontWeight={isSelected ? 600 : 400}
              >
                {h.name}
              </text>

              <rect x={x + 8} y={y + 6} width={20} height={10} rx={3} fill={color} opacity={0.2} />
              <text x={x + 12} y={y + 13} fill={color} fontSize="6" fontFamily="JetBrains Mono" fontWeight="600">
                {h.tensionScore}
              </text>
            </g>
          );
        })}
      </svg>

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
        <div className="px-3 py-1.5 rounded-md bg-surface-2/90 backdrop-blur border border-border text-[10px] text-muted-foreground font-mono">
          {hotspots.length} hotspots
        </div>
      </div>
    </div>
  );
}
