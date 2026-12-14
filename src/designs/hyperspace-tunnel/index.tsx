import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowDown, ArrowUpRight, Check } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

const PHOTO_URLS = [
  '/assets/editorial-arch.jpg',
  '/assets/editorial-coastal.jpg',
  '/assets/editorial-object.jpg',
  '/assets/lando-back.jpg',
  '/assets/metalab-chrome.jpg',
  '/assets/editorial-botanical.jpg',
  '/assets/sahir-portrait.jpg',
  '/assets/lando-front.jpg',
];

const EDITORIAL_SPREADS = [
  { title: 'ISSUE 04', sub: 'SPATIAL ARCHIVE', bg: '#111111', fg: '#ffffff' },
  { title: 'FORM', sub: 'CONCRETE & LIGHT', bg: '#1d4ed8', fg: '#ffffff' },
  { title: 'SOLARIS', sub: 'VISUAL INDEX', bg: '#f5f4f0', fg: '#111111' },
  { title: 'PRINT', sub: 'LIMITED EDITION', bg: '#e11d48', fg: '#ffffff' },
];

const EXHIBITIONS = [
  {
    num: '01',
    title: 'Brutalist Light & Stillness',
    curator: 'CURATED BY ELENA VANCE',
    date: 'MAY — AUG 2026',
    img: '/assets/editorial-arch.jpg',
    excerpt: 'An architectural study of cantilevered concrete pavilions bathed in Mediterranean afternoon light.',
  },
  {
    num: '02',
    title: 'Volcanic Atlantic Horizons',
    curator: 'CURATED BY JONAS LIND',
    date: 'SEP — NOV 2026',
    img: '/assets/editorial-coastal.jpg',
    excerpt: 'Medium-format aerial documentation along basalt sea cliffs and cold northern swells.',
  },
  {
    num: '03',
    title: 'Machined Tactile Objects',
    curator: 'CURATED BY KENJI SATO',
    date: 'DEC 2026 — FEB 2027',
    img: '/assets/editorial-object.jpg',
    excerpt: 'Precision anodized aluminum instruments exploring quiet industrial permanence.',
  },
];

