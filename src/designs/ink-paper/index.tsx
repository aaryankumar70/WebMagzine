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
    id: 'kozo-mulberry',
    code: 'FOLIO № 01',
    name: 'Kōzo Mulberry Sheet',
    origin: 'Echizen Mill, Fukui',
    group: 'COTTON',
    weight: '120 gsm',
    price: 48,
    swatch: '#faf4e6',
    fleckColor: '#b9a684',
    absorbency: 'Soft capillary draw',
    dryTime: '1.8s wet-nib',
    handNote: 'Best for sweeping cursive ink',
    body: 'Hand-couched inner mulberry bark fiber yielding warm, feather-free hairline calligraphy and crisp dry-brush swells.',
  },
  {
    id: 'arches-rough',
    code: 'FOLIO № 02',
    name: 'Cold-Pressed Rag',
    origin: 'Vosges Studio Press',
    group: 'COTTON',
    weight: '300 gsm',
    price: 64,
    swatch: '#efe5cf',
    fleckColor: '#988567',
    absorbency: 'Heavy rag sizing',
    dryTime: '2.4s ink pool',
    handNote: 'Holds deep ink pooling in valleys',
    body: 'Cylinder-mould pure cotton stock textured to cradle wet fountain ink pooling, deep pen pressure, and hand-torn edges.',
  },
  {
    id: 'sumi-soot',
    code: 'FOLIO № 03',
    name: 'Pine-Soot Carbon Ink',
    origin: 'Nara Foundry',
    group: 'INK & PULP',
    weight: '60 ml',
    price: 42,
    swatch: '#231e19',
    fleckColor: '#665b4e',
    absorbency: 'Dense lampblack',
    dryTime: '3.1s matte set',
    handNote: 'Leaves velvety sheen as it dries',
    body: 'Cold-aged pine soot ground into aged camellia oil binder for expressive dark script that stays crisp along cotton fibers.',
  },
  {
    id: 'crumb-oat-pulp',
    code: 'FOLIO № 04',
    name: 'Crumb Oat Pulp Board',
    origin: 'Montreal Bindery',
    group: 'INK & PULP',
    weight: '360 gsm',
    price: 54,
    swatch: '#e5d9bf',
    fleckColor: '#76654d',
    absorbency: 'Unbleached tooth',
    dryTime: '1.2s absorb',
    handNote: 'Pressed with live studio trim crumbs',
    body: 'Thick archival offcut board retaining raw deckled fibers, fine torn paper crumbs, and flecked organic inclusions.',
  },
];

const INKS = [
  { id: 'sumi', label: 'Sumi Carbon', hex: '#191512', rgba: 'rgba(25, 21, 18, 0.86)' },
  { id: 'gall', label: 'Iron Gall', hex: '#1d3659', rgba: 'rgba(29, 54, 89, 0.86)' },
  { id: 'vermilion', label: 'Vermilion Chop', hex: '#b83324', rgba: 'rgba(184, 51, 36, 0.88)' },
] as const;

const EDITIONS = [
  { id: 'broadsheet', label: 'Wax-Sealed Broadsheet Letter', spec: '16 torn cotton sheets', price: '$48' },
  { id: 'crumb-folio', label: 'Hand-Torn Crumb Folio', spec: 'Deckle rag + ash ink sample', price: '$95' },
  { id: 'nib-chest', label: "Calligrapher's Nib & Ink Set", spec: 'Brass dip nib + pine soot', price: '$320' },
];

const NOTE_PROMPTS = [
  'Dear Printer —\nPlease pull 40 sheets on damp cotton rag.\nMind the fresh ink pooling near the torn deckle margin.',
  'Proof Note XVI —\nSweep the brass nib gently; watch paper crumbs drift clear across the ledger.',
  'Studio Diary —\nEverything starts scribbled by hand before it ever meets type or screen.',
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
  radius: number;
}

