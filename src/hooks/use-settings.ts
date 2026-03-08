import { useState, useCallback, useEffect } from 'react';

export interface DashboardSettings {
  // Notifications
  criticalAlerts: boolean;
  elevatedAlerts: boolean;
  watchAlerts: boolean;
  dailyDigest: boolean;
  // Data Sources
  satelliteImagery: boolean;
  weatherModels: boolean;
  socialMediaFeeds: boolean;
  financialMarkets: boolean;
  // Display
  autoRefresh: boolean;
  animationEffects: boolean;
  compactMode: boolean;
}

const defaultSettings: DashboardSettings = {
  criticalAlerts: true,
  elevatedAlerts: true,
  watchAlerts: false,
  dailyDigest: true,
  satelliteImagery: true,
  weatherModels: true,
  socialMediaFeeds: false,
  financialMarkets: true,
  autoRefresh: true,
  animationEffects: true,
  compactMode: false,
};

const STORAGE_KEY = 'atlas-settings';

export function useSettings() {
  const [settings, setSettingsState] = useState<DashboardSettings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof DashboardSettings>(key: K, value: DashboardSettings[K]) => {
    setSettingsState(prev => ({ ...prev, [key]: value }));
  }, []);

  const toggleSetting = useCallback((key: keyof DashboardSettings) => {
    setSettingsState(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return { settings, updateSetting, toggleSetting };
}
