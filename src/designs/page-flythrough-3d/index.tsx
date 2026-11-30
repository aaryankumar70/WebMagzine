import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface EditionSection {
  num: string;
  tag: string;
  title: string;
  desc: string;
  accent: string;
  cards: Array<{
    label: string;
    metric: string;
    detail: string;
    img?: string;
  }>;
}

const SECTIONS: EditionSection[] = [
  {
    num: '01',
    tag: 'FOUNDATION',
    title: 'Exponential',
    desc: 'High-density interface modules tilted along a single spatial axis with real DOM crispness.',
    accent: '#60a5fa',
    cards: [
      { label: 'HTML-in-Canvas', metric: '120 fps', detail: 'Zero-raster blur perspective compositing' },
      { label: 'Edge Telemetry', metric: '14 ms', detail: 'Global spatial sync across 310 PoPs' },
      { label: 'Visual Specimen', metric: '4K', detail: 'Hardware-accelerated surface texture', img: '/assets/editorial-arch.jpg' },
    ],
  },
  {
    num: '02',
    tag: 'COMMERCE AI',
    title: 'Agentic',
    desc: 'Autonomous storefront panels suspended above the horizon grid with multi-layer depth.',
    accent: '#38bdf8',
    cards: [
      { label: 'Catalog Routing', metric: '99.98%', detail: 'Real-time intent matching & checkout' },
      { label: 'Studio Hardware', metric: '3D Ready', detail: 'PBR product inspection pipeline', img: '/assets/editorial-object.jpg' },
      { label: 'Agent Dispatch', metric: '3.4x', detail: 'Parallel storefront task execution' },
    ],
  },
  {
    num: '03',
    tag: 'CO-PILOT',
    title: 'Sidekick',
    desc: 'Context-aware workspace surfaces sliding smoothly toward the viewer as scroll progresses.',
    accent: '#a78bfa',
    cards: [
      { label: 'Pulse Analytics', metric: '+42%', detail: 'Live merchant conversion uplift' },
      { label: 'Coastal Lookbook', metric: 'Editorial', detail: 'Dynamic color-keyed merchandising', img: '/assets/editorial-coastal.jpg' },
      { label: 'Instant Actions', metric: '< 80ms', detail: 'Inline theme & layout mutation' },
    ],
  },
  {
    num: '04',
    tag: 'PLATFORM',
    title: 'Global Mesh',
    desc: 'Every node connected across a deep cobalt-to-violet perspective plane.',
    accent: '#f472b6',
    cards: [
      { label: 'Compute Fabric', metric: 'WebGPU', detail: 'Next-gen shader dispatch pipeline' },
      { label: 'Iridescent Core', metric: 'Live GL', detail: 'Real-time studio reflections', img: '/assets/metalab-chrome.jpg' },
      { label: 'Release Velocity', metric: '150+', detail: 'Platform primitives shipped in Vol. 01' },
    ],
  },
];

