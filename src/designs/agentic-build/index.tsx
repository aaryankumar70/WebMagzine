import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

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
  },
  {
    num: '02',
    name: 'SAI Labs Takeover',
    tag: 'EXECUTION',
    desc: 'Multi-agent runtime telemetry and deterministic workflow validation.',
  },
  {
    num: '03',
    name: 'Sub-50ms Event Logs',
    tag: 'STREAMING',
    desc: 'Zero-allocation streaming trace visualizer for distributed tool graphs.',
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
  const [progress, setProgress] = useState(0.24);
  const [autoBuild, setAutoBuild] = useState(true);
  const targetRef = useRef(0.24);
  const currentRef = useRef(0.24);

  useEffect(() => {
    let rafId = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setAutoBuild(false);
      targetRef.current = Math.min(Math.max(targetRef.current + e.deltaY * 0.001, 0), 1);
    };

    window.addEventListener('wheel', onWheel, { passive: false });

    const tick = () => {
      currentRef.current += (targetRef.current - currentRef.current) * 0.1;
      setProgress(currentRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  useEffect(() => {
    if (!autoBuild) return;
    let rafId = 0;
    const step = () => {
      targetRef.current = Math.min(targetRef.current + 0.0055, 1);
      if (targetRef.current >= 1) {
        setAutoBuild(false);
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoBuild]);

  const stage1 = Math.min(Math.max(progress / 0.28, 0), 1); // Hero frame + title
  const stage2 = Math.min(Math.max((progress - 0.22) / 0.36, 0), 1); // Typing bio + portrait scan
  const stage3 = Math.min(Math.max((progress - 0.48) / 0.42, 0), 1); // Project cards & telemetry

  const typedBioCount = Math.round(stage2 * BIO_TEXT.length);
  const leadCursor = lerpPoint(AGENT_CURSORS[0].waypoints, progress);
  const scanPct = Math.round(stage2 * 100);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090a0f] text-[#f3f4f6] select-none">
      {/* Blueprint CAD Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      {/* Full-viewport Crosshair Guides anchored to Lead Cursor */}
      {progress < 0.98 && (
        <div className="pointer-events-none fixed inset-0 z-20 opacity-25">
          <div
            className="absolute inset-y-0 w-px bg-rose-400"
            style={{ left: `${leadCursor[0]}%` }}
          />
          <div
            className="absolute inset-x-0 h-px bg-rose-400"
            style={{ top: `${leadCursor[1]}%` }}
          />
        </div>
      )}

      {/* Main Portfolio Canvas */}
      <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-6 py-16 sm:px-10">
        {/* Inline Build Progress Pill */}
        <div className="mb-3 flex items-center gap-2.5 self-start rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="font-mono-code text-[10px] uppercase tracking-[0.2em] text-neutral-300">
            CURSOR SWARM · {Math.round(progress * 100)}% BUILT
          </span>
        </div>

        {/* Hero Masthead Marquee Frame */}
        <div
          className="relative border border-dashed transition-all duration-300 p-4 sm:p-6"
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
            className="text-4xl font-bold tracking-tight text-rose-500 sm:text-7xl transition-all duration-300"
            style={{
              opacity: stage1,
              transform: `translateY(${(1 - stage1) * 16}px)`,
            }}
          >
            PORTFOLIO
          </h1>
        </div>

        {/* Lower Split Columns */}
        <div className="mt-5 grid gap-5 md:grid-cols-12">
          {/* Left Identity, Typing Bio & Scanned Portrait */}
          <div
            className="relative space-y-3.5 border border-dashed p-5 md:col-span-5 transition-all duration-300"
            style={{
              borderColor: stage2 > 0.1 ? 'rgba(56,189,248,0.55)' : 'rgba(255,255,255,0.08)',
              opacity: 0.25 + stage2 * 0.75,
            }}
          >
            <div className="flex items-center gap-3">
              <span className="rounded bg-white px-2.5 py-1 text-xs font-bold text-black">
                Hello, I&apos;m SAHIR.
              </span>
              <span className="font-mono-code text-[10px] text-sky-400">
                SYSTEM ARCHITECT
              </span>
            </div>

            {/* Live Typing Text + Blinking Caret */}
            <p className="min-h-[3.2rem] text-xs leading-relaxed text-neutral-300">
              {BIO_TEXT.slice(0, typedBioCount)}
              {stage2 < 0.99 && (
                <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-purple-400 align-middle" />
              )}
            </p>

            {/* Real Editorial Portrait Revealed by Cyan Scan-Wipe */}
            <div className="relative h-40 overflow-hidden rounded-lg border border-white/15 bg-neutral-950">
              <img
                src="/assets/sahir-portrait.jpg"
                alt="Sahir studio portrait"
                className="h-full w-full object-cover object-top"
                style={{
                  clipPath: `inset(0 0 ${100 - scanPct}% 0)`,
                }}
              />
              {stage2 > 0.02 && stage2 < 0.98 && (
                <div
                  className="pointer-events-none absolute inset-x-0 h-0.5 bg-sky-400 shadow-[0_0_12px_#38bdf8]"
                  style={{ top: `${scanPct}%` }}
                />
              )}
              <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono-code text-[9px] text-neutral-300">
                PORTRAIT_SCAN // {scanPct}%
              </span>
            </div>

            {/* Metrics */}
            <div
              className="grid grid-cols-3 gap-2 pt-1 transition-all duration-300"
              style={{
                opacity: stage3,
                transform: `translateY(${(1 - stage3) * 10}px)`,
              }}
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

          {/* Right Case Study Modules */}
          <div className="space-y-3 md:col-span-7">
            {PROJECTS.map((proj, idx) => {
              const cardReveal = Math.min(Math.max((stage3 - idx * 0.2) / 0.45, 0), 1);
              return (
                <div
                  key={proj.num}
                  className="relative rounded-xl border border-white/15 bg-white/[0.03] p-4 transition-all duration-300"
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
                  <h3 className="mt-1.5 text-base font-semibold tracking-tight">{proj.name}</h3>
                  <p className="mt-1 text-xs text-neutral-400">{proj.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Swarm of Agent Cursors */}
      <div className="pointer-events-none fixed inset-0 z-30">
        {AGENT_CURSORS.map((cursor) => {
          const [x, y] = lerpPoint(cursor.waypoints, progress);
          return (
            <div
              key={cursor.id}
              className="absolute transition-transform duration-75"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                opacity: progress > 0.98 ? 0.35 : 1,
              }}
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
                {progress < 0.96 && (
                  <span className="hidden rounded bg-black/80 px-1.5 py-0.5 font-mono-code text-[9px] text-neutral-300 sm:inline-block">
                    {cursor.task}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="fixed bottom-16 right-6 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-black/70 p-1.5 backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            if (targetRef.current >= 0.95) targetRef.current = 0;
            setAutoBuild(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
        >
          <Play className="h-3 w-3" />
          <span>Auto Assemble</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setAutoBuild(false);
            targetRef.current = 0;
          }}
          aria-label="Reset assembly"
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-300 transition hover:bg-white/15"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
