import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Check } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface FloatingPanel {
  id: string;
  title: string;
  client: string;
  depth: number;
  x: string;
  y: string;
  w: string;
  h: string;
  rot: number;
  bg: string;
  fg: string;
  img?: string;
}

const FLOATING_PANELS: FloatingPanel[] = [
  {
    id: 'worlds',
    title: 'WORLDS 26',
    client: 'RIOT GLOBAL',
    depth: 1.45,
    x: '11%',
    y: '62%',
    w: '205px',
    h: '128px',
    rot: -6,
    bg: '#18181b',
    fg: '#facc15',
    img: '/assets/lando-back.jpg',
  },
  {
    id: 'ubisoft',
    title: 'PULSE // 04',
    client: 'UBISOFT',
    depth: 0.9,
    x: '7%',
    y: '27%',
    w: '155px',
    h: '188px',
    rot: 4,
    bg: '#0f172a',
    fg: '#ffffff',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    id: 'popcorn',
    title: 'POPCORN',
    client: 'FILM CAMPAIGN',
    depth: 1.6,
    x: '74%',
    y: '22%',
    w: '185px',
    h: '140px',
    rot: 7,
    bg: '#dc2626',
    fg: '#ffffff',
    img: '/assets/spiral-installation.jpg',
  },
  {
    id: 'hardware',
    title: 'KINGS LAB',
    client: 'INDUSTRIAL',
    depth: 1.15,
    x: '76%',
    y: '57%',
    w: '185px',
    h: '198px',
    rot: -5,
    bg: '#111111',
    fg: '#ffffff',
    img: '/assets/editorial-object.jpg',
  },
  {
    id: 'arch',
    title: 'SOLSTICE',
    client: 'ARCHITECTURE',
    depth: 0.78,
    x: '22%',
    y: '16%',
    w: '148px',
    h: '106px',
    rot: -8,
    bg: '#e5e5e0',
    fg: '#111111',
    img: '/assets/editorial-arch.jpg',
  },
  {
    id: 'botanical',
    title: 'OSES 26',
    client: 'EDITORIAL',
    depth: 1.35,
    x: '61%',
    y: '72%',
    w: '155px',
    h: '112px',
    rot: 5,
    bg: '#ffffff',
    fg: '#111111',
    img: '/assets/gems-aomu.jpg',
  },
];

const REELS = [
  {
    client: 'Ubisoft',
    title: 'Worlds 26 Global Broadcast Identity',
    deliverable: 'Creative Direction · 3D Motion System',
    year: '2026',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    client: 'Popcorn Studio',
    title: 'Zero-G Footwear Campaign Launch',
    deliverable: 'Film Direction · Interactive Site',
    year: '2026',
    img: '/assets/lando-back.jpg',
  },
  {
    client: 'Kings Hardware',
    title: 'Modular Synthesis Hardware Film',
    deliverable: 'Art Direction · Spatial Sound',
    year: '2025',
    img: '/assets/editorial-object.jpg',
  },
];

