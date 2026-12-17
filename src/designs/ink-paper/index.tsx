import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Layers, Sparkles } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface PaperStock {
  id: string;
  code: string;
  name: string;
  origin: string;
  group: 'COTTON' | 'INK & PULP';
  weight: string;
  price: number;
  swatch: string;
  fleckColor: string;
  finish: string;
  ph: string;
  tagline: string;
  body: string;
}

const PAPER_STOCKS: PaperStock[] = [
  {
    id: 'cotton-deckle',
    code: 'SPEC № 01',
    name: 'Amalfi Deckle Cotton',
    origin: 'Amalfi Vatworks, Campania',
    group: 'COTTON',
    weight: '300 gsm',
    price: 54,
    swatch: '#f6efe0',
    fleckColor: '#c3ae87',
    finish: 'Cold-Pressed Tooth',
    ph: 'Acid-Free 7.2',
    tagline: 'Four-side feather deckle edge & deep cotton grain',
    body: 'Cylinder-mould pure cotton linter sheet dried between wool felts for organic surface tooth, sharp fold memory, and clean dry-ink absorption.',
  },
  {
    id: 'parchment-vellum',
    code: 'SPEC № 02',
    name: 'Translucent Rag Parchment',
    origin: 'Vosges Studio Mill',
    group: 'COTTON',
    weight: '140 gsm',
    price: 68,
    swatch: '#ead6b3',
    fleckColor: '#a38252',
    finish: 'Pumice Matte Patina',
    ph: 'Buffered Archival',
    tagline: 'Warm honey parchment skin with delicate marbling',
    body: 'Finely burnished parchment sheet yielding subtle amber luminosity toward its torn edges, suited to stacked editorial overlays and broadsheets.',
  },
  {
    id: 'carbon-ink-stock',
    code: 'SPEC № 03',
    name: 'Soot Ink Print Board',
    origin: 'Kyoto · Nara Foundry',
    group: 'INK & PULP',
    weight: '340 gsm',
    price: 46,
    swatch: '#231e19',
    fleckColor: '#5c5247',
    finish: 'Raw Matte Carbon',
    ph: 'Lampblack Tinted',
    tagline: 'Pigment-dyed heavy sheet with raw slate tooth',
    body: 'Dense pulp-dyed charcoal paper milled with pine soot pigment for stark mineral blackness, tactile contrast, and clean blind debossing.',
  },
  {
    id: 'crumb-oat-board',
    code: 'SPEC № 04',
    name: 'Crumb Oat Offcut Board',
    origin: 'Montreal Bindery',
    group: 'INK & PULP',
    weight: '380 gsm',
    price: 58,
    swatch: '#e1d1b2',
    fleckColor: '#8d7552',
    finish: 'Embedded Crumb Grain',
    ph: 'Recycled Bast 100%',
    tagline: 'Pressed trimmings retaining visible paper crumbs & fibers',
    body: 'Uncoated archival studio offcut board compounded from torn workshop trimmings, oat husk speckles, and natural deckle shavings.',
  },
];

const HERO_DECK_SHEETS = [
  {
    id: 'sheet-01',
    code: 'SHEET 01 // RAG 300',
    title: 'Cold-Pressed Cotton Stock',
    origin: 'Amalfi Vatworks · Mold-Made',
    bg: '#f7f1e3',
    grainOpacity: 0.45,
    tapeTone: 'rgba(214, 194, 152, 0.8)',
    specA: '300 gsm',
    specB: 'Four-Edge Tear',
    excerpt: 'Crisp fibrous tooth pressed between woven wool blankets for zero glare and matte charcoal ink clarity.',
    inkBrushColor: '#1b1612',
  },
  {
    id: 'sheet-02',
    code: 'SHEET 02 // PARCHMENT',
    title: 'Burnished Honey Vellum',
    origin: 'Vosges Paper Mill · Aged Vat',
    bg: '#ecdbb9',
    grainOpacity: 0.65,
    tapeTone: 'rgba(196, 166, 114, 0.82)',
    specA: '140 gsm',
    specB: 'Semi-Translucent',
    excerpt: 'Sun-warmed parchment with delicate dappled mineral clouds and light-catching torn cotton edges.',
    inkBrushColor: '#8d261a',
  },
  {
    id: 'sheet-03',
    code: 'SHEET 03 // CRUMB PULP',
    title: 'Trimmed Mill Offcut Board',
    origin: 'Montreal Bindery · Studio',
    bg: '#e2d2b3',
    grainOpacity: 0.55,
    tapeTone: 'rgba(182, 154, 106, 0.78)',
    specA: '380 gsm',
    specB: 'Flecked Inclusions',
    excerpt: 'Raw heavyweight backing board layered with genuine torn trim crumbs, coarse pulp strands, and blind score lines.',
    inkBrushColor: '#1b1612',
  },
];

const EDITIONS = [
  { id: 'swatch-pack', label: 'Deckle Parchment Swatch Pack', spec: '18 cut & torn cotton sheets', price: '$54' },
  { id: 'crumb-box', label: 'Offcut & Crumb Archive Box', spec: 'Heavy board + loose fiber samples', price: '$98' },
  { id: 'press-folio', label: 'Custom Broadsheet Mill Run', spec: '50 scored & deckled broadsheets', price: '$320' },
];

interface PaperCrumb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  scale: number;
  fill: string;
  edge: string;
  points: Array<[number, number]>;
}

interface TornScrapSprite {
  canvas: HTMLCanvasElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
}

