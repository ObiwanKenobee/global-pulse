import { useState } from 'react';
import { Download, FileText, Table, CheckCircle2, Loader2 } from 'lucide-react';
import { hotspots, allAlerts, globalMetrics } from '@/lib/mock-data';

type ExportFormat = 'csv' | 'json';
type ExportSection = 'alerts' | 'regions' | 'metrics' | 'signals';

const sections: { key: ExportSection; label: string; description: string; icon: typeof FileText }[] = [
  { key: 'alerts', label: 'Active Alerts', description: `${allAlerts.length} alerts across all regions`, icon: FileText },
  { key: 'regions', label: 'Region Summary', description: `${hotspots.length} monitored regions with tension scores`, icon: Table },
  { key: 'metrics', label: 'Global Metrics', description: `${globalMetrics.length} executive-level KPIs`, icon: FileText },
  { key: 'signals', label: 'All Signals', description: 'Detailed signal data per region', icon: Table },
];

function generateCSV(section: ExportSection): string {
  switch (section) {
    case 'alerts':
      return [
        'ID,Title,Region,Severity,Timestamp,Status,LinkedSignals',
        ...allAlerts.map(a => `${a.id},"${a.title}",${a.regionName},${a.severity},${a.timestamp},${a.status},"${a.linkedSignals.join(';')}"`)
      ].join('\n');

    case 'regions':
      return [
        'ID,Name,Type,Lat,Lng,Severity,TensionScore,Population,SignalCount,AlertCount',
        ...hotspots.map(r => `${r.id},${r.name},${r.type},${r.lat},${r.lng},${r.severity},${r.tensionScore},${r.population},${r.signals.length},${r.alerts.length}`)
      ].join('\n');

    case 'metrics':
      return [
        'ID,Label,Value,Trend,TrendValue,Severity',
        ...globalMetrics.map(m => `${m.id},${m.label},${m.value},${m.trend},"${m.trendValue}",${m.severity}`)
      ].join('\n');

    case 'signals':
      return [
        'RegionName,SignalID,Category,Value,Unit,Severity,Confidence,Trend,UpdatedAgo,Source',
        ...hotspots.flatMap(r =>
          r.signals.map(s => `${r.name},${s.id},${s.category},${s.value},${s.unit},${s.severity},${s.confidence},${s.trend},${s.updatedAgo},"${s.source}"`)
        )
      ].join('\n');
  }
}

function generateJSON(section: ExportSection): string {
  switch (section) {
    case 'alerts': return JSON.stringify(allAlerts, null, 2);
    case 'regions': return JSON.stringify(hotspots.map(({ signals, alerts, ...rest }) => ({ ...rest, signalCount: signals.length, alertCount: alerts.length })), null, 2);
    case 'metrics': return JSON.stringify(globalMetrics, null, 2);
    case 'signals': return JSON.stringify(hotspots.flatMap(r => r.signals.map(s => ({ region: r.name, ...s }))), null, 2);
  }
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportView() {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [exporting, setExporting] = useState<ExportSection | null>(null);
  const [exported, setExported] = useState<Set<ExportSection>>(new Set());

  const handleExport = async (section: ExportSection) => {
    setExporting(section);
    // Brief delay for UX
    await new Promise(r => setTimeout(r, 400));

    const content = format === 'csv' ? generateCSV(section) : generateJSON(section);
    const ext = format === 'csv' ? 'csv' : 'json';
    const mime = format === 'csv' ? 'text/csv' : 'application/json';
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadFile(content, `atlas-${section}-${timestamp}.${ext}`, mime);

    setExported(prev => new Set(prev).add(section));
    setExporting(null);
  };

  const handleExportAll = async () => {
    for (const s of sections) {
      await handleExport(s.key);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" />
            Export & Reports
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Download dashboard data for analysis or reporting</p>
        </div>

        <button
          onClick={handleExportAll}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export All
        </button>
      </div>

      {/* Format selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Format:</span>
        {(['csv', 'json'] as ExportFormat[]).map(f => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium uppercase transition-colors ${
              format === f
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-surface-2 border border-transparent'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Export sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sections.map(section => {
          const Icon = section.icon;
          const isExporting = exporting === section.key;
          const isExported = exported.has(section.key);

          return (
            <div key={section.key} className="bg-surface-1 border border-border rounded-lg p-5 flex items-start gap-4 hover:border-primary/20 transition-colors">
              <div className="p-2.5 rounded-lg bg-surface-2 text-muted-foreground">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground">{section.label}</h3>
                <p className="text-xs text-muted-foreground mt-1">{section.description}</p>
                <button
                  onClick={() => handleExport(section.key)}
                  disabled={isExporting}
                  className={`mt-3 flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isExported
                      ? 'bg-severity-stable/10 text-severity-stable border border-severity-stable/20'
                      : 'bg-surface-2 text-foreground hover:bg-surface-3 border border-border'
                  }`}
                >
                  {isExporting ? (
                    <><Loader2 className="w-3 h-3 animate-spin" /> Exporting…</>
                  ) : isExported ? (
                    <><CheckCircle2 className="w-3 h-3" /> Downloaded</>
                  ) : (
                    <><Download className="w-3 h-3" /> Download .{format}</>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Report info */}
      <div className="bg-surface-1 border border-border rounded-lg p-4 text-xs text-muted-foreground">
        <p>
          <strong className="text-foreground">Report timestamp:</strong>{' '}
          {new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })}
        </p>
        <p className="mt-1">
          Data reflects the current dashboard state. For historical analysis, export at regular intervals or configure scheduled reports.
        </p>
      </div>
    </div>
  );
}
