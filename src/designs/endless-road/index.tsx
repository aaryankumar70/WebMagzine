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
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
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
    blockCode: '№ 01 · WEST',
    shopName: 'Kinetic Labs Flagship',
    side: 'left',
    blockIndex: 0,
    staggerZ: 0,
    productName: 'Monolith 01 Object',
    category: 'OBJECTS',
    price: 680,
    accent: '#e4be84',
    edition: 'Machined Alloy · Ltd 200',
    img: '/assets/editorial-object.jpg',
    variants: ['Brushed Bronze', 'Matte Basalt'],
    summary: 'Architectural desk monolith precision-milled from solid billet with micro-sandblasted chamfer edges.',
  },
  {
    id: 'nordic-acoustic',
    blockCode: '№ 01 · EAST',
    shopName: 'Nordic Wave Boutique',
    side: 'right',
    blockIndex: 0,
    staggerZ: 170,
    productName: 'Helix Reference Speaker',
    category: 'AUDIO',
    price: 890,
    accent: '#d99864',
    edition: 'Champagne Bronze & Walnut',
    img: '/assets/via-solis-audio.jpg',
    variants: ['Champagne Walnut', 'Smoked Espresso'],
    summary: 'Warm acoustic reference monitor crafted from brushed bronze grating, solid walnut cheeks, and basalt base.',
  },
  {
    id: 'solis-architecture',
    blockCode: '№ 02 · WEST',
    shopName: 'Solis Atelier House',
    side: 'left',
    blockIndex: 1,
    staggerZ: 0,
    productName: 'Travertine Arch Lamp',
    category: 'LIGHTING',
    price: 540,
    accent: '#f0c78e',
    edition: '2700K Alabaster Glow',
    img: '/assets/via-solis-lamp.jpg',
    variants: ['Roman Travertine', 'Aged Brass'],
    summary: 'Sculptural minimalist luminaire pairing a carved limestone plinth, curved brushed brass arm, and warm alabaster dome.',
  },
  {
    id: 'kyoto-apothecary',
    blockCode: '№ 02 · EAST',
    shopName: 'Kuro Apothecary',
    side: 'right',
    blockIndex: 1,
    staggerZ: 170,
    productName: 'Hinoki & Amber Flacon',
    category: 'OBJECTS',
    price: 215,
    accent: '#c9885b',
    edition: 'Cold-Pressed Extract 100ml',
    img: '/assets/via-solis-fragrance.jpg',
    variants: ['Smoked Amber', 'Clear Glass'],
    summary: 'Small-batch cedarwood & smoked vetiver extrait bottled in architectural amber glass with turned black walnut cap.',
  },
  {
    id: 'oslo-club',
    blockCode: '№ 03 · WEST',
    shopName: 'Oslo Court Provisions',
    side: 'left',
    blockIndex: 2,
    staggerZ: 0,
    productName: 'Grand Tour Club Cap',
    category: 'APPAREL',
    price: 165,
    accent: '#c8b28e',
    edition: 'Structured Twill Edition',
    img: '/assets/gems-oslo-tennis.jpg',
    variants: ['Raw Chalk', 'Stone Taupe'],
    summary: 'Unstructured six-panel club edition cut from washed Japanese cotton twill with tonal embroidery.',
  },
  {
    id: 'aomu-apparatus',
    blockCode: '№ 03 · EAST',
    shopName: 'Aomu Glass Foundry',
    side: 'right',
    blockIndex: 2,
    staggerZ: 170,
    productName: 'Smoked Optical Vessel Set',
    category: 'LIGHTING',
    price: 290,
    accent: '#c3997e',
    edition: 'Mouth-Blown Borosilicate',
    img: '/assets/gems-aomu.jpg',
    variants: ['Amethyst Smoke', 'Frosted Sand'],
    summary: 'Weighted studio vessels hand-blown to diffuse twilight candlelight softly across timber and plaster shelving.',
  },
  {
    id: 'casa-pietra',
    blockCode: '№ 04 · WEST',
    shopName: 'Casa Pietra Gallery',
    side: 'left',
    blockIndex: 3,
    staggerZ: 0,
    productName: 'Cast Limestone Pavilion',
    category: 'OBJECTS',
    price: 440,
    accent: '#d6ae7a',
    edition: 'Numbered Edition of 40',
    img: '/assets/editorial-arch.jpg',
    variants: ['Sand Travertine', 'Charcoal Slate'],
    summary: 'Brutalist tabletop sculptural study inspired by colonnade thresholds and coastal sunset shadows.',
  },
  {
    id: 'mira-spiral',
    blockCode: '№ 04 · EAST',
    shopName: 'Verdant Pavilion Annex',
    side: 'right',
    blockIndex: 3,
    staggerZ: 170,
    productName: 'Prism Floor Sculpture',
    category: 'LIGHTING',
    price: 760,
    accent: '#bfa091',
    edition: 'Architectural Light Column',
    img: '/assets/spiral-installation.jpg',
    variants: ['Warm Copper', 'Dusk Violet'],
    summary: 'Laminated glass light installation throwing shifting dusk reflections across raw plaster and stone floors.',
  },
  {
    id: 'coastal-liner',
    blockCode: '№ 05 · WEST',
    shopName: 'Mare Editorial Outfitters',
    side: 'left',
    blockIndex: 4,
    staggerZ: 0,
    productName: 'Basalt Coast Trench',
    category: 'APPAREL',
    price: 590,
    accent: '#c9a678',
    edition: 'Waxed Technical Nylon',
    img: '/assets/editorial-coastal.jpg',
    variants: ['Espresso Slate', 'Driftwood Sand'],
    summary: 'Weather-sealed coastal outer shell designed with generous storm lapel and antique horn hardware.',
  },
  {
    id: 'alloy-works',
    blockCode: '№ 05 · EAST',
    shopName: 'Brushed Alloy Salon',
    side: 'right',
    blockIndex: 4,
    staggerZ: 170,
    productName: 'Chromatic Sound Form',
    category: 'AUDIO',
    price: 940,
    accent: '#e4be84',
    edition: 'Hand-Spun Mirror Alloy',
    img: '/assets/metalab-chrome.jpg',
    variants: ['Warm Mirror', 'Satin Nickel'],
    summary: 'Limited-run acoustic sculpture calibrated to disperse crisp near-field sound from its curved outer skin.',
  },
];

