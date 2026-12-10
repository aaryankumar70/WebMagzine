import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Grid, List, X } from 'lucide-react';

interface GalleryTile {
  id: string;
  title: string;
  client: string;
  category: string;
  year: string;
  bg: string;
  fg: string;
  accent: string;
  img?: string;
  posterTag?: string;
  posterHeadline?: string;
  desc: string;
}

const TILES: GalleryTile[] = [
  {
    id: 'unt-arch',
    title: 'UNT Architecture',
    client: 'UNT Architects Oslo',
    category: 'Spatial Architecture',
    year: '2026',
    bg: '#1c1d22',
    fg: '#ffffff',
    accent: '#93c5fd',
    img: '/assets/editorial-arch.jpg',
    desc: 'Monolithic brutalist pavilion digital archive with tactile floorplan navigation.',
  },
  {
    id: 'oslo-tennis',
    title: 'Oslo Tennisklubb',
    client: 'Oslo Tennisklubb',
    category: 'Sports Identity',
    year: '2025',
    bg: '#18181b',
    fg: '#ffffff',
    accent: '#bef264',
    img: '/assets/gems-oslo-tennis.jpg',
    desc: 'Centenary club visual system pairing Nordic craft with court telemetry bookings.',
  },
  {
    id: 'aomu',
    title: 'AOMU',
    client: 'AOMU Botanicals',
    category: 'Beauty & Formulation',
    year: '2026',
    bg: '#2e1065',
    fg: '#ffffff',
    accent: '#c084fc',
    img: '/assets/gems-aomu.jpg',
    desc: 'Sensory e-commerce experience built around tactile frosted glass rituals.',
  },
  {
    id: 'goodwish',
    title: 'Goodwish',
    client: 'Goodwish Mobile',
    category: 'Fintech Product',
    year: '2026',
    bg: '#064e3b',
    fg: '#ffffff',
    accent: '#34d399',
    img: '/assets/gems-mobile-ui.jpg',
    desc: 'Impact-first banking interface with live carbon offset portfolio analytics.',
  },
  {
    id: 'ankidy',
    title: 'Ankidy',
    client: 'Ankidy Labs',
    category: 'Botanical Packaging',
    year: '2026',
    bg: '#f2e8cf',
    fg: '#1b4332',
    accent: '#40916c',
    img: '/assets/editorial-botanical.jpg',
    desc: 'Playful cold-pressed beverage campaign with WebGL physics fruit drops.',
  },
  {
    id: 'luxury-travel',
    title: 'Luxury Travel Digest',
    client: 'Condé Nordic',
    category: 'Editorial Publication',
    year: '2025',
    bg: '#facc15',
    fg: '#09090b',
    accent: '#09090b',
    posterTag: 'EDITION NO. 08 // NORDIC',
    posterHeadline: 'Luxury\nTravel\nDigest',
    desc: 'Interactive digital issue spotlighting Arctic fjords and minimalist timber hotels.',
  },
  {
    id: 'bopa',
    title: 'BOPA, Society for All',
    client: 'BOPA Civic Foundation',
    category: 'Cultural Platform',
    year: '2025',
    bg: '#1e293b',
    fg: '#f8fafc',
    accent: '#fb923c',
    posterTag: 'CIVIC DESIGN SYSTEM',
    posterHeadline: 'Society\nfor All',
    desc: 'Accessible civic design library unifying 42 municipal cultural institutions.',
  },
  {
    id: 'eleven6',
    title: 'ELEVEN6',
    client: 'Eleven6 Audio',
    category: 'Audio Direction',
    year: '2026',
    bg: '#09090b',
    fg: '#ffffff',
    accent: '#e4e4e7',
    img: '/assets/sahir-portrait.jpg',
    desc: 'High-contrast spatial artist showcase with synchronized stem scrubber.',
  },
  {
    id: 'norrlandsfika',
    title: 'Norrlandsfika',
    client: 'Norrland Roasters',
    category: 'Industrial Hardware',
    year: '2026',
    bg: '#111216',
    fg: '#f4f4f5',
    accent: '#f59e0b',
    img: '/assets/editorial-object.jpg',
    desc: 'Precision anodized brewing hardware reveal and interactive spec explorer.',
  },
  {
    id: 'krakow-airport',
    title: 'Kraków Airport',
    client: 'KRK Aviation',
    category: 'Wayfinding & Transit',
    year: '2025',
    bg: '#dc2626',
    fg: '#ffffff',
    accent: '#fef08a',
    posterTag: 'WAYFINDING SYSTEM // KRK',
    posterHeadline: 'Kraków\nAir\nTerminal',
    desc: 'Real-time terminal departures matrix and bilingual Swiss typographic signage.',
  },
  {
    id: 'kinetix-os',
    title: 'Noir Collective',
    client: 'Noir Research',
    category: 'Sculptural WebGL',
    year: '2026',
    bg: '#0c0d10',
    fg: '#ffffff',
    accent: '#a1a1aa',
    img: '/assets/metalab-chrome.jpg',
    desc: 'Liquid chrome brand showcase with custom reflection shaders.',
  },
  {
    id: 'coastal-drift',
    title: 'Vilabirk',
    client: 'Vilabirk Retreat',
    category: 'Hospitality',
    year: '2025',
    bg: '#1c1917',
    fg: '#ffffff',
    accent: '#fed7aa',
    img: '/assets/editorial-coastal.jpg',
    desc: 'Editorial booking journal capturing North Atlantic cliffside architecture.',
  },
];

