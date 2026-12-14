import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

const CLIENTS = ['Suno', 'Midjourney', 'The Athletic', 'Uber', 'Meta', 'Stripe'];

const OUTCOMES = [
  {
    partner: 'Suno Studio',
    impact: '40M+ Monthly Creators',
    summary: 'Complete generative audio workstation interface and real-time spatial waveform identity.',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    partner: 'Architectural Lab',
    impact: '3.2x Conversion Lift',
    summary: 'Flagship interactive storytelling and tactile 3D flagship commerce architecture.',
    img: '/assets/editorial-arch.jpg',
  },
];

export default function ClipPathReveal() {
  useLenis(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const lightStageRef = useRef<HTMLDivElement>(null);
  const leftSplitRef = useRef<HTMLDivElement>(null);
  const rightSplitRef = useRef<HTMLDivElement>(null);
  const maskWrapRef = useRef<HTMLDivElement>(null);
  const chromeImgRef = useRef<HTMLDivElement>(null);
  const revealOverlayRef = useRef<HTMLDivElement>(null);
  const [isDarkNav, setIsDarkNav] = useState(false);

  useEffect(() => {
    let darkNow = false;
    let pointerX = 0;
    let pointerY = 0;
    let eased = 0;

    const applyTransforms = () => {
      const insetTop = (1 - eased) * 18;
      const insetSide = (1 - eased) * 41.5;
      const radius = (1 - eased) * 16;
      const splitOffset = eased * 180;
      const lightOp = Math.max(0, 1 - eased * 1.35);
      const revealOp = Math.max(0, (eased - 0.35) / 0.65);

      if (maskWrapRef.current) {
        maskWrapRef.current.style.clipPath = `inset(${insetTop}% ${insetSide}% ${insetTop}% ${insetSide}% round ${radius}px)`;
      }
      if (lightStageRef.current) {
        lightStageRef.current.style.opacity = String(lightOp);
      }
      if (leftSplitRef.current) {
        leftSplitRef.current.style.transform = `translateX(${-splitOffset}px)`;
      }
      if (rightSplitRef.current) {
        rightSplitRef.current.style.transform = `translateX(${splitOffset}px)`;
      }
      if (chromeImgRef.current) {
        chromeImgRef.current.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(${1.3 - eased * 0.26})`;
      }
      if (revealOverlayRef.current) {
        revealOverlayRef.current.style.opacity = String(revealOp);
      }
    };

    const onScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxPx = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(-rect.top / maxPx, 0), 1);
      eased = p * p * (3 - 2 * p);
      applyTransforms();
      const nextDark = eased > 0.55;
      if (nextDark !== darkNow) {
        darkNow = nextDark;
        setIsDarkNav(nextDark);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 24;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 18;
      if (chromeImgRef.current) {
        chromeImgRef.current.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) scale(${1.3 - eased * 0.26})`;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const scrollToReveal = () => {
    const el = trackRef.current;
    if (!el) return;
    const targetY = el.offsetTop + el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full bg-[#080910] text-white">
      {/* Adaptive Product Design Agency Navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b px-6 py-3.5 backdrop-blur-xl transition-colors duration-300 sm:px-12 ${
          isDarkNav
            ? 'border-white/10 bg-[#080910]/75 text-white'
            : 'border-black/10 bg-[#f5f4f0]/80 text-[#111111]'
        }`}
      >
        <span className="text-sm font-bold tracking-tight">ATELIER VERA</span>
        <nav className="hidden items-center gap-8 text-xs font-medium opacity-75 md:flex">
          <button type="button" onClick={() => document.getElementById('aperture')?.scrollIntoView({ behavior: 'smooth' })} className="hover:opacity-100">Approach</button>
          <button type="button" onClick={() => document.getElementById('outcomes')?.scrollIntoView({ behavior: 'smooth' })} className="hover:opacity-100">Outcomes</button>
          <button type="button" onClick={() => document.getElementById('ventures')?.scrollIntoView({ behavior: 'smooth' })} className="hover:opacity-100">Ventures</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('ventures')?.scrollIntoView({ behavior: 'smooth' })}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            isDarkNav ? 'bg-white text-black' : 'bg-[#111111] text-white'
          }`}
        >
          Partner With Us
        </button>
      </header>

      {/* SECTION 1: Sticky Scroll-Driven Clip-Path Aperture Hero */}
      <section id="aperture" ref={trackRef} className="relative h-[220vh] w-full bg-[#f5f4f0] text-[#111111]">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* Swiss Editorial Light Stage */}
          <div
            ref={lightStageRef}
            className="pointer-events-none absolute inset-0 flex flex-col justify-between px-8 py-24 sm:px-14"
          >
            <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-[0.24em] text-neutral-400">
              <span>EST. 2006</span>
              <span>VANCOUVER · TOKYO</span>
              <span>11:36 EST</span>
            </div>

            <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between text-4xl font-semibold tracking-tight sm:text-7xl">
              <div ref={leftSplitRef} className="will-change-transform">
                <span>We</span>
              </div>
              <div
                ref={rightSplitRef}
                className="flex flex-col items-end gap-1 text-right will-change-transform"
              >
                <span>Make</span>
                <span className="font-serif-editorial italic font-normal">Interfaces</span>
              </div>
            </div>

            <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-[0.22em] text-neutral-500">
              <span>SCROLL TO EXPAND APERTURE</span>
              <button
                type="button"
                onClick={scrollToReveal}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-[11px] font-semibold text-white"
              >
                <Play className="h-3 w-3" />
                <span>Open Mask</span>
              </button>
            </div>
          </div>

          {/* Expanding Dark Chrome Viewport */}
          <div
            ref={maskWrapRef}
            className="absolute inset-0 bg-[#080910] text-white will-change-[clip-path]"
            style={{ clipPath: 'inset(18% 41.5% 18% 41.5% round 16px)' }}
          >
            <div
              ref={chromeImgRef}
              className="absolute inset-0 flex items-center justify-center transition-transform duration-150 ease-out will-change-transform"
              style={{ transform: 'scale(1.3)' }}
            >
              <img
                src="/assets/metalab-chrome.jpg"
                alt="Iridescent 3D liquid chrome star sculpture"
                className="h-full w-full object-cover opacity-95"
              />
            </div>

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, transparent 25%, rgba(8,9,16,0.75) 95%)',
              }}
            />

            <div
              ref={revealOverlayRef}
              className="relative z-10 flex h-full w-full flex-col justify-between px-6 py-24 sm:px-14"
              style={{ opacity: 0 }}
            >
              <div className="flex max-w-xs flex-col gap-2">
                <span className="mb-1 font-mono-code text-[10px] uppercase tracking-[0.24em] text-indigo-300/80">
                  Selected Partners
                </span>
                {CLIENTS.map((client) => (
                  <div
                    key={client}
                    className="w-fit rounded-lg border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition hover:bg-white hover:text-black"
                  >
                    {client}
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-center text-center">
                <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
                  We make{' '}
                  <span className="font-serif-editorial italic font-normal text-indigo-200">
                    interfaces
                  </span>
                </h2>
                <p className="mt-2.5 max-w-md text-xs text-neutral-300 sm:text-sm">
                  Partnering with category-defining founders from zero-to-one product launch to global scale.
                </p>
              </div>
              <div className="h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Client Outcomes */}
      <section id="outcomes" className="bg-[#080910] py-24 px-6 sm:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-indigo-300">
                PROVEN IMPACT
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                $4.2B+ in partner product value.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-neutral-400">
              We embed small senior teams directly alongside founders to craft products people love using daily.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {OUTCOMES.map((item) => (
              <div
                key={item.partner}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={item.img}
                    alt={item.partner}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs text-indigo-300">{item.impact}</span>
                    <ArrowUpRight className="h-4 w-4 text-neutral-400" />
                  </div>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">{item.partner}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-400">{item.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Venture Studio Model & Footer */}
      <section id="ventures" className="border-t border-white/10 bg-[#0b0c15] py-24 px-6 sm:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              ['01 · Zero to One', 'From positioning and identity to production React/WebGL launch in 10 weeks.'],
              ['02 · Design Systems', 'Tokenized multi-platform component libraries adopted across entire product orgs.'],
              ['03 · Spatial Flagships', 'Custom shader interactions and hardware-accelerated brand experiences.'],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="text-base font-semibold text-indigo-200">{title}</h3>
                <p className="mt-2.5 text-xs leading-relaxed text-neutral-400">{body}</p>
              </div>
            ))}
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">ATELIER VERA © 2026</span>
            <span>Vancouver · New York · Tokyo · Template #08 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
