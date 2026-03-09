import { useState, useCallback, useEffect } from 'react';
import { type Region } from '@/lib/mock-data';
import { useSimulation, type TimeRange } from '@/hooks/use-simulation';
import { useSwipe } from '@/hooks/use-swipe';
import { useTheme } from '@/hooks/use-theme';
import { useSettings } from '@/hooks/use-settings';
import { useAlertNotifications } from '@/hooks/use-alert-notifications';
import TopCommandBar from '@/components/dashboard/TopCommandBar';
import ExecutiveSummaryStrip from '@/components/dashboard/ExecutiveSummaryStrip';
import WorldMapCanvas from '@/components/dashboard/WorldMapCanvas';
import RegionInsightPanel from '@/components/dashboard/RegionInsightPanel';
import AlertTicker from '@/components/dashboard/AlertTicker';
import InsightWidgets from '@/components/dashboard/InsightWidgets';
import TimeRangeScrubber from '@/components/dashboard/TimeRangeScrubber';
import CommandPalette from '@/components/dashboard/CommandPalette';
import NotificationDrawer from '@/components/dashboard/NotificationDrawer';
import DashboardSidebar, { type DashboardView } from '@/components/dashboard/DashboardSidebar';
import MobileBottomNav from '@/components/dashboard/MobileBottomNav';
import AlertsView from '@/components/dashboard/views/AlertsView';
import AnalyticsView from '@/components/dashboard/views/AnalyticsView';
import SettingsView from '@/components/dashboard/views/SettingsView';
import CompareView from '@/components/dashboard/views/CompareView';
import ExportView from '@/components/dashboard/views/ExportView';
import FeedStatusPanel from '@/components/dashboard/FeedStatusPanel';
import KeyboardShortcutGuide from '@/components/dashboard/KeyboardShortcutGuide';
import OnboardingTour from '@/components/dashboard/OnboardingTour';
import { AlertTriangle } from 'lucide-react';

const mobileTabs = ['map', 'alerts', 'insights'] as const;
type MobileTab = typeof mobileTabs[number];

