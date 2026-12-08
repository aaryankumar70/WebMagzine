import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Code2, EyeOff, Eye, RotateCcw } from 'lucide-react';
import type { DesignEntry } from '../types/design';
import { CodeDrawer } from './CodeDrawer';
import { ErrorBoundary } from './ErrorBoundary';

const lazyMap = new Map<string, LazyExoticComponent<ComponentType>>();

const ReactLazyCache = {
  get(id: string, loader: () => Promise<{ default: ComponentType }>) {
    let comp = lazyMap.get(id);
    if (!comp) {
      comp = lazy(loader);
      lazyMap.set(id, comp);
    }
    return comp;
  },
};

interface DesignSandboxProps {
  design: DesignEntry;
  designs: DesignEntry[];
  onBack: () => void;
  onNavigate: (slug: string) => void;
}

export function DesignSandbox({
  design,
  designs,
  onBack,
  onNavigate,
}: DesignSandboxProps) {
  const [remountKey, setRemountKey] = useState(0);
  const [codeOpen, setCodeOpen] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [design.id, remountKey]);

  const ActiveComponent = useMemo(() => design.loadComponent, [design]);

  const LazyPreview = useMemo(() => {
    // eslint-disable-next-line react-hooks/static-components
    return ReactLazyCache.get(design.id, ActiveComponent);
  }, [design.id, ActiveComponent]);

  const currentIdx = designs.findIndex((d) => d.id === design.id);
  const prevDesign = designs[(currentIdx - 1 + designs.length) % designs.length];
  const nextDesign = designs[(currentIdx + 1) % designs.length];

  const isDark = design.surfaceBg === 'dark';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip">
      {/* Unobtrusive Floating Vault Switcher Pill (bottom-left so template's top navbar is 100% unobstructed) */}
      <div className="fixed bottom-5 left-5 z-50 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0e0f13]/85 p-1.5 text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-opacity">
        {hudCollapsed ? (
          <button
            type="button"
            onClick={() => setHudCollapsed(false)}
            title="Show WebMagazine controls"
            className="flex h-7 items-center gap-1.5 rounded-full px-2.5 font-mono-code text-[11px] font-semibold text-neutral-200 transition hover:bg-white/15"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>WM #{design.issueNumber}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Hub</span>
            </button>

            <div className="h-3.5 w-px bg-white/15" />

            <div className="flex items-center">
              <button
                type="button"
                onClick={() => onNavigate(prevDesign.id)}
                title={`Previous: ${prevDesign.title}`}
                className="rounded-full p-1.5 text-neutral-300 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono-code text-[11px] text-neutral-300">
                {design.issueNumber}/{designs.length}
              </span>
              <button
                type="button"
                onClick={() => onNavigate(nextDesign.id)}
                title={`Next: ${nextDesign.title}`}
                className="rounded-full p-1.5 text-neutral-300 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRemountKey((k) => k + 1)}
              title="Reset template"
              className="rounded-full p-1.5 text-neutral-300 transition hover:bg-white/15 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setCodeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Code</span>
            </button>

            <button
              type="button"
              onClick={() => setHudCollapsed(true)}
              title="Hide controls for clean preview"
              className="rounded-full p-1.5 text-neutral-400 transition hover:bg-white/15 hover:text-white"
            >
              <EyeOff className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Full-Page Scrollable Website Template */}
      <main key={`${design.id}-${remountKey}`} className="min-h-screen w-full">
        <ErrorBoundary
          fallbackTitle={`Failed to render ${design.title}`}
          onReset={() => setRemountKey((k) => k + 1)}
        >
          <Suspense
            fallback={
              <div
                className={`flex h-screen w-full items-center justify-center font-mono-code text-xs uppercase tracking-[0.2em] ${
                  isDark ? 'bg-[#0b0b0e] text-neutral-400' : 'bg-[#f4f3ef] text-neutral-500'
                }`}
              >
                Loading {design.title}...
              </div>
            }
          >
            <LazyPreview />
          </Suspense>
        </ErrorBoundary>
      </main>

      <CodeDrawer open={codeOpen} design={design} onClose={() => setCodeOpen(false)} />
    </div>
  );
}
