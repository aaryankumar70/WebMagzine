import { lazy, Suspense, useMemo, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Code2, RotateCcw } from 'lucide-react';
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

  const ActiveComponent = useMemo(
    () => design.loadComponent,
    [design],
  );

  // Lazy wrapper memoized per design
  const LazyPreview = useMemo(() => {
    const modLoader = ActiveComponent;
    // React.lazy expects a factory returning { default }
    return (
      // eslint-disable-next-line react-hooks/static-components
      ReactLazyCache.get(design.id, modLoader)
    );
  }, [design.id, ActiveComponent]);

  const currentIdx = designs.findIndex((d) => d.id === design.id);
  const prevDesign = designs[(currentIdx - 1 + designs.length) % designs.length];
  const nextDesign = designs[(currentIdx + 1) % designs.length];

  const isDark = design.surfaceBg === 'dark';

  const pillSurface = isDark
    ? 'bg-black/60 text-white border-white/15 backdrop-blur-md'
    : 'bg-white/80 text-[#111111] border-black/15 backdrop-blur-md shadow-sm';

  const btnHover = isDark ? 'hover:bg-white/15' : 'hover:bg-black/10';

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Top Minimal Sandbox Chrome */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3 sm:px-6">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${pillSurface} ${btnHover}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Cylinder Hub</span>
          </button>

          <div
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-2 text-xs md:inline-flex ${pillSurface}`}
          >
            <span className="font-mono-code font-semibold opacity-70">
              #{design.issueNumber}
            </span>
            <span className="font-semibold">{design.title}</span>
            <span className="opacity-45">/</span>
            <span className="opacity-70">{design.inspiration}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className={`flex items-center rounded-full border p-0.5 ${pillSurface}`}>
            <button
              type="button"
              onClick={() => onNavigate(prevDesign.id)}
              title={`Previous: ${prevDesign.title}`}
              className={`rounded-full p-1.5 transition ${btnHover}`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 font-mono-code text-[11px] opacity-80">
              {currentIdx + 1}/{designs.length}
            </span>
            <button
              type="button"
              onClick={() => onNavigate(nextDesign.id)}
              title={`Next: ${nextDesign.title}`}
              className={`rounded-full p-1.5 transition ${btnHover}`}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRemountKey((k) => k + 1)}
            title="Reset effect"
            className={`inline-flex items-center justify-center rounded-full border p-2 transition ${pillSurface} ${btnHover}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setCodeOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
              isDark
                ? 'border-white bg-white text-black hover:bg-neutral-200'
                : 'border-black bg-[#111111] text-white hover:bg-neutral-800'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Code</span>
          </button>
        </div>
      </header>

      {/* Bottom Interaction Hint */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <div
          className={`rounded-full border px-4 py-1.5 font-mono-code text-[11px] tracking-wide ${pillSurface}`}
        >
          {design.interactionHint}
        </div>
      </div>

      {/* Isolated Effect Viewport */}
      <main key={`${design.id}-${remountKey}`} className="h-full w-full">
        <ErrorBoundary
          fallbackTitle={`Failed to render ${design.title}`}
          onReset={() => setRemountKey((k) => k + 1)}
        >
          <Suspense
            fallback={
              <div
                className={`flex h-full w-full items-center justify-center font-mono-code text-xs uppercase tracking-[0.2em] ${
                  isDark ? 'bg-[#0b0b0e] text-neutral-400' : 'bg-[#f4f3ef] text-neutral-500'
                }`}
              >
                Initializing {design.title}...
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