function buildFibrousCrumbPolygon(isSliver: boolean): Array<[number, number]> {
  if (isSliver) {
    return [
      [-11, -1.8],
      [-4, -3.2],
      [3, -2.1],
      [10, -0.6],
      [8, 2.4],
      [1, 3.1],
      [-7, 2.2],
      [-10, 0.5],
    ];
  }
  // High-vertex jittered organic fiber outline instead of faceted low-poly hexagons
  const verts = 10;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < verts; i++) {
    const a = (i / verts) * Math.PI * 2;
    const wobble = i % 2 === 0 ? 1.08 : 0.72;
    const r = (3.4 + Math.random() * 3.8) * wobble;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function createScrapOffscreen(code: string, title: string, accentRed: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 166;
  c.height = 122;
  const ctx = c.getContext('2d')!;

  ctx.save();
  // Fractal-like irregular torn paper border
  ctx.beginPath();
  ctx.moveTo(14, 14);
  for (let x = 20; x <= 152; x += 6) {
    const n = Math.sin(x * 0.7) * 2.2 + Math.cos(x * 1.9) * 1.3;
    ctx.lineTo(x, 12 + n);
  }
  for (let y = 18; y <= 106; y += 6) {
    const n = Math.cos(y * 0.8) * 2.4 + Math.sin(y * 1.7) * 1.4;
    ctx.lineTo(152 + n, y);
  }
  for (let x = 146; x >= 14; x -= 6) {
    const n = Math.cos(x * 0.6) * 2.8 + Math.sin(x * 2.1) * 1.2;
    ctx.lineTo(x, 108 + n);
  }
  for (let y = 102; y >= 14; y -= 6) {
    const n = Math.sin(y * 0.9) * 2.4 + Math.cos(y * 1.8) * 1.2;
    ctx.lineTo(13 + n, y);
  }
  ctx.closePath();

  // Inner cotton edge pulp rim + warm aged sheet surface
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#fbf6eb';
  ctx.stroke();

  const grad = ctx.createRadialGradient(82, 60, 12, 82, 60, 86);
  grad.addColorStop(0, '#f7f0e1');
  grad.addColorStop(1, '#dfd0b3');
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle folded paper crease across corner
  ctx.strokeStyle = 'rgba(110, 82, 46, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(22, 92);
  ctx.lineTo(140, 28);
  ctx.stroke();

  // Washi tape tab at top center
  ctx.fillStyle = 'rgba(214, 192, 146, 0.72)';
  ctx.fillRect(58, 4, 48, 13);

  // Clean printed ink typography & dry-brush mark
  ctx.fillStyle = accentRed ? '#8d261a' : '#2a2016';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(code, 24, 42);

  ctx.fillStyle = '#1d1610';
  ctx.font = 'italic 23px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 24, 70);

  // Small dry-ink brush accent underline
  ctx.strokeStyle = accentRed ? '#8d261a' : 'rgba(29, 22, 16, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, 84);
  ctx.bezierCurveTo(54, 79, 88, 88, 128, 81);
  ctx.stroke();

  ctx.restore();
  return c;
}

export default function InkPaperDesign() {
  useLenis(true);
  const heroRef = useRef<HTMLElement>(null);
  const crumbsCanvasRef = useRef<HTMLCanvasElement>(null);
  const scatterCounterRef = useRef(0);

  const [deckOrder, setDeckOrder] = useState<number[]>([0, 1, 2]);
  const [stockFilter, setStockFilter] = useState<'ALL' | 'COTTON' | 'INK & PULP'>('ALL');
  const [activeStock, setActiveStock] = useState<PaperStock>(PAPER_STOCKS[0]);
  const [savedCount, setSavedCount] = useState(0);
  const [editionIdx, setEditionIdx] = useState(0);
  const [finishOption, setFinishOption] = useState<'Raw Uncoated' | 'Cold-Pressed Tooth' | 'Deckle Tear'>('Cold-Pressed Tooth');
  const [inkPrintColor, setInkPrintColor] = useState<'Sumi Carbon' | 'Cinnabar Red'>('Sumi Carbon');
  const [imprintCode, setImprintCode] = useState('ATELIER FOLIO · RUN № 16');
  const [stamped, setStamped] = useState(false);

  const cycleDeckSheet = () => {
    setDeckOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  // Interactive Torn Paper Crumbs & Deckle Scraps resting flat on the paper sheet (zero pen-writing canvas)
  useEffect(() => {
    const canvas = crumbsCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    let width = hero.clientWidth || window.innerWidth;
    let height = hero.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const crumbSwatches: Array<[string, string]> = [
      ['#faf5ea', '#d6c7aa'],
      ['#f2e6ce', '#c7b28d'],
      ['#e5d5b4', '#b59c72'],
      ['#dac49b', '#a48a61'],
      ['#efe3ca', '#c0ab84'],
    ];

    const crumbs: PaperCrumb[] = [];
    const populateCrumbs = (w: number, h: number) => {
      crumbs.length = 0;
      for (let i = 0; i < 66; i++) {
        let cx = Math.random() * w;
        let cy = Math.random() * h;
        // Favor open desk margins, bottom edge, and right perimeter cleanly
        if (i < 58 && cx < w * 0.56 && cy > h * 0.12 && cy < h * 0.76) {
          cx = i % 2 === 0 ? w * (0.48 + Math.random() * 0.48) : w * (0.04 + Math.random() * 0.48);
          if (cx < w * 0.5) cy = h * (0.78 + Math.random() * 0.18);
        }
        const [fill, edge] = crumbSwatches[i % crumbSwatches.length];
        const isSliver = i % 4 === 0;
        crumbs.push({
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          angle: Math.random() * Math.PI * 2,
          angVel: 0,
          scale: isSliver ? 0.85 + Math.random() * 0.65 : 0.6 + Math.random() * 0.85,
          fill,
          edge,
          points: buildFibrousCrumbPolygon(isSliver),
        });
      }
    };

    const scraps: TornScrapSprite[] = [
      {
        canvas: createScrapOffscreen('300 GSM', 'Cotton Rag', false),
        x: width * 0.9,
        y: height * 0.15,
        vx: 0,
        vy: 0,
        angle: 0.14,
        angVel: 0,
      },
      {
        canvas: createScrapOffscreen('FOLIO XVI', 'Deckle Tear', true),
        x: width * 0.56,
        y: height * 0.87,
        vx: 0,
        vy: 0,
        angle: -0.12,
        angVel: 0,
      },
      {
        canvas: createScrapOffscreen('PULP 04', 'Raw Offcut', false),
        x: width * 0.52,
        y: height * 0.4,
        vx: 0,
        vy: 0,
        angle: 0.1,
        angVel: 0,
      },
    ];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = hero.clientWidth || window.innerWidth;
      height = hero.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (crumbs.length === 0) populateCrumbs(width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    let pointerX = -9999;
    let pointerY = -9999;
    let lastPx = -9999;
    let lastPy = -9999;
    let lastScatter = scatterCounterRef.current;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      lastPx = pointerX;
      lastPy = pointerY;
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const scatterWave = (ox?: number, oy?: number) => {
      for (const c of crumbs) {
        if (ox !== undefined && oy !== undefined) {
          const dx = c.x - ox;
          const dy = c.y - oy;
          const d = Math.hypot(dx, dy) + 1;
          if (d < 220) {
            const f = (1 - d / 220) * 8.5;
            c.vx += (dx / d) * f + (Math.random() - 0.5) * 2.8;
            c.vy += (dy / d) * f - 1.6;
            c.angVel += (Math.random() - 0.5) * 0.24;
          }
        } else {
          c.vx += (Math.random() - 0.5) * 13;
          c.vy += (Math.random() - 0.5) * 9 - 2;
          c.angVel += (Math.random() - 0.5) * 0.32;
        }
      }
      for (const s of scraps) {
        s.vx += (Math.random() - 0.5) * 5;
        s.vy += (Math.random() - 0.5) * 4;
        s.angVel += (Math.random() - 0.5) * 0.08;
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button') || target.closest('a') || target.closest('[data-interactive]'))) return;
      const rect = canvas.getBoundingClientRect();
      scatterWave(e.clientX - rect.left, e.clientY - rect.top);
    };

    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('click', onClick);

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(hero);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;

      if (lastScatter !== scatterCounterRef.current) {
        lastScatter = scatterCounterRef.current;
        scatterWave();
      }

      const sweepVx = lastPx > -1000 ? Math.max(-18, Math.min(18, pointerX - lastPx)) : 0;
      const sweepVy = lastPy > -1000 ? Math.max(-18, Math.min(18, pointerY - lastPy)) : 0;
      lastPx = pointerX;
      lastPy = pointerY;

      ctx.clearRect(0, 0, width, height);

      for (const s of scraps) {
        const dx = s.x - pointerX;
        const dy = s.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          const push = (1 - dist / 110) * 0.45;
          s.vx += (dx / dist) * push + sweepVx * 0.03;
          s.vy += (dy / dist) * push + sweepVy * 0.03;
          s.angVel += (dx > 0 ? 1 : -1) * push * 0.015;
        }

        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.angVel;
        s.vx *= 0.88;
        s.vy *= 0.88;
        s.angVel *= 0.86;

        if (s.x < 44) { s.x = 44; s.vx *= -0.5; }
        if (s.x > width - 44) { s.x = width - 44; s.vx *= -0.5; }
        if (s.y < height * 0.24) { s.y = height * 0.24; s.vy *= -0.4; }
        if (s.y > height - 52) { s.y = height - 52; s.vy *= -0.5; }
        if (s.x < width * 0.48 && s.y > height * 0.14 && s.y < height * 0.86) {
          s.vx += 0.65;
          s.vy += s.y < height * 0.5 ? -0.35 : 0.42;
        }
        if (s.x > width * 0.57 && s.y > height * 0.27 && s.y < height * 0.82) {
          s.vx -= 0.65;
          s.vy += s.y < height * 0.54 ? -0.45 : 0.45;
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.shadowColor = 'rgba(28, 20, 10, 0.2)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(s.canvas, -70, -52, 140, 104);
        ctx.restore();
      }

      for (const c of crumbs) {
        const dx = c.x - pointerX;
        const dy = c.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 85 && dist > 0.5) {
          const breeze = (1 - dist / 85) * 1.4;
          c.vx += (dx / dist) * breeze + sweepVx * 0.085;
          c.vy += (dy / dist) * breeze + sweepVy * 0.085;
          c.angVel += (Math.random() - 0.5) * 0.08 + breeze * 0.03;
        }

        c.x += c.vx;
        c.y += c.vy;
        c.angle += c.angVel;
        c.vx *= 0.9;
        c.vy *= 0.9;
        c.angVel *= 0.88;

        if (c.x < 10) { c.x = 10; c.vx = Math.abs(c.vx) * 0.4; }
        if (c.x > width - 10) { c.x = width - 10; c.vx = -Math.abs(c.vx) * 0.4; }
        if (c.y < 14) { c.y = 14; c.vy = Math.abs(c.vy) * 0.4; }
        if (c.y > height - 14) { c.y = height - 14; c.vy = -Math.abs(c.vy) * 0.4; }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.scale(c.scale, c.scale);
        ctx.shadowColor = 'rgba(30, 20, 10, 0.22)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 2.2;

        ctx.fillStyle = c.fill;
        ctx.strokeStyle = c.edge;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        c.points.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('click', onClick);
    };
  }, []);

  const visibleStocks =
    stockFilter === 'ALL' ? PAPER_STOCKS : PAPER_STOCKS.filter((s) => s.group === stockFilter);

  return (
    /* Matte Archival Worktable Backdrop framing stacked paper sheets */
    <div
      className="ink-paper-root min-h-screen w-full overflow-x-hidden px-2 py-2 sm:px-5 sm:py-4 lg:px-8 lg:py-5"
      style={{
        background: 'radial-gradient(ellipse at 50% 22%, #2e261e 0%, #1c1712 65%, #110e0b 100%)',
      }}
    >
      <style>{`
        .ink-paper-root .font-press {
          font-family: 'IM Fell English', 'Cormorant Garamond', Georgia, serif;
        }
        .ink-paper-root .font-literary {
          font-family: 'Cormorant Garamond', 'Instrument Serif', Georgia, serif;
        }
        .ink-paper-root .font-mono-spec {
          font-family: 'JetBrains Mono', monospace;
        }
      `}</style>

      {/* SVG Filters: Natural Fractal Deckled Paper Fibers & Printed Ink Edge Absorption */}
      <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
        <defs>
          <filter id="ink-bleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.45" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="paper-tear" x="-5%" y="-15%" width="110%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="4" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="cotton-tooth">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Physical Wrapper holding Sub-Sheet Underlayers + Primary Broadsheet */}
      <div className="relative mx-auto max-w-[1380px]">
        {/* Under-Sheet Peeking Corner (gives unmistakable physical multi-sheet paper depth) */}
        <div
          className="pointer-events-none absolute -bottom-1 -left-1.5 right-2 top-2 hidden rotate-[-0.45deg] bg-[#e2d1b2] shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:block"
        />

        {/* Fractal Torn Top Pulp Edge */}
        <div className="relative z-20 -mb-2 h-6 overflow-hidden">
          <div
            className="mx-auto h-10 w-[104%] -translate-x-[2%] translate-y-2.5 bg-[#f2ead8]"
            style={{ filter: 'url(#paper-tear)' }}
          />
        </div>

        {/* PRIMARY COTTON & PARCHMENT PAPER BROADSHEET */}
        <main
          className="relative z-10 overflow-hidden bg-[#f2ead8] text-[#1c1611]"
          style={{
            boxShadow:
              '0 28px 80px rgba(0,0,0,0.68), inset 0 0 60px rgba(120, 88, 48, 0.14)',
          }}
        >
          {/* Natural Paper Tooth & Warm Parchment Patina (light atmospheric blend — real uncoated rag look) */}
          <div
            className="pointer-events-none absolute inset-0 z-0 opacity-[0.46] mix-blend-multiply"
            style={{
              backgroundImage: 'url(/assets/parchment-grain.jpg)',
              backgroundSize: '100% auto',
              backgroundRepeat: 'repeat-y',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'radial-gradient(ellipse at 36% 28%, rgba(255,252,245,0.55) 0%, rgba(244,234,214,0.22) 60%, rgba(168,136,92,0.16) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 z-[1] opacity-[0.045] mix-blend-multiply"
            style={{ filter: 'url(#cotton-tooth)' }}
          />

          {/* Subtle Vertical Press Fold Crease catching soft side light */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 z-[2] w-3 -translate-x-1/2 opacity-60"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 45%, rgba(84,60,32,0.11) 52%, transparent 100%)',
            }}
          />

          {/* Delicate Curled Paper Corner Dog-Ear (Top Right) */}
          <div
            className="pointer-events-none absolute right-0 top-0 z-20 h-12 w-12 opacity-60"
            style={{
              background: 'linear-gradient(225deg, #251f18 46%, rgba(118,86,48,0.32) 50%, transparent 56%)',
            }}
          />

          {/* Clean Typographic Paper Header (Print & Ink Margin) */}
          <header className="relative z-20 flex items-center justify-between border-b border-[#4a3723]/20 px-6 py-4 sm:pl-16 sm:pr-14">
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-9 w-9 items-center justify-center border-2 border-[#8d261a] font-press text-base text-[#8d261a]"
                style={{ filter: 'url(#ink-bleed)' }}
              >
                AQ
              </div>
              <div>
                <span className="font-press text-2xl tracking-tight text-[#1c1611]">Atelier Quill</span>
                <span className="font-mono-spec ml-3 hidden text-[11px] uppercase tracking-[0.2em] text-[#6d563c] sm:inline">
                  Paper Mill · Folio № 16
                </span>
              </div>
            </div>

            <nav className="hidden items-center gap-8 font-literary text-xl italic text-[#3d2e1e] md:flex">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="border-b border-transparent transition hover:border-[#8d261a] hover:text-[#1c1611]"
              >
                I. Broadsheet
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-b border-transparent transition hover:border-[#8d261a] hover:text-[#1c1611]"
              >
                II. Paper Stock
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('dispatch')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-b border-transparent transition hover:border-[#8d261a] hover:text-[#1c1611]"
              >
                III. Sample Proof
              </button>
            </nav>

            <div className="flex items-center gap-2 border border-[#4a3723]/30 bg-[#f8f2e4]/80 px-3.5 py-1 font-mono-spec text-[11px] font-semibold uppercase tracking-wider text-[#1c1611]">
              <Layers className="h-3.5 w-3.5 text-[#8d261a]" />
              <span>Saved Stock ({savedCount})</span>
            </div>
          </header>

          {/* SECTION I: Tactile Paper Sheet & Paper Crumbs Exhibition (Zero Pen-Writing Mechanics) */}
          <section
            id="sheet"
            ref={heroRef}
            className="relative flex min-h-[calc(100vh-110px)] w-full flex-col justify-between overflow-hidden"
          >
            {/* Subtle Hairline Press Trim Marks */}
            <div className="pointer-events-none absolute inset-y-0 left-7 z-[2] w-px bg-[#8d261a]/20 sm:left-12" />
            <div className="pointer-events-none absolute inset-y-0 right-7 z-[2] hidden w-px bg-[#4a3723]/12 sm:block sm:right-12" />

            {/* Soft Aged Moisture Ring Stain in Top Margin */}
            <svg
              viewBox="0 0 180 180"
              className="pointer-events-none absolute right-24 top-10 z-[2] h-40 w-40 opacity-[0.075] mix-blend-multiply"
              fill="none"
            >
              <circle cx="90" cy="90" r="68" stroke="#744c22" strokeWidth="5.5" />
              <circle cx="92" cy="88" r="62" stroke="#885b2c" strokeWidth="2" strokeDasharray="24 9 44 14" />
            </svg>

            {/* Layer: Interactive Physical Paper Crumbs & Torn Scraps Canvas */}
            <canvas
              ref={crumbsCanvasRef}
              className="pointer-events-none absolute inset-0 z-[7] h-full w-full"
            />

            <div className="relative z-10 flex flex-1 flex-col justify-between px-10 py-8 sm:pl-16 sm:pr-14 lg:py-10">
              {/* Top Press Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="font-mono-spec flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#8d261a]">
                  <span>SPECIMEN № 16</span>
                  <span className="text-[#4a3723]/40">·</span>
                  <span className="text-[#5d4731]">UNCOATED RAG &amp; PARCHMENT</span>
                </div>

                <span className="font-mono-spec text-[11px] uppercase tracking-wider text-[#6d563c]">
                  Sweep cursor to scatter crumbs · Click sheets to leaf deck
                </span>
              </div>

              {/* Hero Two-Column Layout: Printed Ink Typography (Left) + Physical Stacked Paper Swatch Deck (Right) */}
              <div className="my-auto grid items-center gap-12 py-6 lg:grid-cols-12">
                {/* Left Column: Letterpress Typography with Dry-Ink Brush Scribble Accents */}
                <div className="lg:col-span-6">
                  <h1 className="font-press text-5xl font-normal leading-[1.06] tracking-tight text-[#1c1611] sm:text-7xl">
                    Uncoated rag,{' '}
                    <br />
                    <span className="relative inline-block italic text-[#8d261a] px-1">
                      torn parchment
                      {/* Printed Dry-Brush Crimson Ink Circle */}
                      <svg
                        viewBox="0 0 360 94"
                        className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]"
                        fill="none"
                        style={{ filter: 'url(#ink-bleed)' }}
                      >
                        <path
                          d="M22,56 C6,24 72,8 188,12 C304,16 346,44 322,68 C294,88 58,86 26,58 C14,46 48,26 106,20"
                          stroke="#8d261a"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>{' '}
                    <br />
                    &amp;{' '}
                    <span className="relative inline-block">
                      ink scribbles
                      {/* Expressive Dry Sumi-Ink Double Scribble Underline */}
                      <svg
                        viewBox="0 0 360 28"
                        className="pointer-events-none absolute -bottom-3 left-0 h-5 w-full"
                        fill="none"
                        style={{ filter: 'url(#ink-bleed)' }}
                      >
                        <path
                          d="M4,11 Q110,4 215,15 T354,9 M24,22 Q160,16 330,21"
                          stroke="#1c1611"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <br />
                    on real paper.
                  </h1>

                  {/* Subtle Static Ink Splatter Accent printed on margin */}
                  <div className="mt-6 flex items-center gap-2 opacity-80">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1c1611]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8d261a]" />
                    <span className="h-1 w-1 rounded-full bg-[#1c1611]" />
                    <span className="ml-2 h-px w-24 bg-[#4a3723]/30" />
                  </div>

                  <p className="font-literary mt-5 max-w-lg text-[21px] leading-relaxed text-[#392c1e]">
                    Multi-weight cotton rag, translucent honey parchment, and recycled crumb boards layered with blind creases, torn fibers, and crisp mineral ink printing.
                  </p>

                  {/* Tactile Press Controls */}
                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        scatterCounterRef.current += 1;
                      }}
                      className="inline-flex items-center gap-2 border border-[#1c1611] bg-[#8d261a] px-5 py-2.5 font-mono-spec text-xs font-bold uppercase tracking-wider text-[#f8f2e4] shadow-md transition hover:bg-[#701c12]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Scatter Paper Crumbs</span>
                    </button>

                    <button
                      type="button"
                      onClick={cycleDeckSheet}
                      className="inline-flex items-center gap-2 border border-[#4a3723]/55 bg-[#f8f2e4]/85 px-4 py-2.5 font-mono-spec text-xs font-semibold uppercase tracking-wider text-[#1c1611] transition hover:bg-white"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Flip Sheet ({String(deckOrder[0] + 1).padStart(2, '0')} / 03)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
                      className="inline-flex items-center gap-1.5 border-b border-[#4a3723]/50 px-2 py-2 font-literary text-xl italic text-[#1c1611] transition hover:border-[#8d261a] hover:text-[#8d261a]"
                    >
                      <span>Inspect Stock</span>
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Interactive Layered Stacked Physical Paper Sheets */}
                <div className="lg:col-span-6" data-interactive="true">
                  <div className="relative mx-auto h-[370px] max-w-[460px] select-none sm:h-[395px]">
                    {deckOrder
                      .slice()
                      .reverse()
                      .map((sheetIndex, visualRank) => {
                        const sheet = HERO_DECK_SHEETS[sheetIndex];
                        const depth = deckOrder.length - 1 - visualRank;
                        const rotateDeg = depth === 0 ? 1.2 : depth === 1 ? -2.4 : 4.2;
                        const translateX = depth * 12;
                        const translateY = depth * 10;

                        return (
                          <div
                            key={sheet.id}
                            role="button"
                            tabIndex={0}
                            onClick={cycleDeckSheet}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                cycleDeckSheet();
                              }
                            }}
                            className="group absolute inset-x-4 top-2 cursor-pointer border border-[#5a4227]/35 px-7 pb-9 pt-7 transition duration-500 ease-out"
                            style={{
                              backgroundColor: sheet.bg,
                              zIndex: 10 + visualRank,
                              transform: `translate(${translateX}px, ${translateY}px) rotate(${rotateDeg}deg)`,
                              boxShadow:
                                depth === 0
                                  ? '0 24px 48px rgba(24,16,8,0.28), inset 0 0 36px rgba(130,96,52,0.16)'
                                  : '0 14px 28px rgba(24,16,8,0.18)',
                            }}
                          >
                            {/* Physical Texture Wash inside Each Stacked Paper Sheet */}
                            <div
                              className="pointer-events-none absolute inset-0 mix-blend-multiply"
                              style={{
                                opacity: sheet.grainOpacity,
                                backgroundImage: 'url(/assets/parchment-grain.jpg)',
                                backgroundSize: 'cover',
                              }}
                            />

                            {/* Diagonal Paper Fold Crease across Sheet Corner */}
                            <div
                              className="pointer-events-none absolute right-0 top-0 h-16 w-16 opacity-35"
                              style={{
                                background:
                                  'linear-gradient(225deg, rgba(84,60,32,0.25) 44%, rgba(255,255,255,0.5) 48%, transparent 54%)',
                              }}
                            />

                            {/* Translucent Japanese Washi Tape Strip */}
                            <div
                              className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 shadow-sm"
                              style={{ backgroundColor: sheet.tapeTone }}
                            />

                            <div className="relative z-10">
                              <div className="flex items-center justify-between border-b border-[#4a3723]/20 pb-2.5 font-mono-spec text-[10px] uppercase tracking-[0.2em] text-[#8d261a]">
                                <span>{sheet.code}</span>
                                <span className="text-[#5d4731]">{sheet.specA}</span>
                              </div>

                              <h2 className="font-press mt-4 text-3xl text-[#1c1611] sm:text-4xl">
                                {sheet.title}
                              </h2>
                              <p className="font-mono-spec mt-1 text-[11px] uppercase tracking-wider text-[#6d563c]">
                                {sheet.origin}
                              </p>

                              {/* Printed Dry-Ink Brush Swatch inside Specimen Frame */}
                              <div className="my-5 border border-[#4a3723]/20 bg-white/35 p-3.5">
                                <svg
                                  viewBox="0 0 320 44"
                                  className="h-9 w-full"
                                  fill="none"
                                  style={{ filter: 'url(#ink-bleed)' }}
                                >
                                  <path
                                    d="M6,26 C42,8 84,36 122,18 C156,2 192,34 238,16 C272,4 294,24 312,14"
                                    stroke={sheet.inkBrushColor}
                                    strokeWidth="4.2"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="298" cy="31" r="2.6" fill={sheet.inkBrushColor} />
                                  <circle cx="16" cy="11" r="1.8" fill="#8d261a" />
                                </svg>
                              </div>

                              <p className="font-literary text-lg leading-snug text-[#382b1e]">
                                {sheet.excerpt}
                              </p>

                              <div className="mt-5 flex items-center justify-between pt-2 font-mono-spec text-[10px] uppercase tracking-widest text-[#5d4731]">
                                <span>{sheet.specB}</span>
                                <span className="text-[#8d261a] group-hover:underline">
                                  Click sheet to cycle →
                                </span>
                              </div>
                            </div>

                            {/* Fractal Torn Bottom Paper Fiber Edge */}
                            <div className="pointer-events-none absolute -bottom-2.5 left-0 right-0 h-3 overflow-hidden">
                              <div
                                className="h-5 w-full"
                                style={{ backgroundColor: sheet.bg, filter: 'url(#paper-tear)' }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Clean Footer Anchor Inside Hero Sheet (shifted right of collapsed WM bottom-left pill) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#4a3723]/15 pl-20 pt-4 font-mono-spec text-[10px] uppercase tracking-[0.2em] text-[#6d563c] sm:pl-24">
                <span>100% Cotton Linter &amp; Unbleached Bast</span>
                <span>Pressed Flat · pH Neutral</span>
              </div>
            </div>
          </section>

          {/* Horizontal Fold & Torn Seam Divider */}
          <div className="relative z-10 mx-8 flex items-center gap-4 py-1 sm:mx-16">
            <div className="h-px flex-1 bg-[#4a3723]/25" />
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.25em] text-[#8d261a]">
              MILL FOLIO ARCHIVE
            </span>
            <div className="h-px flex-1 bg-[#4a3723]/25" />
          </div>

          {/* SECTION II: Archival Paper Specimens & Deckled Swatch Cards */}
          <section id="folios" className="relative z-10 px-6 py-16 sm:pl-16 sm:pr-14 lg:py-20">
            <div className="flex flex-col justify-between gap-5 border-b border-[#4a3723]/20 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono-spec text-xs uppercase tracking-[0.24em] text-[#8d261a]">
                  II. Archival Mill Stock &amp; Fiber Grains
                </p>
                <h2 className="font-press mt-2 text-4xl font-normal italic tracking-tight text-[#1c1611] sm:text-6xl">
                  Raw rag, torn vellum &amp; pressed crumb board.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 font-mono-spec text-[11px] uppercase tracking-wider">
                {(['ALL', 'COTTON', 'INK & PULP'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStockFilter(cat)}
                    className={`px-3.5 py-1.5 transition ${
                      stockFilter === cat
                        ? 'border border-[#8d261a] bg-[#8d261a] font-bold text-[#f8f2e4]'
                        : 'border border-[#4a3723]/30 bg-[#f7f0e0]/70 text-[#4a3723] hover:bg-white'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Stock' : cat === 'COTTON' ? 'Cotton & Parchment' : 'Pulp & Carbon'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-12 grid gap-9 md:grid-cols-2">
              {visibleStocks.map((stock, idx) => {
                const isActive = activeStock.id === stock.id;
                return (
                  <div
                    key={stock.id}
                    onClick={() => setActiveStock(stock)}
                    className={`relative cursor-pointer border p-7 transition duration-300 ${
                      isActive
                        ? 'border-[#8d261a] bg-[#f9f3e6] shadow-[0_22px_40px_rgba(24,16,8,0.18)]'
                        : 'border-[#4a3723]/25 bg-[#f4ecdb]/90 hover:-translate-y-1 hover:shadow-xl'
                    }`}
                    style={{
                      transform: `rotate(${idx % 2 === 0 ? '-0.55deg' : '0.55deg'})`,
                      boxShadow: isActive
                        ? 'inset 0 0 28px rgba(130, 96, 52, 0.12), 0 22px 40px rgba(24,16,8,0.18)'
                        : 'inset 0 0 20px rgba(130, 96, 52, 0.08), 0 8px 20px rgba(24,16,8,0.1)',
                    }}
                  >
                    {/* Translucent Masking Tape Holding Specimen */}
                    <div className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-1 bg-[#d8c49b]/80 shadow-sm" />

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="font-mono-spec text-[11px] font-bold tracking-[0.2em] text-[#8d261a]">
                          {stock.code} · {stock.weight}
                        </span>
                        <h3 className="font-press mt-1 text-3xl text-[#1c1611]">{stock.name}</h3>
                        <p className="font-mono-spec mt-0.5 text-[11px] uppercase tracking-wider text-[#6d563c]">
                          {stock.origin}
                        </p>
                      </div>

                      {/* Physical Torn Paper Swatch Chip with Pressed Fiber Flecks */}
                      <div
                        className="relative h-16 w-16 shrink-0 rotate-3 border border-[#4a3723]/30 shadow-sm"
                        style={{ backgroundColor: stock.swatch }}
                      >
                        <span
                          className="absolute left-2.5 top-3 h-2 w-2.5 rotate-12"
                          style={{ backgroundColor: stock.fleckColor }}
                        />
                        <span
                          className="absolute bottom-2.5 right-3 h-1.5 w-3 -rotate-45"
                          style={{ backgroundColor: stock.fleckColor }}
                        />
                        <span
                          className="absolute right-2.5 top-6 h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: stock.fleckColor }}
                        />
                      </div>
                    </div>

                    <p className="font-literary mt-4 text-lg italic text-[#8d261a]">
                      “{stock.tagline}”
                    </p>
                    <p className="font-literary mt-1.5 text-lg leading-relaxed text-[#392c1e]">
                      {stock.body}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#4a3723]/15 pt-4">
                      <div className="font-mono-spec flex gap-2 text-[10px] uppercase tracking-wider text-[#5d4731]">
                        <span className="border border-[#4a3723]/20 px-2 py-0.5">{stock.finish}</span>
                        <span className="border border-[#4a3723]/20 px-2 py-0.5">{stock.ph}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSavedCount((c) => c + 1);
                        }}
                        className="inline-flex items-center gap-1.5 border border-[#1c1611] bg-[#1c1611] px-4 py-1.5 font-mono-spec text-[11px] font-bold uppercase tracking-wider text-[#f8f2e4] transition hover:border-[#8d261a] hover:bg-[#8d261a]"
                      >
                        <span>Save Sample · ${stock.price}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="relative z-10 mx-8 flex items-center gap-4 py-1 sm:mx-16">
            <div className="h-px flex-1 bg-[#4a3723]/25" />
            <span className="font-mono-spec text-[10px] uppercase tracking-[0.25em] text-[#8d261a]">
              MILL SAMPLE DISPATCH
            </span>
            <div className="h-px flex-1 bg-[#4a3723]/25" />
          </div>

          {/* SECTION III: Folded Center Sample Proof Ticket & Dry-Ink Rubber Stamp */}
          <section id="dispatch" className="relative z-10 px-6 py-16 sm:pl-16 sm:pr-14 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <p className="font-mono-spec text-xs uppercase tracking-[0.24em] text-[#8d261a]">
                  III. Archival Proof &amp; Swatch Order
                </p>
                <h2 className="font-press mt-2 text-4xl font-normal italic leading-tight text-[#1c1611] sm:text-6xl">
                  Request cut swatches &amp; torn packs.
                </h2>
                <p className="font-literary mt-4 text-xl leading-relaxed text-[#392c1e]">
                  Active paper reference:{' '}
                  <strong className="font-semibold text-[#1c1611]">{activeStock.name}</strong> ({activeStock.weight}). Select your swatch edition and stamp a dry-ink dispatch proof for mill fulfillment.
                </p>

                <div className="mt-7 space-y-3">
                  {EDITIONS.map((ed, idx) => (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => setEditionIdx(idx)}
                      className={`flex w-full items-center justify-between border px-4 py-3.5 text-left transition ${
                        editionIdx === idx
                          ? 'border-[#8d261a] bg-[#faf4e8] shadow-md'
                          : 'border-[#4a3723]/25 bg-[#eee2ca]/80 text-[#3d2e1e] hover:bg-[#f8f2e4]'
                      }`}
                    >
                      <div>
                        <span className="font-press block text-xl text-[#1c1611]">{ed.label}</span>
                        <span className="font-mono-spec text-[11px] uppercase tracking-wider text-[#6d563c]">
                          {ed.spec}
                        </span>
                      </div>
                      <span className="font-mono-spec text-sm font-bold text-[#8d261a]">{ed.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Crisp Printed Paper Mill Ticket (No Cursive Pen Field) */}
              <div className="lg:col-span-7">
                <div
                  className="relative border border-[#4a3723]/35 bg-[#faf4e7] p-8 shadow-[0_24px_48px_rgba(24,16,8,0.2)] sm:p-10"
                  style={{
                    boxShadow:
                      'inset 0 0 36px rgba(126, 92, 48, 0.14), 0 24px 48px rgba(24, 16, 8, 0.2)',
                  }}
                >
                  {/* Folded Ticket Score Line */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#4a3723]/10" />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8d261a]/30 pb-3.5">
                    <span className="font-mono-spec text-xs font-bold uppercase tracking-[0.2em] text-[#8d261a]">
                      DISPATCH TICKET // {activeStock.code}
                    </span>
                    <span className="font-mono-spec text-sm font-bold text-[#1c1611]">
                      {EDITIONS[editionIdx].price}
                    </span>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setStamped(true);
                      setSavedCount((c) => c + 1);
                    }}
                    className="mt-6 space-y-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <span className="font-mono-spec block text-[10px] uppercase tracking-[0.2em] text-[#6d563c]">
                          Paper Edge &amp; Surface Finish
                        </span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(['Raw Uncoated', 'Cold-Pressed Tooth', 'Deckle Tear'] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setFinishOption(opt);
                                setStamped(false);
                              }}
                              className={`border px-2.5 py-1 font-mono-spec text-[10px] uppercase tracking-wider transition ${
                                finishOption === opt
                                  ? 'border-[#1c1611] bg-[#1c1611] text-[#f8f2e4]'
                                  : 'border-[#4a3723]/25 bg-white/60 text-[#4a3723] hover:border-[#8d261a]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="font-mono-spec block text-[10px] uppercase tracking-[0.2em] text-[#6d563c]">
                          Print Ink Impression
                        </span>
                        <div className="mt-2 flex gap-2">
                          {(['Sumi Carbon', 'Cinnabar Red'] as const).map((inkName) => (
                            <button
                              key={inkName}
                              type="button"
                              onClick={() => {
                                setInkPrintColor(inkName);
                                setStamped(false);
                              }}
                              className={`border px-3 py-1 font-mono-spec text-[10px] uppercase tracking-wider transition ${
                                inkPrintColor === inkName
                                  ? 'border-[#8d261a] bg-[#8d261a] text-[#f8f2e4]'
                                  : 'border-[#4a3723]/25 bg-white/60 text-[#4a3723] hover:border-[#8d261a]'
                              }`}
                            >
                              {inkName}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <label className="block">
                      <span className="font-mono-spec block text-[10px] uppercase tracking-[0.2em] text-[#6d563c]">
                        Letterpress Cover Imprint Code
                      </span>
                      <input
                        type="text"
                        value={imprintCode}
                        onChange={(e) => {
                          setImprintCode(e.target.value);
                          setStamped(false);
                        }}
                        className="font-mono-spec mt-1.5 w-full border-b border-[#4a3723]/35 bg-transparent py-2 text-sm font-semibold uppercase tracking-widest text-[#1c1611] outline-none focus:border-[#8d261a]"
                      />
                    </label>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 border border-[#1c1611] bg-[#8d261a] px-6 py-2.5 font-mono-spec text-xs font-bold uppercase tracking-wider text-[#f8f2e4] shadow-md transition hover:bg-[#701c12]"
                      >
                        {stamped ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Archival Stamp Pressed</span>
                          </>
                        ) : (
                          <span>Stamp Mill Proof Ticket</span>
                        )}
                      </button>

                      {/* Crisp Printed Ink Rubber-Stamp Box */}
                      <div
                        className={`rotate-[-5deg] border-2 px-3.5 py-1.5 font-mono-spec text-[11px] font-bold uppercase tracking-[0.2em] transition duration-500 ${
                          stamped
                            ? 'scale-100 border-[#8d261a] text-[#8d261a] opacity-100'
                            : 'scale-95 border-[#4a3723]/25 text-[#4a3723]/40 opacity-70'
                        }`}
                        style={stamped ? { filter: 'url(#ink-bleed)' } : undefined}
                      >
                        {stamped ? 'PROOFED · MILL № 16' : 'UNSTAMPED STOCK'}
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#4a3723]/20 pt-7 sm:flex-row sm:items-center">
              <span className="font-press text-xl italic text-[#1c1611]">
                Atelier Quill Paper Foundry · Kyoto &amp; Amalfi · Folio № 16
              </span>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 border-b border-[#4a3723]/45 font-mono-spec text-xs uppercase tracking-wider text-[#1c1611] transition hover:border-[#8d261a] hover:text-[#8d261a]"
              >
                <span>Return to Top Sheet</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </footer>
          </section>
        </main>

        {/* Fractal Torn Bottom Paper Fiber Edge */}
        <div className="relative z-20 -mt-2 h-6 overflow-hidden">
          <div
            className="mx-auto h-10 w-[104%] -translate-x-[2%] -translate-y-4 bg-[#e9ddc3]"
            style={{ filter: 'url(#paper-tear)' }}
          />
        </div>
      </div>
    </div>
  );
}