export default function Index() {
  const [timeRange, setTimeRange] = useState<TimeRange>('live');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('map');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeView, setActiveView] = useState<DashboardView>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  const { theme, toggleTheme } = useTheme();
  const { settings, toggleSetting } = useSettings();
  const { metrics, hotspots, alerts, lastUpdated } = useSimulation(timeRange, settings.autoRefresh);
  useAlertNotifications(alerts, settings.criticalAlerts);

  const handleSelectRegion = useCallback((r: Region) => {
    const live = hotspots.find(h => h.id === r.id) || r;
    setSelectedRegion(live);
  }, [hotspots]);

  const criticalCount = (alerts || []).filter(a => a.severity === 'critical').length;

  // ⌘B keyboard shortcut for sidebar toggle
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        setSidebarCollapsed(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Listen for "View Details" from toast notifications
  useEffect(() => {
    const handler = (e: Event) => {
      const regionName = (e as CustomEvent).detail;
      const region = hotspots.find(h => h.name === regionName);
      if (region) {
        setActiveView('overview');
        handleSelectRegion(region);
      }
    };
    window.addEventListener('view-alert-region', handler);
    return () => window.removeEventListener('view-alert-region', handler);
  }, [hotspots, handleSelectRegion]);

  // Swipe handlers for mobile tabs
  const swipeLeft = useCallback(() => {
    setMobileTab(prev => {
      const idx = mobileTabs.indexOf(prev);
      return idx < mobileTabs.length - 1 ? mobileTabs[idx + 1] : prev;
    });
  }, []);

  const swipeRight = useCallback(() => {
    setMobileTab(prev => {
      const idx = mobileTabs.indexOf(prev);
      return idx > 0 ? mobileTabs[idx - 1] : prev;
    });
  }, []);

  const swipeHandlers = useSwipe(swipeLeft, swipeRight);

  // Render the active sidebar view content
  const renderViewContent = () => {
    switch (activeView) {
      case 'alerts':
        return <AlertsView alerts={alerts} />;
      case 'analytics':
        return <AnalyticsView />;
      case 'feeds':
        return <FeedStatusPanel />;
      case 'compare':
        return <CompareView />;
      case 'export':
        return <ExportView />;
      case 'settings':
        return <SettingsView settings={settings} onToggle={toggleSetting} />;
      case 'overview':
      default:
        return renderOverview();
    }
  };

  const renderOverview = () => (
    <>
      <div data-tour="summary">
        <ExecutiveSummaryStrip metrics={metrics} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
      </div>

      {/* Mobile tab bar */}
      <div className="md:hidden flex border-b border-border bg-surface-1 shrink-0">
        {([
          { key: 'map' as const, label: 'Map' },
          { key: 'alerts' as const, label: 'Alerts', count: criticalCount },
          { key: 'insights' as const, label: 'Insights' },
        ]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setMobileTab(tab.key)}
            className={`flex-1 py-2.5 text-xs font-medium transition-colors relative ${
              mobileTab === tab.key
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              {tab.key === 'alerts' && <AlertTriangle className="w-3 h-3" />}
              {tab.label}
              {tab.count ? (
                <span className="text-[9px] bg-severity-critical/20 text-severity-critical px-1.5 py-0.5 rounded-full font-mono">
                  {tab.count}
                </span>
              ) : null}
            </span>
          </button>
        ))}
      </div>

      {/* Main content with swipe support on mobile */}
      <div className="flex-1 flex overflow-hidden" {...swipeHandlers}>
        <div className={`flex-1 flex flex-col min-w-0 p-2 sm:p-3 gap-2 sm:gap-3 ${
          mobileTab !== 'map' ? 'hidden md:flex' : ''
        }`}>
          <div className="flex-1 flex gap-3 min-h-0">
            <div data-tour="map" className="flex-1 min-h-0">
              <WorldMapCanvas
                selectedRegion={selectedRegion}
                onSelectRegion={handleSelectRegion}
                hotspots={hotspots}
                activeFilter={activeFilter}
                animationEffects={settings.animationEffects}
              />
            </div>
            <div className="w-[280px] shrink-0 hidden xl:block" data-tour="alerts">
              <AlertTicker alerts={alerts} activeFilter={activeFilter} />
            </div>
          </div>
          <TimeRangeScrubber value={timeRange} onChange={setTimeRange} />
        </div>

        <div className={`flex-1 ${mobileTab !== 'alerts' ? 'hidden' : ''} md:hidden`}>
          <AlertTicker alerts={alerts} activeFilter={activeFilter} />
        </div>

        <div className={`flex-1 overflow-y-auto ${mobileTab !== 'insights' ? 'hidden' : ''} md:hidden`}>
          <InsightWidgets />
        </div>

        {selectedRegion && (
          <div className="fixed inset-y-0 right-0 z-40 md:relative md:inset-auto">
            <RegionInsightPanel region={selectedRegion} onClose={() => setSelectedRegion(null)} />
          </div>
        )}
      </div>

      <div className="hidden md:block" data-tour="insights">
        <InsightWidgets />
      </div>
    </>
  );

  return (
    <div className={`h-screen flex bg-surface-0 overflow-hidden ${settings.compactMode ? 'compact-mode' : ''}`}>
      {/* Sidebar - hidden on mobile */}
      <DashboardSidebar
        activeView={activeView}
        onViewChange={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopCommandBar
          timeRange={timeRange}
          lastUpdated={lastUpdated}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          alertCount={criticalCount}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {renderViewContent()}

        {/* Command Palette */}
        <CommandPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelectRegion={handleSelectRegion}
        />

        {/* Notification Drawer */}
        <NotificationDrawer
          open={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
          alerts={alerts}
        />

        {/* Onboarding Tour */}
        <OnboardingTour />

        {/* Keyboard Shortcut Guide */}
        <KeyboardShortcutGuide
          onToggleNotifications={() => setNotificationsOpen(prev => !prev)}
          onClosePanel={() => {
            if (notificationsOpen) setNotificationsOpen(false);
            else if (selectedRegion) setSelectedRegion(null);
            else if (searchOpen) setSearchOpen(false);
          }}
          onNavigateRegion={(dir) => {
            if (hotspots.length === 0) return;
            const currentIdx = selectedRegion ? hotspots.findIndex(h => h.id === selectedRegion.id) : -1;
            const nextIdx = dir === 'next'
              ? (currentIdx + 1) % hotspots.length
              : (currentIdx - 1 + hotspots.length) % hotspots.length;
            handleSelectRegion(hotspots[nextIdx]);
          }}
        />
      </div>

      {/* Mobile bottom navigation */}
      <MobileBottomNav activeView={activeView} onViewChange={setActiveView} alertCount={criticalCount} />
    </div>
  );
}
