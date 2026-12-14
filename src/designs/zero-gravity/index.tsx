import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface FloatingPanel {
  id: string;
  title: string;
  client: string;
  depth: number;
  x: string;
  y: string;
  w: string;
  h: string;
  rot: number;
  bg: string;
  fg: string;
  img?: string;
}

const FLOATING_PANELS: FloatingPanel[] = [
  {
    id: 'worlds',
    title: 'WORLDS 26',
    client: 'RIOT GLOBAL',
    depth: 1.45,
    x: '11%',
    y: '62%',
    w: '205px',
    h: '128px',
    rot: -6,
    bg: '#18181b',
    fg: '#facc15',
    img: '/assets/lando-back.jpg',
  },
  {
    id: 'ubisoft',
    title: 'PULSE // 04',
    client: 'UBISOFT',
    depth: 0.9,
    x: '7%',
    y: '27%',
    w: '155px',
    h: '188px',
    rot: 4,
    bg: '#0f172a',
    fg: '#ffffff',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    id: 'popcorn',
    title: 'POPCORN',
    client: 'FILM CAMPAIGN',
    depth: 1.6,
    x: '74%',
    y: '22%',
    w: '185px',
    h: '140px',
    rot: 7,
    bg: '#dc2626',
    fg: '#ffffff',
    img: '/assets/spiral-installation.jpg',
  },
  {
    id: 'hardware',
    title: 'KINGS LAB',
    client: 'INDUSTRIAL',
    depth: 1.15,
    x: '76%',
    y: '57%',
    w: '185px',
    h: '198px',
    rot: -5,
    bg: '#111111',
    fg: '#ffffff',
    img: '/assets/editorial-object.jpg',
  },
  {
    id: 'arch',
    title: 'SOLSTICE',
    client: 'ARCHITECTURE',
    depth: 0.78,
    x: '22%',
    y: '16%',
    w: '148px',
    h: '106px',
    rot: -8,
    bg: '#e5e5e0',
    fg: '#111111',
    img: '/assets/editorial-arch.jpg',
  },
  {
    id: 'botanical',
    title: 'OSES 26',
    client: 'EDITORIAL',
    depth: 1.35,
    x: '61%',
    y: '72%',
    w: '155px',
    h: '112px',
    rot: 5,
    bg: '#ffffff',
    fg: '#111111',
    img: '/assets/gems-aomu.jpg',
  },
];

const REELS = [
  {
    client: 'Ubisoft',
    title: 'Worlds 26 Global Broadcast Identity',
    deliverable: 'Creative Direction · 3D Motion System',
    year: '2026',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    client: 'Popcorn Studio',
    title: 'Zero-G Footwear Campaign Launch',
    deliverable: 'Film Direction · Interactive Site',
    year: '2026',
    img: '/assets/lando-back.jpg',
  },
  {
    client: 'Kings Hardware',
    title: 'Modular Synthesis Hardware Film',
    deliverable: 'Art Direction · Spatial Sound',
    year: '2025',
    img: '/assets/editorial-object.jpg',
  },
];

