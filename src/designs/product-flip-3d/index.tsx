import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { Check, ChevronLeft, ChevronRight, ShoppingBag, Star } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface FlavorSpec {
  id: string;
  name: string;
  bg: string;
  canMain: string;
  canStripe: string;
  accent: string;
  tagline: string;
  notes: string;
  desc: string;
}

const FLAVORS: FlavorSpec[] = [
  {
    id: 'melon-mint',
    name: 'Melon & Mint',
    bg: '#95c96f',
    canMain: '#f9faf3',
    canStripe: '#15803d',
    accent: '#ef4444',
    tagline: 'SPARKLING BOTANICAL INFUSION',
    notes: 'WATERMELON · GARDEN MINT · 0G SUGAR',
    desc: 'Crisp cold-pressed watermelon meets crushed Moroccan spearmint and gentle L-theanine for afternoon clarity.',
  },
  {
    id: 'grapefruit',
    name: 'Grapefruit',
    bg: '#f5b841',
    canMain: '#fff8ef',
    canStripe: '#ea580c',
    accent: '#f43f5e',
    tagline: 'SUNBURST CITRUS SPARK',
    notes: 'RUBY GRAPEFRUIT · SEA SALT · SPARKLING',
    desc: 'Bright Rio Red grapefruit balanced with flaky Mediterranean sea salt and sparkling alpine mineral water.',
  },
  {
    id: 'blueberry-yuzu',
    name: 'Blueberry Yuzu',
    bg: '#8fa9ff',
    canMain: '#f5f7ff',
    canStripe: '#312e81',
    accent: '#fde047',
    tagline: 'CRISP NORDIC TONIC',
    notes: 'WILD BLUEBERRY · YUZU ZEST · ADAPTOGENS',
    desc: 'Wild Nordic bilberry infused with aromatic Kochi yuzu peel and zero-crash botanical adaptogens.',
  },
];

