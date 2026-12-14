import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, ArrowRight, Terminal } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

const SECTIONS = [
  {
    num: '01',
    tag: 'FOUNDATION',
    title: 'Exponential',
    desc: 'High-density interface modules tilted along a single spatial axis with native DOM crispness.',
    accent: '#60a5fa',
    cards: [
      { label: 'HTML-in-Canvas', metric: '120 fps', detail: 'Zero-raster blur perspective compositing' },
      { label: 'Edge Telemetry', metric: '14 ms', detail: 'Global spatial sync across 310 PoPs' },
      { label: 'Spatial Gallery', metric: '4K Ready', detail: 'Hardware-accelerated surface texture', img: '/assets/editorial-arch.jpg' },
    ],
  },
  {
    num: '02',
    tag: 'COMMERCE AI',
    title: 'Agentic',
    desc: 'Autonomous storefront panels suspended above the horizon grid with multi-layer depth parallax.',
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
];

const API_TABS = [
  {
    id: 'mcp',
    label: 'Storefront MCP',
    code: `import { createSpatialGraph } from '@nova-os/sdk';

const storefront = await createSpatialGraph({
  region: 'global-edge',
  agenticCheckout: true,
  canvasHydration: 'zero-copy',
});`,
  },
  {
    id: 'edge',
    label: 'Edge Checkout',
    code: `export async function authorizeSession(cartId: string) {
  return nova.checkout.commit(cartId, {
    latencyBudgetMs: 18,
    settlement: 'instant',
  });
}`,
  },
  {
    id: 'gpu',
    label: 'WebGPU Surface',
    code: `<SpatialStage tilt={54} depthFog="cobalt">
  <EditionModule id="sidekick" elevateZ={48} />
</SpatialStage>`,
  },
];

const PLANS = [
  {
    name: 'Starter',
    monthly: '$49',
    annual: '$39',
    desc: 'For emerging brands launching spatial storefronts.',
    perks: ['Up to 100k edge requests/mo', 'Spatial checkout kit', '2 team seats'],
  },
  {
    name: 'Scale',
    monthly: '$199',
    annual: '$159',
    featured: true,
    desc: 'For high-volume teams shipping custom AI commerce.',
    perks: ['Unlimited edge PoPs', 'Sidekick Agentic MCP', 'WebGPU canvas pipeline', 'Priority SLA'],
  },
  {
    name: 'Enterprise',
    monthly: 'Custom',
    annual: 'Custom',
    desc: 'Dedicated multi-region compute & bespoke architecture.',
    perks: ['Dedicated clusters', '99.995% uptime SLA', 'Solutions engineering'],
  },
];

export default function PageFlythrough3D() {
  useLenis(true);
  const corridorRef = useRef<HTMLDivElement>(null);
  const corridorPlaneRef = useRef<HTMLDivElement>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const tiltRef = useRef(54);
  const travelRef = useRef(0);
  const [is3D, setIs3D] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [annual, setAnnual] = useState(true);

  // Ambient constellation canvas (paused when offscreen for locked 60fps scroll)
  useEffect(() => {
    const canvas = starCanvasRef.current;
    const corridorEl = corridorRef.current;
    if (!canvas || !corridorEl) return;
    const ctx = canvas.getContext('2d')!;
    let rafId = 0;
    let inView = true;

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(corridorEl);

    const nodes = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00025,
      vy: (Math.random() - 0.5) * 0.00025,
      r: 1 + Math.random() * 1.4,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      if (!inView || document.hidden) return;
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
          const d = Math.hypot((nodes[i].x - nodes[j].x) * w, (nodes[i].y - nodes[j].y) * h);
          if (d < 155) {
            ctx.globalAlpha = (1 - d / 155) * 0.55;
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
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const syncCorridorTransform = (is3dNow: boolean) => {
    if (!corridorPlaneRef.current) return;
    corridorPlaneRef.current.style.transform = `translateY(${is3dNow ? 40 : 10}px) rotateX(${tiltRef.current}deg) translateY(${travelRef.current}px)`;
  };

  // Native DOM-ref scroll-driven 3D corridor flight (zero React re-renders!)
  useEffect(() => {
    const onScroll = () => {
      const el = corridorRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(el.offsetHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(-rect.top / maxScroll, 0), 1);
      travelRef.current = -p * 1650;
      syncCorridorTransform(tiltRef.current > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleMode = () => {
    const next = !is3D;
    setIs3D(next);
    const proxy = { deg: tiltRef.current };
    gsap.to(proxy, {
      deg: next ? 54 : 0,
      duration: 0.75,
      ease: 'power3.inOut',
      onUpdate: () => {
        tiltRef.current = proxy.deg;
        syncCorridorTransform(next);
      },
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#05081a] text-white">
      {/* SaaS Platform Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#05081a]/75 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-400 shadow-[0_0_12px_#60a5fa]" />
          <span className="text-sm font-bold tracking-tight">NOVA OS</span>
          <span className="hidden rounded-full border border-blue-400/30 bg-blue-500/10 px-2.5 py-0.5 font-mono-code text-[10px] text-blue-300 sm:inline">
            EDITIONS &apos;26
          </span>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium text-blue-100/75 md:flex">
          <button type="button" onClick={() => document.getElementById('corridor')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">3D Editions</button>
          <button type="button" onClick={() => document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Developer SDK</button>
          <button type="button" onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Pricing</button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-mono-code text-[11px] text-blue-100 transition hover:bg-white/20"
          >
            {is3D ? 'Flatten 2D' : 'Tilt 3D'}
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
            className="hidden rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#05081a] transition hover:bg-blue-100 sm:inline-flex"
          >
            Start Free
          </button>
        </div>
      </header>

      {/* SECTION 1: Sticky Scroll-Driven 3D Page Flythrough Corridor */}
      <section
        id="corridor"
        ref={corridorRef}
        className="relative h-[260vh] w-full"
        style={{
          background:
            'linear-gradient(180deg, #040b2c 0%, #0d2b88 42%, #2e1d7a 76%, #05081a 100%)',
        }}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <canvas ref={starCanvasRef} className="pointer-events-none absolute inset-0" />

          {/* Hero Masthead Banner */}
          <div className="pointer-events-none relative z-20 mx-auto max-w-5xl px-6 pt-24 text-center">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-blue-200/80">
              COMMERCE OPERATING SYSTEM · WINTER &apos;26
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              Built for exponential scale.
            </h1>
          </div>

          <div
            className="relative flex h-full w-full items-start justify-center pt-6"
            style={{ perspective: '940px', perspectiveOrigin: '50% 24%' }}
          >
            <div
              ref={corridorPlaneRef}
              className="relative w-full max-w-4xl origin-center px-6 will-change-transform"
              style={{
                transformStyle: 'preserve-3d',
                transform: `translateY(${is3D ? 40 : 10}px) rotateX(54deg) translateY(0px)`,
              }}
            >
              <div
                className="pointer-events-none absolute -inset-x-20 -top-16 bottom-[-2200px] rounded-3xl border border-white/15"
                style={{
                  backgroundColor: 'rgba(10, 28, 94, 0.45)',
                  backgroundImage:
                    'linear-gradient(rgba(147,197,253,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(147,197,253,0.14) 1px, transparent 1px)',
                  backgroundSize: '72px 72px',
                  transform: 'translateZ(-28px)',
                }}
              />

              <div className="relative space-y-44 py-8" style={{ transformStyle: 'preserve-3d' }}>
                {SECTIONS.map((sec) => (
                  <div
                    key={sec.num}
                    className="relative rounded-3xl border border-white/20 bg-[#060d28]/90 p-7 shadow-[0_35px_95px_rgba(0,0,0,0.5)] sm:p-10"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code text-[11px] tracking-[0.24em] text-blue-200">
                        {sec.num} · {sec.tag}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: sec.accent }}
                      />
                    </div>

                    <h2
                      className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl"
                      style={{ transform: 'translateZ(28px)' }}
                    >
                      {sec.title}
                    </h2>
                    <p
                      className="mt-2 max-w-xl text-sm text-blue-100/85"
                      style={{ transform: 'translateZ(18px)' }}
                    >
                      {sec.desc}
                    </p>

                    <div
                      className="mt-7 grid gap-4 sm:grid-cols-3"
                      style={{ transformStyle: 'preserve-3d', transform: 'translateZ(46px)' }}
                    >
                      {sec.cards.map((card) => (
                        <div
                          key={card.label}
                          className="overflow-hidden rounded-2xl border border-white/20 bg-slate-900/85 p-4"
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
                            <span className="text-sm font-bold" style={{ color: sec.accent }}>
                              {card.metric}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-300">{card.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Interactive Developer Architecture */}
      <section id="architecture" className="bg-[#070b22] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-blue-400">
                DEVELOPER INFRASTRUCTURE
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Ship spatial apps in minutes.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Zero hydration penalty. Compose DOM components, WebGPU canvases, and autonomous checkout graphs inside one unified SDK.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                {API_TABS.map((tab, idx) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                      activeTab === idx
                        ? 'border-blue-400/50 bg-blue-500/15 text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/15 bg-[#040614] p-6 shadow-2xl lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono-code text-xs text-blue-300">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>{API_TABS[activeTab].label}</span>
                </div>
                <span className="font-mono-code text-[10px] text-emerald-400">EDGE READY · 11ms</span>
              </div>
              <pre className="mt-5 overflow-x-auto font-mono-code text-xs leading-relaxed text-blue-100">
                <code>{API_TABS[activeTab].code}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SaaS Pricing + Footer */}
      <section id="pricing" className="border-t border-white/10 bg-[#05081a] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Predictable scale pricing
            </h2>
            <div className="mt-5 flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  !annual ? 'bg-white text-black' : 'text-slate-300'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  annual ? 'bg-white text-black' : 'text-slate-300'
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-3xl border p-8 ${
                  plan.featured
                    ? 'border-blue-400/60 bg-blue-950/35 shadow-[0_0_60px_rgba(59,130,246,0.18)]'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div>
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <p className="mt-1.5 text-xs text-slate-400">{plan.desc}</p>
                  <div className="mt-6 text-4xl font-bold tracking-tight">
                    {annual ? plan.annual : plan.monthly}
                    {plan.monthly !== 'Custom' && (
                      <span className="text-sm font-normal text-slate-400"> /mo</span>
                    )}
                  </div>
                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2.5 text-xs text-slate-200">
                        <Check className="h-3.5 w-3.5 text-blue-400" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  className={`mt-8 w-full rounded-full py-3 text-xs font-semibold transition ${
                    plan.featured
                      ? 'bg-white text-black hover:bg-blue-100'
                      : 'border border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  {plan.monthly === 'Custom' ? 'Contact Sales' : 'Launch Workspace'}
                </button>
              </div>
            ))}
          </div>

          <footer className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">NOVA OS COMMERCE © 2026</span>
            <span>San Francisco · Ottawa · Tokyo · Template #02 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
