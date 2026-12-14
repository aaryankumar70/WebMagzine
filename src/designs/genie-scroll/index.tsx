import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface StudioCardSpec {
  num: string;
  title: string;
  client: string;
  scope: string;
  img: string;
}

const CARDS: StudioCardSpec[] = [
  {
    num: '01',
    title: 'Canary Islands x Expedia',
    client: 'INTERACTIVE EXPEDITION',
    scope: 'Art Direction · WebGL · Motion',
    img: '/assets/editorial-coastal.jpg',
  },
  {
    num: '02',
    title: 'Pavilion Archive',
    client: 'ARCHITECTURAL MONOGRAPH',
    scope: 'Digital Editorial · Type Design',
    img: '/assets/editorial-arch.jpg',
  },
  {
    num: '03',
    title: 'Precision Hardware',
    client: 'INDUSTRIAL DESIGN & 3D',
    scope: 'Product Launch · Shaders',
    img: '/assets/editorial-object.jpg',
  },
  {
    num: '04',
    title: 'Boba & Botanicals',
    client: 'PACKAGING & MOTION',
    scope: '3D Packaging · E-Commerce',
    img: '/assets/editorial-botanical.jpg',
  },
  {
    num: '05',
    title: 'Chrome Studies',
    client: 'IRIDESCENT BRAND SYSTEM',
    scope: 'Identity · Creative Coding',
    img: '/assets/metalab-chrome.jpg',
  },
];