function createCanLabelTexture(
  flavor: FlavorSpec,
  botanicalArt?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 1536;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = flavor.canMain;
  ctx.fillRect(0, 0, w, h);

  if (botanicalArt && flavor.id === 'melon-mint') {
    ctx.drawImage(botanicalArt, 0, 0, w, h);
    ctx.fillStyle = 'rgba(249, 250, 243, 0.24)';
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = flavor.canStripe;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.18);
    ctx.bezierCurveTo(w * 0.3, h * 0.04, w * 0.65, h * 0.38, w, h * 0.16);
    ctx.lineTo(w, h * 0.72);
    ctx.bezierCurveTo(w * 0.62, h * 0.88, w * 0.32, h * 0.56, 0, h * 0.76);
    ctx.closePath();
    ctx.fill();

    for (let i = 0; i < 8; i++) {
      const cx = ((i + 0.5) / 8) * w;
      const cy = h * (0.28 + (i % 3) * 0.18);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i * 0.55);
      ctx.fillStyle = flavor.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = flavor.canMain;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const xCenter of [w * 0.25, w * 0.75]) {
    ctx.save();
    ctx.translate(xCenter, h * 0.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.roundRect(-230, -140, 460, 280, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(17,17,17,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.font = '700 108px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MANA', 0, -28);

    ctx.fillStyle = flavor.canStripe;
    ctx.beginPath();
    ctx.roundRect(-165, 36, 330, 50, 25);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(flavor.name.toUpperCase(), 0, 62);

    ctx.fillStyle = 'rgba(17,17,17,0.55)';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(flavor.notes, 0, 112);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export default function ProductFlip3D() {
  useLenis(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [flavorIdx, setFlavorIdx] = useState(0);
  const [packSize, setPackSize] = useState<'12' | '24'>('12');
  const [cartCount, setCartCount] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const spinStateRef = useRef({ angle: 0 });
  const targetFlavorIdxRef = useRef(0);
  const appliedTextureIdxRef = useRef(0);
  const labelTexturesRef = useRef<THREE.CanvasTexture[]>([]);
  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  const jumpToFlavor = (next: number) => {
    if (next === targetFlavorIdxRef.current) return;
    const dir = next > targetFlavorIdxRef.current ? 1 : -1;
    targetFlavorIdxRef.current = next;
    setFlavorIdx(next);

    gsap.to(spinStateRef.current, {
      angle: spinStateRef.current.angle + dir * Math.PI * 2,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (appliedTextureIdxRef.current !== targetFlavorIdxRef.current) {
          const mod = ((spinStateRef.current.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (mod > Math.PI * 0.72 && mod < Math.PI * 1.35) {
            appliedTextureIdxRef.current = targetFlavorIdxRef.current;
            const mat = bodyMatRef.current;
            const tex = labelTexturesRef.current[appliedTextureIdxRef.current];
            if (mat && tex) {
              mat.map = tex;
              mat.needsUpdate = true;
            }
          }
        }
      },
      onComplete: () => {
        if (appliedTextureIdxRef.current !== targetFlavorIdxRef.current) {
          appliedTextureIdxRef.current = targetFlavorIdxRef.current;
          const mat = bodyMatRef.current;
          const tex = labelTexturesRef.current[appliedTextureIdxRef.current];
          if (mat && tex) {
            mat.map = tex;
            mat.needsUpdate = true;
          }
        }
      },
    });
  };

  const stepFlavor = (dir: number) => {
    const next = (targetFlavorIdxRef.current + dir + FLAVORS.length) % FLAVORS.length;
    jumpToFlavor(next);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const labelTextures = FLAVORS.map((f) => createCanLabelTexture(f));
    labelTexturesRef.current = labelTextures;

    const artImg = new Image();
    artImg.onload = () => {
      const upgraded = createCanLabelTexture(FLAVORS[0], artImg);
      labelTexturesRef.current[0]?.dispose();
      labelTexturesRef.current[0] = upgraded;
      if (appliedTextureIdxRef.current === 0 && bodyMatRef.current) {
        bodyMatRef.current.map = upgraded;
        bodyMatRef.current.needsUpdate = true;
      }
    };
    artImg.src = '/assets/editorial-botanical.jpg';

    const points = [
      new THREE.Vector2(0, -1.35),
      new THREE.Vector2(0.56, -1.35),
      new THREE.Vector2(0.672, -1.2),
      new THREE.Vector2(0.672, 1.12),
      new THREE.Vector2(0.57, 1.32),
      new THREE.Vector2(0.59, 1.36),
      new THREE.Vector2(0, 1.36),
    ];
    const bodyGeo = new THREE.CylinderGeometry(0.684, 0.684, 2.32, 72, 1, true);
    const bodyMat = new THREE.MeshPhysicalMaterial({
      map: labelTextures[0],
      roughness: 0.34,
      metalness: 0.12,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.9,
    });
    bodyMatRef.current = bodyMat;

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.25,
    });
    const capGeo = new THREE.LatheGeometry(points, 64);
    const capMesh = new THREE.Mesh(capGeo, metalMat);

    const labelMesh = new THREE.Mesh(bodyGeo, bodyMat);
    labelMesh.position.y = -0.04;

    const canGroup = new THREE.Group();
    canGroup.add(capMesh, labelMesh);
    canGroup.rotation.z = -0.18;
    canGroup.position.x = width >= 960 ? 0.9 : 0;
    canGroup.position.y = -0.1;
    scene.add(canGroup);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = h < 660 ? 7.4 : w < 640 ? 7.8 : 6.4;
      canGroup.position.x = w >= 960 ? 0.9 : 0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    window.addEventListener('resize', onResize);

    let inView = true;
    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(container);

    let rafId = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const t = now * 0.001;
      canGroup.rotation.y = spinStateRef.current.angle + Math.sin(t * 1.1) * 0.16;
      canGroup.position.y = -0.1 + Math.sin(t * 1.8) * 0.06;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      gsap.killTweensOf(spinStateRef.current);
      window.removeEventListener('resize', onResize);
      bodyGeo.dispose();
      capGeo.dispose();
      bodyMat.dispose();
      metalMat.dispose();
      labelTexturesRef.current.forEach((tex) => tex.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const current = FLAVORS[flavorIdx];
  const price = packSize === '12' ? '$36' : '$64';

  const handleAddToCart = () => {
    setCartCount((c) => c + 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="min-h-screen w-full bg-[#faf7f0] text-[#111111]">
      {/* Beverage Brand Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-white/75 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <span className="text-lg font-bold tracking-tight">MANA</span>
        <nav className="hidden items-center gap-8 text-xs font-medium text-neutral-700 md:flex">
          <button type="button" onClick={() => document.getElementById('flavors')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Flavors</button>
          <button type="button" onClick={() => document.getElementById('ingredients')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Botanicals</button>
          <button type="button" onClick={() => document.getElementById('bundles')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Shop Packs</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('bundles')?.scrollIntoView({ behavior: 'smooth' })}
          className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>Cart ({cartCount})</span>
        </button>
      </header>

      {/* SECTION 1: 3D Can Product Hero */}
      <section
        id="flavors"
        className="relative flex min-h-screen w-full items-center overflow-hidden pt-16 transition-colors duration-700"
        style={{ backgroundColor: current.bg }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/assets/editorial-botanical.jpg"
            alt=""
            className="h-full w-full object-cover opacity-15 mix-blend-multiply transition-transform duration-700"
            style={{ transform: `scale(1.1) rotate(${flavorIdx * 18}deg)` }}
          />
        </div>

        <div ref={containerRef} className="pointer-events-none absolute inset-0 z-10" />

        <div className="relative z-20 mx-auto w-full max-w-7xl px-6 py-16 sm:px-12">
          <div className="max-w-lg">
            <p className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.26em] text-[#111111]/75">
              {current.tagline}
            </p>
            <h1 className="mt-2 text-5xl font-bold leading-[0.96] tracking-tight sm:text-7xl">
              {current.name}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#111111]/85 sm:text-base">
              {current.desc}
            </p>

            {/* Flavor Flip Controls */}
            <div className="mt-7 flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepFlavor(-1)}
                aria-label="Previous flavor"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-sm transition hover:scale-105"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex flex-wrap gap-1.5 rounded-full bg-black/10 p-1 backdrop-blur-sm">
                {FLAVORS.map((f, idx) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => jumpToFlavor(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      flavorIdx === idx ? 'bg-[#111111] text-white' : 'text-[#111111]/80 hover:text-black'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => stepFlavor(1)}
                aria-label="Next flavor"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-sm transition hover:scale-105"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                className="rounded-full bg-[#111111] px-6 py-3.5 text-xs font-bold text-white shadow-lg transition hover:bg-neutral-800"
              >
                {justAdded ? 'Added to Cart ✓' : `Add 12-Pack — $36`}
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('ingredients')?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-full bg-white/80 px-5 py-3.5 text-xs font-semibold text-black backdrop-blur-md transition hover:bg-white"
              >
                Nutrition &amp; Notes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Botanical Ingredients & Nutrition */}
      <section id="ingredients" className="bg-[#faf7f0] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="overflow-hidden rounded-3xl border border-black/10 lg:col-span-6">
              <img
                src="/assets/editorial-botanical.jpg"
                alt="Fresh botanical ingredients illustration"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="lg:col-span-6">
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-emerald-700">
                PURE BOTANICAL CRAFT
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Real fruit. Zero sugar. Clean lift.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                Brewed in small batches with cold-pressed orchard juices, mountain spring carbonation, and functional herbs for calm focus without caffeine jitters.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  ['0 g', 'Added Sugar'],
                  ['15', 'Calories'],
                  ['80 mg', 'L-Theanine'],
                  ['100%', 'Recyclable'],
                ].map(([val, lbl]) => (
                  <div key={lbl} className="rounded-2xl border border-black/10 bg-white p-4 text-center">
                    <div className="text-2xl font-bold">{val}</div>
                    <div className="mt-1 font-mono-code text-[10px] uppercase text-neutral-500">
                      {lbl}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Variety Bundle Builder & Customer Reviews */}
      <section id="bundles" className="border-t border-black/10 bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
                BUILD YOUR CASE
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                Stock the fridge with MANA.
              </h2>
              <div className="mt-7 flex gap-3">
                {(['12', '24'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPackSize(sz)}
                    className={`flex-1 rounded-2xl border p-5 text-left transition ${
                      packSize === sz
                        ? 'border-black bg-[#111111] text-white'
                        : 'border-black/15 bg-[#faf7f0] hover:border-black'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold">{sz}-Pack Variety</span>
                      <span className="font-mono-code text-sm font-bold">
                        {sz === '12' ? '$36' : '$64'}
                      </span>
                    </div>
                    <p className={`mt-1 text-xs ${packSize === sz ? 'text-neutral-300' : 'text-neutral-600'}`}>
                      {sz === '12' ? '4 cans of each signature flavor' : '8 cans each · Save 12% + Free Ship'}
                    </p>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-4 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added {packSize}-Pack to Cart</span>
                  </>
                ) : (
                  <span>Order {packSize}-Pack Now — {price}</span>
                )}
              </button>
            </div>

            <div className="space-y-4 lg:col-span-5">
              {[
                ['“Replaced my 3pm espresso entirely. Melon & Mint tastes unreal chilled.”', 'Maya K. — Verified Buyer'],
                ['“Finally a sparkling tonic that isn’t syrupy or fake.”', 'Daniel R. — Variety Pack Subscriber'],
              ].map(([quote, author]) => (
                <div key={author} className="rounded-2xl border border-black/10 bg-[#faf7f0] p-6">
                  <div className="flex gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm font-medium">{quote}</p>
                  <p className="mt-2 font-mono-code text-[11px] text-neutral-500">{author}</p>
                </div>
              ))}
            </div>
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-bold text-black">MANA BOTANICALS © 2026</span>
            <span>Los Angeles · Portland · Template #06 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
