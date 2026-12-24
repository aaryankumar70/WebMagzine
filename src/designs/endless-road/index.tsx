import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Box,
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
import { Car3DOverlay } from './Car3DOverlay';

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
const ROAD_HALF_WORLD = 470;
const SHOULDER_WORLD = 690;
const GROUND_DROP_LOW = 232;
const GROUND_DROP_HIGH = 305;

function wrapDepth(val: number): number {
  return ((((val - Z_MIN) % LOOP_SPAN) + LOOP_SPAN) % LOOP_SPAN) + Z_MIN;
}

export default function EndlessRoadDesign() {
  const stageRef = useRef<HTMLElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const roadCanvasRef = useRef<HTMLCanvasElement>(null);
  const shopElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const gateElsRef = useRef<Array<HTMLDivElement | null>>([]);
  const car3dCanvasRef = useRef<HTMLCanvasElement>(null);
  const car3dRef = useRef<Car3DOverlay | null>(null);
  const odometerElRef = useRef<HTMLSpanElement>(null);

  const targetTravelRef = useRef(360);
  const currentTravelRef = useRef(360);
  const targetSteerRef = useRef(0);
  const currentSteerRef = useRef(0);
  const pitchMixRef = useRef(0);
  const isCruisingRef = useRef(true);
  const hoveredShopRef = useRef(false);
  const modalOpenRef = useRef(false);
  const orbitModeRef = useRef(false);
  const orbitYawRef = useRef(0.58);
  const orbitPitchRef = useRef(0.24);
  const orbitDraggingRef = useRef(false);
  const orbitLastXRef = useRef(0);
  const orbitLastYRef = useRef(0);
  const handDragRef = useRef({
    active: false,
    startedOnCar: false,
    moved: 0,
    lastX: 0,
    lastY: 0,
  });

  const [cruising, setCruising] = useState(true);
  const [hoveringCar, setHoveringCar] = useState(false);
  const [draggingHand, setDraggingHand] = useState(false);
  const [elevatedView, setElevatedView] = useState(false);
  const [orbitMode, setOrbitMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ShopCategory>('ALL');
  const [selectedShop, setSelectedShop] = useState<RoadShopProduct | null>(null);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [checkedOut, setCheckedOut] = useState(false);

  isCruisingRef.current = cruising;
  orbitModeRef.current = orbitMode;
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
      if (modalOpenRef.current || window.scrollY > 14 || handDragRef.current.active) return;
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
      } else if (e.key === ' ') {
        e.preventDefault();
        setCruising((c) => !c);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (modalOpenRef.current || window.scrollY > 40) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, [role="button"], header')) return;

      if (orbitModeRef.current) {
        orbitDraggingRef.current = true;
        orbitLastXRef.current = e.clientX;
        orbitLastYRef.current = e.clientY;
        return;
      }

      const hitCar = Boolean(car3dRef.current?.hitTestCar(e.clientX, e.clientY));
      handDragRef.current = {
        active: true,
        startedOnCar: hitCar,
        moved: 0,
        lastX: e.clientX,
        lastY: e.clientY,
      };
      setDraggingHand(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (modalOpenRef.current || window.scrollY > 40) return;
      if (orbitModeRef.current) {
        if (orbitDraggingRef.current) {
          const dx = e.clientX - orbitLastXRef.current;
          const dy = e.clientY - orbitLastYRef.current;
          orbitLastXRef.current = e.clientX;
          orbitLastYRef.current = e.clientY;
          orbitYawRef.current -= dx * 0.009;
          orbitPitchRef.current = Math.max(0.08, Math.min(0.85, orbitPitchRef.current + dy * 0.006));
        }
        return;
      }

      if (handDragRef.current.active) {
        const dx = e.clientX - handDragRef.current.lastX;
        const dy = e.clientY - handDragRef.current.lastY;
        handDragRef.current.lastX = e.clientX;
        handDragRef.current.lastY = e.clientY;
        handDragRef.current.moved += Math.hypot(dx, dy);

        // Car stays locked dead-straight in the center lane; vertical drag scrubs forward/back
        targetTravelRef.current -= dy * 2.1;
        return;
      }

      const hit = Boolean(car3dRef.current?.hitTestCar(e.clientX, e.clientY));
      setHoveringCar((prev) => (prev === hit ? prev : hit));
    };

    const onPointerUp = () => {
      orbitDraggingRef.current = false;
      if (handDragRef.current.active) {
        const wasCarTap = handDragRef.current.startedOnCar && handDragRef.current.moved < 8;
        handDragRef.current.active = false;
        handDragRef.current.startedOnCar = false;
        setDraggingHand(false);
        if (wasCarTap) {
          setCruising((c) => !c);
        }
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchmove', onTouchMove, { passive: true });
    stage.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Core 60fps Endless Projection Loop + Textured Asphalt Canvas + Real-Time Three.js 3D Supercar
  useEffect(() => {
    const stage = stageRef.current;
    const roadCanvas = roadCanvasRef.current;
    const carCanvas = car3dCanvasRef.current;
    if (!stage || !roadCanvas || !carCanvas) return;
    const rctx = roadCanvas.getContext('2d')!;
    const car3d = new Car3DOverlay(carCanvas);
    car3dRef.current = car3d;

    // Pre-bake mineral asphalt aggregate speckle tile once for authentic coarse surface texture
    const noiseTile = document.createElement('canvas');
    noiseTile.width = 180;
    noiseTile.height = 180;
    const nctx = noiseTile.getContext('2d')!;
    for (let i = 0; i < 2400; i++) {
      const nx = Math.random() * 180;
      const ny = Math.random() * 180;
      const bright = Math.random() > 0.55;
      nctx.fillStyle = bright
        ? `rgba(218, 186, 148, ${0.03 + Math.random() * 0.055})`
        : `rgba(8, 5, 3, ${0.12 + Math.random() * 0.14})`;
      nctx.fillRect(nx, ny, Math.random() * 1.8 + 0.6, Math.random() * 1.6 + 0.6);
    }
    const asphaltPattern = rctx.createPattern(noiseTile, 'repeat');

    const resizeRoadCanvas = () => {
      const cw = stage.clientWidth || window.innerWidth;
      const ch = stage.clientHeight || window.innerHeight;
      roadCanvas.width = cw;
      roadCanvas.height = ch;
      rctx.setTransform(1, 0, 0, 1, 0, 0);
      car3d.resize(cw, ch);
    };
    resizeRoadCanvas();
    window.addEventListener('resize', resizeRoadCanvas);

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
    let lastKmText = '';

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!inView || document.hidden) return;

      if (isCruisingRef.current && !modalOpenRef.current && !handDragRef.current.active) {
        targetTravelRef.current += dt * 165;
      }

      const prevTravel = currentTravelRef.current;
      currentTravelRef.current += (targetTravelRef.current - currentTravelRef.current) * 0.1;
      const travel = currentTravelRef.current;
      const speed = (travel - prevTravel) / Math.max(dt, 0.008);

      currentSteerRef.current += (targetSteerRef.current - currentSteerRef.current) * 0.08;
      const steerNorm = currentSteerRef.current;
      if (orbitModeRef.current && !orbitDraggingRef.current) {
        orbitYawRef.current += dt * 0.34;
      }

      const w = stage.clientWidth || window.innerWidth;
      const h = stage.clientHeight || window.innerHeight;
      const vpX = w * 0.5;
      const horizonY = h * (0.45 - pitchMixRef.current * 0.08);
      const groundDrop = GROUND_DROP_LOW + pitchMixRef.current * (GROUND_DROP_HIGH - GROUND_DROP_LOW);

      const pFar = FOCAL / (FOCAL - Z_MIN);
      const topW = ROAD_HALF_WORLD * pFar;
      const topY = horizonY + groundDrop * pFar;
      const pBottom = Math.max(1.2, (h - horizonY) / groundDrop);
      const botW = ROAD_HALF_WORLD * pBottom;
      const lx1 = vpX - topW;
      const rx1 = vpX + topW;
      const lx2 = vpX - botW;
      const rx2 = vpX + botW;

      // Render real-time 3D WebGL supercar first to lock wet-road reflections onto exact 3D projection
      const isStopped = !isCruisingRef.current;
      const proj = car3d.update({
        travel,
        speed,
        steerNorm,
        pitchMix: pitchMixRef.current,
        orbitMode: orbitModeRef.current,
        orbitYaw: orbitYawRef.current,
        orbitPitch: orbitPitchRef.current,
        isStopped,
        dt,
        now,
      });
      const carX = proj.loaded ? proj.screenX : vpX;
      const carBaseY = proj.loaded ? Math.min(h - 32, proj.baseY) : h - 98;
      const carW = proj.loaded ? proj.widthPx : Math.min(286, w * 0.34);
      const brakeIntensity = isStopped ? 0.8 : speed < -40 ? Math.min(1, Math.abs(speed) / 360) : 0;

      // === RENDER PHOTOREALISTIC PERSPECTIVE ROAD & SIDEWALKS ===
      rctx.clearRect(0, 0, w, h);

      // 1. Paved dark stone sidewalks / outer shoulders grounding all hoarding plinths
      const sidewalkGrad = rctx.createLinearGradient(0, topY, 0, h);
      sidewalkGrad.addColorStop(0, '#36231a');
      sidewalkGrad.addColorStop(0.28, '#1e1612');
      sidewalkGrad.addColorStop(1, '#0e0a08');
      rctx.fillStyle = sidewalkGrad;
      rctx.fillRect(0, topY, w, h - topY);

      if (asphaltPattern) {
        rctx.save();
        rctx.globalAlpha = 0.35;
        rctx.fillStyle = asphaltPattern;
        rctx.fillRect(0, topY, w, h - topY);
        rctx.restore();
      }

      // Subtle recessed sidewalk slab seams fading smoothly toward the dusk horizon
      rctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const z = wrapDepth(-2550 + i * (LOOP_SPAN / 9) + travel);
        const p = FOCAL / Math.max(85, FOCAL - z);
        const sy = horizonY + groundDrop * p;
        const distFade = Math.min(1, Math.max(0, (sy - topY) / Math.max(40, (h - topY) * 0.42)));
        const sa = (z > 240 ? Math.max(0, 1 - (z - 240) / 140) : 1) * distFade;
        if (sa <= 0.02) continue;
        rctx.strokeStyle = `rgba(210, 174, 128, ${(0.06 * sa).toFixed(3)})`;
        rctx.beginPath();
        rctx.moveTo(0, sy);
        rctx.lineTo(w, sy);
        rctx.stroke();
      }

      // 2. Clipped textured wet-honed asphalt highway corridor
      rctx.save();
      rctx.beginPath();
      rctx.moveTo(lx1, topY);
      rctx.lineTo(rx1, topY);
      rctx.lineTo(rx2, h);
      rctx.lineTo(lx2, h);
      rctx.closePath();
      rctx.clip();

      const roadGrad = rctx.createLinearGradient(0, topY, 0, h);
      roadGrad.addColorStop(0, '#6a412c');
      roadGrad.addColorStop(0.18, '#30221c');
      roadGrad.addColorStop(0.55, '#1b1512');
      roadGrad.addColorStop(1, '#100c09');
      rctx.fillStyle = roadGrad;
      rctx.fillRect(lx2, topY, rx2 - lx2, h - topY);

      if (asphaltPattern) {
        rctx.globalAlpha = 0.6;
        rctx.fillStyle = asphaltPattern;
        rctx.fillRect(lx2, topY, rx2 - lx2, h - topY);
        rctx.globalAlpha = 1;
      }

      // Twin darker polished tire-wear tracks centered across all 3 fixed highway lanes
      for (const trackFrac of [-0.74, -0.5, -0.14, 0.14, 0.5, 0.74]) {
        const tx1 = vpX + topW * trackFrac;
        const tx2 = vpX + botW * trackFrac;
        rctx.strokeStyle = 'rgba(6, 4, 2, 0.3)';
        rctx.lineWidth = 18;
        rctx.beginPath();
        rctx.moveTo(tx1, topY);
        rctx.lineTo(tx2, h);
        rctx.stroke();
      }

      // Shimmering sunset specular sheen down the center wet asphalt
      const sunReflect = rctx.createLinearGradient(vpX, topY, vpX, h);
      sunReflect.addColorStop(0, 'rgba(255, 224, 178, 0.45)');
      sunReflect.addColorStop(0.42, 'rgba(222, 152, 96, 0.14)');
      sunReflect.addColorStop(1, 'rgba(222, 152, 96, 0)');
      rctx.fillStyle = sunReflect;
      rctx.beginPath();
      rctx.moveTo(vpX - topW * 0.48, topY);
      rctx.lineTo(vpX + topW * 0.48, topY);
      rctx.lineTo(vpX + botW * 0.24, h);
      rctx.lineTo(vpX - botW * 0.24, h);
      rctx.closePath();
      rctx.fill();

      // Warm curbside streetlamp illumination pools synced with bronze colonnade portals
      for (let i = 0; i < 6; i++) {
        const z = wrapDepth(-2400 + i * (LOOP_SPAN / 6) + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const py = horizonY + groundDrop * p;
        const alpha = z < -2100 ? Math.max(0, (z + 2550) / 450) : z > 100 ? Math.max(0, 1 - (z - 100) / 140) : 1;
        for (const side of [-1, 1]) {
          const px = vpX + side * ROAD_HALF_WORLD * 0.78 * p;
          const rx = Math.max(12, 95 * p);
          const ry = Math.max(4, 24 * p);
          const pool = rctx.createRadialGradient(px, py, 0, px, py, rx);
          pool.addColorStop(0, `rgba(248, 202, 138, ${(0.18 * alpha).toFixed(3)})`);
          pool.addColorStop(1, 'rgba(248, 202, 138, 0)');
          rctx.fillStyle = pool;
          rctx.beginPath();
          rctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
          rctx.fill();
        }
      }

      // Faint receding asphalt paving seams across highway width
      for (let i = 0; i < 12; i++) {
        const z = wrapDepth(-2550 + i * (LOOP_SPAN / 12) + travel);
        const p = FOCAL / Math.max(85, FOCAL - z);
        const sy = horizonY + groundDrop * p;
        const hw = ROAD_HALF_WORLD * p;
        const alpha = z < -2150 ? Math.max(0, (z + 2550) / 400) : z > 240 ? Math.max(0, 1 - (z - 240) / 140) : 1;
        rctx.strokeStyle = `rgba(232, 198, 145, ${(0.14 * alpha).toFixed(3)})`;
        rctx.lineWidth = Math.max(0.6, 1.1 * p);
        rctx.beginPath();
        rctx.moveTo(vpX - hw, sy);
        rctx.lineTo(vpX + hw, sy);
        rctx.stroke();
      }

      // Weathered painted outer fog lines (solid warm-ivory shoulder markings framing all 3 lanes)
      rctx.strokeStyle = 'rgba(242, 224, 192, 0.5)';
      rctx.lineWidth = 2.6;
      for (const side of [-0.94, 0.94]) {
        rctx.beginPath();
        rctx.moveTo(vpX + topW * side, topY);
        rctx.lineTo(vpX + botW * side, h);
        rctx.stroke();
      }

      // Dual foreshortened amber-brass dashed lane dividers separating Left, Center, and Right fixed lanes
      for (const dividerFrac of [-0.325, 0.325]) {
        for (let i = 0; i < 14; i++) {
          const z0 = wrapDepth(-2550 + i * (LOOP_SPAN / 14) + travel);
          const z1 = Math.min(390, z0 + 96);
          if (z1 <= z0 + 4) continue;
          const p0 = FOCAL / Math.max(80, FOCAL - z0);
          const p1 = FOCAL / Math.max(80, FOCAL - z1);
          const y0 = horizonY + groundDrop * p0;
          const y1 = horizonY + groundDrop * p1;
          const cx0 = vpX + ROAD_HALF_WORLD * dividerFrac * p0;
          const cx1 = vpX + ROAD_HALF_WORLD * dividerFrac * p1;
          const hw0 = Math.max(1.0, 3.6 * p0);
          const hw1 = Math.max(1.2, 3.6 * p1);
          const alpha = z0 < -2150 ? Math.max(0, (z0 + 2550) / 400) : z0 > 240 ? Math.max(0, 1 - (z0 - 240) / 140) : 1;

          rctx.fillStyle = `rgba(232, 192, 128, ${(0.8 * alpha).toFixed(3)})`;
          rctx.beginPath();
          rctx.moveTo(cx0 - hw0, y0);
          rctx.lineTo(cx0 + hw0, y0);
          rctx.lineTo(cx1 + hw1, y1);
          rctx.lineTo(cx1 - hw1, y1);
          rctx.closePath();
          rctx.fill();

          // Subtle recessed brass cat's-eye reflector glint
          rctx.fillStyle = `rgba(255, 240, 200, ${(0.58 * alpha).toFixed(3)})`;
          rctx.beginPath();
          rctx.arc(cx0, y0 + 2, Math.max(0.7, 1.5 * p0), 0, Math.PI * 2);
          rctx.fill();
        }
      }

      // Road-aligned headlight beams & wet crimson taillight reflections synced to exact 3D wheel projection
      if (proj.showRoadReflections) {
        const refBaseY = Math.min(h - 14, Math.max(topY + 40, carBaseY + 2));
        const wheelMidL = Math.min(proj.wheelLX, proj.wheelRX);
        const wheelMidR = Math.max(proj.wheelLX, proj.wheelRX);

        // Twin Forward Headlight Beams sweeping ahead onto the wet asphalt
        for (const [bx, offset] of [
          [wheelMidL, -0.28],
          [wheelMidR, 0.28],
        ] as Array<[number, number]>) {
          const by = carBaseY - 10;
          const beamGrad = rctx.createLinearGradient(bx, by, vpX + offset * 48, topY + 26);
          beamGrad.addColorStop(0, 'rgba(255, 232, 186, 0.22)');
          beamGrad.addColorStop(0.5, 'rgba(255, 214, 156, 0.07)');
          beamGrad.addColorStop(1, 'rgba(255, 214, 156, 0)');
          rctx.fillStyle = beamGrad;
          rctx.beginPath();
          rctx.moveTo(bx - 11, by);
          rctx.lineTo(bx + 11, by);
          rctx.lineTo(vpX + offset * 100 + 38, topY + 42);
          rctx.lineTo(vpX + offset * 100 - 38, topY + 42);
          rctx.closePath();
          rctx.fill();
        }

        // Soft Feathered Wet-Asphalt Crimson Taillight Reflections flush behind both rear tires
        const tailAlpha = 0.3 + brakeIntensity * 0.36;
        for (const tx of [wheelMidL + 9, wheelMidR - 9]) {
          const rx = carW * 0.16;
          const refH = Math.max(40, Math.min(130, h - refBaseY + 12));
          rctx.save();
          rctx.translate(tx, refBaseY + refH * 0.42);
          rctx.scale(1, refH / Math.max(20, rx * 1.45));
          const glow = rctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
          glow.addColorStop(0, `rgba(255, 68, 42, ${tailAlpha.toFixed(3)})`);
          glow.addColorStop(0.42, `rgba(202, 38, 24, ${(tailAlpha * 0.55).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(180, 28, 18, 0)');
          rctx.fillStyle = glow;
          rctx.beginPath();
          rctx.arc(0, 0, rx, 0, Math.PI * 2);
          rctx.fill();
          rctx.restore();
        }
        const midRef = rctx.createLinearGradient(carX, refBaseY, carX, Math.min(h, refBaseY + 68));
        midRef.addColorStop(0, `rgba(220, 56, 36, ${(0.15 + brakeIntensity * 0.2).toFixed(3)})`);
        midRef.addColorStop(1, 'rgba(180, 32, 20, 0)');
        rctx.fillStyle = midRef;
        rctx.beginPath();
        rctx.ellipse(carX, refBaseY + 20, carW * 0.34, 24, 0, 0, Math.PI * 2);
        rctx.fill();
      }

      rctx.restore();

      // 3. Raised 3D Kerbstone Curbs & Brushed Champagne-Brass Side Gutter Strips
      rctx.strokeStyle = 'rgba(72, 52, 38, 0.85)';
      rctx.lineWidth = 7;
      rctx.beginPath();
      rctx.moveTo(lx1 - 3, topY);
      rctx.lineTo(lx2 - 3, h);
      rctx.moveTo(rx1 + 3, topY);
      rctx.lineTo(rx2 + 3, h);
      rctx.stroke();

      rctx.strokeStyle = 'rgba(228, 190, 132, 0.86)';
      rctx.lineWidth = 2.2;
      rctx.beginPath();
      rctx.moveTo(lx1, topY);
      rctx.lineTo(lx2, h);
      rctx.stroke();

      rctx.strokeStyle = 'rgba(214, 159, 112, 0.86)';
      rctx.beginPath();
      rctx.moveTo(rx1, topY);
      rctx.lineTo(rx2, h);
      rctx.stroke();

      // 4. Atmospheric Golden-Hour Horizon Fog blending far asphalt & sidewalks smoothly into dusk sky
      const horizonFog = rctx.createLinearGradient(0, topY - 8, 0, topY + 96);
      horizonFog.addColorStop(0, 'rgba(196, 122, 82, 0.58)');
      horizonFog.addColorStop(0.35, 'rgba(116, 68, 48, 0.22)');
      horizonFog.addColorStop(1, 'rgba(24, 16, 12, 0)');
      rctx.fillStyle = horizonFog;
      rctx.fillRect(0, topY - 8, w, 104);

      // 6 Pairs of Slender Boulevard Bronze Streetlamp Standards flanking the highway (no boxy horizon frame)
      for (let i = 0; i < 6; i++) {
        const el = gateElsRef.current[i];
        if (!el) continue;
        const baseZ = -2400 + i * (LOOP_SPAN / 6);
        const z = wrapDepth(baseZ + travel);
        const p = FOCAL / Math.max(95, FOCAL - z);
        const halfSpan = Math.min(w * 0.72, 478 * p);
        const botY = horizonY + groundDrop * p;
        const poleH = Math.max(30, 215 * p);
        let alpha = 0.72;
        if (z < -2050) alpha = Math.max(0, (z - -2550) / 500) * 0.72;
        if (z > 100) alpha = Math.max(0, 1 - (z - 100) / 140) * 0.72;

        el.style.transform = `translate3d(${(vpX - halfSpan).toFixed(1)}px, ${(botY - poleH).toFixed(1)}px, 0)`;
        el.style.width = `${(halfSpan * 2).toFixed(1)}px`;
        el.style.height = `${poleH.toFixed(1)}px`;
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
        // Softly dim roadside hoardings during 360° orbit inspection so the rotating 3D car owns center stage
        const orbitFade = orbitModeRef.current ? 0.24 : 1;
        el.style.opacity = (alpha * orbitFade).toFixed(3);
        el.style.zIndex = String(Math.round(500 + z * 0.15));
        el.style.pointerEvents = alpha > 0.28 && !orbitModeRef.current ? 'auto' : 'none';
      }

      if (odometerElRef.current) {
        const km = `${Math.abs(travel / 600).toFixed(1)} KM`;
        if (km !== lastKmText) {
          lastKmText = km;
          odometerElRef.current.textContent = km;
        }
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', resizeRoadCanvas);
      car3d.dispose();
      car3dRef.current = null;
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
        className={`relative h-screen w-full overflow-hidden select-none ${
          orbitMode || draggingHand
            ? 'cursor-grabbing'
            : hoveringCar
              ? 'cursor-grab'
              : ''
        }`}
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

        {/* Photorealistic Wet-Honed Asphalt Highway, Sidewalks, Kerbstones & Car Reflections Canvas */}
        <canvas
          ref={roadCanvasRef}
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
        />

        {/* Slender Roadside Bronze Streetlamp Standards with Warm Amber Luminaires */}
        <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                gateElsRef.current[i] = el;
              }}
              className="absolute left-0 top-0 will-change-transform"
            >
              {/* Left Lamp Standard */}
              <div className="absolute bottom-0 left-0 top-0 w-[1.5px] bg-gradient-to-t from-[#3a281d]/70 via-[#a88255]/55 to-[#e4be84]/85" />
              <div className="absolute left-0 top-0 h-[1.5px] w-4 bg-[#e4be84]/80" />
              <div className="absolute left-3.5 top-[-2px] h-1.5 w-2.5 rounded-full bg-[#ffe6b8] shadow-[0_0_12px_4px_rgba(248,196,118,0.65)]" />
              {/* Right Lamp Standard */}
              <div className="absolute bottom-0 right-0 top-0 w-[1.5px] bg-gradient-to-t from-[#3a281d]/70 via-[#a88255]/55 to-[#e4be84]/85" />
              <div className="absolute right-0 top-0 h-[1.5px] w-4 bg-[#e4be84]/80" />
              <div className="absolute right-3.5 top-[-2px] h-1.5 w-2.5 rounded-full bg-[#ffe6b8] shadow-[0_0_12px_4px_rgba(248,196,118,0.65)]" />
            </div>
          ))}
        </div>

        {/* Left & Right Grounded Roadside Highway Hoardings / Banners + GT Coupe sharing exact z-index depth */}
        <div className="absolute inset-0 z-10 overflow-hidden">
          {/* Real-Time Three.js 3D Supercar Canvas (full 360° mesh, spinning wheels, dynamic sunset reflections) */}
          <canvas
            ref={car3dCanvasRef}
            className="pointer-events-none absolute inset-0 z-[492] h-full w-full"
          />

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
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex flex-wrap items-center justify-end gap-1.5 px-4 sm:gap-2.5 sm:px-6 sm:pr-10">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#e4be84]/30 bg-[#16100c]/92 px-3 py-1.5 shadow-xl backdrop-blur-md sm:gap-2 sm:px-3.5 sm:py-2">
            <Navigation className="h-3 w-3 text-[#e4be84] sm:h-3.5 sm:w-3.5" />
            <span className="hidden font-mono-code text-[11px] text-[#c7b398] sm:inline">WALK:</span>
            <span ref={odometerElRef} className="font-mono-code text-[10px] font-bold text-[#fbf4e9] sm:text-[11px]">
              0.6 KM
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setOrbitMode((m) => !m)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono-code text-[10px] font-semibold shadow-xl transition sm:px-4 sm:py-2 sm:text-[11px] ${
                orbitMode
                  ? 'border-[#e4be84] bg-[#e4be84] text-[#18110d]'
                  : 'border-[#e4be84]/40 bg-[#16100c]/92 text-[#f3dfb8] hover:bg-[#2a1d16]'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>{orbitMode ? 'Chase Cam' : '360° Car'}</span>
            </button>

            <button
              type="button"
              onClick={advanceBlock}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4be84]/55 bg-[#2a1d16]/95 px-3 py-1.5 font-mono-code text-[10px] font-semibold text-[#f3dfb8] shadow-xl transition hover:bg-[#e4be84] hover:text-[#18110d] sm:px-4 sm:py-2 sm:text-[11px]"
            >
              <span>Advance +1 Block</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4be84]/30 bg-[#16100c]/92 px-3 py-1.5 text-[11px] font-semibold text-[#f6ede0] shadow-xl transition hover:bg-[#2a1d16] sm:px-4 sm:py-2 sm:text-xs"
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
          <span>10 Roadside Flagships · 3D Model: Ferrari 458 Italia by vicent091036 (CC BY 4.0)</span>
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
