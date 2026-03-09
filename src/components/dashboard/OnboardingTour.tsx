import { useState, useEffect, useCallback, useRef } from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, Map, Bell, BarChart3, Keyboard, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface TourStep {
  target: string; // CSS selector
  title: string;
  description: string;
  icon: React.ReactNode;
  position: 'top' | 'bottom' | 'left' | 'right';
}

const steps: TourStep[] = [
  {
    target: '[data-tour="map"]',
    title: 'Live Threat Map',
    description: 'Monitor global hotspots in real-time. Click any region to drill into detailed signals and risk assessments.',
    icon: <Map className="w-5 h-5" />,
    position: 'right',
  },
  {
    target: '[data-tour="summary"]',
    title: 'Executive Summary',
    description: 'Key metrics at a glance — click any card to filter the entire dashboard by that signal type.',
    icon: <Layers className="w-5 h-5" />,
    position: 'bottom',
  },
  {
    target: '[data-tour="alerts"]',
    title: 'Live Alert Feed',
    description: 'Critical and elevated alerts stream here in real-time. Severity colors help you triage instantly.',
    icon: <Bell className="w-5 h-5" />,
    position: 'left',
  },
  {
    target: '[data-tour="insights"]',
    title: 'AI-Powered Insights',
    description: 'Correlation matrices, trend lines, and AI situational summaries — scroll down to explore.',
    icon: <BarChart3 className="w-5 h-5" />,
    position: 'top',
  },
  {
    target: '[data-tour="search"]',
    title: 'Command Palette',
    description: 'Press ⌘K to instantly search regions, signals, and commands. Your power-user gateway.',
    icon: <Sparkles className="w-5 h-5" />,
    position: 'bottom',
  },
  {
    target: '[data-tour="sidebar"]',
    title: 'Navigation & Views',
    description: 'Switch between Overview, Alerts, Analytics, Feeds, and more. Press ⌘B to toggle. Press ? for all shortcuts.',
    icon: <Keyboard className="w-5 h-5" />,
    position: 'right',
  },
];

export default function OnboardingTour() {
  const [active, setActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const [arrowStyle, setArrowStyle] = useState<React.CSSProperties>({});
  const [arrowDir, setArrowDir] = useState<'top' | 'bottom' | 'left' | 'right'>('top');
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Show on first visit only
  useEffect(() => {
    const seen = localStorage.getItem('onboarding-tour-seen');
    if (!seen) {
      const timer = setTimeout(() => setActive(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = useCallback(() => {
    setActive(false);
    localStorage.setItem('onboarding-tour-seen', '1');
  }, []);

  const next = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      dismiss();
    }
  }, [currentStep, dismiss]);

  const prev = useCallback(() => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  }, [currentStep]);

  // Position tooltip relative to target element
  useEffect(() => {
    if (!active) return;

    const step = steps[currentStep];
    const el = document.querySelector(step.target);
    if (!el) {
      // Fallback: center on screen
      setTooltipStyle({
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      });
      return;
    }

    const rect = el.getBoundingClientRect();
    const gap = 16;
    const tooltipW = 340;
    const tooltipH = 220;

    let top = 0;
    let left = 0;
    let aTop = 0;
    let aLeft = 0;
    let dir: 'top' | 'bottom' | 'left' | 'right' = step.position;

    switch (step.position) {
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tooltipW / 2;
        aTop = -6;
        aLeft = tooltipW / 2 - 6;
        dir = 'top';
        break;
      case 'top':
        top = rect.top - tooltipH - gap;
        left = rect.left + rect.width / 2 - tooltipW / 2;
        aTop = tooltipH - 6;
        aLeft = tooltipW / 2 - 6;
        dir = 'bottom';
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tooltipH / 2;
        left = rect.right + gap;
        aTop = tooltipH / 2 - 6;
        aLeft = -6;
        dir = 'left';
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tooltipH / 2;
        left = rect.left - tooltipW - gap;
        aTop = tooltipH / 2 - 6;
        aLeft = tooltipW - 6;
        dir = 'right';
        break;
    }

    // Clamp to viewport
    left = Math.max(12, Math.min(left, window.innerWidth - tooltipW - 12));
    top = Math.max(12, Math.min(top, window.innerHeight - tooltipH - 12));

    setTooltipStyle({ position: 'fixed', top, left, width: tooltipW });
    setArrowStyle({ position: 'absolute', top: aTop, left: aLeft });
    setArrowDir(dir);

    // Highlight the target element
    el.classList.add('tour-highlight');
    return () => el.classList.remove('tour-highlight');
  }, [active, currentStep]);

  // Keyboard nav
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss();
      if (e.key === 'ArrowRight' || e.key === 'Enter') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [active, next, prev, dismiss]);

  if (!active) return null;

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const arrowRotation = {
    top: 'rotate(0deg)',
    bottom: 'rotate(180deg)',
    left: 'rotate(-90deg)',
    right: 'rotate(90deg)',
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] transition-opacity duration-300"
        onClick={dismiss}
      />

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        style={tooltipStyle}
        className="z-[61] rounded-xl border border-border bg-surface-1 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-300"
      >
        {/* Arrow */}
        <div style={arrowStyle} className="absolute z-[62]">
          <div
            className="w-3 h-3 bg-surface-1 border border-border"
            style={{
              transform: `${arrowRotation[arrowDir]} rotate(45deg)`,
              clipPath: arrowDir === 'top' ? 'polygon(0 0, 100% 0, 50% 50%)' : undefined,
            }}
          />
        </div>

        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-3 right-3 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-surface-2 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="p-5">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-lg bg-primary/15 text-primary">
              {step.icon}
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                Step {currentStep + 1} of {steps.length}
              </p>
              <h3 className="text-sm font-semibold text-foreground font-display">{step.title}</h3>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground mb-4">
            {step.description}
          </p>

          <Progress value={progress} className="h-1 mb-4" />

          <div className="flex items-center justify-between">
            <button
              onClick={dismiss}
              className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip tour
            </button>
            <div className="flex gap-2">
              {currentStep > 0 && (
                <Button variant="ghost" size="sm" onClick={prev} className="h-8 px-3 text-xs">
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                  Back
                </Button>
              )}
              <Button size="sm" onClick={next} className="h-8 px-4 text-xs">
                {currentStep < steps.length - 1 ? (
                  <>
                    Next
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </>
                ) : (
                  'Get Started'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
