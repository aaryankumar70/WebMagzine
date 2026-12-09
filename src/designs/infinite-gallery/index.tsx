import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Grid, List, X } from 'lucide-react';

interface ArchiveTile {
  id: string;
  title: string;
  client: string;
  year: string;
  category: string;
  img?: string;
  bg: string;
  fg: string;
  accent: string;
}

const TILES: ArchiveTile[] = [
  { id: '1', title: 'UNT worldwide', client: 'Identity & Web', year: '2026', category: 'BRANDING', img: '/assets/lando-front.jpg', bg: '#18181b', fg: '#ffffff', accent: '#facc15' },
  { id: '2', title: 'Oslo Tennisklubb', client: 'Merch & E-Commerce', year: '2026', category: 'COMMERCE', img: '/assets/editorial-arch.jpg', bg: '#e7e5e0', fg: '#111111', accent: '#ea580c' },
  { id: '3', title: 'AOMU Botanicals', client: 'Packaging & Digital', year: '2026', category: 'PRODUCT', img: '/assets/editorial-botanical.jpg', bg: '#14532d', fg: '#ffffff', accent: '#86efac' },
  { id: '4', title: 'Ankidy Labs', client: 'Spatial Hardware', year: '2025', category: '3D WEB', img: '/assets/editorial-object.jpg', bg: '#0f172a', fg: '#ffffff', accent: '#38bdf8' },
  { id: '5', title: 'Luxury Travel Digest', client: 'Editorial Platform', year: '2026', category: 'EDITORIAL', img: '/assets/editorial-coastal.jpg', bg: '#0c4a6e', fg: '#ffffff', accent: '#fde047' },
  { id: '6', title: 'VodaB Mobile', client: 'Fintech App & Web', year: '2025', category: 'PRODUCT', img: '/assets/sahir-portrait.jpg', bg: '#111827', fg: '#ffffff', accent: '#34d399' },
  { id: '7', title: 'SOFA: Society for All', client: 'Cultural Foundation', year: '2025', category: 'DIGITAL', bg: '#facc15', fg: '#111111', accent: '#111111' },
  { id: '8', title: 'Goodwin Studio', client: 'Interactive Portfolio', year: '2026', category: 'WEBGL', img: '/assets/metalab-chrome.jpg', bg: '#09090b', fg: '#ffffff', accent: '#a78bfa' },
  { id: '9', title: 'ELEVEN6', client: 'Sound & Venue', year: '2025', category: 'IDENTITY', bg: '#dc2626', fg: '#ffffff', accent: '#ffffff' },
  { id: '10', title: 'Apex Carbon 04', client: 'Motorsport Drop', year: '2026', category: 'CAMPAIGN', img: '/assets/lando-back.jpg', bg: '#171717', fg: '#ffffff', accent: '#facc15' },
  { id: '11', title: 'Noir Collective', client: 'Fashion Lookbook', year: '2025', category: 'EDITORIAL', bg: '#27272a', fg: '#f4f4f5', accent: '#fb7185' },
  { id: '12', title: 'Kinetix OS', client: 'Design System', year: '2026', category: 'PRODUCT', bg: '#1d4ed8', fg: '#ffffff', accent: '#93c5fd' },
];

const COLS = 4;
const ROWS = 3;
const TILE_W = 360;
const TILE_H = 300;
const GAP = 18;
const STEP_X = TILE_W + GAP;
const STEP_Y = TILE_H + GAP;
const GRID_W = COLS * STEP_X;
const GRID_H = ROWS * STEP_Y;

function wrapMod(val: number, max: number): number {
  return ((val % max) + max) % max;
}

