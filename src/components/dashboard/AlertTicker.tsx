import { allAlerts, type Alert } from '@/lib/mock-data';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

const severityIcon: Record<string, typeof AlertTriangle> = {
  critical: AlertTriangle,
  elevated: AlertCircle,
  watch: Info,
  stable: Info,
};

const severityText: Record<string, string> = {
  stable: 'text-severity-stable',
  watch: 'text-severity-watch',
  elevated: 'text-severity-elevated',
  critical: 'text-severity-critical',
};

const severityBg: Record<string, string> = {
  critical: 'bg-severity-critical/5 border-severity-critical/15',
  elevated: 'bg-severity-elevated/5 border-severity-elevated/15',
  watch: 'bg-severity-watch/5 border-severity-watch/15',
  stable: 'bg-surface-1 border-border',
};

function AlertRow({ alert }: { alert: Alert }) {
  const Icon = severityIcon[alert.severity];
  return (
    <div className={`flex items-start gap-3 px-4 py-2.5 border-b ${severityBg[alert.severity]} hover:bg-surface-2 transition-colors cursor-pointer`}>
      <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${severityText[alert.severity]}`} />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-foreground font-medium truncate">{alert.title}</p>
        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
          <span>{alert.regionName}</span>
          <span>•</span>
          <span>{alert.timestamp}</span>
          <span className={`capitalize ${severityText[alert.severity]}`}>{alert.severity}</span>
        </div>
      </div>
    </div>
  );
}

export default function AlertTicker() {
  const criticalCount = allAlerts.filter(a => a.severity === 'critical').length;

  return (
    <div className="bg-surface-1 border border-border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="px-4 py-2.5 border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-severity-critical" />
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">Live Alerts</span>
        </div>
        {criticalCount > 0 && (
          <span className="text-[10px] bg-severity-critical/20 text-severity-critical px-2 py-0.5 rounded-full font-mono font-bold">
            {criticalCount} critical
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        {allAlerts.map(a => (
          <AlertRow key={a.id} alert={a} />
        ))}
      </div>
    </div>
  );
}
