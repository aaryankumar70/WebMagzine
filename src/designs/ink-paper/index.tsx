import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eraser, Feather, RotateCcw } from 'lucide-react';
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
  absorbency: string;
  dryTime: string;
  handNote: string;
  body: string;
}

const PAPER_STOCKS: PaperStock[] = [
  {
    id: 'calfskin-vellum',
    code: 'FOLIO № I',
    name: 'Prepared Vellum Sheet',
    origin: 'Amalfi Vatworks',
    group: 'COTTON',
    weight: '140 gsm',
    price: 52,
    swatch: '#f3e3bf',
    fleckColor: '#9e7a48',
    absorbency: 'Warm capillary draw',
    dryTime: '1.8s wet-nib',
    handNote: 'Velvety tooth for hairline quills',
    body: 'Pumice-finished parchment skin burnished with chalk & gum tragacanth so liquid iron-gall ink bites sharply without feathering.',
  },
  {
    id: 'deckle-cotton',
    code: 'FOLIO № II',
    name: 'Pressed Rag Parchment',
    origin: 'Vosges Studio Mill',
    group: 'COTTON',
    weight: '300 gsm',
    price: 68,
    swatch: '#e8d0a3',
    fleckColor: '#835e34',
    absorbency: 'Deep deckle sizing',
    dryTime: '2.5s ink pool',
    handNote: 'Holds rich oak-gall pooling',
    body: 'Cylinder-mould pure cotton stock walnut-toned and textured to cradle heavy pooling strokes, wet crosshatching, and torn deckle rims.',
  },
  {
    id: 'oak-gall-ink',
    code: 'FOLIO № III',
    name: 'Oak-Gall & Soot Ink',
    origin: 'Kyoto · Florence Atelier',
    group: 'INK & PULP',
    weight: '60 ml',
    price: 44,
    swatch: '#261a12',
    fleckColor: '#6f5136',
    absorbency: 'Dense oxidation',
    dryTime: '3.2s sepia cure',
    handNote: 'Darkens into warm soot on parchment',
    body: 'Fermented Aleppo gallnut tannin steeped with pine soot and gum arabic — lays wet amber-black and oxidizes permanently into paper fiber.',
  },
  {
    id: 'crumb-oat-pulp',
    code: 'FOLIO № IV',
    name: 'Deckle Crumb Board',
    origin: 'Montreal Bindery',
    group: 'INK & PULP',
    weight: '360 gsm',
    price: 56,
    swatch: '#dec293',
    fleckColor: '#6a4b2b',
    absorbency: 'Raw uncoated grain',
    dryTime: '1.2s absorb',
    handNote: 'Pressed with live trimmings & crumbs',
    body: 'Heavy studio offcut board retaining raw shaved parchment crumbs, coarse bast inclusions, and sun-tanned fibrous margins.',
  },
];

const INKS = [
  { id: 'oakgall', label: 'Oak-Gall Black', hex: '#20160f', rgba: 'rgba(32, 22, 15, 0.88)' },
  { id: 'walnut', label: 'Walnut Sepia', hex: '#5c361a', rgba: 'rgba(92, 54, 26, 0.86)' },
  { id: 'cinnabar', label: 'Cinnabar Seal', hex: '#8f2419', rgba: 'rgba(143, 36, 25, 0.88)' },
] as const;

const EDITIONS = [
  { id: 'scroll', label: 'Wax-Sealed Parchment Scroll', spec: '16 torn deckle sheets · twine wrap', price: '$52' },
  { id: 'crumb-folio', label: 'Hand-Torn Crumb Folio', spec: 'Burnished rag + oak-gall phial', price: '$98' },
  { id: 'nib-chest', label: "Scribe's Quill & Inkwell Kit", spec: 'Goose quill nib + glass inkwell', price: '$320' },
];

