import { useEffect, useRef } from 'react';
import { type Alert } from '@/lib/mock-data';
import { toast } from 'sonner';

// Generate a short alert tone using Web Audio API
function playAlertSound() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Two-tone alert: high beep then low beep
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.12); // E5
    
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.25);

    // Cleanup
    osc.onended = () => ctx.close();
  } catch {
    // Audio not available
  }
}

function triggerHaptic() {
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]); // short-pause-short pattern
    }
  } catch {
    // Haptic not available
  }
}

/**
 * Watches for new critical alerts and plays sound + haptic feedback.
 * Only triggers on *new* alerts (not on initial load).
 */
export function useAlertNotifications(alerts: Alert[], enabled: boolean) {
  const prevIdsRef = useRef<Set<string>>(new Set());
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!enabled) return;

    const currentIds = new Set(alerts.map(a => a.id));
    
    // Skip first render to avoid alerting on initial data
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevIdsRef.current = currentIds;
      return;
    }

    // Check for new critical alerts
    const newCritical = alerts.filter(
      a => a.severity === 'critical' && !prevIdsRef.current.has(a.id)
    );

    if (newCritical.length > 0) {
      playAlertSound();
      triggerHaptic();
      
      // Show toast for each new critical alert
      newCritical.forEach(alert => {
        toast.error(alert.title, {
          description: alert.regionName,
          duration: 6000,
          dismissible: true,
          action: {
            label: 'View Details',
            onClick: () => {
              // Dispatch custom event so the dashboard can respond
              window.dispatchEvent(new CustomEvent('view-alert-region', { detail: alert.regionName }));
            },
          },
        });
      });
    }

    prevIdsRef.current = currentIds;
  }, [alerts, enabled]);
}
