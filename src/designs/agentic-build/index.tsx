import { useEffect, useState } from 'react';
import { Check, Play, RotateCcw, Send, Terminal } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface AgentCursor {
  id: string;
  label: string;
  task: string;
  color: string;
  waypoints: Array<[number, number]>;
}

const AGENT_CURSORS: AgentCursor[] = [
  {
    id: 'arch',
    label: 'ARCHITECT',
    task: 'frame:hero-masthead',
    color: '#ef4444',
    waypoints: [
      [12, 22],
      [28, 28],
      [22, 46],
      [16, 62],
    ],
  },
  {
    id: 'media',
    label: 'MEDIA-SCAN',
    task: 'scan:sahir-portrait',
    color: '#38bdf8',
    waypoints: [
      [78, 24],
      [42, 48],
      [40, 68],
      [62, 40],
    ],
  },
  {
    id: 'typo',
    label: 'TYPO-BOT',
    task: 'type:system-bio',
    color: '#a855f7',
    waypoints: [
      [34, 78],
      [24, 52],
      [36, 56],
      [46, 76],
    ],
  },
  {
    id: 'logs',
    label: 'EVENT-LOG',
    task: 'copy:project-cards',
    color: '#22c55e',
    waypoints: [
      [86, 78],
      [76, 44],
      [74, 62],
      [82, 74],
    ],
  },
];

const PROJECTS = [
  {
    num: '01',
    name: 'AutonomousCore',
    tag: 'PLANNING',
    desc: 'Local-first agentic workspace orchestration with sub-second model routing.',
    arch: `router.dispatch({ model: "fast-edge", budgetMs: 120, fallback: "local-onnx" });`,
  },
  {
    num: '02',
    name: 'SAI Labs Takeover',
    tag: 'EXECUTION',
    desc: 'Multi-agent runtime telemetry and deterministic workflow validation.',
    arch: `runtime.verifyGraph(dag, { deterministic: true, traceStream: "ws://telemetry" });`,
  },
  {
    num: '03',
    name: 'Sub-50ms Event Logs',
    tag: 'STREAMING',
    desc: 'Zero-allocation streaming trace visualizer for distributed tool graphs.',
    arch: `ringBuffer.appendBatch(events, { zeroCopy: true, flushIntervalMs: 16 });`,
  },
];

const BIO_TEXT =
  'Architecting 24/7 autonomous cognitive ecosystems, multi-agent pipelines, and real-time shader interfaces.';

function lerpPoint(waypoints: Array<[number, number]>, t: number): [number, number] {
  const scaled = t * (waypoints.length - 1);
  const idx = Math.min(Math.floor(scaled), waypoints.length - 2);
  const frac = scaled - idx;
  const [x0, y0] = waypoints[idx];
  const [x1, y1] = waypoints[idx + 1];
  return [x0 + (x1 - x0) * frac, y0 + (y1 - y0) * frac];
}

