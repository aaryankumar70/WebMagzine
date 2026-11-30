import { useState } from 'react';
import { CylinderCarousel } from '../../components/CylinderCarousel';
import type { DesignEntry } from '../../types/design';

const SAMPLE_SLIDES: DesignEntry[] = [
  {
    id: 'ghost-sample',
    issueNumber: '01',
    title: 'Ghost Systems',
    subtitle: 'Editorial product architecture & web motion',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#111111',
    cardBg: '#111111',
    cardInk: '#ffffff',
    surfaceBg: 'light',
    previewMotif: 'editorial-default',
    tags: ['Cylinder', 'Brand'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'graphify-sample',
    issueNumber: '02',
    title: 'Graphify Engine',
    subtitle: 'Interactive node telemetry & canvas layouts',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#10b981',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'flythrough-grid',
    tags: ['Spatial', 'UI'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'parameter-sample',
    issueNumber: '03',
    title: 'Parameter',
    subtitle: '3D shaders & mathematical generative tools',
    category: 'Shaders & WebGL',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#2563eb',
    cardBg: '#0b0f19',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'cylinder-arc',
    tags: ['WebGL', 'Math'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'beacon-sample',
    issueNumber: '04',
    title: 'Beacon Audio',
    subtitle: 'Spatial sound synthesis in the browser',
    category: 'Physics & Cursor',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#ef4444',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'physics-crosses',
    tags: ['Audio', 'Canvas'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'wander-sample',
    issueNumber: '05',
    title: 'Wander Labs',
    subtitle: 'Story-driven travel editorial journeys',
    category: 'Scroll & Masks',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#f59e0b',
    cardBg: '#0f1014',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'genie-cards',
    tags: ['Scroll', 'Motion'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'fomo-sample',
    issueNumber: '06',
    title: 'Fomo Protocol',
    subtitle: 'Real-time kinetic typography & trading UI',
    category: 'Shaders & WebGL',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#8b5cf6',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'clip-mask',
    tags: ['Type', '3D'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'whop-sample',
    issueNumber: '07',
    title: 'Whop Studio',
    subtitle: 'Creator commerce & interactive storefronts',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#f97316',
    cardBg: '#121318',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'hyperspace-rings',
    tags: ['Store', '3D'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'dool-sample',
    issueNumber: '08',
    title: 'Dool AI',
    subtitle: 'Agentic canvas interfaces & workflows',
    category: 'Scroll & Masks',
    inspiration: 'Oktave Studio',
    issue: 'Vol. 01',
    accentColor: '#06b6d4',
    cardBg: '#0b0c10',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'agentic-cursors',
    tags: ['Agents', 'UI'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
];

export default function CylinderCarouselDemo() {
  const [radius, setRadius] = useState(5.6);
  const [tiltY, setTiltY] = useState(1.65);
  const [cardArc, setCardArc] = useState(0.46);
  const [autoDrift, setAutoDrift] = useState(0.14);
  const [lastClicked, setLastClicked] = useState<string>('None yet — click any curved card');

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#f7f7f5] text-[#111111]">
      <div className="pointer-events-none relative z-10 mt-16 flex flex-col items-center px-4 text-center">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-neutral-500">
          Oktave Studio // Standalone Component Sandbox
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          The design &amp; technology cylinder
        </h1>
        <p className="mt-1 font-mono-code text-xs text-neutral-600">
          Selected card: <span className="font-semibold text-black">{lastClicked}</span>
        </p>
      </div>

      <div className="relative flex-1 min-h-0">
        <CylinderCarousel
          items={SAMPLE_SLIDES}
          onSelect={(item) => setLastClicked(`#${item.issueNumber} ${item.title}`)}
          radius={radius}
          tiltY={tiltY}
          cardArc={cardArc}
          autoDrift={autoDrift}
        />
      </div>

      {/* Live Parameter Tuning Panel */}
      <div className="fixed bottom-16 right-6 z-30 flex flex-col gap-2 rounded-2xl border border-black/15 bg-white/90 p-3.5 text-xs shadow-md backdrop-blur-md">
        <label className="flex items-center justify-between gap-3 font-mono-code text-[11px]">
          <span>Radius ({radius.toFixed(1)})</span>
          <input
            type="range"
            min="3.8"
            max="8.0"
            step="0.2"
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
            className="w-24 accent-black"
          />
        </label>
        <label className="flex items-center justify-between gap-3 font-mono-code text-[11px]">
          <span>Tilt ({tiltY.toFixed(2)})</span>
          <input
            type="range"
            min="-2.0"
            max="2.6"
            step="0.1"
            value={tiltY}
            onChange={(e) => setTiltY(parseFloat(e.target.value))}
            className="w-24 accent-black"
          />
        </label>
        <label className="flex items-center justify-between gap-3 font-mono-code text-[11px]">
          <span>Curve ({cardArc.toFixed(2)})</span>
          <input
            type="range"
            min="0.28"
            max="0.62"
            step="0.02"
            value={cardArc}
            onChange={(e) => setCardArc(parseFloat(e.target.value))}
            className="w-24 accent-black"
          />
        </label>
        <label className="flex items-center justify-between gap-3 font-mono-code text-[11px]">
          <span>Auto Spin</span>
          <input
            type="range"
            min="0"
            max="0.5"
            step="0.02"
            value={autoDrift}
            onChange={(e) => setAutoDrift(parseFloat(e.target.value))}
            className="w-24 accent-black"
          />
        </label>
      </div>
    </div>
  );
}
