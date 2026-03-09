import { Globe, AlertTriangle, BarChart3, Settings, ChevronLeft, ChevronRight, Map, Rss, GitCompareArrows, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DashboardView = 'overview' | 'alerts' | 'analytics' | 'feeds' | 'compare' | 'export' | 'settings';

const navItems: { key: DashboardView; label: string; icon: typeof Globe }[] = [
  { key: 'overview', label: 'Overview', icon: Map },
  { key: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'feeds', label: 'Feed Status', icon: Rss },
  { key: 'compare', label: 'Compare', icon: GitCompareArrows },
  { key: 'export', label: 'Export', icon: Download },
  { key: 'settings', label: 'Settings', icon: Settings },
];

interface Props {
  activeView: DashboardView;
  onViewChange: (view: DashboardView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function DashboardSidebar({ activeView, onViewChange, collapsed, onToggleCollapse }: Props) {
  return (
    <aside
      data-tour="sidebar"
      className={cn(
        'hidden md:flex flex-col shrink-0 bg-sidebar border-r border-sidebar-border transition-all duration-200 ease-in-out z-30',
        collapsed ? 'w-14' : 'w-48'
      )}
    >
      {/* Logo area */}
      <div className="h-12 flex items-center justify-center border-b border-sidebar-border px-2">
        <Globe className="w-5 h-5 text-sidebar-primary shrink-0" />
        {!collapsed && (
          <span className="ml-2 font-display font-semibold text-sm text-sidebar-foreground tracking-wide whitespace-nowrap">
            ATLAS
          </span>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 flex flex-col gap-1 p-2 mt-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = activeView === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onViewChange(item.key)}
              className={cn(
                'flex items-center gap-3 rounded-md transition-colors text-sm font-medium',
                collapsed ? 'justify-center p-2.5' : 'px-3 py-2.5',
                active
                  ? 'bg-sidebar-accent text-sidebar-primary'
                  : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 border-t border-sidebar-border">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-2 rounded-md text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
          title="Toggle sidebar (⌘B)"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
