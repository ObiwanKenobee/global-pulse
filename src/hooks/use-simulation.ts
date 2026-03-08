import { useState, useEffect, useCallback, useRef } from 'react';
import { type Region, type MetricCard, type Alert, type Severity, hotspots as baseHotspots, globalMetrics as baseMetrics, allAlerts as baseAlerts } from '@/lib/mock-data';

function jitter(val: number, range: number, min = 0, max = 100): number {
  const delta = (Math.random() - 0.45) * range; // slight upward bias
  return Math.max(min, Math.min(max, Math.round((val + delta) * 10) / 10));
}

function randomSeverity(score: number): Severity {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'elevated';
  if (score >= 40) return 'watch';
  return 'stable';
}

const alertTemplates = [
  { title: 'Sensor threshold breach detected', severity: 'critical' as Severity },
  { title: 'Anomalous displacement pattern', severity: 'elevated' as Severity },
  { title: 'Water quality degradation report', severity: 'watch' as Severity },
  { title: 'Power grid frequency deviation', severity: 'critical' as Severity },
  { title: 'Supply chain disruption signal', severity: 'elevated' as Severity },
  { title: 'Disease vector density rising', severity: 'elevated' as Severity },
  { title: 'Seismic activity above baseline', severity: 'watch' as Severity },
];

export type TimeRange = 'live' | '24h' | '7d' | '30d' | 'forecast';

// Multipliers to adjust data based on time range (simulating historical / future variance)
const timeMultipliers: Record<TimeRange, number> = {
  live: 1,
  '24h': 0.92,
  '7d': 0.78,
  '30d': 0.65,
  forecast: 1.15,
};

export function useSimulation(timeRange: TimeRange, autoRefresh = true) {
  const [metrics, setMetrics] = useState<MetricCard[]>(baseMetrics);
  const [hotspots, setHotspots] = useState<Region[]>(baseHotspots);
  const [alerts, setAlerts] = useState<Alert[]>(baseAlerts);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const tickRef = useRef(0);

  const mult = timeMultipliers[timeRange];

  // Apply time range multiplier to base data
  const applyTimeRange = useCallback(() => {
    setMetrics(baseMetrics.map(m => {
      const baseVal = parseFloat(m.value.replace(/[^0-9.]/g, ''));
      const newVal = jitter(baseVal * mult, 2);
      const suffix = m.value.replace(/[0-9.]/g, '');
      return {
        ...m,
        value: `${newVal}${suffix}`,
        sparkline: m.sparkline.map(v => jitter(v * mult, 3)),
      };
    }));

    setHotspots(baseHotspots.map(h => {
      const newScore = Math.round(jitter(h.tensionScore * mult, 5, 10, 99));
      return {
        ...h,
        tensionScore: newScore,
        severity: randomSeverity(newScore),
        signals: h.signals.map(s => ({
          ...s,
          value: jitter(s.value * mult, 4, 0, 99),
          severity: randomSeverity(jitter(s.value * mult, 4, 0, 99)),
        })),
      };
    }));
  }, [mult]);

  // Initial time range application
  useEffect(() => {
    applyTimeRange();
  }, [applyTimeRange]);

  // Live simulation tick (only in live mode and when autoRefresh is on)
  useEffect(() => {
    if (timeRange !== 'live' || !autoRefresh) return;

    const interval = setInterval(() => {
      tickRef.current++;
      setLastUpdated(new Date());

      // Update metrics with small jitter
      setMetrics(prev => prev.map(m => {
        const baseVal = parseFloat(m.value.replace(/[^0-9.]/g, ''));
        const newVal = jitter(baseVal, 1.5);
        const suffix = m.value.replace(/[0-9.]/g, '');
        return {
          ...m,
          value: `${newVal}${suffix}`,
          sparkline: [...m.sparkline.slice(1), newVal],
        };
      }));

      // Occasionally shift hotspot severity
      setHotspots(prev => prev.map(h => {
        if (Math.random() > 0.3) return h;
        const newScore = Math.round(jitter(h.tensionScore, 3, 10, 99));
        return {
          ...h,
          tensionScore: newScore,
          severity: randomSeverity(newScore),
          signals: h.signals.map(s => ({
            ...s,
            value: jitter(s.value, 2, 0, 99),
          })),
        };
      }));

      // Occasionally add new alerts
      if (tickRef.current % 3 === 0 && Math.random() > 0.5) {
        const template = alertTemplates[Math.floor(Math.random() * alertTemplates.length)];
        const region = baseHotspots[Math.floor(Math.random() * baseHotspots.length)];
        const newAlert: Alert = {
          id: `sim-${Date.now()}`,
          title: template.title,
          regionName: region.name,
          severity: template.severity,
          timestamp: 'just now',
          status: 'active',
          linkedSignals: [],
        };
        setAlerts(prev => [newAlert, ...prev].slice(0, 15));
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [timeRange, autoRefresh]);

  return { metrics, hotspots, alerts, lastUpdated };
}
