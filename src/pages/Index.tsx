import { useState } from 'react';
import { type Region, hotspots } from '@/lib/mock-data';
import TopCommandBar from '@/components/dashboard/TopCommandBar';
import ExecutiveSummaryStrip from '@/components/dashboard/ExecutiveSummaryStrip';
import WorldMapCanvas from '@/components/dashboard/WorldMapCanvas';
import RegionInsightPanel from '@/components/dashboard/RegionInsightPanel';
import AlertTicker from '@/components/dashboard/AlertTicker';
import InsightWidgets from '@/components/dashboard/InsightWidgets';

export default function Index() {
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(hotspots[0]);

  return (
    <div className="h-screen flex flex-col bg-surface-0 overflow-hidden">
      <TopCommandBar />
      <ExecutiveSummaryStrip />

      {/* Main content: Map + Side panels */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map + Alerts column */}
        <div className="flex-1 flex flex-col min-w-0 p-3 gap-3">
          {/* Map area */}
          <div className="flex-1 flex gap-3 min-h-0">
            <WorldMapCanvas selectedRegion={selectedRegion} onSelectRegion={setSelectedRegion} />
            {/* Alert ticker sidebar */}
            <div className="w-[280px] shrink-0 hidden xl:block">
              <AlertTicker />
            </div>
          </div>
        </div>

        {/* Region insight panel */}
        {selectedRegion && (
          <RegionInsightPanel region={selectedRegion} onClose={() => setSelectedRegion(null)} />
        )}
      </div>

      {/* Bottom insight widgets */}
      <InsightWidgets />
    </div>
  );
}