// Spatial promenade constants shared identically by basalt road, stone slab joints, brass curbs, arches, and L/R boutiques
const LOOP_SPAN = 3000;
const BLOCK_SPACING = 600;
const Z_MIN = -2550;
const FOCAL = 470;
const ROAD_HALF_WORLD = 305;
const SHOULDER_WORLD = 512;
const GROUND_DROP_LOW = 232;
const GROUND_DROP_HIGH = 305;

function wrapDepth(val: number): number {
  return ((((val - Z_MIN) % LOOP_SPAN) + LOOP_SPAN) % LOOP_SPAN) + Z_MIN;
}

export default function EndlessRoadDesign() {
  const stageRef = useRef<HTMLElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const shopElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const dashElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const slabElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const gateElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const leftCurbRef = useRef<SVGLineElement>(null);
  const rightCurbRef = useRef<SVGLineElement>(null);
  const roadPolyRef = useRef<SVGPolygonElement>(null);
  const odometerElRef = useRef<HTMLSpanElement>(null);

  const targetTravelRef = useRef(360);
  const currentTravelRef = useRef(360);
  const pitchMixRef = useRef(0);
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

  // Ambient golden-hour dust motes drifting across the twilight horizon
  useEffect(() => {
    const canvas = dustCanvasRef.current;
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

    const motes = Array.from({ length: 30 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      vx: (Math.random() - 0.5) * 0.00016,
      r: 0.8 + Math.random() * 1.5,
      alpha: 0.25 + Math.random() * 0.5,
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
        ctx.fillStyle = '#f6d4a3';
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

  // Seamless wheel-lock endless promenade travel (native wheel cleanly drives road when scrollY <= 14)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current || window.scrollY > 14) return;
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

  // Core 60fps Endless Projection Loop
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
        targetTravelRef.current += dt * 155;
      }

      currentTravelRef.current += (targetTravelRef.current - currentTravelRef.current) * 0.1;
      const travel = currentTravelRef.current;

      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      const vpX = w * 0.5;
      const horizonY = h * (0.45 - pitchMixRef.current * 0.08);
      const groundDrop = GROUND_DROP_LOW + pitchMixRef.current * (GROUND_DROP_HIGH - GROUND_DROP_LOW);

      // Honed basalt promenade trapezoid & brushed champagne brass curbs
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

      // 12 Receding Travertine / Basalt Paving Cross-Seams across the road
      for (let i = 0; i < 12; i++) {
        const el = slabElsRef.current[i];
        if (!el) continue;
        const baseZ = -2550 + i * (LOOP_SPAN / 12);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(85, FOCAL - z);
        const y = horizonY + groundDrop * p;
        const slabHalfW = ROAD_HALF_WORLD * p;
        let alpha = 0.24;
        if (z < -2150) alpha = Math.max(0, (z - -2550) / 400) * 0.24;
        if (z > 240) alpha = Math.max(0, 1 - (z - 240) / 140) * 0.24;

        el.style.transform = `translate3d(${(vpX - slabHalfW).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.width = `${(slabHalfW * 2).toFixed(1)}px`;
        el.style.opacity = alpha.toFixed(3);
      }

      // 14 Endless Recessed Brass Center Markers
      for (let i = 0; i < 14; i++) {
        const el = dashElsRef.current[i];
        if (!el) continue;
        const baseZ = -2550 + i * (LOOP_SPAN / 14);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(80, FOCAL - z);
        const y = horizonY + groundDrop * p;
        const dashW = Math.max(2, 8 * p);
        const dashH = Math.max(5, 48 * p);
        let alpha = 0.78;
        if (z < -2150) alpha = Math.max(0, (z - -2550) / 400) * 0.78;
        if (z > 240) alpha = Math.max(0, 1 - (z - 240) / 140) * 0.78;

        el.style.transform = `translate3d(${(vpX - dashW * 0.5).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.width = `${dashW.toFixed(1)}px`;
        el.style.height = `${dashH.toFixed(1)}px`;
        el.style.opacity = alpha.toFixed(3);
      }

      // 6 Architectural Bronze Colonnade Portals
      for (let i = 0; i < 6; i++) {
        const el = gateElsRef.current[i];
        if (!el) continue;
        const baseZ = -2400 + i * (LOOP_SPAN / 6);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const halfSpan = Math.min(w * 0.82, 380 * p);
        const botY = horizonY + groundDrop * p;
        const archH = Math.max(36, 250 * p);
        let alpha = 0.42;
        if (z < -2100) alpha = Math.max(0, (z - -2550) / 450) * 0.42;
        if (z > 100) alpha = Math.max(0, 1 - (z - 100) / 140) * 0.42;

        el.style.transform = `translate3d(${(vpX - halfSpan).toFixed(1)}px, ${(botY - archH).toFixed(1)}px, 0)`;
        el.style.width = `${(halfSpan * 2).toFixed(1)}px`;
        el.style.height = `${archH.toFixed(1)}px`;
        el.style.opacity = alpha.toFixed(3);
      }

      // 10 Flanking Grounded Roadside Hoardings / Billboard Banners
      const mobileCompress = w < 768 ? 0.62 : 1;
      for (let i = 0; i < ROAD_SHOPS.length; i++) {
        const el = shopElsRef.current[i];
        if (!el) continue;
        const shop = ROAD_SHOPS[i];
        const baseZ = Z_MIN + shop.blockIndex * BLOCK_SPACING + shop.staggerZ;
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const scale = Math.min(Math.max(p, 0.14), 1.24) * mobileCompress;
        const sideSign = shop.side === 'left' ? -1 : 1;
        const groundY = horizonY + groundDrop * p;
        const shoulderOffset = SHOULDER_WORLD * (w < 768 ? 0.6 : 1) * p;
        const centerX = vpX + sideSign * shoulderOffset;

        let alpha = 1;
        if (z < -2000) alpha = Math.max(0, (z - Z_MIN) / 550);
        else if (z > 90) alpha = Math.max(0, 1 - (z - 90) / 170);

        const cantDeg = sideSign * (17 - Math.min(p, 1.1) * 5);
        // Anchor exact bottom-center footing flush on the road shoulder plane
        el.style.transform = `translate3d(${centerX.toFixed(1)}px, ${groundY.toFixed(1)}px, 0) translate(-50%, -100%) perspective(960px) rotateY(${cantDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.transformOrigin = '50% 100%';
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
    <div className="min-h-screen w-full bg-[#150f0c] text-[#f5ede0] selection:bg-[#d8b07a] selection:text-[#150f0c]">
      {/* Fixed Minimal Smoked-Bronze Promenade Header */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 border-b border-[#e4be84]/15 bg-[#18110d]/80 px-4 py-3 backdrop-blur-xl sm:px-8">
        <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e4be84] shadow-[0_0_12px_rgba(228,190,132,0.75)]" />
          <span className="font-serif-editorial text-xl tracking-wide text-[#f7f0e4]">Via Solis</span>
          <span className="hidden rounded-full border border-[#e4be84]/30 bg-[#e4be84]/10 px-2.5 py-0.5 font-mono-code text-[10px] tracking-wider text-[#e8c691] lg:inline">
            NO. 17 · PROMENADE
          </span>
        </div>

        <nav className="hidden shrink-0 items-center gap-5 whitespace-nowrap text-xs font-medium text-[#d8cab6]/80 sm:flex">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-[#f7f0e4]"
          >
            Promenade
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-[#f7f0e4]"
          >
            Directory
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('dispatch')?.scrollIntoView({ behavior: 'smooth' })}
            className="whitespace-nowrap transition hover:text-[#f7f0e4]"
          >
            Salon
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
          <button
            type="button"
            onClick={toggleElevation}
            className="hidden whitespace-nowrap rounded-full border border-[#e4be84]/25 bg-[#f5ede0]/5 px-3 py-1.5 font-mono-code text-[11px] text-[#e6d5bc] transition hover:bg-[#e4be84]/15 sm:inline-flex"
          >
            {elevatedView ? 'Street Eye' : 'High Cam'}
          </button>

          <button
            type="button"
            onClick={() => setCruising((c) => !c)}
            className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono-code text-[11px] transition ${
              cruising
                ? 'border-[#e4be84] bg-[#e4be84]/20 text-[#f5dfba]'
                : 'border-[#e4be84]/25 bg-[#f5ede0]/10 text-[#f5ede0] hover:bg-[#e4be84]/20'
            }`}
          >
            {cruising ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{cruising ? 'Cruising' : 'Auto-Cruise'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-[#e8c691] px-3.5 py-1.5 text-xs font-bold text-[#18110d] transition hover:bg-[#f6e3c1]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag ({totalBagCount})</span>
          </button>
        </div>
      </header>

      {/* SECTION I: Golden-Hour Endless Basalt Promenade & Flanking Luxury Vitrines */}
      <section
        id="boulevard"
        ref={stageRef}
        className="relative h-screen w-full overflow-hidden select-none"
        style={{
          background:
            'linear-gradient(180deg, #16100d 0%, #2d1e17 20%, #633b2a 37%, #b8734d 45%, #322119 54%, #18110d 78%, #100b08 100%)',
        }}
      >
        <canvas ref={dustCanvasRef} className="pointer-events-none absolute inset-0 z-0" />

        {/* Warm Setting Sun Disc & Atmospheric Haze right at the Vanishing Horizon */}
        <div
          className="pointer-events-none absolute left-1/2 top-[43%] z-[1] h-44 w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(252, 214, 162, 0.62) 0%, rgba(217, 138, 95, 0.28) 46%, transparent 74%)',
          }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-[45%] z-[1] h-16 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-md"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 236, 204, 0.92) 0%, rgba(242, 178, 121, 0.45) 55%, transparent 78%)',
          }}
        />

        {/* Editorial Hero Masthead Resting Cleanly Above Horizon Dusk */}
        <div className="pointer-events-none relative z-20 mx-auto max-w-4xl px-6 pt-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e4be84]/35 bg-[#1b130f]/55 px-3.5 py-0.5 font-mono-code text-[10px] uppercase tracking-[0.24em] text-[#ecd0a0] backdrop-blur-sm">
            <Compass className="h-3 w-3 text-[#e4be84]" />
            <span>GOLDEN-HOUR ARCADE · ENDLESS PROMENADE</span>
          </div>
          <h1 className="mt-2.5 font-serif-editorial text-4xl font-normal tracking-tight text-[#fbf5ea] sm:whitespace-nowrap sm:text-5xl">
            Walk the endless <span className="italic text-[#ecc88d]">promenade.</span>
          </h1>
        </div>

        {/* Continuous Honed Basalt Road Surface & Brushed Champagne-Brass Curbs */}
        <svg className="pointer-events-none absolute inset-0 z-[2] h-full w-full">
          <defs>
            <linearGradient id="promenadeStone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c432c" stopOpacity="0.9" />
              <stop offset="22%" stopColor="#2e211b" stopOpacity="0.96" />
              <stop offset="68%" stopColor="#1b1410" stopOpacity="1" />
              <stop offset="100%" stopColor="#100b08" stopOpacity="1" />
            </linearGradient>
          </defs>
          <polygon ref={roadPolyRef} fill="url(#promenadeStone)" />
          <line ref={leftCurbRef} stroke="#e4be84" strokeWidth="2.4" strokeOpacity="0.82" />
          <line ref={rightCurbRef} stroke="#d69f70" strokeWidth="2.4" strokeOpacity="0.82" />
        </svg>

        {/* Horizontal Receding Stone Paving Slab Joints */}
        <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                slabElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e8c691]/60 to-transparent will-change-transform"
            />
          ))}
        </div>

        {/* Architectural Bronze Colonnade Light Portals */}
        <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                gateElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 rounded-t-2xl border-x border-t border-[#e4be84]/30 will-change-transform"
              style={{
                boxShadow: 'inset 0 2px 18px rgba(242, 189, 128, 0.16)',
              }}
            />
          ))}
        </div>

        {/* Recessed Brass Boulevard Center Markers */}
        <div className="pointer-events-none absolute inset-0 z-[4] overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                dashElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 rounded-full bg-gradient-to-b from-[#f6d9ab] via-[#d99d66] to-[#8f5b38] will-change-transform"
            />
          ))}
        </div>

        {/* Left & Right Grounded Roadside Highway Hoardings / Banners */}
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
              className="group absolute left-0 top-0 flex w-[340px] cursor-pointer flex-col items-center will-change-transform"
            >
              {/* Overhead Billboard Spotlight Sconce Arms */}
              <div className="flex w-[260px] items-end justify-between px-4">
                {[0, 1, 2].map((lamp) => (
                  <div key={lamp} className="flex flex-col items-center">
                    <span
                      className="h-1.5 w-7 rounded-t-sm"
                      style={{
                        backgroundColor: shop.accent,
                        boxShadow: `0 4px 16px ${shop.accent}`,
                      }}
                    />
                    <span className="h-2.5 w-[2px] bg-[#3a2a1e]" />
                  </div>
                ))}
              </div>

              {/* Wide Architectural Hoarding Frame with Side Thickness Bevel */}
              <div
                className={`relative h-[188px] w-full overflow-hidden rounded-[3px] border-[3px] border-[#261b13] bg-[#140e0a] ring-1 ring-[#e4be84]/45 shadow-[0_26px_64px_rgba(6,3,1,0.78)] transition duration-200 group-hover:ring-[#f4d7a4] ${
                  shop.side === 'left' ? 'border-l-[7px] border-l-[#18100a]' : 'border-r-[7px] border-r-[#18100a]'
                }`}
              >
                {/* Full-Bleed Campaign Poster Photography */}
                <img
                  src={shop.img}
                  alt={shop.productName}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

                {/* Warm Overhead Spotlight Wash + Editorial Bottom Scrim */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 0%, rgba(255,226,184,0.22) 0%, transparent 56%), linear-gradient(180deg, rgba(16,11,8,0.58) 0%, rgba(16,11,8,0.08) 42%, rgba(14,9,6,0.92) 100%)',
                  }}
                />

                {/* Subtle Glowing Canopy Accent Trim */}
                <div
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    backgroundColor: shop.accent,
                    boxShadow: `0 2px 14px ${shop.accent}`,
                  }}
                />

                {/* Minimal Outdoor Billboard Campaign Typography */}
                <div className="relative z-10 flex h-full flex-col justify-between p-4">
                  <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-[0.22em]">
                    <span className="text-[#f5dfba]" style={{ textShadow: '0 1px 6px rgba(0,0,0,0.85)' }}>
                      {shop.blockCode} · {shop.category}
                    </span>
                    <span
                      className="border-b border-[#e4be84]/70 pb-0.5 text-xs font-bold text-[#fbf4e9]"
                      style={{ textShadow: '0 1px 6px rgba(0,0,0,0.9)' }}
                    >
                      ${shop.price}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono-code text-[9px] uppercase tracking-[0.24em] text-[#e4be84]">
                        {shop.shopName}
                      </p>
                      <h3 className="truncate font-serif-editorial text-2xl leading-tight text-[#fbf5ea] sm:text-[26px]">
                        {shop.productName}
                      </h3>
                    </div>

                    <span className="shrink-0 border-b border-[#e8c691] pb-0.5 font-mono-code text-[10px] font-bold uppercase tracking-[0.18em] text-[#f5dfba] transition group-hover:border-white group-hover:text-white">
                      View →
                    </span>
                  </div>
                </div>
              </div>

              {/* Twin Brushed-Bronze Structural Support Pylons + Cross-Tie + Ground Plinth */}
              <div className="relative flex h-[76px] w-[206px] justify-between px-4">
                <div
                  className="h-full w-[9px] shadow-[inset_2px_0_3px_rgba(246,214,162,0.22)]"
                  style={{
                    background: 'linear-gradient(90deg, #16100b 0%, #3b2a1e 50%, #140d09 100%)',
                  }}
                />
                {/* Structural Steel Crossbar Brace */}
                <div className="pointer-events-none absolute inset-x-5 top-5 h-[3px] bg-[#2a1d14] opacity-90" />
                <div
                  className="h-full w-[9px] shadow-[inset_2px_0_3px_rgba(246,214,162,0.22)]"
                  style={{
                    background: 'linear-gradient(90deg, #16100b 0%, #3b2a1e 50%, #140d09 100%)',
                  }}
                />
              </div>

              {/* Grounded Concrete / Basalt Plinth Footing + Contact Shadow */}
              <div className="h-[8px] w-[216px] rounded-t-[2px] border-t border-[#e4be84]/35 bg-[#1b140f] shadow-[0_6px_14px_rgba(0,0,0,0.9)]" />
              <div className="h-[6px] w-[240px] rounded-full bg-black/65 blur-[4px]" />
            </div>
          ))}
        </div>

        {/* Opaque Bottom-Right Telemetry Controls (zero bleed over brass road stripes, clear of WM #17) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-wrap items-center justify-end gap-2.5 px-6 sm:pr-10">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#e4be84]/30 bg-[#16100c]/92 px-3.5 py-2 shadow-xl backdrop-blur-md">
            <Navigation className="h-3.5 w-3.5 text-[#e4be84]" />
            <span className="font-mono-code text-[11px] text-[#c7b398]">WALK:</span>
            <span ref={odometerElRef} className="font-mono-code text-[11px] font-bold text-[#fbf4e9]">
              0.6 KM
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={advanceBlock}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4be84]/55 bg-[#2a1d16]/95 px-4 py-2 font-mono-code text-[11px] font-semibold text-[#f3dfb8] shadow-xl transition hover:bg-[#e4be84] hover:text-[#18110d]"
            >
              <span>Advance +1 Block</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4be84]/30 bg-[#16100c]/92 px-4 py-2 text-xs font-semibold text-[#f6ede0] shadow-xl transition hover:bg-[#2a1d16]"
            >
              <span>All Shops</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION II: Sunlit Travertine Limestone Directory (high-contrast editorial light section) */}
      <section id="directory" className="border-t border-[#d8c4a6] bg-[#efe7da] px-6 py-24 text-[#1c1510] sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-[#1c1510]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-[#9b6637]">
                ARCADE DIRECTORY · WEST &amp; EAST COLONNADES
              </p>
              <h2 className="mt-2 font-serif-editorial text-4xl font-normal tracking-tight text-[#1c1510] sm:text-6xl">
                Every flagship along the <span className="italic">promenade.</span>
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
                      ? 'bg-[#1c1510] font-bold text-[#f5ede0]'
                      : 'border border-[#1c1510]/20 bg-white/55 text-[#4d3d2f] hover:border-[#9b6637]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDirectory.map((shop) => (
              <div
                key={shop.id}
                onClick={() => {
                  setSelectedShop(shop);
                  setSelectedVariantIdx(0);
                }}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-[#1c1510]/12 bg-[#f8f3eb] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#9b6637]/60 hover:shadow-[0_24px_48px_rgba(38,24,12,0.12)]"
              >
                <div className="flex items-center justify-between font-mono-code text-[10px] uppercase tracking-widest">
                  <span className="font-bold text-[#9b6637]">{shop.blockCode}</span>
                  <span className="text-[#786552]">{shop.side === 'left' ? '← WEST CURB' : 'EAST CURB →'}</span>
                </div>

                <div className="mt-3 h-48 w-full overflow-hidden rounded-xl border border-[#1c1510]/10 bg-[#dfd4c3]">
                  <img
                    src={shop.img}
                    alt={shop.productName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono-code text-[10px] uppercase tracking-wider text-[#786552]">
                      {shop.shopName}
                    </p>
                    <h3 className="mt-0.5 truncate font-serif-editorial text-2xl leading-tight text-[#1c1510]">
                      {shop.productName}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#1c1510]/15 bg-white px-3 py-1 font-mono-code text-xs font-bold text-[#1c1510]">
                    ${shop.price}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5c4a3a]">
                  {shop.summary}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1c1510]/10 pt-3.5">
                  <span className="truncate font-mono-code text-[10px] text-[#786552]">{shop.edition}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToBag(shop, shop.variants[0]);
                    }}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-[#1c1510] px-3.5 py-1.5 text-[11px] font-bold text-[#f5ede0] transition hover:bg-[#9b6637]"
                  >
                    <span>+ Quick Bag</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION III: Smoked Walnut Salon & Endless Return */}
      <section id="dispatch" className="border-t border-[#e4be84]/15 bg-[#140e0a] px-6 py-24 sm:px-12">
        <div className="mx-auto grid max-w-6xl gap-10 rounded-3xl border border-[#e4be84]/25 bg-gradient-to-br from-[#2d1e17] via-[#1c130e] to-[#120c09] p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono-code text-xs uppercase tracking-[0.22em] text-[#e4be84]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>PRIVATE EVENING SALON</span>
            </div>
            <h2 className="mt-3 font-serif-editorial text-4xl font-normal tracking-tight text-[#fbf4e9] sm:text-6xl">
              Window-shopping bathed in <span className="italic text-[#ecc88d]">amber dusk.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#cbb8a0]">
              Explore ten architectural boutiques arranged endlessly along a honed basalt &amp; brushed-brass promenade—complete with variant inspection and unified multi-salon bag reservation.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setCruising(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#e8c691] px-6 py-3 text-xs font-bold text-[#18110d] transition hover:bg-[#f6e3c1]"
            >
              <span>Return &amp; Cruise Promenade</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#e4be84]/30 px-5 py-2.5 text-xs font-semibold text-[#f5ede0] transition hover:bg-[#e4be84]/15"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Open Salon Bag ({totalBagCount})</span>
            </button>
          </div>
        </div>

        <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-[#e4be84]/15 pl-20 pt-8 text-xs text-[#a5917a] sm:flex-row sm:items-center sm:pl-24">
          <span className="font-serif-editorial text-base text-[#e8c691]">Via Solis 17 Promenade © 2026</span>
          <span>10 Roadside Flagships · Sunset Limestone &amp; Bronze Edition</span>
        </footer>
      </section>

      {/* Product Vitrine Inspection Modal */}
      {selectedShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedShop(null)}
        >
          <div
            className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl border border-[#e4be84]/30 bg-[#1a130f] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedShop(null)}
              aria-label="Close storefront modal"
              className="absolute right-4 top-4 z-10 rounded-full border border-[#e4be84]/30 bg-[#140e0a]/75 p-2 text-[#f5ede0] transition hover:bg-[#e8c691] hover:text-[#140e0a]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-72 bg-[#120d0a] md:col-span-6 md:h-auto">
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
                  <span className="text-[#b8a48c]">{selectedShop.category}</span>
                </div>
                <p className="mt-1.5 font-mono-code text-[11px] text-[#e4be84]">{selectedShop.shopName}</p>
                <h3 className="mt-1 font-serif-editorial text-3xl text-[#fbf4e9]">{selectedShop.productName}</h3>
                <p className="mt-1 font-mono-code text-lg font-bold text-[#e8c691]">${selectedShop.price}</p>
                <p className="mt-3 text-xs leading-relaxed text-[#d2c0a9]">{selectedShop.summary}</p>

                <div className="mt-5">
                  <span className="font-mono-code block text-[10px] uppercase tracking-widest text-[#b8a48c]">
                    Material / Finish Edition
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedShop.variants.map((v, vIdx) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariantIdx(vIdx)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          selectedVariantIdx === vIdx
                            ? 'border-[#e4be84] bg-[#e4be84]/20 text-[#fbf4e9]'
                            : 'border-[#e4be84]/20 text-[#b8a48c] hover:border-[#e4be84]/50'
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
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e8c691] py-3 text-xs font-bold text-[#18110d] transition hover:bg-[#f6e3c1]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Add to Salon Bag · ${selectedShop.price}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Salon Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-[#e4be84]/25 bg-[#17110d] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#e4be84]/20 pb-4">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-[#e4be84]" />
                  <h3 className="font-serif-editorial text-xl tracking-wide text-[#fbf4e9]">Salon Bag</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Close shopping bag"
                  className="rounded-full p-1.5 text-[#b8a48c] transition hover:bg-[#e4be84]/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 max-h-[62vh] space-y-3 overflow-y-auto">
                {bagItems.length === 0 ? (
                  <p className="py-12 text-center text-xs text-[#b8a48c]">
                    Your salon bag is empty. Select any boutique along the promenade to inspect pieces.
                  </p>
                ) : (
                  bagItems.map((entry, idx) => (
                    <div
                      key={`${entry.product.id}-${entry.variant}`}
                      className="flex items-center gap-3 rounded-2xl border border-[#e4be84]/15 bg-[#241a14]/75 p-3"
                    >
                      <img
                        src={entry.product.img}
                        alt={entry.product.productName}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#fbf4e9]">{entry.product.productName}</p>
                        <p className="font-mono-code text-[10px] text-[#b8a48c]">
                          {entry.variant} · ${entry.product.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono-code text-xs text-[#f5ede0]">
                        <button
                          type="button"
                          onClick={() => updateBagQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="rounded border border-[#e4be84]/25 p-1 hover:bg-[#e4be84]/15"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center">{entry.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="rounded border border-[#e4be84]/25 px-1.5 py-0.5 hover:bg-[#e4be84]/15"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-[#e4be84]/20 pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#b8a48c]">Estimated Total</span>
                <span className="font-mono-code text-base font-bold text-[#fbf4e9]">${bagSubtotal}</span>
              </div>
              <button
                type="button"
                disabled={bagItems.length === 0}
                onClick={() => setCheckedOut(true)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e8c691] py-3 text-xs font-bold text-[#18110d] transition hover:bg-[#f6e3c1] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {checkedOut ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Reservation Confirmed · Salon Ready</span>
                  </>
                ) : (
                  <span>Reserve Promenade Order</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