const NOTE_PROMPTS = [
  'Dear Printer —\nLay forty vellum sheets in warm tea wash.\nMind the fresh oak-gall ink near the torn deckle margin.',
  'Scribe Note XVI —\nDraw softly with the goose quill; watch loose paper crumbs drift clear across the parchment.',
  'Atelier Ledger —\nEvery lasting type begins scribbled by wet hand before any foundry cuts metal.',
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
  shade: string;
  points: Array<[number, number]>;
  isSliver: boolean;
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

function buildCrumbPolygon(isSliver: boolean): Array<[number, number]> {
  if (isSliver) {
    return [
      [-10, -2],
      [-2, -3.5],
      [7, -1.5],
      [11, 1.2],
      [4, 3.2],
      [-6, 2.2],
    ];
  }
  const verts = 6 + Math.floor(Math.random() * 3);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < verts; i++) {
    const a = (i / verts) * Math.PI * 2;
    const r = 3.2 + Math.random() * 4.5;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function createScrapOffscreen(label: string, sub: string, hasRedStamp: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 118;
  const ctx = c.getContext('2d')!;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(14, 14);
  for (let x = 22; x <= 146; x += 14) {
    ctx.lineTo(x, 12 + Math.sin(x * 0.6) * 2.5);
  }
  for (let y = 20; y <= 102; y += 12) {
    ctx.lineTo(146 + Math.cos(y * 0.7) * 3, y);
  }
  for (let x = 140; x >= 14; x -= 13) {
    ctx.lineTo(x, 104 + Math.cos(x * 0.5) * 3.5);
  }
  for (let y = 96; y >= 14; y -= 12) {
    ctx.lineTo(13 + Math.sin(y * 0.8) * 3, y);
  }
  ctx.closePath();

  // Warm parchment scrap gradient patina
  const grad = ctx.createRadialGradient(80, 58, 12, 80, 58, 84);
  grad.addColorStop(0, '#f4e4c1');
  grad.addColorStop(1, '#d8b989');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(104, 70, 32, 0.35)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Faint scribe dry-point ink lines
  ctx.strokeStyle = 'rgba(104, 70, 32, 0.16)';
  ctx.lineWidth = 1;
  for (const ry of [38, 60, 82]) {
    ctx.beginPath();
    ctx.moveTo(22, ry);
    ctx.lineTo(136, ry);
    ctx.stroke();
  }

  // Waxed linen tape chip
  ctx.fillStyle = 'rgba(205, 178, 130, 0.78)';
  ctx.fillRect(58, 4, 44, 14);

  ctx.fillStyle = hasRedStamp ? '#8f2419' : '#241911';
  ctx.font = 'italic 21px "Caveat", Georgia, serif';
  ctx.fillText(label, 24, 54);
  ctx.fillStyle = 'rgba(54, 36, 20, 0.78)';
  ctx.font = '16px "Caveat", cursive';
  ctx.fillText(sub, 24, 78);

  ctx.strokeStyle = 'rgba(42, 26, 14, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(24, 92);
  ctx.bezierCurveTo(54, 86, 78, 98, 114, 89);
  ctx.stroke();
  ctx.restore();
  return c;
}

export default function InkPaperDesign() {
  useLenis(true);
  const heroRef = useRef<HTMLElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const crumbsCanvasRef = useRef<HTMLCanvasElement>(null);
  const wipeCounterRef = useRef(0);
  const scatterCounterRef = useRef(0);

  const [inkIdx, setInkIdx] = useState(0);
  const inkStateRef = useRef<(typeof INKS)[number]>(INKS[0]);
  inkStateRef.current = INKS[inkIdx];

  const [writeKey, setWriteKey] = useState(1);
  const [notePromptIdx, setNotePromptIdx] = useState(0);
  const [liveNote, setLiveNote] = useState(NOTE_PROMPTS[0]);
  const [noteChopStamped, setNoteChopStamped] = useState(true);

  const [stockFilter, setStockFilter] = useState<'ALL' | 'COTTON' | 'INK & PULP'>('ALL');
  const [activeStock, setActiveStock] = useState<PaperStock>(PAPER_STOCKS[0]);
  const [keptCount, setKeptCount] = useState(0);
  const [editionIdx, setEditionIdx] = useState(0);
  const [letterBody, setLetterBody] = useState(
    'Hold the second press run until dusk — let the wet oak-gall ink bite deep into the torn deckle margin before binding.'
  );
  const [signature, setSignature] = useState('M. Watanabe, Master Scribe');
  const [waxSealed, setWaxSealed] = useState(false);

  // Layer 1: Authentic Quill Nib Wet Ink Scribble Canvas (mix-blend-multiply so ink penetrates parchment fibers)
  useEffect(() => {
    const canvas = inkCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    const drawOpeningMarginScribbles = (w: number, h: number) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(38, 25, 16, 0.72)';
      ctx.fillStyle = 'rgba(38, 25, 16, 0.72)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Expressive cursive pen test stroke cleanly below pinned notepad
      const sx = w * 0.72;
      const sy = h * 0.81;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(sx - 44, sy + 6);
      ctx.bezierCurveTo(sx - 8, sy - 24, sx + 24, sy + 20, sx + 68, sy - 9);
      ctx.stroke();

      for (const [dx, dy, r] of [
        [sx + 78, sy - 14, 2.1],
        [sx + 86, sy - 5, 1.2],
        [w * 0.9, h * 0.2, 2.3],
        [w * 0.91, h * 0.215, 1.3],
      ]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = hero.clientWidth || window.innerWidth;
      const h = hero.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawOpeningMarginScribbles(w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastX = 0;
    let lastY = 0;
    let lastMidX = 0;
    let lastMidY = 0;
    let hasPoint = false;
    let smoothWidth = 2.5;
    let lastWipe = wipeCounterRef.current;

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) {
        hasPoint = false;
        return;
      }

      if (lastWipe !== wipeCounterRef.current) {
        lastWipe = wipeCounterRef.current;
        const w = hero.clientWidth || window.innerWidth;
        const h = hero.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        hasPoint = false;
      }

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        hasPoint = false;
        return;
      }

      if (!hasPoint) {
        lastX = x;
        lastY = y;
        lastMidX = x;
        lastMidY = y;
        hasPoint = true;
        return;
      }

      const dist = Math.hypot(x - lastX, y - lastY);
      if (dist < 1.6) return;
      if (dist > 110) {
        lastX = x;
        lastY = y;
        lastMidX = x;
        lastMidY = y;
        return;
      }

      const midX = (lastX + x) * 0.5;
      const midY = (lastY + y) * 0.5;
      const targetWidth = Math.max(1.15, Math.min(4.8, 12 / (dist * 0.35 + 2.2)));
      smoothWidth += (targetWidth - smoothWidth) * 0.38;

      const ink = inkStateRef.current;
      ctx.save();
      ctx.strokeStyle = ink.rgba;
      ctx.fillStyle = ink.rgba;
      ctx.shadowColor = ink.rgba;
      ctx.shadowBlur = 1.4;
      ctx.lineWidth = smoothWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastMidX, lastMidY);
      ctx.quadraticCurveTo(lastX, lastY, midX, midY);
      ctx.stroke();

      // Fine quill split-nib hairline alongside rapid curves
      if (dist > 7 && dist < 34) {
        ctx.lineWidth = 0.65;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(lastMidX + 1.4, lastMidY + 1.2);
        ctx.quadraticCurveTo(lastX + 1.4, lastY + 1.2, midX + 1.4, midY + 1.2);
        ctx.stroke();
      }

      if (dist > 16 && Math.random() < 0.16) {
        const sx = x + (Math.random() - 0.5) * 18;
        const sy = y + (Math.random() - 0.5) * 18;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.7 + Math.random() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      lastX = x;
      lastY = y;
      lastMidX = midX;
      lastMidY = midY;
    };

    const syncWipeCheck = window.setInterval(() => {
      if (lastWipe !== wipeCounterRef.current) {
        lastWipe = wipeCounterRef.current;
        const w = hero.clientWidth || window.innerWidth;
        const h = hero.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);
        hasPoint = false;
      }
    }, 120);

    hero.addEventListener('pointermove', onPointerMove);
    return () => {
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onPointerMove);
      window.clearInterval(syncWipeCheck);
    };
  }, []);

  // Layer 2: Interactive Aged Parchment Crumbs & Torn Scraps Physics Engine
  useEffect(() => {
    const canvas = crumbsCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    let width = hero.clientWidth || window.innerWidth;
    let height = hero.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const crumbSwatches: Array<[string, string]> = [
      ['#f5e7c4', '#c5a572'],
      ['#ead4a5', '#b4905c'],
      ['#dfc28e', '#9c7848'],
      ['#cfad77', '#89673c'],
      ['#362519', '#170f09'], // charred / oak-gall ink shavings
    ];

    const crumbs: PaperCrumb[] = [];
    const populateCrumbs = (w: number, h: number) => {
      crumbs.length = 0;
      for (let i = 0; i < 64; i++) {
        let cx = Math.random() * w;
        let cy = Math.random() * h;
        if (i < 58 && cx < w * 0.56 && cy > h * 0.11 && cy < h * 0.72) {
          cx = i % 2 === 0 ? w * (0.48 + Math.random() * 0.48) : w * (0.04 + Math.random() * 0.5);
          if (cx < w * 0.5) cy = h * (0.74 + Math.random() * 0.22);
        }
        const [fill, shade] = crumbSwatches[i % crumbSwatches.length];
        const isSliver = i % 5 === 0;
        crumbs.push({
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          angle: Math.random() * Math.PI * 2,
          angVel: 0,
          scale: isSliver ? 0.9 + Math.random() * 0.7 : 0.65 + Math.random() * 0.95,
          fill,
          shade,
          points: buildCrumbPolygon(isSliver),
          isSliver,
        });
      }
    };

    const scraps: TornScrapSprite[] = [
      {
        canvas: createScrapOffscreen('Rag 300g', 'deckle rim', false),
        x: width * 0.89,
        y: height * 0.16,
        vx: 0,
        vy: 0,
        angle: 0.16,
        angVel: 0,
      },
      {
        canvas: createScrapOffscreen('№ XVI', 'nib proof', true),
        x: width * 0.65,
        y: height * 0.85,
        vx: 0,
        vy: 0,
        angle: -0.14,
        angVel: 0,
      },
      {
        canvas: createScrapOffscreen('Oak-Gall', 'wet soot', false),
        x: width * 0.9,
        y: height * 0.82,
        vx: 0,
        vy: 0,
        angle: 0.12,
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
            const f = (1 - d / 220) * 9;
            c.vx += (dx / d) * f + (Math.random() - 0.5) * 3;
            c.vy += (dy / d) * f - 2;
            c.angVel += (Math.random() - 0.5) * 0.25;
          }
        } else {
          c.vx += (Math.random() - 0.5) * 14;
          c.vy += (Math.random() - 0.5) * 10 - 2.5;
          c.angVel += (Math.random() - 0.5) * 0.35;
        }
      }
      for (const s of scraps) {
        s.vx += (Math.random() - 0.5) * 5.2;
        s.vy += (Math.random() - 0.5) * 4.2;
        s.angVel += (Math.random() - 0.5) * 0.08;
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.closest('button') || target.closest('a') || target.tagName === 'TEXTAREA')) return;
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

        if (s.x < 42) { s.x = 42; s.vx *= -0.5; }
        if (s.x > width - 42) { s.x = width - 42; s.vx *= -0.5; }
        if (s.y < 64) { s.y = 64; s.vy *= -0.5; }
        if (s.y > height - 45) { s.y = height - 45; s.vy *= -0.5; }
        if (s.x < width * 0.6 && s.y > height * 0.14 && s.y < height * 0.86) {
          s.vx += 0.72;
          s.vy += s.y < height * 0.5 ? -0.42 : 0.48;
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.shadowColor = 'rgba(24, 15, 7, 0.25)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(s.canvas, -68, -50, 136, 100);
        ctx.restore();
      }

      for (const c of crumbs) {
        const dx = c.x - pointerX;
        const dy = c.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 88 && dist > 0.5) {
          const breeze = (1 - dist / 88) * 1.45;
          c.vx += (dx / dist) * breeze + sweepVx * 0.09;
          c.vy += (dy / dist) * breeze + sweepVy * 0.09;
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
        ctx.shadowColor = 'rgba(22, 14, 7, 0.28)';
        ctx.shadowBlur = 3.5;
        ctx.shadowOffsetX = 1.2;
        ctx.shadowOffsetY = 2.4;

        ctx.fillStyle = c.fill;
        ctx.strokeStyle = c.shade;
        ctx.lineWidth = 0.75;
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

  const cycleNotePrompt = () => {
    const next = (notePromptIdx + 1) % NOTE_PROMPTS.length;
    setNotePromptIdx(next);
    setLiveNote(NOTE_PROMPTS[next]);
  };

  return (
    /* Outer Dark Antique Oak Scribe Workbench framing the hand-torn Parchment Manuscript */
    <div
      className="ink-paper-root min-h-screen w-full overflow-x-hidden px-2 py-2 sm:px-5 sm:py-4 lg:px-8 lg:py-5"
      style={{
        background:
          'radial-gradient(ellipse at 50% 24%, #372617 0%, #21160d 62%, #130c07 100%)',
      }}
    >
      <style>{`
        .ink-paper-root .font-press {
          font-family: 'IM Fell English', 'Cormorant Garamond', Georgia, serif;
        }
        .ink-paper-root .font-literary {
          font-family: 'Cormorant Garamond', 'Instrument Serif', Georgia, serif;
        }
        .ink-paper-root .font-hand {
          font-family: 'Caveat', cursive;
        }
        .ink-paper-root .font-cursive {
          font-family: 'Homemade Apple', 'Reenie Beanie', 'Caveat', cursive;
        }
        @keyframes inkWritePath {
          from { stroke-dashoffset: var(--len, 1200); }
          to { stroke-dashoffset: 0; }
        }
        .ink-write-stroke {
          stroke-dasharray: var(--len, 1200);
          stroke-dashoffset: var(--len, 1200);
          animation: inkWritePath var(--dur, 1.3s) cubic-bezier(0.22, 0.85, 0.36, 1) var(--delay, 0.1s) forwards;
        }
        @keyframes inkDotPop {
          from { transform: scale(0); opacity: 0; }
          to { transform: scale(1); opacity: 0.92; }
        }
        .ink-dot-pop {
          transform-origin: center;
          opacity: 0;
          animation: inkDotPop 0.3s ease-out var(--delay, 1.1s) forwards;
        }
      `}</style>

      {/* SVG Filters: Organic Parchment Tooth & Liquid Ink Bleed */}
      <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
        <defs>
          <filter id="ink-bleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="cotton-tooth">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Jagged Top Torn Parchment Edge resting seamlessly into scroll body */}
      <div className="relative z-10 mx-auto -mb-px max-w-[1380px] overflow-hidden leading-none">
        <svg viewBox="0 0 1200 22" preserveAspectRatio="none" className="block h-5 w-full">
          <defs>
            <pattern id="topTearGrain" patternUnits="userSpaceOnUse" width="1200" height="40">
              <rect width="1200" height="40" fill="#dfc394" />
            </pattern>
          </defs>
          <path
            d="M0,22 L1200,22 L1200,8 L1165,16 L1122,4 L1080,15 L1038,3 L996,17 L952,5 L910,16 L866,4 L824,18 L780,6 L736,16 L692,3 L648,17 L602,5 L558,15 L514,4 L470,18 L426,6 L382,16 L338,4 L294,17 L250,5 L206,15 L162,4 L118,17 L74,5 L32,15 L0,7 Z"
            fill="url(#topTearGrain)"
          />
        </svg>
      </div>

      {/* CONTINUOUS HAND-TORN PARCHMENT SCROLL BODY */}
      <main
        className="relative mx-auto max-w-[1380px] overflow-hidden bg-[#edd9b4] text-[#20160f]"
        style={{
          boxShadow: '0 32px 90px rgba(0,0,0,0.72)',
        }}
      >
        {/* Photorealistic Antique Parchment Fiber Surface + Subtle Soft Readability Veil */}
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-90"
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
              'radial-gradient(ellipse at 40% 32%, rgba(252,243,219,0.48) 0%, rgba(242,223,184,0.18) 58%, rgba(128,84,40,0.22) 100%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.045] mix-blend-multiply"
          style={{ filter: 'url(#cotton-tooth)' }}
        />

        {/* Delicate Folded Corner Dog-Ear Shadow (Top Right) */}
        <div
          className="pointer-events-none absolute right-0 top-0 z-20 h-14 w-14 opacity-60"
          style={{
            background: 'linear-gradient(225deg, #271a0f 46%, rgba(112,72,30,0.35) 50%, transparent 56%)',
          }}
        />

        {/* Manuscript Scroll Top Margin Header */}
        <header className="relative z-20 flex items-center justify-between border-b border-[#5b3b1e]/25 px-6 py-4 sm:pl-20 sm:pr-14">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-10 w-10 rotate-[-3deg] items-center justify-center border-2 border-[#8f2419] font-press text-lg text-[#8f2419]"
              style={{ filter: 'url(#ink-bleed)' }}
            >
              AQ
            </div>
            <div>
              <span className="font-press text-2xl tracking-tight text-[#20160f]">Atelier Quill</span>
              <span className="font-hand ml-3 hidden text-xl text-[#664628] sm:inline">
                ~ Parchment Folio № XVI
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-8 font-hand text-2xl text-[#3f2916] md:flex">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="border-b border-transparent transition hover:border-[#8f2419] hover:text-[#20160f]"
            >
              I. Ink Desk
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-b border-transparent transition hover:border-[#8f2419] hover:text-[#20160f]"
            >
              II. Vellum Specimens
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('colophon')?.scrollIntoView({ behavior: 'smooth' })}
              className="border-b border-transparent transition hover:border-[#8f2419] hover:text-[#20160f]"
            >
              III. Wax &amp; Seal
            </button>
          </nav>

          {/* Ink-Stamped Bookmark Scrap Counter */}
          <div
            className="flex items-center gap-2 border border-[#5b3b1e]/40 bg-[#f3e3bf]/70 px-3.5 py-1 font-hand text-xl text-[#20160f]"
            style={{ filter: 'url(#ink-bleed)' }}
          >
            <span className="text-[#8f2419]">❦</span>
            <span>Kept Folios ({keptCount})</span>
          </div>
        </header>

        {/* SECTION I: Interactive Parchment Manuscript Desk */}
        <section
          id="desk"
          ref={heroRef}
          className="relative flex min-h-[calc(100vh-110px)] w-full flex-col justify-between overflow-hidden"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 37px, rgba(108, 72, 34, 0.11) 37px, rgba(108, 72, 34, 0.11) 38px)',
          }}
        >
          {/* Double Burnished Rubric Vertical Scribe Margin Line */}
          <div className="pointer-events-none absolute inset-y-0 left-7 z-[2] w-px bg-[#8f2419]/25 sm:left-14" />
          <div className="pointer-events-none absolute inset-y-0 left-8 z-[2] w-px bg-[#8f2419]/15 sm:left-[60px]" />

          {/* Faint Organic Tea & Water Bloom Stain in Upper Right Parchment Margin */}
          <svg
            viewBox="0 0 180 180"
            className="pointer-events-none absolute right-14 top-8 z-[2] h-48 w-48 opacity-[0.11] mix-blend-multiply"
            fill="none"
          >
            <circle cx="90" cy="90" r="68" stroke="#6d431b" strokeWidth="6" />
            <circle cx="93" cy="87" r="62" stroke="#7d4f24" strokeWidth="2.5" strokeDasharray="24 9 44 14" />
          </svg>

          {/* Bespoke Copperplate Feather Quill & Inkwell Etching Embedded Cleanly in Open Parchment Space */}
          <img
            src="/assets/quill-inkwell-etching.jpg"
            alt="Vintage copperplate etching of a feather quill pen and faceted glass inkwell"
            className="pointer-events-none absolute left-[52%] top-[44%] z-[3] hidden h-52 w-52 -translate-x-1/2 select-none object-contain opacity-[0.86] mix-blend-multiply contrast-[1.08] brightness-[1.03] lg:block xl:h-60 xl:w-60"
            style={{
              maskImage: 'radial-gradient(circle at 50% 50%, black 56%, transparent 86%)',
              WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 56%, transparent 86%)',
            }}
          />

          {/* Layer 1: Quill Nib Wet Ink Canvas */}
          <canvas
            ref={inkCanvasRef}
            className="pointer-events-none absolute inset-0 z-[5] h-full w-full mix-blend-multiply"
          />

          {/* Layer 2: Interactive Parchment Crumbs & Torn Scraps Canvas */}
          <canvas
            ref={crumbsCanvasRef}
            className="pointer-events-none absolute inset-0 z-[7] h-full w-full"
          />

          {/* Hero Content Surface */}
          <div className="relative z-10 flex flex-1 flex-col justify-between px-10 py-8 sm:pl-20 sm:pr-14 lg:py-10">
            {/* Top Handwritten Rubrics */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="font-hand text-xl text-[#8f2419]">
                <span className="border-b border-dashed border-[#8f2419]/45 pb-0.5">
                  Manuscript № XVI — inscribed in fermented oak-gall ink
                </span>
              </div>

              <div className="font-hand text-lg text-[#563a21]">
                Sweep quill to write wet ink · Brush parchment crumbs · Ink onto the pinned vellum scrap
              </div>
            </div>

            {/* Center Two-Column Parchment Layout */}
            <div className="my-auto grid items-center gap-10 py-4 lg:grid-cols-12">
              {/* Left Side: Historic Pressed Typography + Self-Writing SVG Ink Calligraphy */}
              <div className="lg:col-span-7" key={writeKey}>
                <div className="font-hand mb-1.5 text-2xl text-[#8f2419]">
                  ~ inscribed by quill, never machine-stamped ~
                </div>

                <h1 className="font-press text-5xl font-normal leading-[1.08] tracking-tight text-[#20160f] sm:text-[68px]">
                  Every line{' '}
                  <span className="relative inline-block italic">
                    unfolds as
                    <svg
                      viewBox="0 0 320 28"
                      className="pointer-events-none absolute -bottom-2 left-0 h-5 w-full"
                      fill="none"
                      style={{ filter: 'url(#ink-bleed)' }}
                    >
                      <path
                        d="M4,15 Q95,6 185,17 T314,11"
                        stroke="#20160f"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        className="ink-write-stroke"
                        style={{ '--len': 340, '--dur': '0.9s', '--delay': '0.2s' } as React.CSSProperties}
                      />
                    </svg>
                  </span>{' '}
                  <br className="hidden sm:inline" />
                  wet{' '}
                  <span className="relative inline-block px-1">
                    ink writing
                    <svg
                      viewBox="0 0 310 92"
                      className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]"
                      fill="none"
                      style={{ filter: 'url(#ink-bleed)' }}
                    >
                      <path
                        d="M20,56 C4,26 62,10 165,12 C258,14 298,42 276,66 C248,88 52,86 24,58 C12,46 42,26 98,20"
                        stroke="#8f2419"
                        strokeWidth="3.1"
                        strokeLinecap="round"
                        className="ink-write-stroke"
                        style={{ '--len': 760, '--dur': '1.25s', '--delay': '0.45s' } as React.CSSProperties}
                      />
                    </svg>
                  </span>
                  <br />
                  upon{' '}
                  <span className="relative inline-block text-[#6e5235]/65">
                    blank paper
                    <svg
                      viewBox="0 0 280 24"
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2"
                      fill="none"
                    >
                      <path
                        d="M4,14 C75,8 190,15 274,10"
                        stroke="#8f2419"
                        strokeWidth="3.4"
                        strokeLinecap="round"
                        className="ink-write-stroke"
                        style={{ '--len': 290, '--dur': '0.6s', '--delay': '0.95s' } as React.CSSProperties}
                      />
                    </svg>
                  </span>
                  <span className="font-hand mt-1.5 block rotate-[-1deg] text-4xl font-bold text-[#20160f] sm:text-5xl">
                    ↳ aged parchment &amp; crumbs.
                  </span>
                </h1>

                {/* Expressive Handwritten Calligraphic Loop Below Headline */}
                <svg
                  viewBox="0 0 540 58"
                  className="pointer-events-none mt-4 h-12 w-full max-w-md"
                  fill="none"
                  style={{ filter: 'url(#ink-bleed)' }}
                >
                  <path
                    d="M6,34 C46,10 82,48 118,22 C152,-2 170,48 214,24 C252,4 294,42 356,22 C412,6 472,30 518,16"
                    stroke="#20160f"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="ink-write-stroke"
                    style={{ '--len': 640, '--dur': '1.35s', '--delay': '0.7s' } as React.CSSProperties}
                  />
                  <circle
                    cx="528"
                    cy="14"
                    r="3.2"
                    fill="#8f2419"
                    className="ink-dot-pop"
                    style={{ '--delay': '1.85s' } as React.CSSProperties}
                  />
                  <circle
                    cx="536"
                    cy="21"
                    r="1.8"
                    fill="#20160f"
                    className="ink-dot-pop"
                    style={{ '--delay': '1.95s' } as React.CSSProperties}
                  />
                </svg>

                <p className="font-literary mt-1 max-w-lg text-[21px] leading-relaxed text-[#362415]">
                  Sweep your quill to leave wet soot and oak-gall calligraphy soaked directly into aged vellum grain, disturb loose torn crumbs across the leaf, or script directly onto pinned rag paper.
                </p>

                {/* Hand-Inked Stamp & Vellum Ribbon Actions (no shiny rectangular UI buttons) */}
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      scatterCounterRef.current += 1;
                    }}
                    className="inline-flex items-center gap-2 border-2 border-[#20160f]/70 bg-[#8f2419] px-5 py-2 font-hand text-xl font-bold text-[#f7ecd5] shadow-md transition hover:bg-[#751b12]"
                    style={{ filter: 'url(#ink-bleed)' }}
                  >
                    <Feather className="h-4 w-4" />
                    <span>Shake Paper Crumbs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      wipeCounterRef.current += 1;
                    }}
                    className="inline-flex items-center gap-2 border border-[#3d2815]/55 bg-[#f5e7c8]/65 px-4 py-2 font-hand text-xl font-semibold text-[#20160f] transition hover:bg-[#f9efd8]"
                    style={{ filter: 'url(#ink-bleed)' }}
                  >
                    <Eraser className="h-4 w-4" />
                    <span>Blot Page Ink</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWriteKey((k) => k + 1)}
                    className="inline-flex items-center gap-1.5 border border-dashed border-[#3d2815]/45 px-3.5 py-2 font-hand text-xl text-[#20160f] transition hover:border-[#8f2419] hover:text-[#8f2419]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Rewrite Ink</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
                    className="inline-flex items-center gap-1 border-b-2 border-[#3d2815]/45 px-1.5 py-2 font-hand text-xl text-[#20160f] transition hover:border-[#8f2419] hover:text-[#8f2419]"
                  >
                    <span>Examine Folios</span>
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Right Side: Interactive Pinned Lighter Parchment Note Sheet */}
              <div className="lg:col-span-5">
                <div
                  className="relative mx-auto max-w-[430px] rotate-[1.4deg] border border-[#6a4826]/40 bg-[#f4e4c2] px-7 pb-10 pt-8 shadow-[0_22px_45px_rgba(24,14,6,0.34)]"
                  style={{
                    boxShadow:
                      'inset 0 0 36px rgba(132, 90, 42, 0.25), 0 22px 45px rgba(24, 14, 6, 0.34)',
                  }}
                >
                  {/* Waxed Amber Tape Strip */}
                  <div className="pointer-events-none absolute -top-3.5 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 bg-[#d2b17a]/85 shadow-sm" />

                  {/* Aged Brass Wireframe Paperclip */}
                  <svg
                    viewBox="0 0 36 64"
                    className="pointer-events-none absolute -top-5 right-7 h-12 w-7 text-[#6b4d2b]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  >
                    <path d="M26 16v28a9 9 0 0 1-18 0V14a6 6 0 0 1 12 0v26a3 3 0 0 1-6 0V18" strokeLinecap="round" />
                  </svg>

                  <div className="flex items-center justify-between gap-2 border-b border-[#8f2419]/35 pb-2.5">
                    <span className="font-hand text-xl font-bold text-[#8f2419]">
                      Pinned Vellum · Write Your Ink Note
                    </span>
                    <button
                      type="button"
                      onClick={cycleNotePrompt}
                      className="font-hand shrink-0 whitespace-nowrap border border-[#5b3b1e]/35 bg-[#ecd6a8]/60 px-2.5 py-0.5 text-sm text-[#3f2916] transition hover:border-[#8f2419] hover:text-[#8f2419]"
                    >
                      New Prompt ↻
                    </button>
                  </div>

                  {/* Live Ruled Ink Pad */}
                  <div
                    className="mt-2 min-h-[205px]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 33px, rgba(108, 72, 34, 0.16) 33px, rgba(108, 72, 34, 0.16) 34px)',
                    }}
                  >
                    <textarea
                      aria-label="Write your handwritten ink note on pinned vellum"
                      rows={6}
                      value={liveNote}
                      onChange={(e) => setLiveNote(e.target.value)}
                      className="font-hand w-full resize-none bg-transparent pt-0.5 text-[25px] leading-[34px] outline-none"
                      style={{ color: INKS[inkIdx].hex }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-cursive text-base text-[#3d2815]">— Scribe Desk Draft</span>

                    <button
                      type="button"
                      onClick={() => setNoteChopStamped((v) => !v)}
                      className={`rotate-[-5deg] border-2 px-2.5 py-0.5 font-press text-xs uppercase tracking-widest transition ${
                        noteChopStamped
                          ? 'border-[#8f2419] text-[#8f2419] opacity-100'
                          : 'border-[#3d2815]/30 text-[#3d2815]/45 opacity-70'
                      }`}
                      style={noteChopStamped ? { filter: 'url(#ink-bleed)' } : undefined}
                    >
                      {noteChopStamped ? 'SEALED · 印' : 'STAMP CHOP'}
                    </button>
                  </div>

                  {/* Jagged Torn Vellum Bottom Edge */}
                  <svg
                    viewBox="0 0 400 18"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-3.5 left-0 h-4 w-full"
                  >
                    <polygon
                      points="0,0 400,0 400,6 382,16 364,5 346,15 325,4 304,17 283,6 262,15 240,5 218,16 196,4 175,15 152,5 130,17 108,6 86,14 64,4 42,16 20,5 0,13"
                      fill="#ebd6ad"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Bottom Ink Well Puddles Selector (Organic Liquid Ink Blots right on Parchment — zero white pill boxes) */}
            <div className="flex flex-wrap items-center justify-end gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-4 px-2 py-1">
                <span className="font-hand text-xl text-[#4b3119]">Dip Inkwell:</span>
                {INKS.map((ink, idx) => {
                  const selected = inkIdx === idx;
                  return (
                    <button
                      key={ink.id}
                      type="button"
                      onClick={() => setInkIdx(idx)}
                      className={`inline-flex items-center gap-2 px-2.5 py-1 font-hand text-xl transition ${
                        selected
                          ? 'border-b-2 border-[#8f2419] font-bold text-[#20160f]'
                          : 'text-[#55381f] hover:text-[#20160f]'
                      }`}
                    >
                      {/* Irregular Hand-Inked Droplet Swatch */}
                      <svg viewBox="0 0 24 24" className="h-5 w-5" style={{ filter: 'url(#ink-bleed)' }}>
                        <path
                          d="M12,3 C17,4 21,9 20,15 C19,20 13,22 8,20 C3,18 3,11 6,7 C8,4 10,3 12,3 Z"
                          fill={ink.hex}
                        />
                        {selected && (
                          <circle
                            cx="12"
                            cy="12"
                            r="10.5"
                            fill="none"
                            stroke="#8f2419"
                            strokeWidth="1.6"
                          />
                        )}
                      </svg>
                      <span>{ink.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Ornamented Engraver's Scribe Divider Directly on the Continuous Parchment Scroll */}
        <div className="relative z-10 mx-10 flex items-center gap-4 sm:mx-20">
          <div className="h-px flex-1 bg-[#5b3b1e]/30" />
          <span className="font-press text-2xl text-[#8f2419]">❦</span>
          <div className="h-px flex-1 bg-[#5b3b1e]/30" />
        </div>

        {/* SECTION II: Vellum Specimens & Torn Folios directly on Parchment */}
        <section id="folios" className="relative z-10 py-16 px-6 sm:pl-20 sm:pr-14 lg:py-20">
          <div className="flex flex-col justify-between gap-5 border-b border-[#5b3b1e]/25 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-hand text-2xl text-[#8f2419]">II. Archival Vellum &amp; Gall Pigments</p>
              <h2 className="font-press mt-1 text-4xl font-normal italic tracking-tight text-[#20160f] sm:text-6xl">
                Pressed folios of raw parchment &amp; soot.
              </h2>
            </div>

            <div className="flex flex-wrap gap-3 font-hand text-xl">
              {(['ALL', 'COTTON', 'INK & PULP'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStockFilter(cat)}
                  className={`px-4 py-1.5 transition ${
                    stockFilter === cat
                      ? 'border-2 border-[#8f2419] bg-[#f6e8c9]/80 font-bold text-[#8f2419]'
                      : 'border border-dashed border-[#5b3b1e]/40 text-[#4a3019] hover:border-[#8f2419]'
                  }`}
                  style={stockFilter === cat ? { filter: 'url(#ink-bleed)' } : undefined}
                >
                  {cat === 'ALL' ? 'All Folios' : cat === 'COTTON' ? 'Vellum & Cotton' : 'Gall & Soot Inks'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {visibleStocks.map((stock, idx) => {
              const isActive = activeStock.id === stock.id;
              return (
                <div
                  key={stock.id}
                  onClick={() => setActiveStock(stock)}
                  className={`relative cursor-pointer border p-7 transition duration-300 ${
                    isActive
                      ? 'border-[#8f2419] bg-[#f5e7c8]/90 shadow-[0_20px_38px_rgba(24,14,6,0.26)]'
                      : 'border-[#5b3b1e]/30 bg-[#efd9ae]/80 hover:-translate-y-1 hover:shadow-xl'
                  }`}
                  style={{
                    transform: `rotate(${idx % 2 === 0 ? '-0.65deg' : '0.65deg'})`,
                    boxShadow: isActive
                      ? 'inset 0 0 32px rgba(130, 86, 40, 0.2), 0 20px 38px rgba(24,14,6,0.26)'
                      : 'inset 0 0 26px rgba(130, 86, 40, 0.16), 0 10px 24px rgba(24,14,6,0.16)',
                  }}
                >
                  <div className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-1 bg-[#cfb07a]/85 shadow-sm" />

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-hand text-xl font-bold text-[#8f2419]">
                        {stock.code} · {stock.weight}
                      </span>
                      <h3 className="font-press mt-0.5 text-3xl tracking-tight text-[#20160f]">
                        {stock.name}
                      </h3>
                      <p className="font-hand text-lg text-[#664628]">{stock.origin}</p>
                    </div>

                    <div
                      className="relative h-16 w-16 shrink-0 rotate-6 border border-[#4a3018]/35 shadow-sm"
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

                  <p className="font-hand mt-3 rotate-[-0.8deg] text-xl text-[#8f2419]">
                    ~ “{stock.handNote}”
                  </p>

                  <p className="font-literary mt-2 text-lg leading-relaxed text-[#362415]">
                    {stock.body}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#5b3b1e]/20 pt-4">
                    <div className="font-hand flex gap-3 text-lg text-[#4a3019]">
                      <span>· {stock.absorbency}</span>
                      <span>· {stock.dryTime}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setKeptCount((c) => c + 1);
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#20160f] bg-[#20160f] px-4 py-1.5 font-hand text-lg font-bold text-[#f5e7c8] transition hover:border-[#8f2419] hover:bg-[#8f2419]"
                    >
                      <span>Keep Folio · ${stock.price}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="relative z-10 mx-10 flex items-center gap-4 sm:mx-20">
          <div className="h-px flex-1 bg-[#5b3b1e]/30" />
          <span className="font-press text-2xl text-[#8f2419]">❦</span>
          <div className="h-px flex-1 bg-[#5b3b1e]/30" />
        </div>

        {/* SECTION III: Folded Center Vellum Colophon & Molten Wax Seal Press */}
        <section id="colophon" className="relative z-10 py-16 px-6 sm:pl-20 sm:pr-14 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-hand text-2xl text-[#8f2419]">III. Colophon &amp; Wax Signet</p>
              <h2 className="font-press mt-1 text-4xl font-normal italic leading-tight text-[#20160f] sm:text-6xl">
                Sign the scroll &amp; press the wax seal.
              </h2>
              <p className="font-literary mt-4 text-xl leading-relaxed text-[#362415]">
                Selected specimen:{' '}
                <strong className="font-semibold text-[#20160f]">{activeStock.name}</strong> ({activeStock.weight}). Choose a binding below and pen your colophon directly onto the folded vellum dispatch.
              </p>

              <div className="mt-7 space-y-3">
                {EDITIONS.map((ed, idx) => (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => setEditionIdx(idx)}
                    className={`flex w-full items-center justify-between border px-4 py-3.5 text-left transition ${
                      editionIdx === idx
                        ? 'border-[#8f2419] bg-[#f6e8c9] shadow-md'
                        : 'border-[#5b3b1e]/30 bg-[#e9d2a6]/65 text-[#4a3019] hover:bg-[#f5e7c8]'
                    }`}
                  >
                    <div>
                      <span className="font-press block text-xl text-[#20160f]">{ed.label}</span>
                      <span className="font-hand text-lg text-[#664628]">{ed.spec}</span>
                    </div>
                    <span className="font-hand text-2xl font-bold text-[#8f2419]">{ed.price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Folded Center Parchment Letter with Real Shaded Wax Seal Medallion */}
            <div className="lg:col-span-7">
              <div
                className="relative border border-[#5b3b1e]/40 bg-[#f6e7c5] p-8 shadow-[0_24px_48px_rgba(24,14,6,0.28)] sm:p-10"
                style={{
                  boxShadow:
                    'inset 0 0 42px rgba(126, 82, 36, 0.25), 0 24px 48px rgba(24, 14, 6, 0.28)',
                }}
              >
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-[#5b3b1e]/10" />

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8f2419]/35 pb-3.5">
                  <span className="font-hand text-xl font-bold text-[#8f2419]">
                    DISPATCH PROOF · {activeStock.code}
                  </span>
                  <span className="font-hand text-2xl font-bold text-[#20160f]">
                    {EDITIONS[editionIdx].price}
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setWaxSealed(true);
                    setKeptCount((c) => c + 1);
                  }}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <span className="font-hand block text-lg text-[#664628]">
                      Handwritten Scroll Colophon:
                    </span>
                    <div
                      className="mt-1"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(108, 72, 34, 0.16) 35px, rgba(108, 72, 34, 0.16) 36px)',
                      }}
                    >
                      <textarea
                        rows={3}
                        value={letterBody}
                        onChange={(e) => {
                          setLetterBody(e.target.value);
                          setWaxSealed(false);
                        }}
                        className="font-hand w-full resize-none bg-transparent text-[26px] leading-[36px] text-[#20160f] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="font-hand block text-lg text-[#664628]">Scribe Signature:</span>
                    <input
                      type="text"
                      value={signature}
                      onChange={(e) => {
                        setSignature(e.target.value);
                        setWaxSealed(false);
                      }}
                      className="font-cursive w-full border-b border-[#5b3b1e]/40 bg-transparent py-2 text-2xl text-[#3c2716] outline-none focus:border-[#8f2419]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 border-2 border-[#20160f]/70 bg-[#8f2419] px-6 py-2.5 font-hand text-xl font-bold text-[#f7ecd5] shadow-md transition hover:bg-[#751b12]"
                      style={{ filter: 'url(#ink-bleed)' }}
                    >
                      {waxSealed ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Molten Wax Signet Pressed</span>
                        </>
                      ) : (
                        <span>Press Cinnabar Wax Seal</span>
                      )}
                    </button>

                    {/* Realistic Radial-Lit Scalloped Cinnabar Wax Medallion */}
                    <div
                      className={`flex h-24 w-24 items-center justify-center rounded-full border-4 transition duration-500 ${
                        waxSealed
                          ? 'scale-100 rotate-[-8deg] border-[#6d170f] text-[#f9ebd0] shadow-[0_10px_22px_rgba(68,14,8,0.5)]'
                          : 'scale-90 rotate-0 border-dashed border-[#5b3b1e]/35 text-[#5b3b1e]/45'
                      }`}
                      style={
                        waxSealed
                          ? {
                              filter: 'url(#ink-bleed)',
                              background:
                                'radial-gradient(circle at 35% 30%, #b93629 0%, #8f2419 52%, #5c120b 100%)',
                            }
                          : undefined
                      }
                    >
                      <span className="font-press text-center text-[11px] leading-tight tracking-widest uppercase">
                        {waxSealed ? (
                          <>
                            SIGNET
                            <br />
                            № XVI
                          </>
                        ) : (
                          <>
                            UNSEALED
                            <br />
                            SCROLL
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#5b3b1e]/25 pt-7 sm:flex-row sm:items-center">
            <span className="font-hand text-2xl text-[#20160f]">
              Hand-inscribed on aged vellum · Atelier Quill · Kyoto &amp; Montreal · Folio № 16
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 border-b border-[#5b3b1e]/45 font-hand text-xl text-[#20160f] transition hover:border-[#8f2419] hover:text-[#8f2419]"
            >
              <span>Return to Ink Desk</span>
              <ArrowUp className="h-4 w-4" />
            </button>
          </footer>
        </section>
      </main>

      {/* Jagged Bottom Torn Parchment Edge resting on the dark desk */}
      <div className="mx-auto max-w-[1380px] overflow-hidden leading-none">
        <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="block h-6 w-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.65)]">
          <path
            d="M0,0 L1200,0 L1200,10 L1162,21 L1120,7 L1076,22 L1035,8 L992,23 L946,9 L902,20 L858,6 L816,22 L772,9 L728,21 L682,7 L638,22 L594,8 L550,23 L508,9 L465,20 L420,6 L378,22 L334,10 L292,21 L246,7 L204,23 L160,8 L118,22 L76,6 L36,19 L0,10 Z"
            fill="#d9bc8c"
          />
        </svg>
      </div>
    </div>
  );
}