export default function InfiniteGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [viewMode, setViewMode] = useState<'wall' | 'index'>('wall');
  const [selectedTile, setSelectedTile] = useState<ArchiveTile | null>(null);

  const offsetRef = useRef({ x: 60, y: 40 });
  const targetRef = useRef({ x: 60, y: 40 });
  const velRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (viewMode !== 'wall') return;
    const stage = stageRef.current;
    if (!stage) return;

    let isDragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      velRef.current = { x: 0, y: 0 };
      stage.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragDist += Math.hypot(dx, dy);
      targetRef.current.x += dx;
      targetRef.current.y += dy;
      velRef.current = { x: dx, y: dy };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      stage.style.cursor = 'grab';
      targetRef.current.x += velRef.current.x * 8;
      targetRef.current.y += velRef.current.y * 8;

      if (dragDist < 7) {
        const el = (e.target as HTMLElement)?.closest('[data-tile-id]');
        const id = el?.getAttribute('data-tile-id');
        if (id) {
          const found = TILES.find((t) => t.id === id);
          if (found) setSelectedTile(found);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRef.current.x -= e.deltaX * 1.1;
      targetRef.current.y -= e.deltaY * 1.1;
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('wheel', onWheel, { passive: false });

    const tick = () => {
      const prevX = offsetRef.current.x;
      const prevY = offsetRef.current.y;
      offsetRef.current.x += (targetRef.current.x - offsetRef.current.x) * 0.1;
      offsetRef.current.y += (targetRef.current.y - offsetRef.current.y) * 0.1;

      const vx = offsetRef.current.x - prevX;
      const vy = offsetRef.current.y - prevY;
      const skewX = Math.max(-3.5, Math.min(3.5, vx * 0.08));
      const skewY = Math.max(-3.5, Math.min(3.5, vy * 0.08));

      for (let i = 0; i < TILES.length; i++) {
        const node = tileRefs.current[i];
        if (!node) continue;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        // Seamless toroidal wrap across infinite X & Y canvas
        const x = wrapMod(col * STEP_X + offsetRef.current.x, GRID_W) - STEP_X * 0.55;
        const y = wrapMod(row * STEP_Y + offsetRef.current.y, GRID_H) - STEP_Y * 0.45;
        node.style.transform = `translate3d(${x}px, ${y}px, 0) skew(${skewX * 0.4}deg, ${skewY * 0.3}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [viewMode]);

  return (
    <div className="min-h-screen w-full bg-[#0d0e11] text-white">
      {/* GemsStudio Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#0d0e11]/85 px-6 py-3.5 backdrop-blur-xl sm:px-10">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold tracking-tight">gemsStudio</span>
          <span className="font-mono-code text-[10px] text-neutral-400">INFINITE ARCHIVE</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded bg-yellow-400 px-2 py-0.5 font-mono-code text-[10px] font-bold text-black sm:inline">
            104 PROJECTS
          </span>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'wall' ? 'index' : 'wall')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium transition hover:bg-white hover:text-black"
          >
            {viewMode === 'wall' ? (
              <>
                <List className="h-3.5 w-3.5" />
                <span>Index View</span>
              </>
            ) : (
              <>
                <Grid className="h-3.5 w-3.5" />
                <span>Infinite Wall</span>
              </>
            )}
          </button>
        </div>
      </header>

      {viewMode === 'wall' ? (
        <section aria-label="Infinite Draggable Wall" className="relative h-screen w-full overflow-hidden">
          <div
            ref={stageRef}
            className="relative h-full w-full cursor-grab select-none touch-none overflow-hidden"
          >
            {TILES.map((tile, idx) => (
              <div
                key={tile.id}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                data-tile-id={tile.id}
                style={{
                  width: TILE_W,
                  height: TILE_H,
                  backgroundColor: tile.bg,
                  color: tile.fg,
                }}
                className="group absolute left-0 top-0 overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-shadow hover:border-white/40"
              >
                {tile.img && (
                  <img
                    src={tile.img}
                    alt={tile.title}
                    draggable={false}
                    className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-95"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white">
                  <div>
                    <span
                      className="font-mono-code text-[10px] font-semibold tracking-wider"
                      style={{ color: tile.accent }}
                    >
                      {tile.category} · {tile.year}
                    </span>
                    <h3 className="mt-0.5 text-lg font-semibold tracking-tight">{tile.title}</h3>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-white/70 opacity-0 transition group-hover:opacity-100" />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Floating Switcher */}
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-[#16171c]/90 p-1.5 shadow-2xl backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setViewMode('wall')}
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black"
              >
                Free Drag Wall
              </button>
              <button
                type="button"
                onClick={() => setViewMode('index')}
                className="rounded-full px-4 py-1.5 text-xs font-medium text-neutral-300 hover:text-white"
              >
                Studio Directory &amp; About
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* Complete Editorial Index & Agency Manifesto View */
        <section
          aria-label="GemsStudio Project Directory"
          className="mx-auto max-w-6xl px-6 pt-28 pb-20 sm:px-12"
        >
          <div className="border-b border-white/10 pb-10">
            <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-yellow-400">
              GEMS STUDIO // DIRECTORY
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-6xl">
              104+ brand &amp; product artifacts shipped worldwide.
            </h1>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TILES.map((tile) => (
              <div
                key={tile.id}
                onClick={() => setSelectedTile(tile)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:border-yellow-400/50"
              >
                <div
                  className="aspect-[4/3] overflow-hidden"
                  style={{ backgroundColor: tile.bg }}
                >
                  {tile.img ? (
                    <img
                      src={tile.img}
                      alt={tile.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-6 text-center text-3xl font-bold tracking-tight" style={{ color: tile.fg }}>
                      {tile.title}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="text-base font-semibold">{tile.title}</h3>
                    <p className="mt-0.5 font-mono-code text-[11px] text-neutral-400">
                      {tile.client} · {tile.year}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-neutral-400 group-hover:text-yellow-400" />
                </div>
              </div>
            ))}
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">GEMS STUDIO © 2026 · hello@gems.studio</span>
            <span>Oslo · Amsterdam · Template #13 in WebMagazine</span>
          </footer>
        </section>
      )}

      {/* Case Lightbox */}
      {selectedTile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#15161b] text-white shadow-2xl">
            <div
              className="aspect-video overflow-hidden"
              style={{ backgroundColor: selectedTile.bg }}
            >
              {selectedTile.img ? (
                <img
                  src={selectedTile.img}
                  alt={selectedTile.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full items-center justify-center text-4xl font-bold"
                  style={{ color: selectedTile.fg }}
                >
                  {selectedTile.title}
                </div>
              )}
            </div>
            <div className="p-7">
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className="font-mono-code text-[11px] font-semibold"
                    style={{ color: selectedTile.accent }}
                  >
                    {selectedTile.category} · {selectedTile.year}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold">{selectedTile.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTile(null)}
                  className="rounded-full border border-white/15 p-2 hover:bg-white hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm text-neutral-300">
                Full brand direction, interactive motion design, and digital flagship for{' '}
                {selectedTile.client}.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
