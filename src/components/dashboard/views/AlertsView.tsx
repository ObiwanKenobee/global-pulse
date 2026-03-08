import { type Alert } from '@/lib/mock-data';
import { AlertTriangle, AlertCircle, Info, CheckCircle2, Filter } from 'lucide-react';
import { useState } from 'react';

const severityIcon: Record<string, typeof AlertTriangle> = {
  critical: AlertTriangle,
  elevated: AlertCircle,
  watch: Info,
  stable: Info,
};

const severityBadge: Record<string, string> = {
  critical: 'bg-severity-critical/15 text-severity-critical border-severity-critical/30',
  elevated: 'bg-severity-elevated/15 text-severity-elevated border-severity-elevated/30',
  watch: 'bg-severity-watch/15 text-severity-watch border-severity-watch/30',
  stable: 'bg-severity-stable/15 text-severity-stable border-severity-stable/30',
};

const statusBadge: Record<string, string> = {
  active: 'bg-severity-critical/10 text-severity-critical',
  acknowledged: 'bg-severity-watch/10 text-severity-watch',
  resolved: 'bg-severity-stable/10 text-severity-stable',
};

type FilterSeverity = 'all' | 'critical' | 'elevated' | 'watch';

interface Props {
  alerts: Alert[];
}

export default function AlertsView({ alerts }: Props) {
  const [filter, setFilter] = useState<FilterSeverity>('all');

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);
  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const elevatedCount = alerts.filter(a => a.severity === 'elevated').length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-3 sm:p-4 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-display font-semibold text-foreground">Alert Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">{alerts.length} total alerts across all regions</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] bg-severity-critical/20 text-severity-critical px-2 py-1 rounded-full font-mono font-bold">
            {criticalCount} critical
          </span>
          <span className="text-[10px] bg-severity-elevated/20 text-severity-elevated px-2 py-1 rounded-full font-mono font-bold">
            {elevatedCount} elevated
          </span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        {(['all', 'critical', 'elevated', 'watch'] as FilterSeverity[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-surface-2'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Alert list */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {filtered.map(alert => {
          const Icon = severityIcon[alert.severity];
          return (
            <div key={alert.id} className="bg-surface-1 border border-border rounded-lg p-4 hover:bg-surface-2/50 transition-colors cursor-pointer">
              <div className="flex items-start gap-3">
                <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${alert.severity === 'critical' ? 'text-severity-critical' : alert.severity === 'elevated' ? 'text-severity-elevated' : 'text-severity-watch'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-foreground font-medium">{alert.title}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium capitalize ${severityBadge[alert.severity]}`}>
                      {alert.severity}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${statusBadge[alert.status]}`}>
                      {alert.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
                    <span>{alert.regionName}</span>
                    <span>•</span>
                    <span>{alert.timestamp}</span>
                    {alert.linkedSignals.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{alert.linkedSignals.length} linked signal{alert.linkedSignals.length > 1 ? 's' : ''}</span>
                      </>
                    )}
                  </div>
                </div>
                <button className="p-1.5 rounded-md hover:bg-surface-3 transition-colors text-muted-foreground hover:text-foreground" title="Acknowledge">
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
            No alerts matching this filter.
          </div>
        )}
      </div>
    </div>
  );
}