export default function ZeroGravity() {
  useLenis(true);
  const stageRef = useRef<HTMLElement>(null);
  const stageInnerRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const subjectRef = useRef<HTMLDivElement>(null);
  const [selectedPanel, setSelectedPanel] = useState<string>('WORLDS 26');
  const [booked, setBooked] = useState(false);

  // Pure DOM-ref GPU transform loop (ZERO React setState re-renders per frame!)
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let inView = true;

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(stageEl);

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;

      curX += (targetX - curX) * 0.085;
      curY += (targetY - curY) * 0.085;
      const scrollY = window.scrollY;
      const floatBob = Math.sin(now * 0.0016) * 8;

      if (stageInnerRef.current) {
        stageInnerRef.current.style.transform = `rotateY(${curX * 5.5}deg) rotateX(${-curY * 4.5}deg)`;
      }

      for (let i = 0; i < FLOATING_PANELS.length; i++) {
        const btn = panelRefs.current[i];
        if (!btn) continue;
        const p = FLOATING_PANELS[i];
        const tx = -curX * 40 * p.depth;
        const ty = -curY * 28 * p.depth - scrollY * 0.14 * p.depth;
        const tz = p.depth * 45;
        btn.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotate(${p.rot + curX * 3.2}deg)`;
      }

      if (subjectRef.current) {
        subjectRef.current.style.transform = `translate3d(calc(-50% + ${curX * 15}px), calc(-50% + ${curY * 9 - scrollY * 0.06 + floatBob}px), 65px) rotateY(${curX * 6}deg)`;
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#efefec] text-[#111111]">
      {/* Editorial Creative Director Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#efefec]/85 px-6 py-3.5 backdrop-blur-md sm:px-12">
        <span className="font-mono-code text-xs font-bold uppercase tracking-[0.2em]">
          LEVITATE // CD
        </span>
        <nav className="hidden items-center gap-8 font-mono-code text-[11px] uppercase tracking-wider text-neutral-600 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Clients
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Contact
          </button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          Book Q2
        </button>
      </header>

      {/* SECTION 1: Zero Gravity Floating Spatial Stage */}
      <section
        id="stage"
        ref={stageRef}
        className="relative flex h-screen w-full items-center justify-center overflow-hidden pt-14"
        style={{
          perspective: '1200px',
          background:
            'radial-gradient(circle at 50% 42%, #ffffff 0%, #f3f3f0 56%, #e4e4de 100%)',
        }}
      >
        {/* Top Client Badges */}
        <div className="pointer-events-none fixed left-6 top-20 z-20 hidden items-center gap-4 font-mono-code text-[10px] font-bold tracking-[0.22em] text-neutral-400 sm:left-12 md:flex">
          <span>UBISOFT</span>
          <span>·</span>
          <span>R6</span>
          <span>·</span>
          <span>POPCORN</span>
        </div>

        {/* Multi-Depth Floating Parallax Panels (GPU DOM-ref driven) */}
        <div
          ref={stageInnerRef}
          className="relative h-full w-full max-w-7xl will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {FLOATING_PANELS.map((p, idx) => {
            const isSelected = selectedPanel === p.title;

            return (
              <button
                key={p.id}
                ref={(el) => {
                  panelRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setSelectedPanel(p.title)}
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.w,
                  height: p.h,
                  backgroundColor: p.bg,
                  color: p.fg,
                  transform: `translate3d(0px, 0px, ${p.depth * 45}px) rotate(${p.rot}deg)`,
                  zIndex: Math.round(p.depth * 10) + (idx % 2),
                }}
                className={`group hidden md:block absolute overflow-hidden rounded-xl border shadow-[0_24px_60px_rgba(0,0,0,0.16)] will-change-transform transition-shadow ${
                  isSelected ? 'border-red-500 ring-2 ring-red-500/40' : 'border-black/15 hover:shadow-2xl'
                }`}
              >
                {p.img && (
                  <img
                    src={p.img}
                    alt={p.title}
                    className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-left text-white">
                  <div className="font-mono-code text-[9px] opacity-75">{p.client}</div>
                  <div className="text-xs font-bold tracking-tight">{p.title}</div>
                </div>
              </button>
            );
          })}

          {/* Centered True Alpha-Transparent Levitating Figure matching idea2.mp4 */}
          <div
            ref={subjectRef}
            className="pointer-events-none absolute left-1/2 top-1/2 flex flex-col items-center will-change-transform"
            style={{ transform: 'translate3d(-50%, -50%, 65px)' }}
          >
            <img
              src="/assets/zero-gravity-figure.png"
              alt="Levitating creative director suspended mid-air"
              draggable={false}
              className="h-[430px] w-auto max-w-none select-none object-contain sm:h-[510px]"
              style={{ filter: 'drop-shadow(0 28px 34px rgba(0, 0, 0, 0.22))' }}
            />

            {/* Soft Hover Floor Shadow + Active Focus Pill beneath Crimson Sneakers */}
            <div className="-mt-3 flex flex-col items-center">
              <div className="h-3.5 w-32 rounded-full bg-black/20 blur-md" />
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 font-mono-code text-[10px] font-bold tracking-wider text-white shadow-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                <span>FOCUS // {selectedPanel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom-right ZERO GRAVITY mark */}
        <div className="pointer-events-none absolute bottom-6 right-6 font-mono-code text-[10px] font-bold uppercase tracking-[0.26em] text-neutral-500 sm:right-12">
          ZERO GRAVITY // 2026
        </div>
      </section>

      {/* SECTION 2: Campaign Credits & Selected Reels */}
      <section id="credits" className="border-t border-black/10 bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-400">
            SELECTED CAMPAIGNS
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
            Direction across gaming, fashion &amp; spatial tech.
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {REELS.map((reel) => (
              <div key={reel.title} className="group cursor-pointer">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
                  <img
                    src={reel.img}
                    alt={reel.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between font-mono-code text-[11px] text-neutral-500">
                  <span>{reel.client}</span>
                  <span>{reel.year}</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{reel.title}</h3>
                <p className="mt-1 text-xs text-neutral-500">{reel.deliverable}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Booking Footer */}
      <section id="booking" className="border-t border-black/10 bg-[#111111] py-20 text-white px-6 sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-rose-400">
              REPRESENTATION &amp; INQUIRIES
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              Launch something weightless.
            </h2>
            <button
              type="button"
              onClick={() => setBooked(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-black transition hover:bg-rose-400 hover:text-white"
            >
              {booked ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Deck Requested — We&apos;ll Reply Today</span>
                </>
              ) : (
                <>
                  <span>Request Treatment Deck</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-neutral-400">
            Paris · Los Angeles · Template #14 in WebMagazine
          </p>
        </div>
      </section>
    </div>
  );
}
