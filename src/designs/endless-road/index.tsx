import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Compass,
  Minus,
  Navigation,
  Play,
  Pause,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';

type ShopCategory = 'OBJECTS' | 'AUDIO' | 'LIGHTING' | 'APPAREL';

interface RoadShopProduct {
  id: string;
  blockCode: string;
  shopName: string;
  side: 'left' | 'right';
  blockIndex: number;
  staggerZ: number;
  productName: string;
  category: ShopCategory;
  price: number;
  accent: string;
  edition: string;
  img: string;
  variants: string[];
  summary: string;
}

interface BagItem {
  product: RoadShopProduct;
  variant: string;
  qty: number;
}

const ROAD_SHOPS: RoadShopProduct[] = [
  {
    id: 'kinetic-chrono',
    blockCode: 'BLK 01 · WEST',
    shopName: 'Kinetic Labs Flagship',
    side: 'left',
    blockIndex: 0,
    staggerZ: 0,
    productName: 'Aero Monolith 01 Watch',
    category: 'OBJECTS',
    price: 680,
    accent: '#38bdf8',
    edition: 'Grade-5 Titanium · Ltd 200',
    img: '/assets/editorial-object.jpg',
    variants: ['Brushed Slate', 'Matte Obsidian'],
    summary: 'Milled monolithic timepiece with recessed sapphire bevel and micro-sandblasted lug geometry.',
  },
  {
    id: 'nordic-acoustic',
    blockCode: 'BLK 01 · EAST',
    shopName: 'Nordic Wave Boutique',
    side: 'right',
    blockIndex: 0,
    staggerZ: 170,
    productName: 'Helix Field Speaker',
    category: 'AUDIO',
    price: 890,
    accent: '#a78bfa',
    edition: 'Anodized Aluminum · Hi-Res',
    img: '/assets/metalab-chrome.jpg',
    variants: ['Chrome Mirror', 'Anodized Cobalt'],
    summary: 'Omnidirectional studio reference monitor sculpted from spun alloy with acoustic diffraction ribs.',
  },
  {
    id: 'solis-architecture',
    blockCode: 'BLK 02 · WEST',
    shopName: 'Solis Atelier House',
    side: 'left',
    blockIndex: 1,
    staggerZ: 0,
    productName: 'Travertine Arch Lamp',
    category: 'LIGHTING',
    price: 540,
    accent: '#fbbf24',
    edition: 'Warm 2700K Diffused',
    img: '/assets/editorial-arch.jpg',
    variants: ['Roman Limestone', 'Smoked Bronze'],
    summary: 'Architectural desk luminaire casting indirect amber wash through CNC-carved travertine flutes.',
  },
  {
    id: 'kyoto-botanica',
    blockCode: 'BLK 02 · EAST',
    shopName: 'Kuro Botanical Store',
    side: 'right',
    blockIndex: 1,
    staggerZ: 170,
    productName: 'Hinoki & Vetiver Flacon',
    category: 'OBJECTS',
    price: 215,
    accent: '#34d399',
    edition: 'Cold-Pressed 100ml',
    img: '/assets/editorial-botanical.jpg',
    variants: ['Smoked Glass', 'Clear Apothecary'],
    summary: 'Small-batch cedarwood extract housed in weighted blown amber glass with lathe-turned cap.',
  },
  {
    id: 'oslo-club',
    blockCode: 'BLK 03 · WEST',
    shopName: 'Oslo Court Provisions',
    side: 'left',
    blockIndex: 2,
    staggerZ: 0,
    productName: 'Grand Tour Club Knit',
    category: 'APPAREL',
    price: 310,
    accent: '#facc15',
    edition: 'Heavy Merino Weave',
    img: '/assets/gems-oslo-tennis.jpg',
    variants: ['Chalk Cream', 'Forest Green'],
    summary: 'Lofty structured Italian merino court pullover engineered for crisp drape and breathability.',
  },
  {
    id: 'aomu-apparatus',
    blockCode: 'BLK 03 · EAST',
    shopName: 'Aomu Glass Foundry',
    side: 'right',
    blockIndex: 2,
    staggerZ: 170,
    productName: 'Cobalt Apothecary Trio',
    category: 'LIGHTING',
    price: 290,
    accent: '#60a5fa',
    edition: 'Borosilicate Vessel Set',
    img: '/assets/gems-aomu.jpg',
    variants: ['Midnight Cobalt', 'Frosted Mist'],
    summary: 'Hand-blown optical vessels formulated to refract ambient light across gallery shelving.',
  },
  {
    id: 'horizon-mobile',
    blockCode: 'BLK 04 · WEST',
    shopName: 'Veloce Telemetry Shop',
    side: 'left',
    blockIndex: 3,
    staggerZ: 0,
    productName: 'Route Companion Dock',
    category: 'AUDIO',
    price: 420,
    accent: '#22d3ee',
    edition: 'Magnetic Billet Mount',
    img: '/assets/gems-mobile-ui.jpg',
    variants: ['Silver Raw', 'Carbon Anodized'],
    summary: 'Machined desktop audio & telemetry cradle with precision haptic rotary encoder.',
  },
  {
    id: 'mira-spiral',
    blockCode: 'BLK 04 · EAST',
    shopName: 'Verdant Pavilion Annex',
    side: 'right',
    blockIndex: 3,
    staggerZ: 170,
    productName: 'Dichroic Prism Totem',
    category: 'LIGHTING',
    price: 760,
    accent: '#c084fc',
    edition: 'Architectural Sculpture',
    img: '/assets/spiral-installation.jpg',
    variants: ['Prism Violet', 'Cyan Horizon'],
    summary: 'Modular laminated dichroic glass column projecting chromatic bands across concrete surfaces.',
  },
  {
    id: 'coastal-liner',
    blockCode: 'BLK 05 · WEST',
    shopName: 'Mare Editorial Outfitters',
    side: 'left',
    blockIndex: 4,
    staggerZ: 0,
    productName: 'Salt-Weathered Shell Coat',
    category: 'APPAREL',
    price: 590,
    accent: '#38bdf8',
    edition: '3-Layer Japanese Nylon',
    img: '/assets/editorial-coastal.jpg',
    variants: ['Storm Navy', 'Fog Slate'],
    summary: 'Storm-sealed technical trench coat with taped interior seams and articulated storm cuffs.',
  },
  {
    id: 'apex-helmet',
    blockCode: 'BLK 05 · EAST',
    shopName: 'Quadrant Moto Vault',
    side: 'right',
    blockIndex: 4,
    staggerZ: 170,
    productName: 'Carbon Apex Visor 04',
    category: 'APPAREL',
    price: 940,
    accent: '#a3e635',
    edition: 'Autoclave Carbon Weave',
    img: '/assets/lando-front.jpg',
    variants: ['Volt Neon Spec', 'Raw Carbon Satin'],
    summary: 'Wind-tunnel validated carbon racing shell featuring optical panoramic visor lockdown.',
  },
];