export default function PageFlythrough3D() {
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [is3D, setIs3D] = useState(true);
  const [tiltDeg, setTiltDeg] = useState(56);
  const targetRef = useRef(0);
  const currentRef = useRef(0);

  // Subtle ambient 3D constellation mesh behind the tilted page
  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let rafId = 0;

    const nodes = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0003,
      vy: (Math.random() - 0.5) * 0.0003,
      r: 1 + Math.random() * 1.6,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        n.x = (n.x + n.vx + 1) % 1;
        n.y = (n.y + n.vy + 1) % 1;
      }

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = (nodes[i].x - nodes[j].x) * w;
          const dy = (nodes[i].y - nodes[j].y) * h;
          const d = Math.hypot(dx, dy);
          if (d < 160) {
            ctx.globalAlpha = (1 - d / 160) * 0.55;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x * w, nodes[i].y * h);
            ctx.lineTo(nodes[j].x * w, nodes[j].y * h);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 0.7;
      ctx.fillStyle = '#bfdbfe';
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x * w, n.y * h, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRef.current = Math.min(Math.max(targetRef.current + e.deltaY * 0.0007, 0), 1);
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - y;
      touchStartY = y;
      targetRef.current = Math.min(Math.max(targetRef.current + dy * 0.0018, 0), 1);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    const tick = () => {
      currentRef.current += (targetRef.current - currentRef.current) * 0.1;
      setScrollProgress(currentRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  const toggleMode = () => {
    const next = !is3D;
    setIs3D(next);
    const proxy = { deg: tiltDeg };
    gsap.to(proxy, {
      deg: next ? 56 : 0,
      duration: 0.75,
      ease: 'power3.inOut',
      onUpdate: () => setTiltDeg(Math.round(proxy.deg)),
    });
  };

  const travelY = -scrollProgress * 2280;

  return (
    <div
      className="relative h-full w-full overflow-hidden text-white select-none"
      style={{
        background:
          'linear-gradient(180deg, #040b2c 0%, #0d2b88 42%, #2e1d7a 76%, #4c1d95 100%)',
      }}
    >
      <canvas ref={starCanvasRef} className="pointer-events-none absolute inset-0" />

      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 sm:px-10">
        <div>
          <p className="font-mono-code text-[10px] uppercase tracking-[0.25em] text-blue-200/80">
            SHOPIFY EDITIONS // 3D FLYTHROUGH
          </p>
          <h1 className="mt-0.5 text-lg font-semibold tracking-tight sm:text-xl">
            Interactive Spatial Page Horizon
          </h1>
        </div>
        <div className="rounded-full border border-white/15 bg-black/30 px-3 py-1 font-mono-code text-[11px] text-blue-200 backdrop-blur-md">
          {Math.round(scrollProgress * 100)}% DEPTH
        </div>
      </div>

      {/* Perspective Corridor */}
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center"
        style={{ perspective: '940px', perspectiveOrigin: '50% 24%' }}
      >
        <div
          className="relative w-full max-w-4xl origin-center px-6"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateY(${is3D ? 110 : 60}px) rotateX(${tiltDeg}deg) translateY(${travelY}px)`,
          }}
        >
          {/* Glowing Architectural Grid Floor */}
          <div
            className="pointer-events-none absolute -inset-x-20 -top-24 bottom-[-2700px] rounded-3xl border border-white/15"
            style={{
              backgroundColor: 'rgba(10, 28, 94, 0.45)',
              backgroundImage:
                'linear-gradient(rgba(147,197,253,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(147,197,253,0.14) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
              transform: 'translateZ(-28px)',
            }}
          />

          <div className="relative space-y-56 py-16" style={{ transformStyle: 'preserve-3d' }}>
            {SECTIONS.map((sec) => (
              <section
                key={sec.num}
                className="relative rounded-3xl border border-white/20 bg-slate-950/55 p-7 backdrop-blur-xl shadow-[0_35px_95px_rgba(0,0,0,0.5)] sm:p-10"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[11px] tracking-[0.24em] text-blue-200">
                    {sec.num} · {sec.tag}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full shadow-[0_0_12px_currentColor]"
                    style={{ backgroundColor: sec.accent, color: sec.accent }}
                  />
                </div>

                <h2
                  className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl"
                  style={{ transform: 'translateZ(28px)' }}
                >
                  {sec.title}
                </h2>
                <p
                  className="mt-2.5 max-w-xl text-sm text-blue-100/85 sm:text-base"
                  style={{ transform: 'translateZ(18px)' }}
                >
                  {sec.desc}
                </p>

                {/* Elevated Bento Sub-Cards */}
                <div
                  className="mt-7 grid gap-4 sm:grid-cols-3"
                  style={{ transformStyle: 'preserve-3d', transform: 'translateZ(46px)' }}
                >
                  {sec.cards.map((card) => (
                    <div
                      key={card.label}
                      className="group overflow-hidden rounded-2xl border border-white/20 bg-slate-900/80 p-4 transition hover:border-white/50"
                    >
                      {card.img && (
                        <div className="mb-3 h-24 w-full overflow-hidden rounded-xl border border-white/10">
                          <img
                            src={card.img}
                            alt={card.label}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono-code text-[10px] uppercase tracking-wider text-blue-200/75">
                          {card.label}
                        </span>
                        <span
                          className="text-sm font-bold"
                          style={{ color: sec.accent }}
                        >
                          {card.metric}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300">{card.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="fixed bottom-16 right-6 z-30 flex items-center gap-2 rounded-2xl border border-white/15 bg-black/55 p-2 text-xs backdrop-blur-md">
        <button
          type="button"
          onClick={toggleMode}
          className="rounded-xl bg-white px-3 py-1.5 font-mono-code text-[11px] font-semibold text-black transition hover:bg-blue-100"
        >
          {is3D ? 'Flatten 2D' : 'Tilt 3D'}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={scrollProgress}
          onChange={(e) => {
            targetRef.current = parseFloat(e.target.value);
          }}
          className="w-24 accent-blue-400"
          aria-label="Flight depth"
        />
      </div>
    </div>
  );
}
