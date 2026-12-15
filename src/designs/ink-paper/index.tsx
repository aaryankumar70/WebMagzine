import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowUpRight, Check, Eraser, Feather, Layers, ShoppingBag, Sparkles } from 'lucide-react';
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
  note: string;
}

const PAPER_STOCKS: PaperStock[] = [
  {
    id: 'kozo-mulberry',
    code: 'SP-01',
    name: 'Kōzo Mulberry Sheet',
    origin: 'Echizen Mill, Fukui',
    group: 'COTTON',
    weight: '120 gsm',
    price: 48,
    swatch: '#f7f1e3',
    fleckColor: '#c2b294',
    absorbency: 'High Capillary',
    dryTime: '1.8 sec wet-nib',
    note: 'Hand-couched inner mulberry bark fiber yielding feather-free hairline calligraphy.',
  },
  {
    id: 'arches-rough',
    code: 'SP-02',
    name: 'Cold-Pressed Rag',
    origin: 'Vosges Studio Press',
    group: 'COTTON',
    weight: '300 gsm',
    price: 64,
    swatch: '#eee6d5',
    fleckColor: '#9f8f74',
    absorbency: 'Deep Sizing',
    dryTime: '2.4 sec puddle',
    note: 'Cylinder-mould pure cotton stock textured to hold heavy sumi ink pooling and sharp creases.',
  },
  {
    id: 'sumi-soot',
    code: 'SP-03',
    name: 'Pine-Soot Carbon Ink',
    origin: 'Nara Foundry',
    group: 'INK & PULP',
    weight: '60 ml',
    price: 42,
    swatch: '#1c1a17',
    fleckColor: '#524c44',
    absorbency: 'Dense Pigment',
    dryTime: '3.1 sec gloss-set',
    note: 'Cold-groundaged pine soot suspended in camellia binder for permanent velvety jet blacks.',
  },
  {
    id: 'crumb-recycled',
    code: 'SP-04',
    name: 'Crumb Oat Pulp Board',
    origin: 'Montreal Bindery',
    group: 'INK & PULP',
    weight: '360 gsm',
    price: 54,
    swatch: '#e4dac5',
    fleckColor: '#7b6b53',
    absorbency: 'Raw Uncoated',
    dryTime: '1.2 sec absorb',
    note: 'Pressed studio offcuts retaining authentic paper crumbs, raw deckled edges, and charcoal flecks.',
  },
];

const INKS = [
  { id: 'sumi', label: 'Sumi Carbon', hex: '#151412' },
  { id: 'indigo', label: 'Royal Indigo', hex: '#1e3a5f' },
  { id: 'vermilion', label: 'Vermilion Seal', hex: '#c83e2b' },
] as const;

const EDITIONS = [
  { id: 'folio', label: 'Specimen Folio · 16 Sheets', price: '$48' },
  { id: 'kit', label: 'Fountain Nib & Crumb Kit', price: '$95' },
  { id: 'press', label: 'Custom Letterpress Edition', price: '$320' },
];

interface CrumpleBody {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  radius: number;
  kind: 'ball' | 'scrap' | 'crumb';
}