function createEditorialTileTexture(
  spread: (typeof EDITORIAL_SPREADS)[number],
  idx: number,
  img?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 512;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (img) {
    const ratio = img.naturalWidth / Math.max(img.naturalHeight, 1);
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (ratio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    const grad = ctx.createLinearGradient(0, h * 0.65, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(`PLATE ${(idx + 1).toString().padStart(2, '0')}`, 28, h - 42);
  } else {
    ctx.fillStyle = spread.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = spread.fg;
    ctx.font = '700 54px "Space Grotesk", sans-serif';
    ctx.fillText(spread.title, 34, h * 0.45);
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.globalAlpha = 0.72;
    ctx.fillText(spread.sub, 34, h * 0.53);
    ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function HyperspaceTunnel() {
  useLenis(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [warpMode, setWarpMode] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const warpRef = useRef(false);

  warpRef.current = warpMode;

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f8fa);
    scene.fog = new THREE.Fog(0xf8f8fa, 18, 42);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 100);
    camera.position.set(0, 0, 2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const orbGeo = new THREE.SphereGeometry(0.58, 48, 48);
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: 0xeab308,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 0.8,
      envMapIntensity: 1.5,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(0, 0, -29);
    scene.add(orb);

    const RINGS = 9;
    const PER_RING = 8;
    const RING_SPACING = 3.5;
    const TUNNEL_LEN = RINGS * RING_SPACING;
    const RADIUS = 3.25;

    const TILE_COUNT = 16;
    const textures = Array.from({ length: TILE_COUNT }, (_, i) =>
      createEditorialTileTexture(EDITORIAL_SPREADS[i % EDITORIAL_SPREADS.length], i),
    );
    const tileGeo = new THREE.PlaneGeometry(1.78, 2.5);

    const tiles: Array<{ mesh: THREE.Mesh; baseZ: number }> = [];
    const materials: THREE.MeshBasicMaterial[] = [];

    for (let r = 0; r < RINGS; r++) {
      for (let s = 0; s < PER_RING; s++) {
        const angle = (s / PER_RING) * Math.PI * 2 + r * 0.22;
        const texIdx = (r * PER_RING + s) % TILE_COUNT;
        const mat = new THREE.MeshBasicMaterial({ map: textures[texIdx], side: THREE.DoubleSide });
        materials.push(mat);

        const mesh = new THREE.Mesh(tileGeo, mat);
        const baseZ = -r * RING_SPACING;

        const xAxis = new THREE.Vector3(Math.sin(angle), -Math.cos(angle), 0);
        const yAxis = new THREE.Vector3(0, 0, 1);
        const zAxis = new THREE.Vector3(-Math.cos(angle), -Math.sin(angle), 0);
        const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

        mesh.position.set(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS, baseZ);
        mesh.quaternion.setFromRotationMatrix(basis);

        scene.add(mesh);
        tiles.push({ mesh, baseZ });
      }
    }

    PHOTO_URLS.forEach((url, pIdx) => {
      const img = new Image();
      img.onload = () => {
        const targetTexIdx = pIdx * 2;
        const newTex = createEditorialTileTexture(
          EDITORIAL_SPREADS[targetTexIdx % EDITORIAL_SPREADS.length],
          targetTexIdx,
          img,
        );
        textures[targetTexIdx]?.dispose();
        textures[targetTexIdx] = newTex;

        for (let r = 0; r < RINGS; r++) {
          for (let s = 0; s < PER_RING; s++) {
            const tileNum = r * PER_RING + s;
            if (tileNum % TILE_COUNT === targetTexIdx) {
              materials[tileNum].map = newTex;
              materials[tileNum].needsUpdate = true;
            }
          }
        }
      };
      img.src = url;
    });

    let zTravel = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0.03;

    const onScroll = () => {
      const sy = window.scrollY;
      const dy = sy - lastScrollY;
      lastScrollY = sy;
      // Amplify speed while scrolling inside the tunnel portal
      if (sy < track.offsetHeight) {
        scrollVelocity += dy * 0.008;
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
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

      if (warpRef.current) {
        scrollVelocity += (0.58 - scrollVelocity) * 0.08;
      } else {
        scrollVelocity = scrollVelocity * 0.92 + 0.02 * 0.08;
      }

      zTravel += scrollVelocity;
      const absVel = Math.min(Math.abs(scrollVelocity), 0.95);
      const nextFov = camera.fov + (60 + absVel * 54 - camera.fov) * 0.14;
      if (Math.abs(nextFov - camera.fov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
      camera.position.x = Math.sin(t * 0.8) * 0.1;
      camera.position.y = Math.cos(t * 0.65) * 0.1;

      const stretchY = 1 + absVel * 2.8;
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        let z = (tile.baseZ + zTravel) % TUNNEL_LEN;
        if (z > 2) z -= TUNNEL_LEN;
        if (z < -TUNNEL_LEN + 2) z += TUNNEL_LEN;
        tile.mesh.position.z = z;
        tile.mesh.scale.set(1, stretchY, 1);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      tileGeo.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      textures.forEach((tx) => tx.dispose());
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#f8f8fa] text-[#111111]">
      {/* Museum Archive Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#f8f8fa]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <span className="font-mono-code text-xs font-bold uppercase tracking-[0.22em]">
          Solaris Archive
        </span>
        <nav className="hidden items-center gap-8 text-xs font-medium text-neutral-600 md:flex">
          <button type="button" onClick={() => document.getElementById('portal')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Tunnel Portal</button>
          <button type="button" onClick={() => document.getElementById('exhibitions')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Exhibitions</button>
          <button type="button" onClick={() => document.getElementById('monograph')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Print Issue</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('exhibitions')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-[#111111] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          Issue 04
        </button>
      </header>

      {/* SECTION 1: Sticky Scroll-Driven Hyperspace Tunnel Portal */}
      <section id="portal" ref={trackRef} className="relative h-[220vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div ref={containerRef} className="h-full w-full" />

          <div className="pointer-events-none absolute inset-x-0 bottom-10 z-20 mx-auto flex max-w-6xl items-end justify-between px-6 sm:px-12">
            <div className="rounded-2xl border border-black/10 bg-white/85 px-5 py-3.5 backdrop-blur-md">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                CURATED VISUAL INDEX · VOL. 04
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                Scroll to accelerate through the archive
              </h1>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWarpMode((w) => !w)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-md transition ${
                  warpMode
                    ? 'border-black bg-[#111111] text-white'
                    : 'border-black/15 bg-white/90 text-black hover:bg-white'
                }`}
              >
                {warpMode ? 'Warp Cruise: On' : 'Engage Warp'}
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('exhibitions')?.scrollIntoView({ behavior: 'smooth' })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 bg-white/90 text-black backdrop-blur-md transition hover:bg-black hover:text-white"
                aria-label="Jump to exhibitions"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Curated Museum Exhibitions */}
      <section id="exhibitions" className="bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="border-b border-black/10 pb-8">
            <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
              CURRENT ROOMS
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              Selected Photographic Exhibitions
            </h2>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {EXHIBITIONS.map((ex) => (
              <article key={ex.num} className="group flex flex-col">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-neutral-100">
                  <img
                    src={ex.img}
                    alt={ex.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-5 flex items-center justify-between font-mono-code text-[10px] text-neutral-500">
                  <span>ROOM {ex.num}</span>
                  <span>{ex.date}</span>
                </div>
                <h3 className="mt-2 text-2xl font-normal font-serif-editorial">{ex.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600">{ex.excerpt}</p>
                <div className="mt-4 inline-flex items-center gap-1 font-mono-code text-[11px] font-semibold">
                  <span>{ex.curator}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Print Monograph Pre-order + Footer */}
      <section id="monograph" className="border-t border-black/10 bg-[#f8f8fa] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-neutral-500">
            PRINT EDITION · 320 PAGES
          </p>
          <h2 className="mt-3 text-4xl font-normal font-serif-editorial sm:text-6xl">
            Reserve the Solaris Hardcover Monograph
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm text-neutral-600">
            Receive exhibition notes and early access to our annual archival print run.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setSubscribed(true);
            }}
            className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="curator@domain.com"
              className="flex-1 rounded-full border border-black/15 bg-white px-5 py-3 text-xs outline-none focus:border-black"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] px-6 py-3 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              {subscribed ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Reserved</span>
                </>
              ) : (
                <span>Join Waitlist</span>
              )}
            </button>
          </form>

          <footer className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-black/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-black">SOLARIS ARCHIVE © 2026</span>
            <span>Zurich · Copenhagen · Template #07 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
