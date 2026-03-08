export type Severity = 'stable' | 'watch' | 'elevated' | 'critical';

export interface Region {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  severity: Severity;
  tensionScore: number;
  population: string;
  signals: Signal[];
  alerts: Alert[];
}

export interface Signal {
  id: string;
  category: string;
  value: number;
  unit: string;
  severity: Severity;
  confidence: 'low' | 'medium' | 'high';
  trend: 'rising' | 'falling' | 'stable';
  updatedAgo: string;
  source: string;
}

export interface Alert {
  id: string;
  title: string;
  regionName: string;
  severity: Severity;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  linkedSignals: string[];
}

export interface MetricCard {
  id: string;
  label: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  severity: Severity;
  sparkline: number[];
}

export const globalMetrics: MetricCard[] = [
  {
    id: 'tension',
    label: 'Global Tension Index',
    value: '67.4',
    trend: 'up',
    trendValue: '+4.2 (72h)',
    severity: 'elevated',
    sparkline: [52, 55, 54, 58, 61, 59, 63, 65, 64, 67],
  },
  {
    id: 'flood',
    label: 'Flood Exposure',
    value: '12.4M',
    trend: 'up',
    trendValue: '↑ 18% (72h)',
    severity: 'critical',
    sparkline: [8.1, 8.4, 9.0, 9.8, 10.2, 10.9, 11.4, 11.8, 12.1, 12.4],
  },
  {
    id: 'grid',
    label: 'Grid Instability',
    value: '4 regions',
    trend: 'up',
    trendValue: '↑ 2 since yesterday',
    severity: 'elevated',
    sparkline: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4],
  },
  {
    id: 'disease',
    label: 'Disease Clusters',
    value: '3 active',
    trend: 'stable',
    trendValue: 'unchanged',
    severity: 'watch',
    sparkline: [2, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  },
  {
    id: 'population',
    label: 'Population at Risk',
    value: '28.7M',
    trend: 'up',
    trendValue: '↑ 6% (7d)',
    severity: 'elevated',
    sparkline: [24, 25, 25.5, 26, 26.8, 27, 27.5, 28, 28.3, 28.7],
  },
  {
    id: 'infra',
    label: 'Infrastructure Incidents',
    value: '14',
    trend: 'down',
    trendValue: '↓ 3 (24h)',
    severity: 'watch',
    sparkline: [22, 20, 19, 18, 17, 17, 16, 15, 15, 14],
  },
];