function buildLevitatingFigure(disposables: THREE.BufferGeometry[], mats: THREE.Material[]) {
  const root = new THREE.Group();

  // Intentional matte architectural vinyl / technical streetwear sculptural shading
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.58,
    metalness: 0.18,
    flatShading: true,
  });
  const trouserMat = new THREE.MeshStandardMaterial({
    color: 0x222328,
    roughness: 0.65,
    metalness: 0.12,
    flatShading: true,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdba98c,
    roughness: 0.52,
    flatShading: true,
  });
  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x050507,
    roughness: 0.08,
    metalness: 0.88,
    iridescence: 0.85,
    clearcoat: 1.0,
    envMapIntensity: 2.2,
  });
  const sneakerMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    roughness: 0.35,
    metalness: 0.1,
    flatShading: true,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.45 });
  mats.push(jacketMat, trouserMat, skinMat, visorMat, sneakerMat, soleMat);

  // Tailored Angular Cropped Jacket Torso (broad shoulders tapering neatly to waist)
  const torsoGeo = new THREE.CylinderGeometry(0.42, 0.27, 0.78, 8);
  torsoGeo.scale(1.18, 1, 0.66);
  const waistGeo = new THREE.CylinderGeometry(0.27, 0.3, 0.2, 8);
  waistGeo.scale(1.12, 1, 0.68);
  const collarGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.16, 8);
  disposables.push(torsoGeo, waistGeo, collarGeo);

  const torso = new THREE.Mesh(torsoGeo, jacketMat);
  torso.position.y = 0.56;
  const waist = new THREE.Mesh(waistGeo, trouserMat);
  waist.position.y = 0.1;
  const collar = new THREE.Mesh(collarGeo, jacketMat);
  collar.position.y = 0.98;
  root.add(torso, waist, collar);

  // Sculpted Head + Sleek Beanie + Wrap Chrome Visor
  const neckGeo = new THREE.CylinderGeometry(0.09, 0.1, 0.14, 8);
  const headGeo = new THREE.DodecahedronGeometry(0.21, 1);
  const beanieGeo = new THREE.SphereGeometry(0.225, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const visorGeo = new THREE.BoxGeometry(0.35, 0.085, 0.16);
  disposables.push(neckGeo, headGeo, beanieGeo, visorGeo);

  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.set(0, 1.05, 0);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0, 1.24, 0.02);
  const beanie = new THREE.Mesh(beanieGeo, jacketMat);
  beanie.position.set(0, 1.27, 0.01);
  beanie.rotation.x = -0.16;
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 1.24, 0.16);
  root.add(neck, head, beanie, visor);

  // Outstretched Zero-Gravity Arms (side * 1.08 angles arms cleanly OUTWARD like wings!)
  const upperArmGeo = new THREE.CylinderGeometry(0.115, 0.098, 0.54, 8);
  const forearmGeo = new THREE.CylinderGeometry(0.098, 0.076, 0.48, 8);
  const handGeo = new THREE.DodecahedronGeometry(0.085, 0);
  disposables.push(upperArmGeo, forearmGeo, handGeo);

  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.48, 0.88, 0);
    shoulder.rotation.z = side * 1.08;
    shoulder.rotation.x = side === -1 ? -0.22 : 0.16;

    const u = new THREE.Mesh(upperArmGeo, jacketMat);
    u.position.y = -0.25;
    shoulder.add(u);

    const elbow = new THREE.Group();
    elbow.position.y = -0.52;
    elbow.rotation.x = -0.45;
    elbow.rotation.z = side * 0.22;
    const f = new THREE.Mesh(forearmGeo, jacketMat);
    f.position.y = -0.22;
    const h = new THREE.Mesh(handGeo, skinMat);
    h.position.y = -0.48;
    elbow.add(f, h);
    shoulder.add(elbow);
    return shoulder;
  };
  root.add(buildArm(-1), buildArm(1));

  // Wide Baggy Cargo Trousers + Levitating Bent Legs + Vibrant Scarlet Sneakers
  const thighGeo = new THREE.CylinderGeometry(0.175, 0.155, 0.62, 8);
  const shinGeo = new THREE.CylinderGeometry(0.155, 0.125, 0.58, 8);
  const pocketGeo = new THREE.BoxGeometry(0.11, 0.22, 0.16);
  const shoeGeo = new THREE.BoxGeometry(0.19, 0.13, 0.42);
  const soleGeo = new THREE.BoxGeometry(0.2, 0.06, 0.44);
  disposables.push(thighGeo, shinGeo, pocketGeo, shoeGeo, soleGeo);

  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.19, 0.02, 0);
    hip.rotation.x = side === -1 ? -0.68 : -0.26;
    hip.rotation.z = side * 0.16;

    const thigh = new THREE.Mesh(thighGeo, trouserMat);
    thigh.position.y = -0.3;
    const pocket = new THREE.Mesh(pocketGeo, trouserMat);
    pocket.position.set(side * 0.15, -0.32, 0.02);
    hip.add(thigh, pocket);

    const knee = new THREE.Group();
    knee.position.y = -0.58;
    knee.rotation.x = side === -1 ? 1.05 : 0.52;
    const shin = new THREE.Mesh(shinGeo, trouserMat);
    shin.position.y = -0.28;
    knee.add(shin);

    const foot = new THREE.Group();
    foot.position.set(0, -0.58, 0.08);
    foot.rotation.x = side === -1 ? -0.22 : 0.14;
    const sneaker = new THREE.Mesh(shoeGeo, sneakerMat);
    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.y = -0.075;
    foot.add(sneaker, sole);
    knee.add(foot);
    hip.add(knee);
    return hip;
  };
  root.add(buildLeg(-1), buildLeg(1));

  return root;
}