function createCrumpledBallGeometry(seedOffset: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.42, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const fold =
      Math.sin(x * 7.2 + seedOffset) * 0.11 +
      Math.cos(y * 8.4 - seedOffset * 1.3) * 0.1 +
      Math.sin(z * 6.5 + seedOffset * 0.7) * 0.09;
    const scale = 0.88 + fold;
    pos.setXYZ(i, x * scale, y * scale, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

function createTornScrapGeometry(w: number, h: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(w, h, 8, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural deckled edge irregularity + slight folded crease across center
    const isEdgeX = Math.abs(Math.abs(x) - w * 0.5) < 0.04;
    const isEdgeY = Math.abs(Math.abs(y) - h * 0.5) < 0.04;
    const tearX = isEdgeX ? Math.sin(y * 14 + seed) * 0.055 : 0;
    const tearY = isEdgeY ? Math.cos(x * 13 + seed) * 0.045 : 0;
    const creaseZ = Math.abs(x * 0.7 + y * 0.4) * 0.16 + Math.sin(x * 4 + seed) * 0.06;
    pos.setXYZ(i, x + tearX, y + tearY, creaseZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createScrapStampTexture(code: string, line1: string, line2: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 240;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#f8f2e6';
  ctx.fillRect(0, 0, 320, 240);

  // Subtle horizontal ink line
  ctx.strokeStyle = 'rgba(30, 58, 95, 0.14)';
  ctx.lineWidth = 1.5;
  for (let y = 52; y < 220; y += 36) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(300, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#c83e2b';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(code, 26, 40);

  ctx.fillStyle = '#151412';
  ctx.font = 'italic 34px "Instrument Serif", Georgia, serif';
  ctx.fillText(line1, 26, 114);
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  ctx.fillText(line2, 26, 152);

  // Signature ink loop
  ctx.strokeStyle = '#151412';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, 186);
  ctx.bezierCurveTo(95, 202, 165, 174, 245, 192);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function InkPaperDesign() {
  useLenis(true);
  const heroRef = useRef<HTMLElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const threeHostRef = useRef<HTMLDivElement>(null);
  const clearCountRef = useRef(0);
  const tossCountRef = useRef(0);

  const [inkIdx, setInkIdx] = useState(0);
  const inkHexRef = useRef<string>(INKS[0].hex);
  inkHexRef.current = INKS[inkIdx].hex;

  const [stockFilter, setStockFilter] = useState<'ALL' | 'COTTON' | 'INK & PULP'>('ALL');
  const [activeStock, setActiveStock] = useState<PaperStock>(PAPER_STOCKS[0]);
  const [bagCount, setBagCount] = useState(0);
  const [editionIdx, setEditionIdx] = useState(0);
  const [customNote, setCustomNote] = useState('Raw cotton press specimen — proof cycle 04');
  const [sealed, setSealed] = useState(false);

  // Live Calligraphic Fountain-Pen Scribble Canvas on Cotton Sheet
  useEffect(() => {
    const canvas = inkCanvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext('2d')!;

    const drawInitialFlourishes = (w: number, h: number) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(21, 20, 18, 0.78)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Expressive cursive ink scribble loop in right-side margin
      const mx = w * 0.72;
      const my = h * 0.34;
      ctx.beginPath();
      ctx.moveTo(mx - 65, my + 24);
      ctx.bezierCurveTo(mx - 20, my - 38, mx + 45, my - 25, mx + 18, my + 18);
      ctx.bezierCurveTo(mx - 12, my + 58, mx + 62, my + 48, mx + 108, my - 6);
      ctx.stroke();

      // Vermilion seal circle accent & ink splatter droplets
      ctx.fillStyle = 'rgba(21, 20, 18, 0.78)';
      for (const [dx, dy, r] of [
        [mx + 124, my - 18, 3.2],
        [mx + 136, my - 4, 2.0],
        [mx - 82, my + 32, 2.4],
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
      drawInitialFlourishes(w, h);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastX = 0;
    let lastY = 0;
    let lastMidX = 0;
    let lastMidY = 0;
    let hasPoint = false;
    let lastClear = clearCountRef.current;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (!hasPoint) {
        lastX = x;
        lastY = y;
        lastMidX = x;
        lastMidY = y;
        hasPoint = true;
        return;
      }

      const dist = Math.hypot(x - lastX, y - lastY);
      if (dist < 1.5) return;
      if (dist > 130) {
        lastX = x;
        lastY = y;
        lastMidX = x;
        lastMidY = y;
        return;
      }

      const midX = (lastX + x) * 0.5;
      const midY = (lastY + y) * 0.5;
      // Fountain-pen velocity modulation: slower strokes bleed thicker, quick flicks feather fine
      const nibWidth = Math.max(1.4, Math.min(8.2, 6.6 - dist * 0.11));

      ctx.strokeStyle = inkHexRef.current;
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = nibWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastMidX, lastMidY);
      ctx.quadraticCurveTo(lastX, lastY, midX, midY);
      ctx.stroke();

      // Occasional crisp ink droplet scatter on fast pen flicks
      if (dist > 28 && Math.random() > 0.45) {
        ctx.fillStyle = inkHexRef.current;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(
          x + (Math.random() - 0.5) * 26,
          y + (Math.random() - 0.5) * 26,
          1.2 + Math.random() * 2.2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      lastX = x;
      lastY = y;
      lastMidX = midX;
      lastMidY = midY;
    };

    const onPointerLeave = () => {
      hasPoint = false;
    };

    const onCheckClear = window.setInterval(() => {
      if (clearCountRef.current !== lastClear) {
        lastClear = clearCountRef.current;
        const w = hero.clientWidth || window.innerWidth;
        const h = hero.clientHeight || window.innerHeight;
        ctx.clearRect(0, 0, w, h);
      }
    }, 120);

    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.clearInterval(onCheckClear);
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Three.js 3D Crumpled Paper Balls, Torn Deckled Scraps & Confetti Crumbs Physics
  useEffect(() => {
    const container = threeHostRef.current;
    const hero = heroRef.current;
    if (!container || !hero) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 11.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfff9f0, 1.15));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd6d3d1, 0.65);
    fillLight.position.set(-6, -3, 4);
    scene.add(fillLight);

    const paperMatA = new THREE.MeshStandardMaterial({
      color: 0xf9f5eb,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true,
    });
    const paperMatB = new THREE.MeshStandardMaterial({
      color: 0xe6dcc7,
      roughness: 0.95,
      metalness: 0.02,
      flatShading: true,
    });
    const crumbCharcoalMat = new THREE.MeshStandardMaterial({
      color: 0x292524,
      roughness: 0.9,
      flatShading: true,
    });

    const disposables: THREE.BufferGeometry[] = [];
    const scrapMats: THREE.Material[] = [];
    const stampTexs: THREE.CanvasTexture[] = [];
    const bodies: CrumpleBody[] = [];

    // 7 Sculpted 3D Crumpled Origami Paper Balls scattered naturally around margins
    const ballLayouts: Array<[number, number, number, number]> = [
      [3.9, 2.05, 0.4, 0.92],
      [4.55, -1.55, 0.8, 1.05],
      [2.65, -2.15, -0.3, 0.78],
      [-4.65, 2.25, 0.2, 0.74],
      [-5.15, -2.35, 0.5, 0.85],
      [5.25, 0.45, -0.6, 0.82],
      [1.85, 2.65, -0.5, 0.65],
    ];
    ballLayouts.forEach(([x, y, z, scale], idx) => {
      const geo = createCrumpledBallGeometry(idx * 2.1 + 1.4);
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, idx % 2 === 0 ? paperMatA : paperMatB);
      mesh.scale.setScalar(scale);
      mesh.position.set(x, y, z);
      mesh.rotation.set(idx * 0.7, idx * 1.1, idx * 0.4);
      scene.add(mesh);

      const p = new THREE.Vector3(x, y, z);
      bodies.push({
        mesh,
        basePos: p.clone(),
        pos: p,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 0.012, (Math.random() - 0.5) * 0.014, 0.008),
        radius: 0.55 * scale,
        kind: 'ball',
      });
    });

    // 3 Torn Deckle-Edge Parchment Notes with Stamped Ink Flourishes
    const scrapDefs: Array<{ code: string; l1: string; l2: string; x: number; y: number; z: number; rz: number }> = [
      { code: '№ 01 // BLEED OK', l1: 'Hand Press', l2: '320gsm Rag', x: 3.35, y: 0.35, z: -0.2, rz: -0.14 },
      { code: '№ 02 // PROOF', l1: 'Sumi Nib', l2: 'Draft Note', x: 4.95, y: 1.5, z: -0.9, rz: 0.18 },
      { code: '№ 03 // CRUMB', l1: 'Deckled', l2: 'Edge Fold', x: 2.05, y: -1.65, z: -0.4, rz: 0.14 },
    ];
    scrapDefs.forEach((sc, idx) => {
      const geo = createTornScrapGeometry(1.75, 1.25, idx * 3.2);
      const tex = createScrapStampTexture(sc.code, sc.l1, sc.l2);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.88,
        side: THREE.DoubleSide,
      });
      disposables.push(geo);
      stampTexs.push(tex);
      scrapMats.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(sc.x, sc.y, sc.z);
      mesh.rotation.set(0.12 * (idx - 1), -0.18, sc.rz);
      scene.add(mesh);

      const p = new THREE.Vector3(sc.x, sc.y, sc.z);
      bodies.push({
        mesh,
        basePos: p.clone(),
        pos: p,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(0.002, 0.003, 0.002),
        radius: 0.9,
        kind: 'scrap',
      });
    });

    // 14 Crisp Paper & Charcoal Eraser Crumbs
    const crumbGeo = new THREE.DodecahedronGeometry(0.075, 0);
    disposables.push(crumbGeo);
    for (let i = 0; i < 14; i++) {
      const mat = i % 3 === 0 ? crumbCharcoalMat : paperMatB;
      const mesh = new THREE.Mesh(crumbGeo, mat);
      const x = (Math.random() - 0.5) * 9.5;
      const y = (Math.random() - 0.5) * 4.8;
      const z = (Math.random() - 0.5) * 1.4;
      mesh.position.set(x, y, z);
      mesh.scale.set(0.8 + (i % 3) * 0.45, 0.65, 1.1);
      scene.add(mesh);

      const p = new THREE.Vector3(x, y, z);
      bodies.push({
        mesh,
        basePos: p.clone(),
        pos: p,
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.03, 0.02),
        radius: 0.25,
        kind: 'crumb',
      });
    }

    const raycaster = new THREE.Raycaster();
    const ptrNDC = new THREE.Vector2(-99, -99);
    const ptrWorld = new THREE.Vector3(99, 99, 0);
    const prevPtrWorld = new THREE.Vector3(99, 99, 0);
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const tmpVec = new THREE.Vector3();
    const tmpPtrVel = new THREE.Vector3();
    let ptrActive = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ptrNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptrNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ptrNDC, camera);
      if (raycaster.ray.intersectPlane(hitPlane, tmpVec)) {
        if (!ptrActive) {
          prevPtrWorld.copy(tmpVec);
          ptrActive = true;
        }
        ptrWorld.copy(tmpVec);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      onPointerMove(e);
      for (const b of bodies) {
        tmpVec.copy(b.pos).sub(ptrWorld);
        const dist = tmpVec.length();
        if (dist < 2.8) {
          tmpVec.normalize();
          b.vel.addScaledVector(tmpVec, (2.8 - dist) * 0.14);
          b.vel.z += 0.08;
          b.rotVel.x += (Math.random() - 0.5) * 0.12;
          b.rotVel.y += (Math.random() - 0.5) * 0.12;
        }
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 14.5 : 11.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    let inView = true;
    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(hero);

    let lastToss = tossCountRef.current;
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const t = now * 0.001;

      tmpPtrVel.copy(ptrWorld).sub(prevPtrWorld);
      prevPtrWorld.copy(ptrWorld);

      if (tossCountRef.current !== lastToss) {
        lastToss = tossCountRef.current;
        for (const b of bodies) {
          b.vel.x += (Math.random() - 0.5) * 0.36;
          b.vel.y += 0.12 + Math.random() * 0.22;
          b.vel.z += (Math.random() - 0.5) * 0.18;
          b.rotVel.set((Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.1);
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        // Soft elastic home-anchor pull + organic floating drift
        const bobY = Math.sin(t * 1.15 + i * 0.8) * (b.kind === 'crumb' ? 0.16 : 0.09);
        const bobX = Math.cos(t * 0.85 + i * 1.1) * 0.06;

        tmpVec.set(b.basePos.x + bobX - b.pos.x, b.basePos.y + bobY - b.pos.y, b.basePos.z - b.pos.z);
        b.vel.addScaledVector(tmpVec, b.kind === 'scrap' ? 0.012 : 0.009);

        if (ptrActive) {
          tmpVec.copy(b.pos).sub(ptrWorld);
          const dist = tmpVec.length();
          if (dist < 1.9 && dist > 0.001) {
            tmpVec.normalize();
            b.vel.addScaledVector(tmpVec, (1.9 - dist) * 0.018);
            b.vel.addScaledVector(tmpPtrVel, 0.12);
          }
        }

        b.vel.multiplyScalar(0.92);
        b.rotVel.multiplyScalar(0.96);
        b.pos.add(b.vel);

        b.mesh.position.copy(b.pos);
        b.mesh.rotation.x += b.rotVel.x;
        b.mesh.rotation.y += b.rotVel.y;
        b.mesh.rotation.z += b.rotVel.z;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      disposables.forEach((g) => g.dispose());
      stampTexs.forEach((tx) => tx.dispose());
      scrapMats.forEach((m) => m.dispose());
      paperMatA.dispose();
      paperMatB.dispose();
      crumbCharcoalMat.dispose();
      renderer.dispose();
      const dom = renderer.domElement;
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const visibleStocks =
    stockFilter === 'ALL' ? PAPER_STOCKS : PAPER_STOCKS.filter((s) => s.group === stockFilter);

  return (
    <div
      className="min-h-screen w-full text-[#151412]"
      style={{
        backgroundColor: '#f3ede0',
        backgroundImage:
          'linear-gradient(rgba(30, 58, 95, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(200, 62, 43, 0.16) 1px, transparent 1px)',
        backgroundSize: '100% 38px, 100% 100%',
        backgroundPosition: '0 0, 72px 0',
      }}
    >
      {/* Tactile Editorial Letterpress Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-[#151412]/15 bg-[#f3ede0]/90 px-6 py-3.5 backdrop-blur-md sm:px-12">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border-2 border-[#c83e2b] font-mono-code text-[11px] font-bold text-[#c83e2b]">
            AQ
          </span>
          <span className="font-serif-editorial text-xl italic tracking-tight">Atelier Quill</span>
          <span className="hidden rounded border border-[#151412]/20 px-2 py-0.5 font-mono-code text-[10px] uppercase tracking-wider text-neutral-600 sm:inline-block">
            № 16 // INK &amp; COTTON
          </span>
        </div>

        <nav className="hidden items-center gap-7 font-mono-code text-[11px] uppercase tracking-wider text-neutral-700 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('desk')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Ink Desk
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('mill')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Paper Mill
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById('commission')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="hover:text-black"
          >
            Commission
          </button>
        </nav>

        <button
          type="button"
          onClick={() =>
            document.getElementById('commission')?.scrollIntoView({ behavior: 'smooth' })
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-4 py-1.5 text-xs font-semibold text-[#f3ede0] transition hover:bg-[#c83e2b]"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Press Bag ({bagCount})</span>
        </button>
      </header>

      {/* SECTION 1: Interactive Calligraphic Ink Canvas & 3D Crumpled Paper Hero */}
      <section
        id="desk"
        ref={heroRef}
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-20 pb-10 cursor-crosshair"
      >
        {/* Subtle Paper Grain Wash */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(circle at 65% 40%, rgba(255,255,255,0.75) 0%, transparent 55%), radial-gradient(circle at 20% 80%, rgba(214,200,174,0.38) 0%, transparent 50%)',
          }}
        />

        {/* Velocity-Sensitive Live Fountain Pen Scribble Canvas */}
        <canvas ref={inkCanvasRef} className="pointer-events-none absolute inset-0 z-10 h-full w-full" />

        {/* Three.js 3D Crumpled Paper Balls, Torn Parchment Scraps & Paper Crumbs */}
        <div ref={threeHostRef} className="pointer-events-none absolute inset-0 z-20" />

        {/* Editorial Ink & Paper Hero Content Layer */}
        <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-6 py-8 sm:pl-24 sm:pr-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded border border-[#c83e2b]/60 bg-[#f8f2e6]/85 px-3 py-1 font-mono-code text-[10px] font-bold uppercase tracking-[0.22em] text-[#c83e2b]">
              <Feather className="h-3 w-3" />
              <span>ARCHIVAL FOUNDRY · SPECIMEN № 16</span>
            </div>

            <span className="font-mono-code text-[11px] text-neutral-500">
              Sweep cursor to ink scribbles · Click to scatter paper crumbs
            </span>
          </div>

          <div className="my-auto max-w-3xl py-6">
            <h1 className="text-4xl font-semibold leading-[1.03] tracking-tight text-[#151412] sm:text-7xl">
              Every{' '}
              <span className="relative inline-block font-serif-editorial italic font-normal px-2">
                unscripted
                {/* Hand-Drawn Crimson Calligraphic Loop */}
                <svg
                  viewBox="0 0 260 88"
                  className="pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]"
                  fill="none"
                >
                  <path
                    d="M18,52 C6,24 58,8 148,12 C230,15 256,42 238,64 C216,84 48,84 22,56 C10,44 35,28 84,22"
                    stroke="#c83e2b"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              idea begins as{' '}
              <span className="relative inline-block">
                ink on cotton.
                {/* Expressive Fountain-Pen Double Scribble Underline */}
                <svg
                  viewBox="0 0 420 26"
                  className="pointer-events-none absolute -bottom-3 left-0 h-5 w-full"
                  fill="none"
                >
                  <path
                    d="M4,11 Q130,3 255,14 T414,8 M28,21 Q185,15 385,20"
                    stroke="#151412"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-sm leading-relaxed text-neutral-700 sm:text-base">
              Draw expressive fountain-pen scribbles across cold-pressed cotton stock and toss crumpled 3D paper drafts across the desk. Tactile motion craft for print houses, type foundries &amp; editorial studios.
            </p>

            <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  tossCountRef.current += 1;
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#151412] px-5 py-2.5 text-xs font-bold text-[#f3ede0] shadow-md transition hover:bg-[#c83e2b]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Crumple &amp; Toss Drafts</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearCountRef.current += 1;
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#151412]/25 bg-[#f8f2e6]/90 px-4 py-2.5 text-xs font-semibold text-[#151412] transition hover:bg-white"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Wipe Page Ink</span>
              </button>

              <button
                type="button"
                onClick={() => document.getElementById('mill')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#151412]/20 bg-white/60 px-4 py-2.5 text-xs font-medium text-[#151412] transition hover:bg-white"
              >
                <span>Explore Mill</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Ink Well Selector Dock (shifted cleanly right of bottom-left WM bar) */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-3">
            <div className="flex items-center gap-1.5 rounded-full border border-[#151412]/20 bg-[#faf6ed]/90 p-1.5 shadow-lg">
              <span className="px-2 font-mono-code text-[10px] uppercase tracking-wider text-neutral-500">
                Nib Ink:
              </span>
              {INKS.map((ink, idx) => (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => setInkIdx(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    inkIdx === idx
                      ? 'bg-[#151412] text-[#f3ede0]'
                      : 'text-neutral-700 hover:bg-black/5'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: ink.hex }}
                  />
                  <span>{ink.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Archival Paper Mill & Deckled Specimen Cards */}
      <section
        id="mill"
        className="border-t border-[#151412]/15 bg-[#ebe3d2] py-24 px-6 sm:pl-24 sm:pr-12"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#151412]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-[#c83e2b]">
                ARCHIVAL STOCKS &amp; PIGMENTS
              </p>
              <h2 className="mt-2 font-serif-editorial text-4xl font-normal italic tracking-tight sm:text-6xl">
                Tactile specimens for hand &amp; press.
              </h2>
            </div>

            <div className="flex gap-1.5">
              {(['ALL', 'COTTON', 'INK & PULP'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setStockFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
                    stockFilter === cat
                      ? 'bg-[#151412] font-bold text-[#f3ede0]'
                      : 'border border-[#151412]/20 bg-[#f7f2e7]/60 text-neutral-700 hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {visibleStocks.map((stock, idx) => {
              const isActive = activeStock.id === stock.id;
              return (
                <div
                  key={stock.id}
                  onClick={() => setActiveStock(stock)}
                  className={`group relative cursor-pointer border p-7 transition duration-300 ${
                    isActive
                      ? 'border-[#c83e2b] bg-[#faf6ed] shadow-[0_24px_48px_rgba(21,20,18,0.12)]'
                      : 'border-[#151412]/15 bg-[#f7f2e7] hover:-translate-y-1 hover:shadow-xl'
                  }`}
                  style={{
                    transform: `rotate(${idx % 2 === 0 ? '-0.6deg' : '0.6deg'})`,
                  }}
                >
                  {/* Translucent Archival Masking Tape Corner Strip */}
                  <div className="pointer-events-none absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 bg-[#dfd2b5]/80 shadow-sm" />

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono-code text-[10px] font-bold tracking-[0.22em] text-[#c83e2b]">
                        {stock.code} · {stock.weight}
                      </span>
                      <h3 className="mt-1 text-2xl font-bold tracking-tight">{stock.name}</h3>
                      <p className="font-mono-code text-[11px] text-neutral-500">{stock.origin}</p>
                    </div>

                    {/* Physical Paper Crumb / Swatch Sample Chip */}
                    <div
                      className="relative h-14 w-14 shrink-0 rotate-6 border border-black/15 shadow-sm"
                      style={{ backgroundColor: stock.swatch }}
                    >
                      <span
                        className="absolute left-2 top-3 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: stock.fleckColor }}
                      />
                      <span
                        className="absolute bottom-2 right-3 h-1 w-2.5 rotate-45 rounded-full"
                        style={{ backgroundColor: stock.fleckColor }}
                      />
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-neutral-700">{stock.note}</p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#151412]/10 pt-4">
                    <div className="flex gap-2 font-mono-code text-[10px] text-neutral-600">
                      <span className="rounded border border-[#151412]/15 px-2 py-0.5">
                        {stock.absorbency}
                      </span>
                      <span className="rounded border border-[#151412]/15 px-2 py-0.5">
                        {stock.dryTime}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBagCount((c) => c + 1);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#151412] px-3.5 py-1.5 text-[11px] font-semibold text-[#f3ede0] transition hover:bg-[#c83e2b]"
                    >
                      <span>Add ${stock.price}</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: Letterpress Commission Pad & Interactive Vermilion Hankō Seal */}
      <section
        id="commission"
        className="border-t border-[#151412]/15 bg-[#191714] py-24 text-[#f3ede0] px-6 sm:pl-24 sm:pr-12"
      >
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-[#e05a47]">
              LETTERPRESS &amp; CUSTOM RUNS
            </p>
            <h2 className="mt-2 font-serif-editorial text-4xl font-normal italic tracking-tight sm:text-6xl">
              Stamp your edition onto raw cotton.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              Currently inspecting <strong className="text-white">{activeStock.name}</strong> ({activeStock.weight}). Select a press kit and leave marginalia for your bespoke folio proof.
            </p>

            <div className="mt-6 space-y-2">
              {EDITIONS.map((ed, idx) => (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => setEditionIdx(idx)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs transition ${
                    editionIdx === idx
                      ? 'border-[#e05a47] bg-white/10 text-white'
                      : 'border-white/10 text-neutral-400 hover:border-white/30'
                  }`}
                >
                  <span className="font-medium">{ed.label}</span>
                  <span className="font-mono-code font-bold">{ed.price}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Physical Ruled Commission Proof Card with Stamp Interaction */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-sm border border-[#d6c9b0]/30 bg-[#f6f0e2] p-8 text-[#151412] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#151412]/15 pb-4">
                <div className="flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-wider text-neutral-600">
                  <Layers className="h-3.5 w-3.5 text-[#c83e2b]" />
                  <span>PROOF TICKET // {activeStock.code}</span>
                </div>
                <span className="font-mono-code text-xs font-bold">
                  {EDITIONS[editionIdx].price}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSealed(true);
                  setBagCount((c) => c + 1);
                }}
                className="mt-6 space-y-4"
              >
                <label className="block">
                  <span className="font-mono-code text-[10px] uppercase tracking-widest text-neutral-500">
                    Handwritten Colophon / Marginalia Note
                  </span>
                  <textarea
                    rows={3}
                    value={customNote}
                    onChange={(e) => {
                      setCustomNote(e.target.value);
                      setSealed(false);
                    }}
                    className="mt-1.5 w-full rounded border border-[#151412]/20 bg-white/75 p-3 font-serif-editorial text-xl italic text-[#151412] outline-none focus:border-[#c83e2b]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#c83e2b] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#a93020]"
                  >
                    {sealed ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Hankō Seal Pressed · Queued</span>
                      </>
                    ) : (
                      <span>Press Vermilion Seal &amp; Reserve</span>
                    )}
                  </button>

                  {/* Authentic Hankō Ink Stamp Impression */}
                  <div
                    className={`rotate-[-8deg] border-2 px-3 py-1 font-mono-code text-xs font-bold uppercase tracking-widest transition duration-500 ${
                      sealed
                        ? 'scale-100 border-[#c83e2b] text-[#c83e2b] opacity-100'
                        : 'scale-95 border-[#151412]/20 text-[#151412]/30 opacity-60'
                    }`}
                  >
                    {sealed ? 'APPROVED · № 16' : 'UNSTAMPED DRAFT'}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        <footer className="mx-auto mt-20 flex max-w-6xl flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <span className="font-serif-editorial text-sm italic text-[#f3ede0]">
            ATELIER QUILL PRESS © 2026
          </span>
          <span>Kyoto · Montreal · Template #16 in WebMagazine</span>
        </footer>
      </section>
    </div>
  );
}