function createGenieCardTexture(
  card: StudioCardSpec,
  maxAniso: number,
  photo?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 760;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f2f1ec';
  ctx.fillRect(0, 0, w, h);

  const imgX = 40;
  const imgY = 40;
  const imgW = w - 80;
  const imgH = h * 0.57;

  if (photo) {
    const imgRatio = photo.naturalWidth / Math.max(photo.naturalHeight, 1);
    const boxRatio = imgW / imgH;
    let sx = 0;
    let sy = 0;
    let sw = photo.naturalWidth;
    let sh = photo.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = photo.naturalHeight * boxRatio;
      sx = (photo.naturalWidth - sw) * 0.5;
    } else {
      sh = photo.naturalWidth / boxRatio;
      sy = (photo.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(photo, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
  } else {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }

  ctx.fillStyle = '#111111';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(card.num, w - 44, imgY + imgH + 54);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#111111';
  ctx.font = '600 60px "Instrument Serif", Georgia, serif';
  ctx.fillText(card.title, 42, imgY + imgH + 116);

  ctx.fillStyle = 'rgba(17,17,17,0.56)';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  ctx.fillText(`${card.client}  ·  ${card.scope}`, 44, imgY + imgH + 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAniso, 16);
  tex.needsUpdate = true;
  return tex;
}

const GENIE_VERT = /* glsl */ `
  uniform float uVelocity;
  varying vec2 vUv;
  varying float vVel;

  void main() {
    vUv = uv;
    vVel = uVelocity;
    vec3 pos = position;

    float dir = sign(uVelocity);
    float strength = min(abs(uVelocity) * 1.4, 0.56);
    float t = uv.y;
    float curve = dir >= 0.0
      ? pow(1.0 - t, 1.35) * sin(t * 2.55)
      : pow(t, 1.35) * sin((1.0 - t) * 2.55);

    float pinch = 1.0 - strength * clamp(curve * 1.45, 0.0, 0.7);
    pos.x *= pinch;
    pos.z -= strength * sin(t * 3.14159) * 0.2;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const GENIE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying float vVel;

  void main() {
    float shift = min(abs(vVel) * 0.0045, 0.012);
    float r = texture2D(uMap, vUv + vec2(0.0, shift)).r;
    float g = texture2D(uMap, vUv).g;
    float b = texture2D(uMap, vUv - vec2(0.0, shift)).b;
    gl_FragColor = vec4(r, g, b, 1.0);
  }
`;

export default function GenieScroll() {
  useLenis(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState(CARDS[0]);

  useEffect(() => {
    const container = canvasHostRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const cardW = 3.6;
    const cardH = 2.68;
    const gap = 0.45;
    const step = cardH + gap;
    const cardGeo = new THREE.PlaneGeometry(cardW, cardH, 32, 40);

    const sharedUniforms = { uVelocity: { value: 0 } };
    const textures: THREE.CanvasTexture[] = [];
    const materials: THREE.ShaderMaterial[] = [];
    const meshes: THREE.Mesh[] = [];

    CARDS.forEach((card, idx) => {
      const tex = createGenieCardTexture(card, maxAniso);
      textures.push(tex);
      const mat = new THREE.ShaderMaterial({
        vertexShader: GENIE_VERT,
        fragmentShader: GENIE_FRAG,
        uniforms: {
          uMap: { value: tex },
          uVelocity: sharedUniforms.uVelocity,
        },
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.position.y = -idx * step;
      scene.add(mesh);
      meshes.push(mesh);

      const img = new Image();
      img.onload = () => {
        const hydrated = createGenieCardTexture(card, maxAniso, img);
        textures[idx]?.dispose();
        textures[idx] = hydrated;
        mat.uniforms.uMap.value = hydrated;
      };
      img.src = card.img;
    });

    const maxTravel = (CARDS.length - 1) * step;
    let targetScroll = 0;
    let currentScroll = 0;
    let smoothVelocity = 0;
    let lastActiveIdx = 0;

    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const maxPx = Math.max(track.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / maxPx, 0), 1);
      targetScroll = progress * maxTravel;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 9.6 : 7.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    onScroll();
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
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const prev = currentScroll;
      currentScroll += (targetScroll - currentScroll) * 0.12;
      const rawVel = currentScroll - prev;
      smoothVelocity += (rawVel * 4.8 - smoothVelocity) * 0.22;

      sharedUniforms.uVelocity.value = smoothVelocity;

      for (let i = 0; i < meshes.length; i++) {
        meshes[i].position.y = currentScroll - i * step;
      }

      const nearest = Math.min(Math.max(Math.round(currentScroll / step), 0), CARDS.length - 1);
      if (nearest !== lastActiveIdx) {
        lastActiveIdx = nearest;
        setActiveProject(CARDS[nearest]);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      cardGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#0b0b0d] text-[#f2f1ec]">
      {/* Editorial Studio Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#0b0b0d]/80 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <span className="font-mono-code text-xs font-semibold uppercase tracking-[0.2em]">
          Three Hundred
        </span>
        <nav className="hidden items-center gap-8 text-xs text-neutral-400 md:flex">
          <button type="button" onClick={() => document.getElementById('feed')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Work</button>
          <button type="button" onClick={() => document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Practice</button>
          <button type="button" onClick={() => document.getElementById('roster')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-white">Clients</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium transition hover:bg-white hover:text-black"
        >
          Inquiries
        </button>
      </header>

      {/* SECTION 1: Editorial Studio Masthead */}
      <section className="mx-auto flex min-h-[72vh] max-w-6xl flex-col justify-end px-6 pt-28 pb-16 sm:px-12">
        <p className="font-mono-code text-xs uppercase tracking-[0.25em] text-neutral-400">
          DIGITAL DESIGN &amp; MOTION PRACTICE
        </p>
        <h1 className="mt-4 text-5xl font-normal leading-[0.98] tracking-tight sm:text-8xl font-serif-editorial">
          Crafting digital artifacts with{' '}
          <span className="italic text-neutral-400">kinetic weight.</span>
        </h1>
        <p className="mt-6 max-w-lg text-sm leading-relaxed text-neutral-400">
          Scroll down to glide through our selected monographs—cards deform organically with scroll velocity before settling into print clarity.
        </p>
      </section>

      {/* SECTION 2: Sticky Scroll-Driven Genie Feed */}
      <section id="feed" ref={trackRef} className="relative h-[320vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div ref={canvasHostRef} className="h-full w-full" />

          {/* Floating Active Monograph Indicator */}
          <div className="pointer-events-none fixed bottom-6 right-6 z-30 hidden items-center gap-3 rounded-full border border-white/15 bg-black/75 px-4 py-2 backdrop-blur-md sm:flex">
            <span className="font-mono-code text-xs text-neutral-400">{activeProject.num}</span>
            <span className="text-xs font-semibold">{activeProject.title}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
          </div>
        </div>
      </section>

      {/* SECTION 3: Practice Philosophy & Client Index */}
      <section id="practice" className="border-t border-white/10 bg-[#101013] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 md:grid-cols-3">
            {[
              ['01 / Direction', 'Visual identities rooted in editorial typography, tactile film grain, and quiet luxury restraint.'],
              ['02 / Interaction', 'Custom WebGL shaders, scroll-velocity deformations, and fluid cursor physics built from scratch.'],
              ['03 / Production', 'Accessible, blazing-fast TypeScript architectures engineered for modern global brands.'],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="font-mono-code text-xs uppercase tracking-[0.2em] text-neutral-400">
                  {title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-neutral-200">{body}</p>
              </div>
            ))}
          </div>

          <div id="roster" className="mt-20 border-t border-white/10 pt-12">
            <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
              SELECTED PARTNERS
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-2xl font-serif-editorial sm:grid-cols-3 md:grid-cols-6">
              {['Expedia', 'Rimowa', 'Aesop', 'Polestar', 'Leica', 'Google Lab'].map((brand) => (
                <span key={brand} className="text-neutral-300 transition hover:text-white">
                  {brand}
                </span>
              ))}
            </div>
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">THREE HUNDRED STUDIO © 2026</span>
            <span>New York · London · Template #05 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