export default function ZeroGravity() {
  useLenis(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [selectedPanel, setSelectedPanel] = useState<string>('WORLDS 26');
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => setScrollY(window.scrollY);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      setPointer({ x: curX, y: curY });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Three.js Real 3D Isolated Levitating Creative Director Figure matching video center
  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.1, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);

    const rimRed = new THREE.PointLight(0xf43f5e, 10, 12);
    rimRed.position.set(-2.5, -0.8, 2.5);
    scene.add(rimRed);

    const disposables: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const figure = buildLevitatingFigure(disposables, mats);
    figure.position.y = 0.08;
    scene.add(figure);

    const ptr = new THREE.Vector2(0, 0);
    const onPtr = (e: PointerEvent) => {
      ptr.x = (e.clientX / window.innerWidth - 0.5) * 2;
      ptr.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPtr);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const animate = (now: number) => {
      const t = now * 0.001;
      figure.position.y = 0.1 + Math.sin(t * 1.5) * 0.12;
      figure.rotation.y += (ptr.x * 0.65 - figure.rotation.y) * 0.07;
      figure.rotation.x += (-ptr.y * 0.28 + 0.06 - figure.rotation.x) * 0.07;
      figure.rotation.z = Math.sin(t * 1.1) * 0.04 - ptr.x * 0.08;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    const dom = renderer.domElement;
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPtr);
      window.removeEventListener('resize', onResize);
      disposables.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#ededeb] text-[#111111]">
      {/* Editorial Creative Director Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#ededeb]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <span className="font-mono-code text-xs font-bold uppercase tracking-[0.2em]">
          LEVITATE // CD
        </span>
        <nav className="hidden items-center gap-8 font-mono-code text-[11px] uppercase tracking-wider text-neutral-600 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Clients
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Contact
          </button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          Book Q2
        </button>
      </header>

      {/* SECTION 1: Zero Gravity Floating Spatial Stage */}
      <section
        id="stage"
        className="relative flex h-screen w-full items-center justify-center overflow-hidden pt-14"
        style={{
          perspective: '1200px',
          background:
            'radial-gradient(circle at 50% 44%, #ffffff 0%, #ededeb 58%, #dfdfd9 100%)',
        }}
      >
        {/* Top Client Badges */}
        <div className="pointer-events-none fixed left-6 top-20 z-20 hidden items-center gap-4 font-mono-code text-[10px] font-bold tracking-[0.22em] text-neutral-400 sm:left-12 md:flex">
          <span>UBISOFT</span>
          <span>·</span>
          <span>R6</span>
          <span>·</span>
          <span>POPCORN</span>
        </div>

        {/* Multi-Depth Floating Parallax Panels */}
        <div
          className="relative h-full w-full max-w-7xl"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateY(${pointer.x * 6}deg) rotateX(${-pointer.y * 5}deg)`,
          }}
        >
          {FLOATING_PANELS.map((p, idx) => {
            const tx = -pointer.x * 42 * p.depth;
            const ty = -pointer.y * 30 * p.depth - scrollY * 0.14 * p.depth;
            const tz = p.depth * 45;
            const isSelected = selectedPanel === p.title;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPanel(p.title)}
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.w,
                  height: p.h,
                  backgroundColor: p.bg,
                  color: p.fg,
                  transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotate(${p.rot + pointer.x * 3.5}deg)`,
                  zIndex: Math.round(p.depth * 10) + (idx % 2),
                }}
                className={`group hidden md:block absolute overflow-hidden rounded-xl border shadow-[0_24px_60px_rgba(0,0,0,0.16)] transition-shadow ${
                  isSelected ? 'border-red-500 ring-2 ring-red-500/40' : 'border-black/15 hover:shadow-2xl'
                }`}
              >
                {p.img && (
                  <img
                    src={p.img}
                    alt={p.title}
                    className="h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-3 text-left text-white">
                  <div className="font-mono-code text-[9px] opacity-75">{p.client}</div>
                  <div className="text-xs font-bold tracking-tight">{p.title}</div>
                </div>
              </button>
            );
          })}

          {/* Centered Genuine 3D Levitating Streetwear Figure (Zero Rectangular Frame Crop!) */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 flex flex-col items-center"
            style={{
              transform: `translate3d(calc(-50% + ${pointer.x * 16}px), calc(-50% + ${pointer.y * 10 - scrollY * 0.06}px), 65px)`,
            }}
          >
            <div ref={canvasRef} className="h-[460px] w-[390px] sm:h-[520px] sm:w-[460px]" />

            {/* Compact Focus Tag + Soft Hover Shadow underneath Scarlet Sneakers */}
            <div className="-mt-4 flex flex-col items-center">
              <div className="h-4 w-36 rounded-full bg-black/20 blur-md" />
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 font-mono-code text-[10px] font-bold tracking-wider text-white shadow-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                <span>FOCUS // {selectedPanel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bottom-right ZERO GRAVITY mark */}
        <div className="pointer-events-none absolute bottom-6 right-6 font-mono-code text-[10px] font-bold uppercase tracking-[0.26em] text-neutral-500 sm:right-12">
          ZERO GRAVITY // 2026
        </div>
      </section>

      {/* SECTION 2: Campaign Credits & Selected Reels */}
      <section id="credits" className="border-t border-black/10 bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-400">
            SELECTED CAMPAIGNS
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
            Direction across gaming, fashion &amp; spatial tech.
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {REELS.map((reel) => (
              <div key={reel.title} className="group cursor-pointer">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
                  <img
                    src={reel.img}
                    alt={reel.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between font-mono-code text-[11px] text-neutral-500">
                  <span>{reel.client}</span>
                  <span>{reel.year}</span>
                </div>
                <h3 className="mt-1 text-lg font-semibold tracking-tight">{reel.title}</h3>
                <p className="mt-1 text-xs text-neutral-500">{reel.deliverable}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Booking Footer */}
      <section id="booking" className="border-t border-black/10 bg-[#111111] py-20 text-white px-6 sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-rose-400">
              REPRESENTATION &amp; INQUIRIES
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              Launch something weightless.
            </h2>
            <button
              type="button"
              onClick={() => setBooked(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-black transition hover:bg-rose-400 hover:text-white"
            >
              {booked ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Deck Requested — We&apos;ll Reply Today</span>
                </>
              ) : (
                <>
                  <span>Request Treatment Deck</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-neutral-400">
            Paris · Los Angeles · Template #14 in WebMagazine
          </p>
        </div>
      </section>
    </div>
  );
}
