import { useState } from 'react';
import { X, Bell, Check, ArrowUpRight, MessageSquare, Clock } from 'lucide-react';
import { type Alert, type Severity } from '@/lib/mock-data';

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

interface AlertWorkflowState {
  [alertId: string]: {
    status: 'active' | 'acknowledged' | 'escalated' | 'resolved';
    assignee?: string;
    notes: string[];
  };
}

interface Props {
  open: boolean;
  onClose: () => void;
  alerts: Alert[];
}

export default function NotificationDrawer({ open, onClose, alerts = [] }: Props) {
  const [workflowState, setWorkflowState] = useState<AlertWorkflowState>({});
  const [noteInput, setNoteInput] = useState<{ [id: string]: string }>({});
  const [filter, setFilter] = useState<'all' | Severity>('all');

  const getState = (id: string) => workflowState[id] || { status: 'active', notes: [] };

  const acknowledge = (id: string) => {
    setWorkflowState(prev => ({
      ...prev,
      [id]: { ...getState(id), status: 'acknowledged' },
    }));
  };

  const escalate = (id: string) => {
    setWorkflowState(prev => ({
      ...prev,
      [id]: { ...getState(id), status: 'escalated' },
    }));
  };

  const resolve = (id: string) => {
    setWorkflowState(prev => ({
      ...prev,
      [id]: { ...getState(id), status: 'resolved' },
    }));
  };

  const addNote = (id: string) => {
    const text = noteInput[id]?.trim();
    if (!text) return;
    setWorkflowState(prev => ({
      ...prev,
      [id]: { ...getState(id), notes: [...(getState(id).notes || []), text] },
    }));
    setNoteInput(prev => ({ ...prev, [id]: '' }));
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative w-full max-w-[420px] h-full bg-surface-1 border-l border-border flex flex-col animate-slide-in-right"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary" />
            <h2 className="font-display font-semibold text-sm text-foreground">Alert Operations</h2>
            <span className="text-[10px] bg-severity-critical/20 text-severity-critical px-2 py-0.5 rounded-full font-mono">
              {alerts.filter(a => a.severity === 'critical').length} critical
            </span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-surface-2 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="px-5 py-2 border-b border-border flex gap-1.5 shrink-0">
          {(['all', 'critical', 'elevated', 'watch'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-md text-[10px] font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-2'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Alert list */}
        <div className="flex-1 overflow-y-auto">
          {filtered.map(alert => {
            const state = getState(alert.id);
            return (
              <div key={alert.id} className={`px-5 py-4 border-b border-border ${state.status === 'resolved' ? 'opacity-40' : ''}`}>
                {/* Alert header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${severityBg[alert.severity].split(' ')[0].replace('/10', '')} bg-severity-${alert.severity}`}
                    style={{ backgroundColor: `hsl(var(--severity-${alert.severity}))` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground font-medium leading-tight">{alert.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                      <span>{alert.regionName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{alert.timestamp}</span>
                      <span className={`capitalize font-medium ${severityText[alert.severity]}`}>{alert.severity}</span>
                    </div>
                  </div>
                </div>

                {/* Status badge */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                    state.status === 'acknowledged' ? 'bg-severity-watch/10 text-severity-watch border-severity-watch/20' :
                    state.status === 'escalated' ? 'bg-severity-critical/10 text-severity-critical border-severity-critical/20' :
                    state.status === 'resolved' ? 'bg-severity-stable/10 text-severity-stable border-severity-stable/20' :
                    'bg-surface-2 text-muted-foreground border-border'
                  }`}>
                    {state.status}
                  </span>
                  {alert.linkedSignals.length > 0 && (
                    <span className="text-[10px] text-muted-foreground">
                      {alert.linkedSignals.length} linked signal{alert.linkedSignals.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                {state.status !== 'resolved' && (
                  <div className="flex gap-1.5 mb-3">
                    {state.status === 'active' && (
                      <button
                        onClick={() => acknowledge(alert.id)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-surface-2 border border-border text-[10px] text-secondary-foreground hover:text-foreground hover:border-primary/30 transition-colors"
                      >
                        <Check className="w-3 h-3" />
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => escalate(alert.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-severity-critical/10 border border-severity-critical/20 text-[10px] text-severity-critical hover:bg-severity-critical/20 transition-colors"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                      Escalate
                    </button>
                    <button
                      onClick={() => resolve(alert.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-surface-2 border border-border text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Check className="w-3 h-3" />
                      Resolve
                    </button>
                  </div>
                )}

                {/* Notes */}
                {state.notes.length > 0 && (
                  <div className="mb-2 space-y-1">
                    {state.notes.map((note, i) => (
                      <div key={i} className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
                        <MessageSquare className="w-2.5 h-2.5 mt-0.5 shrink-0" />
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add note */}
                {state.status !== 'resolved' && (
                  <div className="flex gap-1.5">
                    <input
                      value={noteInput[alert.id] || ''}
                      onChange={e => setNoteInput(prev => ({ ...prev, [alert.id]: e.target.value }))}
                      onKeyDown={e => e.key === 'Enter' && addNote(alert.id)}
                      placeholder="Add annotation..."
                      className="flex-1 px-2.5 py-1.5 rounded-md bg-surface-2 border border-border text-[10px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-primary/30"
                    />
                    <button
                      onClick={() => addNote(alert.id)}
                      className="px-2 py-1.5 rounded-md bg-surface-2 border border-border text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <MessageSquare className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
