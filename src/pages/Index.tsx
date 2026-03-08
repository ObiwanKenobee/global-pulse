import { useState } from 'react';
import { type Region } from '@/lib/mock-data';
import { useSimulation, type TimeRange } from '@/hooks/use-simulation';
import TopCommandBar from '@/components/dashboard/TopCommandBar';
import ExecutiveSummaryStrip from '@/components/dashboard/ExecutiveSummaryStrip';
import WorldMapCanvas from '@/components/dashboard/WorldMapCanvas';
import RegionInsightPanel from '@/components/dashboard/RegionInsightPanel';
import AlertTicker from '@/components/dashboard/AlertTicker';
import InsightWidgets from '@/components/dashboard/InsightWidgets';
import TimeRangeScrubber from '@/components/dashboard/TimeRangeScrubber';
import { AlertTriangle } from 'lucide-react';

export default function Index() {
  const [timeRange, setTimeRange] = useState<TimeRange>('live');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'map' | 'alerts' | 'insights'>('map');

  const { metrics, hotspots, alerts, lastUpdated } = useSimulation(timeRange);

  // Auto-select first hotspot from simulated data
  const handleSelectRegion = (r: Region) => {
    // Find the live version from simulated hotspots
    const live = hotspots.find(h => h.id === r.id) || r;
    setSelectedRegion(live);
  };

  return (
    <div className="h-screen flex flex-col bg-surface-0 overflow-hidden">
      <TopCommandBar timeRange={timeRange} lastUpdated={lastUpdated} />
      <ExecutiveSummaryStrip metrics={metrics} activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      {/* Mobile tab bar */}
      <div className="md:hidden flex border-b border-border bg-surface-1 shrink-0">
        {([
          { key: 'map' as const, label: 'Map' },
          { key: 'alerts' as const, label: 'Alerts', count: alerts.filter(a => a.severity === 'critical').length },
          { key: 'insights' as const, label: 'Insights' },
        ]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setMobileTab(tab.key)}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors relative ${
              mobileTab === tab.key
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              {tab.key === 'alerts' && <AlertTriangle className="w-3 h-3" />}
              {tab.label}
              {tab.count ? (
                <span className="text-[9px] bg-severity-critical/20 text-severity-critical px-1.5 py-0.5 rounded-full font-mono">
                  {tab.count}
                </span>
              ) : null}
            </span>
          </button>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop: Map + Alert sidebar */}
        <div className={`flex-1 flex flex-col min-w-0 p-2 sm:p-3 gap-2 sm:gap-3 ${
          mobileTab !== 'map' ? 'hidden md:flex' : ''
        }`}>
          <div className="flex-1 flex gap-3 min-h-0">
            <WorldMapCanvas
              selectedRegion={selectedRegion}
              onSelectRegion={handleSelectRegion}
              hotspots={hotspots}
              activeFilter={activeFilter}
            />
            {/* Desktop alert sidebar */}
            <div className="w-[280px] shrink-0 hidden xl:block">
              <AlertTicker alerts={alerts} activeFilter={activeFilter} />
            </div>
          </div>

          {/* Time range scrubber */}
          <TimeRangeScrubber value={timeRange} onChange={setTimeRange} />
        </div>

        {/* Mobile: Alerts tab */}
        <div className={`flex-1 ${mobileTab !== 'alerts' ? 'hidden' : ''} md:hidden`}>
          <AlertTicker alerts={alerts} activeFilter={activeFilter} />
        </div>

        {/* Mobile: Insights tab */}
        <div className={`flex-1 overflow-y-auto ${mobileTab !== 'insights' ? 'hidden' : ''} md:hidden`}>
          <InsightWidgets />
        </div>

        {/* Region insight panel - slides over on mobile */}
        {selectedRegion && (
          <div className="fixed inset-y-0 right-0 z-40 md:relative md:inset-auto">
            <RegionInsightPanel region={selectedRegion} onClose={() => setSelectedRegion(null)} />
          </div>
        )}
      </div>

      {/* Bottom insight widgets - desktop only */}
      <div className="hidden md:block">
        <InsightWidgets />
      </div>
    </div>
  );
}
