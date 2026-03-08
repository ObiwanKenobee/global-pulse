import { Bell, Globe, Clock, Shield, Monitor } from 'lucide-react';

const settingSections = [
  {
    icon: Bell,
    title: 'Notification Preferences',
    description: 'Configure alert thresholds and notification channels',
    settings: [
      { label: 'Critical alerts', description: 'Push + email for critical severity', enabled: true },
      { label: 'Elevated alerts', description: 'Push notification only', enabled: true },
      { label: 'Watch alerts', description: 'In-app notification only', enabled: false },
      { label: 'Daily digest', description: 'Email summary at 08:00 UTC', enabled: true },
    ],
  },
  {
    icon: Globe,
    title: 'Data Sources',
    description: 'Manage connected feeds and signal providers',
    settings: [
      { label: 'Satellite imagery', description: 'Sentinel-2, Landsat-8', enabled: true },
      { label: 'Weather models', description: 'ECMWF, GFS, ICON', enabled: true },
      { label: 'Social media feeds', description: 'X/Twitter, Reddit monitoring', enabled: false },
      { label: 'Financial markets', description: 'Bloomberg, Reuters feeds', enabled: true },
    ],
  },
  {
    icon: Monitor,
    title: 'Display Settings',
    description: 'Customize dashboard appearance and behavior',
    settings: [
      { label: 'Auto-refresh interval', description: '15 seconds', enabled: true },
      { label: 'Animation effects', description: 'Pulse and glow effects', enabled: true },
      { label: 'Compact mode', description: 'Reduce spacing for more data', enabled: false },
    ],
  },
];

export default function SettingsView() {
  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-3 sm:p-4 gap-4">
      <div>
        <h1 className="text-lg font-display font-semibold text-foreground">Settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Configure your monitoring preferences</p>
      </div>

      {settingSections.map(section => {
        const Icon = section.icon;
        return (
          <div key={section.title} className="bg-surface-1 border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">{section.title}</span>
            </div>
            <p className="text-[11px] text-muted-foreground mb-4">{section.description}</p>
            <div className="space-y-3">
              {section.settings.map(setting => (
                <div key={setting.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <span className="text-xs text-foreground font-medium">{setting.label}</span>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{setting.description}</p>
                  </div>
                  <div className={`w-9 h-5 rounded-full relative cursor-pointer transition-colors ${
                    setting.enabled ? 'bg-primary' : 'bg-surface-3'
                  }`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      setting.enabled ? 'translate-x-4' : 'translate-x-0.5'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Version info */}
      <div className="text-center py-4">
        <p className="text-[10px] text-muted-foreground font-mono">ATLAS v2.4.1 • Build 2026.03.08</p>
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <Shield className="w-3 h-3 text-severity-stable" />
          <span className="text-[10px] text-severity-stable">All systems operational</span>
        </div>
      </div>
    </div>
  );
}
