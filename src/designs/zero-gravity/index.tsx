import { useEffect, useState } from 'react';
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
    depth: 1.4,
    x: '14%',
    y: '62%',
    w: '190px',
    h: '125px',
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
    x: '8%',
    y: '24%',
    w: '165px',
    h: '200px',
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
    x: '73%',
    y: '20%',
    w: '185px',
    h: '140px',
    rot: 7,
    bg: '#dc2626',
    fg: '#ffffff',
    img: '/assets/editorial-coastal.jpg',
  },
  {
    id: 'hardware',
    title: 'KINGS LAB',
    client: 'INDUSTRIAL',
    depth: 1.15,
    x: '76%',
    y: '55%',
    w: '180px',
    h: '205px',
    rot: -5,
    bg: '#111111',
    fg: '#ffffff',
    img: '/assets/editorial-object.jpg',
  },
  {
    id: 'arch',
    title: 'SOLSTICE',
    client: 'ARCHITECTURE',
    depth: 0.75,
    x: '21%',
    y: '14%',
    w: '150px',
    h: '108px',
    rot: -8,
    bg: '#e5e5e0',
    fg: '#111111',
    img: '/assets/editorial-arch.jpg',
  },
  {
    id: 'botanical',
    title: 'FRESH DROP',
    client: 'MANA',
    depth: 1.35,
    x: '62%',
    y: '72%',
    w: '160px',
    h: '115px',
    rot: 5,
    bg: '#14532d',
    fg: '#ffffff',
    img: '/assets/editorial-botanical.jpg',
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
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [selectedPanel, setSelectedPanel] = useState<string>('WORLDS 26');
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => setScrollY(window.scrollY);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      setPointer({ x: curX, y: curY });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#f6f6f3] text-[#111111]">
      {/* Editorial Creative Director Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#f6f6f3]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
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
        className="relative flex h-screen w-full items-center justify-center overflow-hidden pt-14"
        style={{ perspective: '1200px' }}
      >
        {/* Top Client Badges */}
        <div className="pointer-events-none fixed left-6 top-20 z-20 hidden items-center gap-4 font-mono-code text-[10px] font-bold tracking-[0.22em] text-neutral-400 sm:left-12 md:flex">
          <span>UBISOFT</span>
          <span>·</span>
          <span>RO</span>
          <span>·</span>
          <span>POPCORN</span>
        </div>

        {/* Floating Zero-Gravity Panels */}
        <div
          className="relative h-full w-full max-w-7xl"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateY(${pointer.x * 6}deg) rotateX(${-pointer.y * 5}deg)`,
          }}
        >
          {FLOATING_PANELS.map((p, idx) => {
            const tx = -pointer.x * 38 * p.depth;
            const ty = -pointer.y * 28 * p.depth - scrollY * 0.14 * p.depth;
            const tz = p.depth * 40;
            const isSelected = selectedPanel === p.title;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPanel(p.title)}
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.w,
                  height: p.h,
                  backgroundColor: p.bg,
                  color: p.fg,
                  transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotate(${p.rot + pointer.x * 3}deg)`,
                  zIndex: Math.round(p.depth * 10) + (idx % 2),
                }}
                className={`group hidden md:block absolute overflow-hidden rounded-2xl border shadow-[0_24px_60px_rgba(0,0,0,0.16)] transition-shadow ${
                  isSelected ? 'border-red-500 ring-2 ring-red-500/40' : 'border-black/15 hover:shadow-2xl'
                }`}
              >
                {p.img && (
                  <img
                    src={p.img}
                    alt={p.title}
                    className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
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

          {/* Centered Levitating Subject — centered cleanly via transform only (avoid Tailwind v4 double-translate) */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 flex flex-col items-center"
            style={{
              transform: `translate3d(calc(-50% + ${pointer.x * 14}px), calc(-50% + ${pointer.y * 10 - scrollY * 0.06}px), 55px)`,
            }}
          >
            <div className="relative h-64 w-52 overflow-hidden rounded-[2.25rem] border border-black/10 bg-[#111111] shadow-[0_38px_80px_rgba(0,0,0,0.28)] sm:h-[340px] sm:w-[260px]">
              <img
                src="/assets/lando-front.jpg"
                alt="Levitating creative director portrait"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5 text-white">
                <span className="inline-block rounded-full bg-rose-600 px-2.5 py-0.5 font-mono-code text-[9px] font-bold tracking-wider">
                  ACTIVE FOCUS: {selectedPanel}
                </span>
                <div className="mt-1.5 text-lg font-bold tracking-tight">Creative Direction</div>
              </div>
            </div>
            {/* Hover Floor Shadow */}
            <div className="mt-6 h-4 w-44 rounded-full bg-black/15 blur-md" />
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