function buildCrumbPolygon(isSliver: boolean): Array<[number, number]> {
  if (isSliver) {
    return [
      [-9, -2],
      [-2, -3.5],
      [6, -1.5],
      [10, 1],
      [4, 3],
      [-5, 2.2],
    ];
  }
  const verts = 6 + Math.floor(Math.random() * 3);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < verts; i++) {
    const a = (i / verts) * Math.PI * 2;
    const r = 3.2 + Math.random() * 4.4;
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
  // Jagged deckled paper body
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

  ctx.fillStyle = '#faf3e4';
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 112, 86, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Faint ruled paper ink lines
  ctx.strokeStyle = 'rgba(39, 68, 108, 0.14)';
  ctx.lineWidth = 1;
  for (const ry of [38, 60, 82]) {
    ctx.beginPath();
    ctx.moveTo(22, ry);
    ctx.lineTo(136, ry);
    ctx.stroke();
  }

  // Masking tape chip at top edge
  ctx.fillStyle = 'rgba(222, 206, 173, 0.75)';
  ctx.fillRect(58, 4, 44, 14);

  // Handwritten ink script on scrap
  ctx.fillStyle = hasRedStamp ? '#b83324' : '#1b1713';
  ctx.font = 'italic 21px "Caveat", cursive';
  ctx.fillText(label, 24, 54);
  ctx.fillStyle = 'rgba(27, 23, 19, 0.7)';
  ctx.font = '16px "Caveat", cursive';
  ctx.fillText(sub, 24, 78);

  // Small ink scribble tail
  ctx.strokeStyle = 'rgba(27, 23, 19, 0.65)';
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
    'Hold the second press run for dusk — let the wet sumi ink settle deep into the torn deckle margin before binding.'
  );
  const [signature, setSignature] = useState('M. Watanabe, Master Scribe');
  const [waxSealed, setWaxSealed] = useState(false);

  // Layer 1: Authentic Fountain-Pen Wet Ink Scribble Canvas (mix-blend-multiply so ink soaks into cotton lines)
  useEffect(() => {
    const canvas = inkCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    const drawOpeningMarginScribbles = (w: number, h: number) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(25, 21, 18, 0.72)';
      ctx.fillStyle = 'rgba(25, 21, 18, 0.72)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Delicate quill swirl in open bottom-right desk gutter below notepad
      const sx = w * 0.72;
      const sy = h * 0.82;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - 48, sy + 8);
      ctx.bezierCurveTo(sx - 10, sy - 26, sx + 28, sy + 24, sx + 74, sy - 10);
      ctx.stroke();

      // Tiny ink droplets beside margin swirl
      for (const [dx, dy, r] of [
        [sx + 84, sy - 16, 2.2],
        [sx + 92, sy - 6, 1.3],
        [w * 0.86, h * 0.22, 2.4],
        [w * 0.87, h * 0.235, 1.4],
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
    let smoothWidth = 2.6;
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
      // Reset origin across fast cursor leaps over buttons so no straight streak line is drawn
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
      ctx.lineWidth = smoothWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastMidX, lastMidY);
      ctx.quadraticCurveTo(lastX, lastY, midX, midY);
      ctx.stroke();

      // Delicate parallel fountain-pen split-nib hairline on brisk sweeps
      if (dist > 7 && dist < 34) {
        ctx.lineWidth = 0.65;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(lastMidX + 1.4, lastMidY + 1.2);
        ctx.quadraticCurveTo(lastX + 1.4, lastY + 1.2, midX + 1.4, midY + 1.2);
        ctx.stroke();
      }

      // Occasional nib splatter droplets at crisp curves
      if (dist > 16 && Math.random() < 0.16) {
        const sx = x + (Math.random() - 0.5) * 18;
        const sy = y + (Math.random() - 0.5) * 18;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.7 + Math.random() * 1.6, 0, Math.PI * 2);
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

  // Layer 2: Interactive Paper Crumbs & Torn Scraps Physics Engine resting flat on the paper sheet
  useEffect(() => {
    const canvas = crumbsCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    let width = hero.clientWidth || window.innerWidth;
    let height = hero.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const crumbSwatches: Array<[string, string]> = [
      ['#fcf7eb', '#d8cab0'],
      ['#f0e4cc', '#c7b595'],
      ['#e2d2b4', '#b59f79'],
      ['#d6c4a0', '#9f8b67'],
      ['#2b251f', '#120f0c'], // tiny carbon / ink shavings
    ];

    const crumbs: PaperCrumb[] = [];
    const populateCrumbs = (w: number, h: number) => {
      crumbs.length = 0;
      for (let i = 0; i < 68; i++) {
        // Place crumbs primarily around outer margins, bottom ledger edge, and right desk area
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
        canvas: createScrapOffscreen('Rag 300g', 'torn deckle', false),
        x: width * 0.88,
        y: height * 0.16,
        vx: 0,
        vy: 0,
        angle: 0.18,
        angVel: 0,
        radius: 56,
      },
      {
        canvas: createScrapOffscreen('№ XVI', 'nib proof', true),
        x: width * 0.56,
        y: height * 0.84,
        vx: 0,
        vy: 0,
        angle: -0.14,
        angVel: 0,
        radius: 54,
      },
      {
        canvas: createScrapOffscreen('Soot Ink', 'wet line', false),
        x: width * 0.08,
        y: height * 0.86,
        vx: 0,
        vy: 0,
        angle: 0.12,
        angVel: 0,
        radius: 50,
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
        s.vx += (Math.random() - 0.5) * 5.5;
        s.vy += (Math.random() - 0.5) * 4.5;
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

      // Update & paint Torn Paper Scraps lying flat on the ledger sheet
      for (const s of scraps) {
        const dx = s.x - pointerX;
        const dy = s.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          const push = (1 - dist / 110) * 0.45;
          s.vx += (dx / dist) * push + sweepVx * 0.03;
          s.vy += (dy / dist) * push + sweepVy * 0.03;
          s.angVel += ((dx > 0 ? 1 : -1) * push) * 0.015;
        }

        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.angVel;
        s.vx *= 0.88;
        s.vy *= 0.88;
        s.angVel *= 0.86;

        // Keep scraps within gentle desk padding and out of the main left headline block
        if (s.x < 40) { s.x = 40; s.vx *= -0.5; }
        if (s.x > width - 40) { s.x = width - 40; s.vx *= -0.5; }
        if (s.y < 70) { s.y = 70; s.vy *= -0.5; }
        if (s.y > height - 45) { s.y = height - 45; s.vy *= -0.5; }
        if (s.x < width * 0.5 && s.y > height * 0.22 && s.y < height * 0.7) {
          s.vx += 0.55;
          s.vy += s.y < height * 0.46 ? -0.45 : 0.45;
        }

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.shadowColor = 'rgba(28, 20, 12, 0.16)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(s.canvas, -70, -52, 140, 104);
        ctx.restore();
      }

      // Update & paint Jagged Organic Paper Crumbs with contact shadows on the paper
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
        ctx.shadowColor = 'rgba(26, 18, 10, 0.22)';
        ctx.shadowBlur = 3.5;
        ctx.shadowOffsetX = 1.2;
        ctx.shadowOffsetY = 2.4;

        ctx.fillStyle = c.fill;
        ctx.strokeStyle = c.shade;
        ctx.lineWidth = 0.7;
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
    <div className="ink-paper-root relative min-h-screen w-full overflow-x-hidden bg-[#f2e9d6] text-[#191512]">
      <style>{`
        .ink-paper-root .font-literary {
          font-family: 'Cormorant Garamond', 'Instrument Serif', Georgia, serif;
        }
        .ink-paper-root .font-hand {
          font-family: 'Caveat', cursive;
        }
        .ink-paper-root .font-cursive {
          font-family: 'Reenie Beanie', 'Caveat', cursive;
        }
        @keyframes inkWritePath {
          from {
            stroke-dashoffset: var(--len, 1200);
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .ink-write-stroke {
          stroke-dasharray: var(--len, 1200);
          stroke-dashoffset: var(--len, 1200);
          animation: inkWritePath var(--dur, 1.3s) cubic-bezier(0.22, 0.85, 0.36, 1) var(--delay, 0.1s) forwards;
        }
        @keyframes inkDotPop {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 0.9;
          }
        }
        .ink-dot-pop {
          transform-origin: center;
          opacity: 0;
          animation: inkDotPop 0.3s ease-out var(--delay, 1.1s) forwards;
        }
      `}</style>

      {/* SVG Filters: Organic Cotton Paper Grain & Wet Ink Bleed into Paper Fibers */}
      <svg className="pointer-events-none fixed h-0 w-0 opacity-0" aria-hidden="true">
        <defs>
          <filter id="ink-bleed">
            <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.45" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="cotton-tooth">
            <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      {/* Global Paper Grain Tooth Layer + Warm Desk Edge Vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.065] mix-blend-multiply"
        style={{ filter: 'url(#cotton-tooth)' }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 52% 40%, rgba(255,250,240,0.4) 0%, rgba(242,233,214,0.12) 60%, rgba(182,158,120,0.34) 100%)',
        }}
      />

      {/* Archival Manuscript Top Margin Navigation (Ink Stamps & Hand-Underlined Links — zero SaaS pills) */}
      <header className="relative z-20 flex items-center justify-between border-b border-[#191512]/15 bg-[#f4ecda]/80 px-5 py-3.5 sm:pl-24 sm:pr-12">
        <div className="flex items-center gap-3.5">
          {/* Traditional Crimson Hankō Chop Seal */}
          <div
            className="flex h-9 w-9 rotate-[-3deg] items-center justify-center border-2 border-[#b83324] font-literary text-base font-semibold tracking-tight text-[#b83324]"
            style={{ filter: 'url(#ink-bleed)' }}
          >
            AQ
          </div>
          <div>
            <span className="font-literary text-2xl font-semibold tracking-tight text-[#191512]">
              Atelier Quill
            </span>
            <span className="font-hand ml-3 hidden text-lg text-[#6a5d4c] sm:inline">
              ~ Folio № 16 · Ink &amp; Cotton Rag
            </span>
          </div>
        </div>

        <nav className="hidden items-center gap-8 font-hand text-xl text-[#3c3328] md:flex">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="border-b border-transparent transition hover:border-[#b83324] hover:text-[#191512]"
          >
            I. Ink Desk
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
            className="border-b border-transparent transition hover:border-[#b83324] hover:text-[#191512]"
          >
            II. Torn Folios
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('colophon')?.scrollIntoView({ behavior: 'smooth' })}
            className="border-b border-transparent transition hover:border-[#b83324] hover:text-[#191512]"
          >
            III. Write &amp; Seal
          </button>
        </nav>

        {/* Torn Bookmark Counter Tag */}
        <div className="flex items-center gap-2 border border-[#191512]/30 bg-[#faf4e6] px-3.5 py-1.5 font-hand text-lg text-[#191512] shadow-sm">
          <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#b83324]" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M13 6.5V13a3 3 0 0 1-6 0V5.5a2 2 0 0 1 4 0V12a1 1 0 0 1-2 0V6" strokeLinecap="round" />
          </svg>
          <span>Desk Folios ({keptCount})</span>
        </div>
      </header>

      {/* SECTION I: Interactive Paper Manuscript Sheet — Live SVG Ink Writing, Pen Scribble Canvas & Paper Crumbs */}
      <section
        id="desk"
        ref={heroRef}
        className="relative flex min-h-[calc(100vh-66px)] w-full flex-col justify-between overflow-hidden"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(44, 72, 108, 0.08) 35px, rgba(44, 72, 108, 0.08) 36px)',
        }}
      >
        {/* Double Crimson Vertical Ledger Margin Rule */}
        <div className="pointer-events-none absolute inset-y-0 left-7 w-px bg-[#b83324]/30 sm:left-16" />
        <div className="pointer-events-none absolute inset-y-0 left-8 w-px bg-[#b83324]/15 sm:left-[68px]" />

        {/* Subtle Tea / Coffee Ring Watermark on Desk Right Corner */}
        <svg
          viewBox="0 0 160 160"
          className="pointer-events-none absolute right-14 top-10 h-44 w-44 opacity-[0.075] mix-blend-multiply"
          fill="none"
        >
          <circle cx="80" cy="80" r="64" stroke="#6f4824" strokeWidth="5.5" />
          <circle cx="82" cy="78" r="59" stroke="#85582e" strokeWidth="2" strokeDasharray="18 7 40 12" />
        </svg>

        {/* Layer 1: Fountain Pen Ink Canvas (multiply blend mode embeds ink natively onto ruled lines) */}
        <canvas
          ref={inkCanvasRef}
          className="pointer-events-none absolute inset-0 z-[4] h-full w-full mix-blend-multiply"
        />

        {/* Layer 2: Interactive Paper Crumbs & Torn Scraps Canvas */}
        <canvas
          ref={crumbsCanvasRef}
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full"
        />

        {/* Hero Two-Column Manuscript Surface */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between px-10 py-8 sm:pl-24 sm:pr-12 lg:py-10">
          {/* Top Ink Margin Scribble Meta */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="font-hand text-xl text-[#b83324]">
              <span className="border-b border-dashed border-[#b83324]/50 pb-0.5">
                Entry № 16 — written slowly in soot &amp; cotton
              </span>
            </div>

            <div className="font-hand text-lg text-[#5e5243]">
              Sweep your pen to scribble ink · Brush paper crumbs aside · Click pad to write
            </div>
          </div>

          {/* Center Manuscript Grid: Animated Self-Writing Ink Hero (Left) + Torn Interactive Notepad (Right) */}
          <div className="my-auto grid items-center gap-10 py-4 lg:grid-cols-12">
            {/* Left Side: Handwritten Self-Writing Calligraphy Manifesto */}
            <div className="lg:col-span-7" key={writeKey}>
              <div className="font-hand mb-1 flex items-center gap-2 text-2xl text-[#b83324]">
                <span>~ freshly inked manuscript, never pixels ~</span>
              </div>

              <h1 className="font-literary text-5xl font-medium leading-[1.06] tracking-tight text-[#191512] sm:text-7xl">
                Every thought{' '}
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
                      stroke="#191512"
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
                  {/* Animated Hand-Drawn Vermilion Circle Loop */}
                  <svg
                    viewBox="0 0 310 92"
                    className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]"
                    fill="none"
                    style={{ filter: 'url(#ink-bleed)' }}
                  >
                    <path
                      d="M20,56 C4,26 62,10 165,12 C258,14 298,42 276,66 C248,88 52,86 24,58 C12,46 42,26 98,20"
                      stroke="#b83324"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="ink-write-stroke"
                      style={{ '--len': 760, '--dur': '1.25s', '--delay': '0.45s' } as React.CSSProperties}
                    />
                  </svg>
                </span>
                <br />
                on{' '}
                {/* Author Proof Correction Metaphor: struck-through typed word replaced cleanly below by handwritten ink */}
                <span className="relative inline-block text-[#756756]/60">
                  digital grids
                  <svg
                    viewBox="0 0 280 24"
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-5 w-full -translate-y-1/2"
                    fill="none"
                  >
                    <path
                      d="M4,14 C75,8 190,15 274,10"
                      stroke="#b83324"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      className="ink-write-stroke"
                      style={{ '--len': 290, '--dur': '0.6s', '--delay': '0.95s' } as React.CSSProperties}
                    />
                  </svg>
                </span>
                <span className="font-hand mt-1.5 block rotate-[-1deg] text-4xl font-bold text-[#191512] sm:text-5xl">
                  ↳ torn paper &amp; crumbs.
                </span>
              </h1>

              {/* Animated Expressive Fountain-Pen Calligraphic Flourish Signature Below Headline */}
              <svg
                viewBox="0 0 540 58"
                className="pointer-events-none mt-4 h-12 w-full max-w-md"
                fill="none"
                style={{ filter: 'url(#ink-bleed)' }}
              >
                <path
                  d="M6,34 C46,10 82,48 118,22 C152,-2 170,48 214,24 C252,4 294,42 356,22 C412,6 472,30 518,16"
                  stroke="#191512"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="ink-write-stroke"
                  style={{ '--len': 640, '--dur': '1.35s', '--delay': '0.7s' } as React.CSSProperties}
                />
                <circle
                  cx="528"
                  cy="14"
                  r="3.2"
                  fill="#b83324"
                  className="ink-dot-pop"
                  style={{ '--delay': '1.85s' } as React.CSSProperties}
                />
                <circle
                  cx="536"
                  cy="21"
                  r="1.8"
                  fill="#191512"
                  className="ink-dot-pop"
                  style={{ '--delay': '1.95s' } as React.CSSProperties}
                />
              </svg>

              <p className="font-literary mt-2 max-w-xl text-xl leading-relaxed text-[#352d24]">
                Move your pen to leave wet calligraphic strokes soaked directly into the ledger fibers, brush torn paper crumbs aside, or pen a live note on pinned rag paper.
              </p>

              {/* Tactile Desk Controls (Stamped Margins, NO rounded black SaaS pills!) */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    scatterCounterRef.current += 1;
                  }}
                  className="inline-flex items-center gap-2 border-2 border-[#b83324] bg-[#b83324] px-5 py-2.5 font-hand text-xl font-bold text-[#faf4e6] shadow-[3px_3px_0_rgba(25,21,18,0.85)] transition hover:-translate-y-0.5 hover:bg-[#9c281b]"
                >
                  <Feather className="h-4 w-4" />
                  <span>Shake Paper Crumbs</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    wipeCounterRef.current += 1;
                  }}
                  className="inline-flex items-center gap-2 border border-[#191512]/50 bg-[#faf4e6]/95 px-4 py-2.5 font-hand text-xl font-semibold text-[#191512] shadow-[2px_2px_0_rgba(25,21,18,0.2)] transition hover:bg-white"
                >
                  <Eraser className="h-4 w-4" />
                  <span>Blot Page Ink</span>
                </button>

                <button
                  type="button"
                  onClick={() => setWriteKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 border border-[#191512]/35 bg-transparent px-4 py-2.5 font-hand text-xl text-[#191512] transition hover:border-[#b83324] hover:text-[#b83324]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Rewrite Ink</span>
                </button>

                <button
                  type="button"
                  onClick={() => document.getElementById('folios')?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-1 border-b-2 border-[#191512]/40 px-2 py-2 font-hand text-xl text-[#191512] transition hover:border-[#b83324] hover:text-[#b83324]"
                >
                  <span>Read Folios</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right Side: Interactive Pinned Torn Notepad where User Actually Writes in Ink */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-[430px] rotate-[1.4deg] border border-[#191512]/20 bg-[#fcf7ea] px-7 pb-10 pt-8 shadow-[0_22px_40px_rgba(28,20,10,0.16)]">
                {/* Semi-Translucent Masking Tape Holding Torn Sheet to Desk */}
                <div className="pointer-events-none absolute -top-3.5 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 bg-[#dfd0ad]/80 shadow-sm" />

                {/* Corner Binder Paperclip SVG */}
                <svg
                  viewBox="0 0 36 64"
                  className="pointer-events-none absolute -top-5 right-7 h-12 w-7 text-[#6b5c49]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                >
                  <path d="M26 16v28a9 9 0 0 1-18 0V14a6 6 0 0 1 12 0v26a3 3 0 0 1-6 0V18" strokeLinecap="round" />
                </svg>

                <div className="flex items-center justify-between border-b border-[#b83324]/30 pb-2.5">
                  <span className="font-hand text-xl font-bold text-[#b83324]">
                    Pinned Sheet · Write Your Own Ink Note
                  </span>
                  <button
                    type="button"
                    onClick={cycleNotePrompt}
                    className="font-hand shrink-0 whitespace-nowrap border border-[#191512]/25 px-2.5 py-0.5 text-sm text-[#4a3e30] transition hover:border-[#b83324] hover:text-[#b83324]"
                  >
                    New Prompt ↻
                  </button>
                </div>

                {/* Live Editable Ruled Ink Pad */}
                <div
                  className="mt-2 min-h-[205px]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0px, transparent 33px, rgba(39, 68, 108, 0.14) 33px, rgba(39, 68, 108, 0.14) 34px)',
                  }}
                >
                  <textarea
                    aria-label="Write your handwritten ink note on pinned paper"
                    rows={6}
                    value={liveNote}
                    onChange={(e) => setLiveNote(e.target.value)}
                    className="font-hand w-full resize-none bg-transparent pt-0.5 text-[25px] leading-[34px] outline-none"
                    style={{ color: INKS[inkIdx].hex }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="font-cursive text-2xl text-[#3f3529]">— Ink Desk Draft</span>

                  <button
                    type="button"
                    onClick={() => setNoteChopStamped((v) => !v)}
                    className={`rotate-[-5deg] border-2 px-2.5 py-0.5 font-literary text-xs font-semibold uppercase tracking-widest transition ${
                      noteChopStamped
                        ? 'border-[#b83324] text-[#b83324] opacity-100'
                        : 'border-[#191512]/25 text-[#191512]/40 opacity-70'
                    }`}
                    style={noteChopStamped ? { filter: 'url(#ink-bleed)' } : undefined}
                  >
                    {noteChopStamped ? 'SEALED · 印' : 'STAMP CHOP'}
                  </button>
                </div>

                {/* Jagged Torn Bottom Paper Edge */}
                <svg
                  viewBox="0 0 400 18"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-3.5 left-0 h-4 w-full"
                >
                  <polygon
                    points="0,0 400,0 400,6 382,16 364,5 346,15 325,4 304,17 283,6 262,15 240,5 218,16 196,4 175,15 152,5 130,17 108,6 86,14 64,4 42,16 20,5 0,13"
                    fill="#fcf7ea"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Bottom Ink Well Selector Dock (Positioned right of WebMagazine's bottom-left WM pill) */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-1.5 border border-[#191512]/30 bg-[#faf4e6]/95 px-3 py-1.5 shadow-[3px_3px_0_rgba(25,21,18,0.16)]">
              <span className="font-hand pr-1 text-lg text-[#5e5243]">Dip Nib Ink:</span>
              {INKS.map((ink, idx) => (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => setInkIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 font-hand text-lg transition ${
                    inkIdx === idx
                      ? 'bg-[#191512] font-bold text-[#faf4e6]'
                      : 'text-[#3c3328] hover:bg-[#191512]/10'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: ink.hex }}
                  />
                  <span>{ink.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Serrated Full-Bleed Torn Paper Divider Transition */}
      <div className="relative -mt-4 w-full overflow-hidden leading-none">
        <svg viewBox="0 0 1200 32" preserveAspectRatio="none" className="block h-8 w-full">
          <path
            d="M0,0 L1200,0 L1200,14 L1162,28 L1120,10 L1076,26 L1035,8 L992,27 L946,11 L902,25 L858,9 L816,28 L772,12 L728,27 L682,9 L638,26 L594,10 L550,28 L508,11 L465,25 L420,9 L378,27 L334,12 L292,26 L246,10 L204,28 L160,11 L118,27 L76,9 L36,24 L0,12 Z"
            fill="#f2e9d6"
          />
        </svg>
      </div>

      {/* SECTION II: Torn Folios & Archival Rag Specimens */}
      <section id="folios" className="relative z-10 bg-[#e8dec7] py-20 px-6 sm:pl-24 sm:pr-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-5 border-b border-[#191512]/20 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-hand text-2xl text-[#b83324]">II. Archival Cotton &amp; Pigment Specimens</p>
              <h2 className="font-literary mt-1 text-4xl font-medium italic tracking-tight text-[#191512] sm:text-6xl">
                Torn folios pressed with raw ink &amp; crumbs.
              </h2>
            </div>

            {/* Handwritten Tab Filters with Active Crimson Circle */}
            <div className="flex flex-wrap gap-3 font-hand text-xl">
              {(['ALL', 'COTTON', 'INK & PULP'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStockFilter(cat)}
                  className={`px-4 py-1.5 transition ${
                    stockFilter === cat
                      ? 'border-2 border-[#b83324] bg-[#faf4e6] font-bold text-[#b83324] shadow-[2px_2px_0_rgba(184,51,36,0.3)]'
                      : 'border border-[#191512]/25 bg-[#f4ecda]/70 text-[#4a3e30] hover:bg-[#faf4e6]'
                  }`}
                >
                  {cat === 'ALL' ? 'All Folios' : cat === 'COTTON' ? 'Cotton Sheets' : 'Soot & Gall Inks'}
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
                      ? 'border-[#b83324] bg-[#fcf7ea] shadow-[0_20px_38px_rgba(25,21,18,0.14)]'
                      : 'border-[#191512]/20 bg-[#f7efde] hover:-translate-y-1 hover:shadow-xl'
                  }`}
                  style={{ transform: `rotate(${idx % 2 === 0 ? '-0.7deg' : '0.7deg'})` }}
                >
                  {/* Translucent Archival Tape Strip */}
                  <div className="pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-1 bg-[#d8c8a2]/85 shadow-sm" />

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-hand text-xl font-bold text-[#b83324]">
                        {stock.code} · {stock.weight}
                      </span>
                      <h3 className="font-literary mt-0.5 text-3xl font-semibold tracking-tight text-[#191512]">
                        {stock.name}
                      </h3>
                      <p className="font-hand text-lg text-[#6a5d4c]">{stock.origin}</p>
                    </div>

                    {/* Glued Paper Sample Chip with Tiny Embedded Paper Crumbs */}
                    <div
                      className="relative h-16 w-16 shrink-0 rotate-6 border border-black/20 shadow-sm"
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

                  {/* Ink Marginalia Quote */}
                  <p className="font-hand mt-3 rotate-[-0.8deg] text-xl text-[#b83324]">
                    ~ “{stock.handNote}”
                  </p>

                  <p className="font-literary mt-2 text-lg leading-relaxed text-[#382f25]">
                    {stock.body}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#191512]/15 pt-4">
                    <div className="font-hand flex gap-3 text-lg text-[#4a3e30]">
                      <span>· {stock.absorbency}</span>
                      <span>· {stock.dryTime}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setKeptCount((c) => c + 1);
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#191512] bg-[#191512] px-4 py-1.5 font-hand text-lg font-bold text-[#faf4e6] transition hover:border-[#b83324] hover:bg-[#b83324]"
                    >
                      <span>Keep Scrap · ${stock.price}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION III: Aged Desk Blotter & Wax-Sealed Broadsheet Letter (100% Warm Tactile Paper) */}
      <section
        id="colophon"
        className="relative z-10 border-t border-[#191512]/20 bg-[#dcd0b6] py-20 px-6 sm:pl-24 sm:pr-12"
      >
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Press Ledger Ticket Selector */}
          <div className="lg:col-span-5">
            <p className="font-hand text-2xl text-[#b83324]">III. Letterpress &amp; Wax Seal Press</p>
            <h2 className="font-literary mt-1 text-4xl font-medium italic leading-tight text-[#191512] sm:text-6xl">
              Sign the broadsheet &amp; press the seal.
            </h2>
            <p className="font-literary mt-4 text-xl leading-relaxed text-[#382f25]">
              Inspecting <strong className="font-semibold text-[#191512]">{activeStock.name}</strong> ({activeStock.weight}). Choose your edition below and script your colophon line on the letterpress sheet.
            </p>

            <div className="mt-7 space-y-3">
              {EDITIONS.map((ed, idx) => (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => setEditionIdx(idx)}
                  className={`flex w-full items-center justify-between border px-4 py-3.5 text-left transition ${
                    editionIdx === idx
                      ? 'border-[#b83324] bg-[#fcf7ea] shadow-[3px_3px_0_rgba(184,51,36,0.28)]'
                      : 'border-[#191512]/20 bg-[#f2e8d4] text-[#4a3e30] hover:bg-[#faf4e6]'
                  }`}
                >
                  <div>
                    <span className="font-literary block text-xl font-semibold text-[#191512]">{ed.label}</span>
                    <span className="font-hand text-lg text-[#6a5d4c]">{ed.spec}</span>
                  </div>
                  <span className="font-hand text-2xl font-bold text-[#b83324]">{ed.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Centerfold Letter Sheet with Wax Seal Press */}
          <div className="lg:col-span-7">
            <div className="relative border border-[#191512]/25 bg-[#fcf7ea] p-8 shadow-[0_24px_48px_rgba(32,24,14,0.16)] sm:p-10">
              {/* Subtle Vertical Letterpress Fold Line */}
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-black/[0.05]" />

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#b83324]/30 pb-3.5">
                <span className="font-hand text-xl font-bold text-[#b83324]">
                  BROADSHEET PROOF · {activeStock.code}
                </span>
                <span className="font-hand text-2xl font-bold text-[#191512]">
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
                  <span className="font-hand block text-lg text-[#6a5d4c]">
                    Handwritten Broadsheet Colophon:
                  </span>
                  <div
                    className="mt-1"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(44, 72, 108, 0.14) 35px, rgba(44, 72, 108, 0.14) 36px)',
                    }}
                  >
                    <textarea
                      rows={3}
                      value={letterBody}
                      onChange={(e) => {
                        setLetterBody(e.target.value);
                        setWaxSealed(false);
                      }}
                      className="font-hand w-full resize-none bg-transparent text-[26px] leading-[36px] text-[#191512] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="font-hand block text-lg text-[#6a5d4c]">Scribe Signature:</span>
                  <input
                    type="text"
                    value={signature}
                    onChange={(e) => {
                      setSignature(e.target.value);
                      setWaxSealed(false);
                    }}
                    className="font-cursive w-full border-b border-[#191512]/35 bg-transparent py-1 text-3xl text-[#1d3659] outline-none focus:border-[#b83324]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 border-2 border-[#b83324] bg-[#b83324] px-6 py-2.5 font-hand text-xl font-bold text-[#faf4e6] shadow-[3px_3px_0_rgba(25,21,18,0.8)] transition hover:bg-[#9c281b]"
                  >
                    {waxSealed ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Vermilion Wax Seal Pressed</span>
                      </>
                    ) : (
                      <span>Press Vermilion Wax Seal</span>
                    )}
                  </button>

                  {/* Organic Scalloped Vermilion Wax Seal Crest */}
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-full border-4 transition duration-500 ${
                      waxSealed
                        ? 'scale-100 rotate-[-10deg] border-[#b83324] bg-[#b83324]/90 text-[#fcf7ea] shadow-[0_6px_14px_rgba(184,51,36,0.45)]'
                        : 'scale-90 rotate-0 border-dashed border-[#191512]/25 text-[#191512]/35'
                    }`}
                    style={waxSealed ? { filter: 'url(#ink-bleed)' } : undefined}
                  >
                    <span className="font-literary text-center text-[11px] font-semibold leading-tight tracking-widest uppercase">
                      {waxSealed ? (
                        <>
                          SEALED
                          <br />
                          № XVI
                        </>
                      ) : (
                        <>
                          UNSEALED
                          <br />
                          DRAFT
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-[#191512]/20 pt-7 sm:flex-row sm:items-center">
          <span className="font-hand text-2xl text-[#191512]">
            Handwritten &amp; typeset at Atelier Quill · Kyoto &amp; Montreal · Template № 16
          </span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1.5 border-b border-[#191512]/40 font-hand text-xl text-[#191512] transition hover:border-[#b83324] hover:text-[#b83324]"
          >
            <span>Return to Ink Desk</span>
            <ArrowUp className="h-4 w-4" />
          </button>
        </footer>
      </section>
    </div>
  );
}