// Spatial road parameters shared identically by perspective tarmac, center dashes, lamps, and L/R boutiques
const LOOP_SPAN = 3000;
const BLOCK_SPACING = 600;
const Z_MIN = -2550;
const FOCAL = 470;
const ROAD_HALF_WORLD = 300;
const SHOULDER_WORLD = 460;
const GROUND_DROP_LOW = 235;
const GROUND_DROP_HIGH = 310;

function wrapDepth(val: number): number {
  return ((((val - Z_MIN) % LOOP_SPAN) + LOOP_SPAN) % LOOP_SPAN) + Z_MIN;
}

export default function EndlessRoadDesign() {
  const stageRef = useRef<HTMLElement>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const shopElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const dashElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const gateElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const leftCurbRef = useRef<SVGLineElement>(null);
  const rightCurbRef = useRef<SVGLineElement>(null);
  const roadPolyRef = useRef<SVGPolygonElement>(null);
  const odometerElRef = useRef<HTMLSpanElement>(null);

  // Physics travel refs (mutated smoothly at 60fps with zero React re-renders during scroll)
  const targetTravelRef = useRef(360);
  const currentTravelRef = useRef(360);
  const pitchMixRef = useRef(0); // 0 = classic deep highway, 1 = elevated skyview
  const isCruisingRef = useRef(false);
  const hoveredShopRef = useRef(false);
  const modalOpenRef = useRef(false);

  const [cruising, setCruising] = useState(false);
  const [elevatedView, setElevatedView] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ShopCategory>('ALL');
  const [selectedShop, setSelectedShop] = useState<RoadShopProduct | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [checkedOut, setCheckedOut] = useState(false);

  isCruisingRef.current = cruising;
  modalOpenRef.current = selectedShop !== null || bagOpen;

  // Ambient night sky & glowing road particles canvas
  useEffect(() => {
    const canvas = starCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d')!;
    let rafId = 0;
    let inView = true;

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    obs.observe(stage);

    const motes = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.00018,
      r: 0.8 + Math.random() * 1.4,
      alpha: 0.3 + Math.random() * 0.55,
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
      for (const m of motes) {
        m.x = (m.x + m.vx + 1) % 1;
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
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

  // Infinite wheel, touch & keyboard capture on the endless road hero
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      // Only hijack scroll into the endless avenue when viewing the top road stage
      if (window.scrollY > 14) return;
      e.preventDefault();
      targetTravelRef.current += e.deltaY * 1.15;
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (modalOpenRef.current || window.scrollY > 14) return;
      const y = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - y;
      touchStartY = y;
      targetTravelRef.current += dy * 2.1;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current || window.scrollY > 14) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        targetTravelRef.current += 220;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        targetTravelRef.current -= 220;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Core 60fps Endless Projection Loop (projects left/right boutiques, highway lane stripes & gantry light arches)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let inView = true;
    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    obs.observe(stage);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!inView || document.hidden) return;

      if (isCruisingRef.current && !hoveredShopRef.current && !modalOpenRef.current) {
        targetTravelRef.current += dt * 165;
      }

      currentTravelRef.current += (targetTravelRef.current - currentTravelRef.current) * 0.1;
      const travel = currentTravelRef.current;

      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      const vpX = w * 0.5;
      const horizonY = h * (0.45 - pitchMixRef.current * 0.08);
      const groundDrop = GROUND_DROP_LOW + pitchMixRef.current * (GROUND_DROP_HIGH - GROUND_DROP_LOW);

      // Update continuous SVG road trapezoid matching bottom viewport perspective exactly
      if (roadPolyRef.current && leftCurbRef.current && rightCurbRef.current) {
        const pFar = FOCAL / (FOCAL - Z_MIN);
        const topW = ROAD_HALF_WORLD * pFar;
        const topY = horizonY + groundDrop * pFar;
        const pBottom = Math.max(1.2, (h - horizonY) / groundDrop);
        const botW = ROAD_HALF_WORLD * pBottom;
        const lx1 = (vpX - topW).toFixed(1);
        const rx1 = (vpX + topW).toFixed(1);
        const lx2 = (vpX - botW).toFixed(1);
        const rx2 = (vpX + botW).toFixed(1);
        const ty = topY.toFixed(1);
        roadPolyRef.current.setAttribute('points', `${lx1},${ty} ${rx1},${ty} ${rx2},${h} ${lx2},${h}`);
        leftCurbRef.current.setAttribute('x1', lx1);
        leftCurbRef.current.setAttribute('y1', ty);
        leftCurbRef.current.setAttribute('x2', lx2);
        leftCurbRef.current.setAttribute('y2', String(h));
        rightCurbRef.current.setAttribute('x1', rx1);
        rightCurbRef.current.setAttribute('y1', ty);
        rightCurbRef.current.setAttribute('x2', rx2);
        rightCurbRef.current.setAttribute('y2', String(h));
      }

      // 14 Endless Highway Center Dashes
      for (let i = 0; i < 14; i++) {
        const el = dashElsRef.current[i];
        if (!el) continue;
        const baseZ = -2550 + i * (LOOP_SPAN / 14);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(80, FOCAL - z);
        const y = horizonY + groundDrop * p;
        const dashW = Math.max(2, 10 * p);
        const dashH = Math.max(6, 56 * p);
        let alpha = 0.85;
        if (z < -2150) alpha = Math.max(0, (z - -2550) / 400) * 0.85;
        if (z > 240) alpha = Math.max(0, 1 - (z - 240) / 140) * 0.85;

        el.style.transform = `translate3d(${(vpX - dashW * 0.5).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.width = `${dashW.toFixed(1)}px`;
        el.style.height = `${dashH.toFixed(1)}px`;
        el.style.opacity = alpha.toFixed(3);
      }

      // 6 Illuminated Overhead Highway Light Arches
      for (let i = 0; i < 6; i++) {
        const el = gateElsRef.current[i];
        if (!el) continue;
        const baseZ = -2400 + i * (LOOP_SPAN / 6);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const halfSpan = Math.min(w * 0.8, 370 * p);
        const botY = horizonY + groundDrop * p;
        const archH = Math.max(36, 260 * p);
        let alpha = 0.48;
        if (z < -2100) alpha = Math.max(0, (z - -2550) / 450) * 0.48;
        if (z > 100) alpha = Math.max(0, 1 - (z - 100) / 140) * 0.48;

        el.style.transform = `translate3d(${(vpX - halfSpan).toFixed(1)}px, ${(botY - archH).toFixed(1)}px, 0)`;
        el.style.width = `${(halfSpan * 2).toFixed(1)}px`;
        el.style.height = `${archH.toFixed(1)}px`;
        el.style.opacity = alpha.toFixed(3);
      }

      // 10 Left & Right Side Boutique Product Shops
      const mobileCompress = w < 768 ? 0.68 : 1;
      for (let i = 0; i < ROAD_SHOPS.length; i++) {
        const el = shopElsRef.current[i];
        if (!el) continue;
        const shop = ROAD_SHOPS[i];
        const baseZ = Z_MIN + shop.blockIndex * BLOCK_SPACING + shop.staggerZ;
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const scale = Math.min(Math.max(p, 0.14), 1.32) * mobileCompress;
        const sideSign = shop.side === 'left' ? -1 : 1;
        const groundY = horizonY + groundDrop * p;
        const shoulderOffset = SHOULDER_WORLD * (w < 768 ? 0.64 : 1) * p;
        const centerX = vpX + sideSign * shoulderOffset;

        let alpha = 1;
        if (z < -2000) alpha = Math.max(0, (z - Z_MIN) / 550);
        else if (z > 90) alpha = Math.max(0, 1 - (z - 90) / 170);

        const cantDeg = sideSign * (15 - Math.min(p, 1.1) * 5);
        el.style.transform = `translate3d(${centerX.toFixed(1)}px, ${groundY.toFixed(1)}px, 0) translate(-50%, -94%) perspective(900px) rotateY(${cantDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round(500 + z * 0.15));
        el.style.pointerEvents = alpha > 0.28 ? 'auto' : 'none';
      }

      if (odometerElRef.current) {
        const km = Math.abs(travel / 600).toFixed(1);
        odometerElRef.current.textContent = `${km} KM`;
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  const toggleElevation = () => {
    const next = !elevatedView;
    setElevatedView(next);
    const proxy = { v: pitchMixRef.current };
    gsap.to(proxy, {
      v: next ? 1 : 0,
      duration: 0.75,
      ease: 'power3.inOut',
      onUpdate: () => {
        pitchMixRef.current = proxy.v;
      },
    });
  };

  const advanceBlock = () => {
    targetTravelRef.current += BLOCK_SPACING * 0.52;
  };

  const addToBag = (product: RoadShopProduct, variant: string) => {
    setCheckedOut(false);
    setBagItems((prev) => {
      const idx = prev.findIndex((x) => x.product.id === product.id && x.variant === variant);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { product, variant, qty: 1 }];
    });
  };

  const updateBagQty = (idx: number, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalBagCount = bagItems.reduce((acc, item) => acc + item.qty, 0);
  const bagSubtotal = bagItems.reduce((acc, item) => acc + item.product.price * item.qty, 0);

  const visibleDirectory = useMemo(
    () =>
      categoryFilter === 'ALL'
        ? ROAD_SHOPS
        : ROAD_SHOPS.filter((s) => s.category === categoryFilter),
    [categoryFilter]
  );

  return (
    <div className="min-h-screen w-full bg-[#040714] text-white selection:bg-sky-400 selection:text-[#040714]">
      {/* Fixed Architectural Avenue Header */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-[#050919]/75 px-4 py-3 backdrop-blur-xl sm:px-8">
        <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400 shadow-[0_0_14px_#38bdf8]" />
          <span className="text-sm font-bold tracking-tight">AVENUE 17</span>
          <span className="hidden rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 font-mono-code text-[10px] text-sky-300 lg:inline">
            ENDLESS BOULEVARD
          </span>
        </div>

        <nav className="hidden shrink-0 items-center gap-5 whitespace-nowrap text-xs font-medium text-sky-100/75 sm:flex">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-white"
          >
            Road
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-white"
          >
            Boutiques
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('dispatch')?.scrollIntoView({ behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-white"
          >
            Night Pass
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
          <button
            type="button"
            onClick={toggleElevation}
            className="hidden whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono-code text-[11px] text-sky-100 transition hover:bg-white/15 sm:inline-flex"
          >
            {elevatedView ? 'Street Eye' : 'High Cam'}
          </button>

          <button
            type="button"
            onClick={() => setCruising((c) => !c)}
            className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono-code text-[11px] transition ${
              cruising
                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {cruising ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{cruising ? 'Cruising' : 'Auto-Cruise'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#040714] transition hover:bg-sky-200"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({totalBagCount})</span>
          </button>
        </div>
      </header>

      {/* SECTION I: Infinite 3D Scrolling Highway Lined With Left & Right Boutique Shops */}
      <section
        id="boulevard"
        ref={stageRef}
        className="relative h-screen w-full overflow-hidden select-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(56,189,248,0.22) 0%, rgba(16,42,120,0.45) 30%, #070d26 62%, #030613 100%)',
        }}
      >
        <canvas ref={starCanvasRef} className="pointer-events-none absolute inset-0 z-0" />

        {/* Glowing Horizon Band */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[38%] h-36 blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 248, 0.34), rgba(167, 139, 250, 0.16) 45%, transparent 72%)',
          }}
        />

        {/* Hero Masthead Centered Cleanly Above the Horizon */}
        <div className="pointer-events-none relative z-20 mx-auto max-w-4xl px-6 pt-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-0.5 font-mono-code text-[10px] uppercase tracking-[0.24em] text-sky-200">
            <Compass className="h-3 w-3 text-sky-400" />
            <span>SCROLL ENDLESSLY · SHOPS FLANK BOTH CURBS</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:whitespace-nowrap sm:text-4xl">
            Drive the endless retail avenue.
          </h1>
        </div>

        {/* Continuous Perspective Road Floor & Glowing Side Curbs */}
        <svg className="pointer-events-none absolute inset-0 z-[2] h-full w-full">
          <defs>
            <linearGradient id="roadAsphalt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#122866" stopOpacity="0.85" />
              <stop offset="35%" stopColor="#091230" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#040714" stopOpacity="1" />
            </linearGradient>
          </defs>
          <polygon ref={roadPolyRef} fill="url(#roadAsphalt)" />
          <line ref={leftCurbRef} stroke="#38bdf8" strokeWidth="2.5" strokeOpacity="0.85" />
          <line ref={rightCurbRef} stroke="#a78bfa" strokeWidth="2.5" strokeOpacity="0.85" />
        </svg>

        {/* Illuminated Overhead Light Arches Spanning the Road */}
        <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                gateElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 rounded-t-3xl border-x border-t border-sky-300/35 will-change-transform"
              style={{
                boxShadow: 'inset 0 2px 14px rgba(56,189,248,0.18)',
              }}
            />
          ))}
        </div>

        {/* Endless Scrolling Highway Center Lane Stripes */}
        <div className="pointer-events-none absolute inset-0 z-[4] overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                dashElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 rounded-full bg-gradient-to-b from-amber-300 to-sky-300 will-change-transform"
            />
          ))}
        </div>

        {/* Left & Right Illuminated Roadside Shopfront Pavilions */}
        <div className="absolute inset-0 z-10 overflow-hidden">
          {ROAD_SHOPS.map((shop, idx) => (
            <div
              key={shop.id}
              ref={(el) => {
                shopElsRef.current[idx] = el;
              }}
              onMouseEnter={() => {
                hoveredShopRef.current = true;
              }}
              onMouseLeave={() => {
                hoveredShopRef.current = false;
              }}
              onClick={() => {
                setSelectedShop(shop);
                setSelectedVariantIdx(0);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedShop(shop);
                  setSelectedVariantIdx(0);
                }
              }}
              className="group absolute left-0 top-0 w-[268px] cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-[#070d24]/92 shadow-[0_32px_70px_rgba(0,0,0,0.68)] backdrop-blur-md transition-[border-color] duration-200 hover:border-white/55 will-change-transform"
            >
              {/* Storefront Glowing Architectural Awning Marquee */}
              <div
                className="h-1.5 w-full"
                style={{
                  backgroundColor: shop.accent,
                  boxShadow: `0 0 18px ${shop.accent}`,
                }}
              />

              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2 font-mono-code text-[10px] uppercase tracking-wider">
                  <span style={{ color: shop.accent }}>{shop.blockCode}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-slate-300">
                    {shop.category}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1.5">
                  <Store className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <p className="truncate text-xs font-semibold text-white">{shop.shopName}</p>
                </div>

                {/* Illuminated Boutique Showcase Window */}
                <div className="relative mt-2.5 h-32 w-full overflow-hidden rounded-xl border border-white/15 bg-black/50">
                  <img
                    src={shop.img}
                    alt={shop.productName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050919]/85 via-transparent to-white/5" />
                  <span className="absolute bottom-2 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 font-mono-code text-[10px] font-bold text-white backdrop-blur">
                    ${shop.price}
                  </span>
                  <span className="absolute bottom-2 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#040714] opacity-90 transition group-hover:opacity-100">
                    Inspect <ArrowUpRight className="h-2.5 w-2.5" />
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-white">{shop.productName}</h3>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">{shop.edition}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Highway Telemetry HUD (right-aligned so expanded WM #17 dock never collides) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-wrap items-center justify-end gap-2.5 px-6 sm:pr-10">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-[#060b22]/85 px-3.5 py-1.5 backdrop-blur-md">
            <Navigation className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono-code text-[11px] text-slate-300">DIST:</span>
            <span ref={odometerElRef} className="font-mono-code text-[11px] font-bold text-white">
              0.6 KM
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={advanceBlock}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-4 py-2 font-mono-code text-[11px] font-semibold text-sky-200 backdrop-blur-md transition hover:bg-sky-500/30"
            >
              <span>Drive Forward +1 Block</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <span>All Shops</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION II: Complete Illuminated Boulevard Shop Directory */}
      <section id="directory" className="border-t border-white/10 bg-[#060b22] px-6 py-24 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-sky-400">
                AVENUE DIRECTORY · LEFT &amp; RIGHT CURBS
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Every storefront along the highway.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'OBJECTS', 'AUDIO', 'LIGHTING', 'APPAREL'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
                    categoryFilter === cat
                      ? 'bg-sky-400 font-bold text-[#040714]'
                      : 'border border-white/15 bg-white/[0.04] text-slate-300 hover:border-white/35'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDirectory.map((shop) => (
              <div
                key={shop.id}
                onClick={() => {
                  setSelectedShop(shop);
                  setSelectedVariantIdx(0);
                }}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-[#0a1230] p-5 transition duration-300 hover:-translate-y-1 hover:border-sky-400/50"
              >
                <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-widest">
                  <span style={{ color: shop.accent }}>{shop.blockCode}</span>
                  <span className="text-slate-400">{shop.side === 'left' ? '← LEFT CURB' : 'RIGHT CURB →'}</span>
                </div>

                <div className="mt-3 h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                  <img
                    src={shop.img}
                    alt={shop.productName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono-code text-[10px] uppercase tracking-wider text-slate-400">
                      {shop.shopName}
                    </p>
                    <h3 className="mt-0.5 text-lg font-bold text-white">{shop.productName}</h3>
                  </div>
                  <span className="rounded-full bg-white/10 px-3 py-1 font-mono-code text-xs font-bold text-white">
                    ${shop.price}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {shop.summary}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                  <span className="truncate font-mono-code text-[10px] text-slate-400">{shop.edition}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToBag(shop, shop.variants[0]);
                    }}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#040714] transition hover:bg-sky-300"
                  >
                    <span>+ Quick Bag</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION III: Endless Boulevard Flagship Manifesto & Night Pass */}
      <section id="dispatch" className="border-t border-white/10 bg-[#030510] px-6 py-24 sm:px-12">
        <div className="mx-auto grid max-w-6xl gap-10 rounded-3xl border border-white/15 bg-gradient-to-br from-[#0c1a48] via-[#070d26] to-[#040714] p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono-code text-xs uppercase tracking-[0.22em] text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ARCHITECTURAL RETAIL ENGINE</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Window-shopping along an endless horizon.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">
              Built with zero-rerender 3D projection wrapping both left and right storefronts continuously into infinity, paired with instantaneous boutique product inspection and multi-store bag assembly.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCruising(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-xs font-bold text-[#040714] transition hover:bg-sky-300"
            >
              <span>Launch Endless Road &amp; Cruise</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Review Street Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>

        <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>AVENUE 17 ARCADE © 2026</span>
          <span>10 Roadside Flagships · Endless Scroll Architecture</span>
        </footer>
      </section>

      {/* Product Storefront Inspection Drawer */}
      {selectedShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedShop(null)}
        >
          <div
            className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl border border-white/20 bg-[#080f29] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedShop(null)}
              aria-label="Close storefront modal"
              className="absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-black/50 p-2 text-white transition hover:bg-white hover:text-[#040714]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-72 bg-black md:col-span-6 md:h-auto">
              <img
                src={selectedShop.img}
                alt={selectedShop.productName}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-7 md:col-span-6">
              <div>
                <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-widest">
                  <span style={{ color: selectedShop.accent }}>{selectedShop.blockCode}</span>
                  <span className="text-slate-400">{selectedShop.category}</span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-sky-200/80">{selectedShop.shopName}</p>
                <h3 className="mt-1 text-2xl font-bold text-white">{selectedShop.productName}</h3>
                <p className="mt-1 font-mono-code text-lg font-bold text-white">${selectedShop.price}</p>
                <p className="mt-3 text-xs leading-relaxed text-slate-300">{selectedShop.summary}</p>

                <div className="mt-5">
                  <span className="font-mono-code block text-[10px] uppercase tracking-widest text-slate-400">
                    Finish / Edition Variant
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedShop.variants.map((v, vIdx) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariantIdx(vIdx)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          selectedVariantIdx === vIdx
                            ? 'border-sky-400 bg-sky-400/20 text-white'
                            : 'border-white/15 text-slate-400 hover:border-white/35'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToBag(selectedShop, selectedShop.variants[selectedVariantIdx]);
                  setSelectedShop(null);
                  setBagOpen(true);
                }}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-bold text-[#040714] transition hover:bg-sky-200"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Boulevard Bag · ${selectedShop.price}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Boulevard Street Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#060c24] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-sky-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider">Boulevard Bag</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Close shopping bag"
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3 overflow-y-auto max-h-[62vh]">
                {bagItems.length === 0 ? (
                  <p className="py-12 text-center text-xs text-slate-400">
                    Your avenue bag is empty. Click any left or right roadside shop to inspect products.
                  </p>
                ) : (
                  bagItems.map((entry, idx) => (
                    <div
                      key={`${entry.product.id}-${entry.variant}`}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"
                    >
                      <img
                        src={entry.product.img}
                        alt={entry.product.productName}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-white">{entry.product.productName}</p>
                        <p className="font-mono-code text-[10px] text-slate-400">
                          {entry.variant} · ${entry.product.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono-code text-xs">
                        <button
                          type="button"
                          onClick={() => updateBagQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="rounded border border-white/15 p-1 hover:bg-white/10"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center">{entry.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="rounded border border-white/15 px-1.5 py-0.5 hover:bg-white/10"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Estimated Total</span>
                <span className="font-mono-code text-base font-bold text-white">${bagSubtotal}</span>
              </div>
              <button
                type="button"
                disabled={bagItems.length === 0}
                onClick={() => setCheckedOut(true)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-sky-400 py-3 text-xs font-bold text-[#040714] transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {checkedOut ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Reservation Confirmed · Dispatch Ready</span>
                  </>
                ) : (
                  <span>Reserve Boulevard Order</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
