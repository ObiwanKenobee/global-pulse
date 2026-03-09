import { useEffect, useState, useCallback, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Keyboard } from 'lucide-react';

const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.userAgent);
const mod = isMac ? '⌘' : 'Ctrl';

const shortcuts = [
  { keys: [`${mod}`, 'K'], description: 'Open command palette / search' },
  { keys: [`${mod}`, 'B'], description: 'Toggle sidebar' },
  { keys: ['N'], description: 'Toggle notifications drawer' },
  { keys: ['Esc'], description: 'Close active panel / modal' },
  { keys: ['←', '→'], description: 'Navigate between regions on map' },
  { keys: ['?'], description: 'Show this shortcut guide' },
];

interface Props {
  onToggleNotifications?: () => void;
  onClosePanel?: () => void;
  onNavigateRegion?: (direction: 'prev' | 'next') => void;
}

export default function KeyboardShortcutGuide({ onToggleNotifications, onClosePanel, onNavigateRegion }: Props) {
  const [open, setOpen] = useState(false);

  const handler = useCallback((e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;

    // ? — toggle shortcut guide (ignore in inputs)
    if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (isInput) return;
      e.preventDefault();
      setOpen(prev => !prev);
      return;
    }

    // N — toggle notifications (ignore in inputs)
    if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
      if (isInput) return;
      e.preventDefault();
      onToggleNotifications?.();
      return;
    }

    // Escape — close panels
    if (e.key === 'Escape') {
      if (open) {
        setOpen(false);
        return;
      }
      onClosePanel?.();
      return;
    }

    // Arrow keys — navigate regions (ignore in inputs)
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.metaKey && !e.ctrlKey) {
      if (isInput) return;
      e.preventDefault();
      onNavigateRegion?.(e.key === 'ArrowLeft' ? 'prev' : 'next');
    }
  }, [open, onToggleNotifications, onClosePanel, onNavigateRegion]);

  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md bg-surface-1 border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground font-display">
            <Keyboard className="w-5 h-5 text-primary" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-1 mt-2">
          {shortcuts.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 px-1 border-b border-border/50 last:border-0">
              <span className="text-sm text-foreground">{s.description}</span>
              <div className="flex items-center gap-1">
                {s.keys.map((k, j) => (
                  <span key={j} className="inline-flex items-center">
                    <kbd className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 text-xs font-mono font-medium rounded-md border border-border bg-surface-2 text-foreground shadow-sm">
                      {k}
                    </kbd>
                    {j < s.keys.length - 1 && <span className="text-muted-foreground mx-0.5">+</span>}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-2 text-center">
          Press <kbd className="px-1.5 py-0.5 text-[10px] rounded border border-border bg-surface-2">?</kbd> to toggle this guide
        </p>
      </DialogContent>
    </Dialog>
  );
}