// Tight 4x3 full-bleed mosaic matching gemsStudio reference (4px dark gutters, zero dead voids)
const COLS = 4;
const TILE_W = 468;
const TILE_H = 336;
const STEP_X = TILE_W + 6;
const STEP_Y = TILE_H + 6;
const GRID_W = COLS * STEP_X;
const GRID_H = 3 * STEP_Y;

function wrapMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export default function InfiniteGallery() {
  const stageRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [viewMode, setViewMode] = useState<'wall' | 'index'>('wall');
  const [selectedTile, setSelectedTile] = useState<GalleryTile | null>(null);

  const offsetRef = useRef({ x: 80, y: 50 });
  const targetRef = useRef({ x: 80, y: 50 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, moved: false });
  const velRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (viewMode !== 'wall') return;
    const stage = stageRef.current;
    if (!stage) return;

    let rafId = 0;
    let dragDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: false };
      velRef.current = { x: 0, y: 0 };
      dragDist = 0;
      stage.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragDist += Math.hypot(dx, dy);
      if (dragDist > 5) dragRef.current.moved = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      targetRef.current.x += dx * 1.25;
      targetRef.current.y += dy * 1.25;
      velRef.current = { x: dx, y: dy };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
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
      targetRef.current.x -= e.deltaX * 1.15;
      targetRef.current.y -= e.deltaY * 1.15;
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
      const skewX = Math.max(-3.2, Math.min(3.2, vx * 0.08));
      const skewY = Math.max(-3.2, Math.min(3.2, vy * 0.08));

      for (let i = 0; i < TILES.length; i++) {
        const node = tileRefs.current[i];
        if (!node) continue;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = wrapMod(col * STEP_X + offsetRef.current.x, GRID_W) - STEP_X * 0.48;
        const y = wrapMod(row * STEP_Y + offsetRef.current.y, GRID_H) - STEP_Y * 0.42;
        node.style.transform = `translate3d(${x}px, ${y}px, 0) skew(${skewX * 0.35}deg, ${skewY * 0.25}deg)`;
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
    <div className="min-h-screen w-full bg-[#090a0c] text-white">
      {/* GemsStudio Navbar matching reference */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-4 sm:px-8">
        <div className="flex items-center gap-2 rounded-full bg-black/55 px-4 py-1.5 backdrop-blur-xl">
          <span className="text-sm font-bold tracking-tight">gemsStudio</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-yellow-400 px-3 py-1 font-mono-code text-[10px] font-bold text-black shadow sm:inline">
            104 PROJECTS
          </span>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'wall' ? 'index' : 'wall')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 text-xs font-medium backdrop-blur-xl transition hover:bg-white hover:text-black"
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

      {/* Right Edge Vertical Award Ribbon matching video */}
      <div className="pointer-events-none fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center justify-center rounded-l-md bg-[#18181b] px-2 py-4 shadow-xl sm:flex">
        <span className="font-mono-code text-[11px] font-bold">W.</span>
        <span
          className="mt-3 text-[9px] font-medium tracking-wider text-neutral-300"
          style={{ writingMode: 'vertical-rl' }}
        >
          Site of the Day
        </span>
      </div>

      {viewMode === 'wall' ? (
        <section
          aria-label="Infinite Draggable Wall"
          className="relative h-screen w-full overflow-hidden bg-[#090a0c]"
        >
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
                className="group absolute left-0 top-0 overflow-hidden rounded-lg border border-white/10 transition-colors hover:border-white/50"
              >
                {tile.img ? (
                  <img
                    src={tile.img}
                    alt={tile.title}
                    draggable={false}
                    className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between p-7 pb-14">
                    <span className="font-mono-code text-[10px] tracking-[0.24em] opacity-75">
                      {tile.posterTag}
                    </span>
                    <div className="whitespace-pre-line font-serif-editorial text-4xl font-normal leading-[0.95] tracking-tight sm:text-[2.65rem]">
                      {tile.posterHeadline}
                    </div>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-4 py-3.5 text-white">
                  <span className="text-sm font-medium tracking-tight">{tile.title}</span>
                  <ArrowUpRight className="h-4 w-4 text-white/75 opacity-0 transition group-hover:opacity-100" />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Floating Switcher matching reference video ("[ Work | About ]") */}
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
            <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#121318]/90 p-1 shadow-2xl backdrop-blur-xl">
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
                className="group cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-yellow-400/50"
              >
                <div
                  className="aspect-[4/3] overflow-hidden"
                  style={{ backgroundColor: tile.bg, color: tile.fg }}
                >
                  {tile.img ? (
                    <img
                      src={tile.img}
                      alt={tile.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col justify-between p-6">
                      <span className="font-mono-code text-[10px] opacity-75">{tile.posterTag}</span>
                      <div className="whitespace-pre-line font-serif-editorial text-4xl leading-none">
                        {tile.posterHeadline}
                      </div>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#15171d] text-white shadow-2xl">
            <div
              className="aspect-[16/10] w-full overflow-hidden"
              style={{ backgroundColor: selectedTile.bg, color: selectedTile.fg }}
            >
              {selectedTile.img ? (
                <img
                  src={selectedTile.img}
                  alt={selectedTile.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col justify-between p-6">
                  <span className="font-mono-code text-[10px] opacity-75">
                    {selectedTile.posterTag}
                  </span>
                  <div className="whitespace-pre-line font-serif-editorial text-4xl leading-none">
                    {selectedTile.posterHeadline}
                  </div>
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className="font-mono-code text-[10px]"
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
              <p className="mt-3 text-sm text-neutral-300">{selectedTile.desc}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
