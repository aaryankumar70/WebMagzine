import { useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CylinderCarousel } from '../../components/CylinderCarousel';
import { useLenis } from '../../hooks/useLenis';
import type { DesignEntry } from '../../types/design';

const STUDIO_PROJECTS: DesignEntry[] = [
  {
    id: 'ghost-studio',
    issueNumber: '01',
    title: 'Ghost Systems',
    subtitle: 'Editorial product architecture & web motion',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: '2026',
    accentColor: '#111111',
    cardBg: '#111111',
    cardInk: '#ffffff',
    surfaceBg: 'light',
    previewMotif: 'cylinder-arc',
    tags: ['Brand', 'WebGL'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'graphify-studio',
    issueNumber: '02',
    title: 'Graphify Engine',
    subtitle: 'Interactive node telemetry & spatial workflows',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: '2026',
    accentColor: '#10b981',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'flythrough-grid',
    tags: ['Product', 'Spatial'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'parameter-studio',
    issueNumber: '03',
    title: 'Parameter',
    subtitle: '3D shaders & mathematical generative tools',
    category: 'Shaders & WebGL',
    inspiration: 'Oktave Studio',
    issue: '2026',
    accentColor: '#2563eb',
    cardBg: '#0b0f19',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'clip-mask',
    tags: ['WebGL', 'Math'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'beacon-studio',
    issueNumber: '04',
    title: 'Beacon Audio',
    subtitle: 'Spatial sound synthesis in the browser',
    category: 'Physics & Cursor',
    inspiration: 'Oktave Studio',
    issue: '2025',
    accentColor: '#ef4444',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'physics-crosses',
    tags: ['Audio', 'Hardware'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'wander-studio',
    issueNumber: '05',
    title: 'Wander Labs',
    subtitle: 'Story-driven travel editorial journeys',
    category: 'Scroll & Masks',
    inspiration: 'Oktave Studio',
    issue: '2025',
    accentColor: '#f59e0b',
    cardBg: '#0f1014',
    cardInk: '#ffffff',
    surfaceBg: 'dark',
    previewMotif: 'genie-cards',
    tags: ['Scroll', 'Editorial'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'fomo-studio',
    issueNumber: '06',
    title: 'Fomo Protocol',
    subtitle: 'Real-time kinetic typography & trading UI',
    category: 'Shaders & WebGL',
    inspiration: 'Oktave Studio',
    issue: '2025',
    accentColor: '#8b5cf6',
    cardBg: '#ffffff',
    cardInk: '#111111',
    surfaceBg: 'light',
    previewMotif: 'particle-bear',
    tags: ['Finance', '3D'],
    dependencies: [],
    interactionHint: '',
    loadComponent: async () => ({ default: () => null }),
    loadSources: async () => [],
  },
  {
    id: 'whop-studio',
    issueNumber: '07',
    title: 'Whop Commerce',
    subtitle: 'Creator commerce & interactive storefronts',
    category: '3D & Spatial',
    inspiration: 'Oktave Studio',
    issue: '2026',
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
    id: 'dool-studio',
    issueNumber: '08',
    title: 'Dool AI',
    subtitle: 'Agentic canvas interfaces & workflows',
    category: 'Scroll & Masks',
    inspiration: 'Oktave Studio',
    issue: '2026',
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

const LEDGER = [
  { year: '2026', name: 'Ghost Systems', scope: 'Brand Identity · WebGL Flagship', status: 'Shipped' },
  { year: '2026', name: 'Parameter Cloud', scope: 'Design System · React Three Fiber', status: 'Shipped' },
  { year: '2025', name: 'Beacon Acoustics', scope: '3D Product Configurator · Audio', status: 'Shipped' },
  { year: '2025', name: 'Wander Editorial', scope: 'Art Direction · Kinetic Motion', status: 'Archive' },
];

export default function CylinderCarouselDemo() {
  useLenis(true);
  const [selectedProject, setSelectedProject] = useState<DesignEntry | null>(null);

  return (
    <div className="min-h-screen w-full bg-[#f7f7f5] text-[#111111]">
      {/* Studio Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#f7f7f5]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <span className="text-sm font-bold tracking-tight">OKTAVE®</span>
        <nav className="hidden items-center gap-8 text-xs font-medium text-neutral-600 md:flex">
          <button type="button" onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Showcase</button>
          <button type="button" onClick={() => document.getElementById('ethos')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Practice</button>
          <button type="button" onClick={() => document.getElementById('ledger')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Experiments</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('ledger')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          Book Call
        </button>
      </header>

      {/* SECTION 1: Cylinder Carousel Studio Hero */}
      <section id="showcase" className="relative flex h-[92vh] w-full flex-col overflow-hidden pt-20">
        <div className="relative z-10 mt-2 flex flex-col items-center px-4 text-center">
          <span className="rounded-full border border-black/10 bg-white px-3 py-1 font-mono-code text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            Development · Design · 3D
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
            The design &amp; technology studio
          </h1>
          <p className="mt-1.5 font-mono-code text-[11px] text-neutral-500">
            Drag cylinder horizontally · Click any project to inspect
          </p>
        </div>

        <div className="relative flex-1 min-h-0">
          <CylinderCarousel
            items={STUDIO_PROJECTS}
            onSelect={(item) => setSelectedProject(item)}
            radius={6.1}
            tiltY={1.58}
            cardHeight={2.0}
            cardArc={0.44}
            autoDrift={0.1}
          />
        </div>

        {/* Partner Logo Strip */}
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-2 border-t border-black/10 px-6 py-4 text-xs font-semibold text-neutral-400">
          {['dool.', 'Beacon', 'Whop', 'General Compute', 'Wander', 'Fomo'].map((logo) => (
            <span key={logo} className="tracking-tight text-neutral-500">
              {logo}
            </span>
          ))}
        </div>
      </section>

      {/* SECTION 2: Studio Ethos */}
      <section id="ethos" className="border-t border-black/10 bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-400">
              STUDIO ETHOS
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              Software crafted with editorial soul.
            </h2>
          </div>
          <div className="space-y-5 text-sm leading-relaxed text-neutral-600 lg:col-span-7">
            <p>
              Oktave is an independent design and engineering studio partnering with ambitious founders to craft interactive web flagships, bespoke 3D product showcases, and cohesive design systems.
            </p>
            <p>
              Rather than assembling off-the-shelf templates, every engagement pairs custom shaders, physical motion choreography, and typographic precision under one roof.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: Experiments Ledger + Footer */}
      <section id="ledger" className="border-t border-black/10 bg-[#f7f7f5] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
            RELEASE LEDGER
          </p>
          <div className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {LEDGER.map((row) => (
              <div
                key={row.name}
                className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-6">
                  <span className="font-mono-code text-xs text-neutral-400">{row.year}</span>
                  <span className="text-lg font-semibold tracking-tight">{row.name}</span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-xs text-neutral-500">{row.scope}</span>
                  <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-semibold">
                    {row.status} <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-bold text-black">OKTAVE STUDIO © 2026</span>
            <span>Paris · Montreal · Template #09 in WebMagazine</span>
          </footer>
        </div>
      </section>

      {/* Selected Project Case Quick-View Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-7 text-[#111111] shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono-code text-xs text-neutral-400">
                  CASE #{selectedProject.issueNumber} · {selectedProject.issue}
                </span>
                <h3 className="mt-1 text-2xl font-bold tracking-tight">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-full border border-black/15 p-2 hover:bg-black hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-neutral-600">
              {selectedProject.subtitle}. Built with custom WebGL cylinder projection, smooth pointer inertia, and responsive studio art direction.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {selectedProject.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-black/10 bg-[#f7f7f5] px-3 py-1 font-mono-code text-xs"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
