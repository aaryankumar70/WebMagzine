import { useCallback, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import type { DesignCategory, DesignEntry } from '../types/design';
import { CylinderCarousel } from './CylinderCarousel';
import { IndexDrawer } from './IndexDrawer';

interface HubViewProps {
  designs: DesignEntry[];
  onSelectDesign: (slug: string) => void;
}

const CATEGORIES: Array<'All' | DesignCategory> = [
  'All',
  'Shaders & WebGL',
  '3D & Spatial',
  'Physics & Cursor',
  'Scroll & Masks',
];

export function HubView({ designs, onSelectDesign }: HubViewProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | DesignCategory>('All');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [externalJumpIndex, setExternalJumpIndex] = useState<number | undefined>(undefined);
  const [indexOpen, setIndexOpen] = useState(false);

  const visibleDesigns = useMemo(() => {
    if (activeCategory === 'All') return designs;
    return designs.filter((d) => d.category === activeCategory);
  }, [designs, activeCategory]);

  const safeIndex = Math.min(focusedIndex, Math.max(visibleDesigns.length - 1, 0));
  const focusedDesign = visibleDesigns[safeIndex] ?? designs[0];

  const handleFocusChange = useCallback((idx: number) => {
    setFocusedIndex(idx);
  }, []);

  const handleCategoryChange = (cat: 'All' | DesignCategory) => {
    setActiveCategory(cat);
    setFocusedIndex(0);
    setExternalJumpIndex(0);
  };

  const stepBy = (delta: number) => {
    if (visibleDesigns.length === 0) return;
    const next = (safeIndex + delta + visibleDesigns.length) % visibleDesigns.length;
    setFocusedIndex(next);
    setExternalJumpIndex(next);
  };

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#fafaf8] text-[#111111]">
      {/* Top Studio Header (Oktave Studio minimalism) */}
      <header className="relative z-20 flex items-center justify-between px-6 pt-5 pb-2 sm:px-10">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#111111] font-mono-code text-[11px] font-bold tracking-tighter text-white">
            WM
          </span>
          <span className="text-sm font-semibold tracking-tight">WebMagazine</span>
          <span className="hidden rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500 sm:inline-block">
            Vol. 01–03 · {designs.length} Sites
          </span>
        </div>

        {/* Minimal Segmented Filter */}
        <nav className="hidden items-center gap-0.5 rounded-full border border-black/10 bg-white/80 p-1 backdrop-blur-md lg:flex">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                activeCategory === cat
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-500 hover:text-black'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setIndexOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border border-black/12 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-[#111111] hover:text-white"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Index</span>
        </button>
      </header>

      {/* Gallery Hero Headline */}
      <div className="relative z-10 mt-3 flex flex-col items-center px-4 text-center sm:mt-5">
        <p className="font-mono-code text-[10px] uppercase tracking-[0.24em] text-neutral-400">
          Complete Production Website Templates
        </p>
        <h1 className="mt-1.5 text-2xl font-medium tracking-tight text-[#111111] sm:text-4xl">
          Flagship web{' '}
          <span className="font-serif-editorial italic font-normal">experiences</span>, ready to ship
        </h1>
      </div>

      {/* Main 3D Cylinder Carousel Stage */}
      <div className="relative z-10 flex-1 min-h-0">
        <CylinderCarousel
          items={visibleDesigns}
          externalIndex={externalJumpIndex}
          onFocusChange={handleFocusChange}
          onSelect={(item) => onSelectDesign(item.id)}
          radius={6.2}
          tiltY={1.58}
          cardHeight={2.02}
          cardArc={0.44}
        />
      </div>

      {/* Minimal Floating Active Design Bar */}
      {focusedDesign && (
        <footer className="relative z-20 mx-auto mb-5 flex w-full max-w-3xl flex-col items-center gap-2.5 px-4 sm:mb-6">
          <div className="flex w-full items-center justify-between gap-3 rounded-full border border-black/10 bg-white/90 py-2 pl-4 pr-2 shadow-[0_10px_40px_rgba(0,0,0,0.06)] backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-3">
              <span className="font-mono-code text-xs font-semibold text-neutral-400">
                #{focusedDesign.issueNumber}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-semibold tracking-tight sm:text-base">
                    {focusedDesign.title}
                  </h2>
                  <span className="hidden font-mono-code text-[10px] uppercase tracking-wider text-neutral-400 sm:inline">
                    / {focusedDesign.inspiration}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous design"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-neutral-700 transition hover:bg-black/5"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next design"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-neutral-700 transition hover:bg-black/5"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSelectDesign(focusedDesign.id)}
                className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                <span>Open Live UI</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {visibleDesigns.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                title={`#${d.issueNumber} ${d.title}`}
                onClick={() => {
                  setFocusedIndex(idx);
                  setExternalJumpIndex(idx);
                }}
                className={`h-1 rounded-full transition-all ${
                  idx === safeIndex
                    ? 'w-6 bg-[#111111]'
                    : 'w-1.5 bg-black/15 hover:bg-black/40'
                }`}
              />
            ))}
          </div>
        </footer>
      )}

      <IndexDrawer
        open={indexOpen}
        designs={designs}
        onClose={() => setIndexOpen(false)}
        onSelect={onSelectDesign}
      />
    </div>
  );
}
