export type AssetType = 'power-grid' | 'hospital' | 'road' | 'port' | 'water' | 'telecom' | 'logistics' | 'shelter';
export type AssetStatus = 'operational' | 'degraded' | 'disrupted' | 'offline';

export interface InfrastructureAsset {
  id: string;
  name: string;
  type: AssetType;
  lat: number;
  lng: number;
  status: AssetStatus;
  capacity: string;
  exposedTo: string[];
  lastChecked: string;
}

export const assetTypeConfig: Record<AssetType, { label: string; icon: string; color: string }> = {
  'power-grid':  { label: 'Power Grid',     icon: '⚡', color: 'hsl(var(--severity-watch))' },
  'hospital':    { label: 'Hospital',        icon: '🏥', color: 'hsl(var(--severity-stable))' },
  'road':        { label: 'Road',            icon: '🛣️', color: 'hsl(var(--muted-foreground))' },
  'port':        { label: 'Port',            icon: '⚓', color: 'hsl(var(--primary))' },
  'water':       { label: 'Water System',    icon: '💧', color: 'hsl(185, 70%, 55%)' },
  'telecom':     { label: 'Telecom Tower',   icon: '📡', color: 'hsl(270, 60%, 55%)' },
  'logistics':   { label: 'Logistics Hub',   icon: '📦', color: 'hsl(30, 70%, 50%)' },
  'shelter':     { label: 'Shelter',         icon: '🏠', color: 'hsl(200, 50%, 50%)' },
};

export const statusColorMap: Record<AssetStatus, string> = {
  operational: 'hsl(var(--severity-stable))',
  degraded:    'hsl(var(--severity-watch))',
  disrupted:   'hsl(var(--severity-elevated))',
  offline:     'hsl(var(--severity-critical))',
};

export const infrastructureAssets: InfrastructureAsset[] = [
  // Nairobi Basin
  { id: 'inf-1', name: 'Nairobi Central Grid', type: 'power-grid', lat: -1.28, lng: 36.80, status: 'degraded', capacity: '480 MW', exposedTo: ['Flood', 'Grid Instability'], lastChecked: '8 min ago' },
  { id: 'inf-2', name: 'Kenyatta National Hospital', type: 'hospital', lat: -1.30, lng: 36.81, status: 'operational', capacity: '1,800 beds', exposedTo: ['Flood'], lastChecked: '15 min ago' },
  { id: 'inf-3', name: 'Mombasa Road Corridor', type: 'road', lat: -1.35, lng: 36.88, status: 'disrupted', capacity: '45k vehicles/day', exposedTo: ['Flood', 'Transport Disruption'], lastChecked: '22 min ago' },
  { id: 'inf-4', name: 'Nairobi Water Treatment', type: 'water', lat: -1.25, lng: 36.85, status: 'operational', capacity: '520k m³/day', exposedTo: ['Flood', 'Cholera Risk'], lastChecked: '30 min ago' },

  // Dhaka Metropolitan
  { id: 'inf-5', name: 'Dhaka Power Station', type: 'power-grid', lat: 23.78, lng: 90.39, status: 'disrupted', capacity: '1,200 MW', exposedTo: ['Flood', 'Grid Instability'], lastChecked: '3 min ago' },
  { id: 'inf-6', name: 'Dhaka Medical College', type: 'hospital', lat: 23.72, lng: 90.40, status: 'degraded', capacity: '2,300 beds', exposedTo: ['Flood', 'Grid Instability'], lastChecked: '12 min ago' },
  { id: 'inf-7', name: 'Chittagong Port', type: 'port', lat: 22.33, lng: 91.80, status: 'operational', capacity: '3.2M TEU/yr', exposedTo: ['Storm Surge'], lastChecked: '45 min ago' },
  { id: 'inf-8', name: 'Dhaka Telecom Hub', type: 'telecom', lat: 23.83, lng: 90.42, status: 'degraded', capacity: '4.2M connections', exposedTo: ['Grid Instability'], lastChecked: '6 min ago' },

  // Rift Valley
  { id: 'inf-9', name: 'Nakuru Distribution Center', type: 'logistics', lat: 0.30, lng: 36.07, status: 'operational', capacity: '12k tons/week', exposedTo: ['Crop Stress'], lastChecked: '2 hr ago' },
  { id: 'inf-10', name: 'Eldoret Emergency Shelter', type: 'shelter', lat: 0.52, lng: 35.27, status: 'operational', capacity: '5,000 people', exposedTo: ['Migration Flow'], lastChecked: '4 hr ago' },

  // Sahel Belt
  { id: 'inf-11', name: 'Ouagadougou Grid', type: 'power-grid', lat: 12.37, lng: -1.52, status: 'degraded', capacity: '320 MW', exposedTo: ['Heat Stress', 'Food Insecurity'], lastChecked: '1 hr ago' },
  { id: 'inf-12', name: 'Niamey Regional Hospital', type: 'hospital', lat: 13.51, lng: 2.11, status: 'operational', capacity: '600 beds', exposedTo: ['Food Insecurity', 'Heat Stress'], lastChecked: '3 hr ago' },
  { id: 'inf-13', name: 'Sahel Water Pipeline', type: 'water', lat: 15.0, lng: 1.0, status: 'disrupted', capacity: '180k m³/day', exposedTo: ['Heat Stress'], lastChecked: '2 hr ago' },

  // Manila Bay
  { id: 'inf-14', name: 'Manila Port', type: 'port', lat: 14.59, lng: 120.96, status: 'operational', capacity: '5.1M TEU/yr', exposedTo: ['Storm Surge Risk'], lastChecked: '1 hr ago' },
  { id: 'inf-15', name: 'Metro Manila Grid', type: 'power-grid', lat: 14.55, lng: 121.0, status: 'operational', capacity: '2,800 MW', exposedTo: ['Storm Surge Risk'], lastChecked: '30 min ago' },

  // Black Sea Region
  { id: 'inf-16', name: 'Odessa Port Complex', type: 'port', lat: 46.48, lng: 30.74, status: 'disrupted', capacity: '1.8M TEU/yr', exposedTo: ['Conflict', 'Liquidity Stress'], lastChecked: '45 min ago' },
  { id: 'inf-17', name: 'Black Sea Telecom Backbone', type: 'telecom', lat: 43.5, lng: 34.0, status: 'degraded', capacity: '8.5M connections', exposedTo: ['Conflict'], lastChecked: '1 hr ago' },

  // Amazon Basin
  { id: 'inf-18', name: 'Manaus Logistics Hub', type: 'logistics', lat: -3.12, lng: -60.02, status: 'operational', capacity: '8k tons/week', exposedTo: ['Deforestation'], lastChecked: '6 hr ago' },
];