export default function AgenticBuild() {
  useLenis(true);
  const [progress, setProgress] = useState(0.2);
  const [autoBuild, setAutoBuild] = useState(true);
  const [activeArch, setActiveArch] = useState(0);
  const [msgSent, setMsgSent] = useState(false);

  useEffect(() => {
    if (!autoBuild) return;
    let rafId = 0;
    let lastEmit = 0;
    let cur = progress >= 1 ? 0 : progress;
    const step = (now: number) => {
      cur = Math.min(cur + 0.012, 1);
      if (now - lastEmit >= 40 || cur >= 1) {
        lastEmit = now;
        setProgress(cur);
        if (cur >= 1) {
          setAutoBuild(false);
          return;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoBuild]);

  const stage1 = Math.min(Math.max(progress / 0.28, 0), 1);
  const stage2 = Math.min(Math.max((progress - 0.22) / 0.36, 0), 1);
  const stage3 = Math.min(Math.max((progress - 0.48) / 0.42, 0), 1);

  const typedBioCount = Math.round(stage2 * BIO_TEXT.length);
  const leadCursor = lerpPoint(AGENT_CURSORS[0].waypoints, progress);
  const scanPct = Math.round(stage2 * 100);

  return (
    <div className="min-h-screen w-full bg-[#090a0f] text-[#f3f4f6] select-none">
      {/* Portfolio Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#090a0f]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-mono-code text-xs font-bold tracking-wider">SAHIR.DEV</span>
        </div>

        <nav className="hidden items-center gap-8 text-xs text-neutral-400 md:flex">
          <button type="button" onClick={() => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Assembly</button>
          <button type="button" onClick={() => document.getElementById('systems')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Systems</button>
          <button type="button" onClick={() => document.getElementById('signal')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Contact</button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setAutoBuild(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-mono-code text-[11px] text-white transition hover:bg-white/15"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Replay Swarm</span>
          </button>
        </div>
      </header>

      {/* SECTION 1: Swarm-Assembled Portfolio Hero */}
      <section id="hero" className="relative min-h-screen w-full overflow-hidden pt-20 pb-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        {progress < 0.98 && (
          <div className="pointer-events-none absolute inset-0 z-20 opacity-25">
            <div className="absolute inset-y-0 w-px bg-rose-400" style={{ left: `${leadCursor[0]}%` }} />
            <div className="absolute inset-x-0 h-px bg-rose-400" style={{ top: `${leadCursor[1]}%` }} />
          </div>
        )}

        <div className="relative mx-auto flex max-w-6xl flex-col justify-center px-6 pt-4 sm:px-10">
          <div className="mb-3 flex items-center gap-3 self-start rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono-code text-[10px] uppercase tracking-[0.2em] text-neutral-300">
              CURSOR SWARM · {Math.round(progress * 100)}% BUILT
            </span>
            {progress < 0.99 && !autoBuild && (
              <button
                type="button"
                onClick={() => setAutoBuild(true)}
                className="inline-flex items-center gap-1 font-mono-code text-[10px] text-rose-400 underline"
              >
                <Play className="h-2.5 w-2.5" /> Resume
              </button>
            )}
          </div>

          {/* Hero Masthead Frame */}
          <div
            className="relative border border-dashed p-5 transition-all duration-300 sm:p-7"
            style={{
              borderColor: stage1 > 0.1 ? 'rgba(239,68,68,0.7)' : 'rgba(255,255,255,0.08)',
              opacity: 0.25 + stage1 * 0.75,
            }}
          >
            <span className="absolute -left-1 -top-1 h-2 w-2 bg-rose-500" />
            <span className="absolute -right-1 -top-1 h-2 w-2 bg-rose-500" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-rose-500" />
            <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-rose-500" />

            <h1
              className="text-4xl font-bold tracking-tight text-rose-500 transition-all duration-300 sm:text-7xl"
              style={{
                opacity: stage1,
                transform: `translateY(${(1 - stage1) * 16}px)`,
              }}
            >
              PORTFOLIO
            </h1>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-12">
            {/* Identity & Scanned Portrait */}
            <div
              className="relative space-y-3.5 border border-dashed p-5 transition-all duration-300 md:col-span-5"
              style={{
                borderColor: stage2 > 0.1 ? 'rgba(56,189,248,0.55)' : 'rgba(255,255,255,0.08)',
                opacity: 0.25 + stage2 * 0.75,
              }}
            >
              <div className="flex items-center gap-3">
                <span className="rounded bg-white px-2.5 py-1 text-xs font-bold text-black">
                  Hello, I&apos;m SAHIR.
                </span>
                <span className="font-mono-code text-[10px] text-sky-400">SYSTEM ARCHITECT</span>
              </div>

              <p className="min-h-[3.2rem] text-xs leading-relaxed text-neutral-300">
                {BIO_TEXT.slice(0, typedBioCount)}
                {stage2 < 0.99 && (
                  <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-purple-400 align-middle" />
                )}
              </p>

              <div className="relative h-44 overflow-hidden rounded-lg border border-white/15 bg-neutral-950">
                <img
                  src="/assets/sahir-portrait.jpg"
                  alt="Sahir studio portrait"
                  className="h-full w-full object-cover object-top"
                  style={{ clipPath: `inset(0 0 ${100 - scanPct}% 0)` }}
                />
                {stage2 > 0.02 && stage2 < 0.98 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 h-0.5 bg-sky-400 shadow-[0_0_12px_#38bdf8]"
                    style={{ top: `${scanPct}%` }}
                  />
                )}
                <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 font-mono-code text-[9px] text-neutral-300">
                  PORTRAIT_SCAN // {scanPct}%
                </span>
              </div>

              <div
                className="grid grid-cols-3 gap-2 pt-1 transition-all duration-300"
                style={{ opacity: stage3, transform: `translateY(${(1 - stage3) * 10}px)` }}
              >
                {[
                  ['478ms', 'LATENCY'],
                  ['7+', 'LAYERS'],
                  ['380%', 'VELOCITY'],
                ].map(([val, lbl]) => (
                  <div key={lbl} className="rounded border border-white/10 bg-white/5 p-2.5">
                    <div className="text-sm font-bold text-white">{val}</div>
                    <div className="font-mono-code text-[9px] text-neutral-400">{lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Cards */}
            <div className="space-y-3 md:col-span-7">
              {PROJECTS.map((proj, idx) => {
                const cardReveal = Math.min(Math.max((stage3 - idx * 0.2) / 0.45, 0), 1);
                return (
                  <div
                    key={proj.num}
                    className="relative rounded-xl border border-white/15 bg-white/[0.03] p-5 transition-all duration-300"
                    style={{
                      opacity: 0.15 + cardReveal * 0.85,
                      transform: `translateX(${(1 - cardReveal) * 24}px)`,
                      borderStyle: cardReveal > 0.8 ? 'solid' : 'dashed',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code text-xs text-rose-400">{proj.num}</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono-code text-[10px] text-neutral-300">
                        {proj.tag}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{proj.name}</h3>
                    <p className="mt-1 text-xs text-neutral-400">{proj.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Agent Cursors Layer (scoping inside Hero section!) */}
        {progress < 0.99 && (
          <div className="pointer-events-none absolute inset-0 z-30">
            {AGENT_CURSORS.map((cursor) => {
              const [x, y] = lerpPoint(cursor.waypoints, progress);
              return (
                <div
                  key={cursor.id}
                  className="absolute transition-transform duration-75"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <svg width="18" height="20" viewBox="0 0 18 20" fill="none">
                    <path
                      d="M1 1L16 9L9 11L6 18L1 1Z"
                      fill={cursor.color}
                      stroke="#090a0f"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <div className="ml-3 -mt-1 flex items-center gap-1 whitespace-nowrap">
                    <span
                      className="inline-block rounded px-1.5 py-0.5 font-mono-code text-[9px] font-bold text-black shadow"
                      style={{ backgroundColor: cursor.color }}
                    >
                      {cursor.label}
                    </span>
                    <span className="hidden rounded bg-black/80 px-1.5 py-0.5 font-mono-code text-[9px] text-neutral-300 sm:inline-block">
                      {cursor.task}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: Interactive Systems Architecture Deep Dive */}
      <section id="systems" className="border-t border-white/10 bg-[#0d0f17] py-24 px-6 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-rose-400">
            SYSTEMS ARCHITECTURE
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Production Orchestration &amp; Runtime Primitives
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-2 lg:col-span-5">
              {PROJECTS.map((p, idx) => (
                <button
                  key={p.num}
                  type="button"
                  onClick={() => setActiveArch(idx)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    activeArch === idx
                      ? 'border-rose-500/60 bg-rose-500/10'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono-code text-[10px] text-rose-400">
                    {p.num} · {p.tag}
                  </div>
                  <div className="mt-1 text-base font-semibold">{p.name}</div>
                </button>
              ))}
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#07080d] p-7 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="inline-flex items-center gap-2 font-mono-code text-xs text-sky-400">
                  <Terminal className="h-3.5 w-3.5" />
                  {PROJECTS[activeArch].name}
                </span>
                <span className="font-mono-code text-[10px] text-emerald-400">VERIFIED BUILD</span>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-neutral-400">
                {PROJECTS[activeArch].desc}
              </p>
              <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-black/60 p-4 font-mono-code text-xs text-emerald-300">
                <code>{PROJECTS[activeArch].arch}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Contact Signal & Engineering Footer */}
      <section id="signal" className="border-t border-white/10 bg-[#090a0f] py-24 px-6 sm:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-white/15 bg-white/[0.02] p-8 sm:p-12">
            <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-emerald-400">
              OPEN FOR ADVISORY &amp; ARCHITECTURAL CONTRACTS
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Send a technical brief
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setMsgSent(true);
              }}
              className="mt-6 grid gap-4 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                placeholder="Your name / team"
                className="rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-xs text-white outline-none focus:border-rose-400"
              />
              <input
                type="email"
                required
                placeholder="email@company.com"
                className="rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-xs text-white outline-none focus:border-rose-400"
              />
              <textarea
                rows={3}
                required
                placeholder="Describe your architecture or creative engineering challenge..."
                className="rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-xs text-white outline-none focus:border-rose-400 sm:col-span-2"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-black transition hover:bg-neutral-200 sm:w-fit"
              >
                {msgSent ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Signal Dispatched</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Transmit Brief</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">SAHIR SYSTEM ARCHITECT © 2026</span>
            <span>San Francisco · Remote Worldwide · Template #10 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