export const hotspots: Region[] = [
  {
    id: 'nairobi-basin',
    name: 'Nairobi Basin',
    type: 'River Basin',
    lat: -1.29,
    lng: 36.82,
    severity: 'critical',
    tensionScore: 84,
    population: '4.4M',
    signals: [
      { id: 's1', category: 'Flood Probability', value: 74, unit: '%', severity: 'critical', confidence: 'high', trend: 'rising', updatedAgo: '6 min', source: 'River sensors + Rainfall model' },
      { id: 's2', category: 'Rainfall Anomaly', value: 38, unit: '%+', severity: 'elevated', confidence: 'high', trend: 'rising', updatedAgo: '12 min', source: 'Satellite + Ground stations' },
      { id: 's3', category: 'Cholera Risk', value: 62, unit: '%', severity: 'elevated', confidence: 'medium', trend: 'rising', updatedAgo: '1 hr', source: 'Epidemiological model' },
      { id: 's4', category: 'Transport Disruption', value: 45, unit: '%', severity: 'watch', confidence: 'medium', trend: 'rising', updatedAgo: '30 min', source: 'Traffic + Infrastructure reports' },
    ],
    alerts: [
      { id: 'a1', title: 'River level threshold breach - 12/19 sensors', regionName: 'Nairobi Basin', severity: 'critical', timestamp: '14 min ago', status: 'active', linkedSignals: ['s1', 's2'] },
      { id: 'a2', title: 'Drainage congestion reports surging', regionName: 'Nairobi Basin', severity: 'elevated', timestamp: '42 min ago', status: 'active', linkedSignals: ['s1'] },
    ],
  },
  {
    id: 'rift-valley',
    name: 'Rift Valley',
    type: 'Region',
    lat: 0.52,
    lng: 36.09,
    severity: 'elevated',
    tensionScore: 71,
    population: '12.8M',
    signals: [
      { id: 's5', category: 'Crop Stress', value: 58, unit: '%', severity: 'elevated', confidence: 'high', trend: 'rising', updatedAgo: '2 hr', source: 'NDVI Satellite imagery' },
      { id: 's6', category: 'Migration Flow', value: 34, unit: 'k/week', severity: 'watch', confidence: 'medium', trend: 'rising', updatedAgo: '6 hr', source: 'Border monitoring + UNHCR' },
    ],
    alerts: [
      { id: 'a3', title: 'Crop failure probability exceeding threshold', regionName: 'Rift Valley', severity: 'elevated', timestamp: '2 hr ago', status: 'active', linkedSignals: ['s5'] },
    ],
  },
  {
    id: 'dhaka-metro',
    name: 'Dhaka Metropolitan',
    type: 'Urban Zone',
    lat: 23.81,
    lng: 90.41,
    severity: 'critical',
    tensionScore: 89,
    population: '22.4M',
    signals: [
      { id: 's7', category: 'Flood Probability', value: 82, unit: '%', severity: 'critical', confidence: 'high', trend: 'rising', updatedAgo: '3 min', source: 'Hydrological model + Sensors' },
      { id: 's8', category: 'Grid Instability', value: 91, unit: '%', severity: 'critical', confidence: 'high', trend: 'rising', updatedAgo: '8 min', source: 'Power grid SCADA' },
    ],
    alerts: [
      { id: 'a4', title: 'Power grid cascade failure imminent', regionName: 'Dhaka Metropolitan', severity: 'critical', timestamp: '8 min ago', status: 'active', linkedSignals: ['s8'] },
    ],
  },
  {
    id: 'horn-africa',
    name: 'Horn of Africa Corridor',
    type: 'Cross-border',
    lat: 8.0,
    lng: 45.0,
    severity: 'elevated',
    tensionScore: 68,
    population: '18.2M',
    signals: [
      { id: 's9', category: 'Conflict Intensity', value: 54, unit: 'idx', severity: 'elevated', confidence: 'medium', trend: 'stable', updatedAgo: '1 hr', source: 'ACLED + Local reports' },
      { id: 's10', category: 'Migration Flow', value: 67, unit: 'k/week', severity: 'elevated', confidence: 'medium', trend: 'rising', updatedAgo: '4 hr', source: 'UNHCR + IOM' },
    ],
    alerts: [],
  },
  {
    id: 'manila-bay',
    name: 'Manila Bay',
    type: 'Coastal Zone',
    lat: 14.58,
    lng: 120.97,
    severity: 'watch',
    tensionScore: 52,
    population: '13.9M',
    signals: [
      { id: 's11', category: 'Storm Surge Risk', value: 41, unit: '%', severity: 'watch', confidence: 'medium', trend: 'rising', updatedAgo: '45 min', source: 'Weather models + Tide gauges' },
    ],
    alerts: [],
  },
  {
    id: 'sahel-belt',
    name: 'Sahel Belt',
    type: 'Trans-regional',
    lat: 14.5,
    lng: 2.0,
    severity: 'elevated',
    tensionScore: 73,
    population: '80M+',
    signals: [
      { id: 's12', category: 'Food Insecurity', value: 76, unit: '%', severity: 'critical', confidence: 'high', trend: 'rising', updatedAgo: '3 hr', source: 'WFP + FAO' },
      { id: 's13', category: 'Heat Stress', value: 64, unit: 'idx', severity: 'elevated', confidence: 'high', trend: 'rising', updatedAgo: '1 hr', source: 'Satellite thermal' },
    ],
    alerts: [
      { id: 'a5', title: 'Food insecurity escalating across 5 districts', regionName: 'Sahel Belt', severity: 'critical', timestamp: '3 hr ago', status: 'acknowledged', linkedSignals: ['s12'] },
    ],
  },
  {
    id: 'amazon-basin',
    name: 'Amazon Basin',
    type: 'Ecological Zone',
    lat: -3.47,
    lng: -62.21,
    severity: 'watch',
    tensionScore: 48,
    population: '34M',
    signals: [
      { id: 's14', category: 'Deforestation Rate', value: 42, unit: 'km²/wk', severity: 'watch', confidence: 'high', trend: 'stable', updatedAgo: '12 hr', source: 'INPE Satellite' },
    ],
    alerts: [],
  },
  {
    id: 'black-sea',
    name: 'Black Sea Region',
    type: 'Geopolitical Zone',
    lat: 43.0,
    lng: 35.0,
    severity: 'elevated',
    tensionScore: 76,
    population: '24M',
    signals: [
      { id: 's15', category: 'Conflict Intensity', value: 72, unit: 'idx', severity: 'critical', confidence: 'medium', trend: 'stable', updatedAgo: '30 min', source: 'OSINT + Military feeds' },
      { id: 's16', category: 'Liquidity Stress', value: 58, unit: 'idx', severity: 'elevated', confidence: 'medium', trend: 'rising', updatedAgo: '2 hr', source: 'Financial markets' },
    ],
    alerts: [
      { id: 'a6', title: 'Economic corridor disruption detected', regionName: 'Black Sea Region', severity: 'elevated', timestamp: '1 hr ago', status: 'active', linkedSignals: ['s16'] },
    ],
  },
];

export const allAlerts: Alert[] = hotspots.flatMap(h => h.alerts).sort((a, b) => {
  const severityOrder: Record<Severity, number> = { critical: 0, elevated: 1, watch: 2, stable: 3 };
  return severityOrder[a.severity] - severityOrder[b.severity];
});

export const feedStatus = {
  active: 17,
  degraded: 2,
  total: 19,
};

export const systemOverlays = [
  'System Tension',
  'Flood Probability',
  'Crop Stress',
  'Disease Risk',
  'Grid Stability',
  'Conflict Intensity',
  'Migration Flow',
  'Air Quality',
  'Financial Stress',
];
