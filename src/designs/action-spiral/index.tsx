import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface SpiralProject {
  id: string;
  title: string;
  client: string;
  category: 'WEBSITES' | 'INSTALLATIONS' | 'AR / VR / XR' | 'MULTIPLAYER' | 'GAMES';
  accent: string;
  img: string;
  desc: string;
}

const PROJECTS: SpiralProject[] = [
  {
    id: 'gears-xbox',
    title: 'GEARS / XBOX',
    client: 'Microsoft Gaming',
    category: 'WEBSITES',
    accent: '#22d3ee',
    img: '/assets/editorial-object.jpg',
    desc: 'Interactive WebGL campaign chronicle celebrating next-gen console hardware.',
  },
  {
    id: 'frontier',
    title: 'FRONTIER WITHIN',
    client: 'National Geographic Lab',
    category: 'INSTALLATIONS',
    accent: '#a855f7',
    img: '/assets/editorial-coastal.jpg',
    desc: 'Multi-screen spatial audio-reactive dome installation for museum audiences.',
  },
  {
    id: 'google-racer',
    title: 'GOOGLE RACER',
    client: 'Chrome Creative Lab',
    category: 'MULTIPLAYER',
    accent: '#facc15',
    img: '/assets/lando-back.jpg',
    desc: 'Cross-device real-time multiplayer slot-car track spanning paired phones.',
  },
  {
    id: 'hogwarts',
    title: 'WELCOME TO HOGWARTS',
    client: 'Interactive Archive',
    category: 'AR / VR / XR',
    accent: '#fb7185',
    img: '/assets/editorial-arch.jpg',
    desc: 'Spatial WebXR storybook portal with volumetric particle lighting.',
  },
  {
    id: 'chrome-craft',
    title: 'IRIDESCENT CORE',
    client: 'Atelier Vera',
    category: 'WEBSITES',
    accent: '#818cf8',
    img: '/assets/metalab-chrome.jpg',
    desc: 'Sculptural WebGL launch experience powered by custom environment shaders.',
  },
  {
    id: 'botanical-vr',
    title: 'BOTANICA ARENA',
    client: 'Mana Experience',
    category: 'GAMES',
    accent: '#34d399',
    img: '/assets/editorial-botanical.jpg',
    desc: 'Playful physics mini-game built inside a responsive product drop.',
  },
];

const CATEGORIES = [
  'ALL',
  'WEBSITES',
  'INSTALLATIONS',
  'AR / VR / XR',
  'MULTIPLAYER',
  'GAMES',
] as const;

function createGlassCardTexture(
  project: SpiralProject,
  photo?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 720;
  const h = 480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 28);
  ctx.save();
  ctx.clip();

  // Frosted glass tint backdrop
  ctx.fillStyle = 'rgba(18, 28, 38, 0.58)';
  ctx.fillRect(0, 0, w, h);

  if (photo) {
    ctx.save();
    ctx.globalAlpha = 0.78;
    const ir = photo.naturalWidth / Math.max(photo.naturalHeight, 1);
    const br = w / h;
    let sx = 0,
      sy = 0,
      sw = photo.naturalWidth,
      sh = photo.naturalHeight;
    if (ir > br) {
      sw = photo.naturalHeight * br;
      sx = (photo.naturalWidth - sw) * 0.5;
    } else {
      sh = photo.naturalWidth / br;
      sy = (photo.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  }

  const scrim = ctx.createLinearGradient(0, 0, 0, h);
  scrim.addColorStop(0, 'rgba(10, 16, 24, 0.12)');
  scrim.addColorStop(0.55, 'rgba(10, 16, 24, 0.28)');
  scrim.addColorStop(1, 'rgba(8, 12, 18, 0.86)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = project.accent;
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(project.category, 38, 56);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 48px "Space Grotesk", sans-serif';
  ctx.fillText(project.title, 38, h - 78);

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '400 20px "Space Grotesk", sans-serif';
  ctx.fillText(project.client, 38, h - 38);

  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 28);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function ActionSpiral() {
  useLenis(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [activeCat, setActiveCat] = useState<(typeof CATEGORIES)[number]>('ALL');
  const [selected, setSelected] = useState<SpiralProject | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);

  const activeCatRef = useRef(activeCat);
  activeCatRef.current = activeCat;

  useEffect(() => {
    const container = canvasRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06090e, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 8.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const cyanLight = new THREE.PointLight(0x22d3ee, 14, 18);
    cyanLight.position.set(3, 3, 4);
    scene.add(cyanLight);

    const roseLight = new THREE.PointLight(0xf472b6, 12, 18);
    roseLight.position.set(-3, -2, 3);
    scene.add(roseLight);

    // Central Sculptural Glass Spine
    const spineGroup = new THREE.Group();
    scene.add(spineGroup);

    const spineGeo = new THREE.CylinderGeometry(0.42, 0.42, 13, 32, 36, true);
    const posAttr = spineGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const y = posAttr.getY(i);
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const pinch = 1 + Math.sin(y * 1.4) * 0.24;
      posAttr.setXYZ(i, x * pinch + Math.sin(y * 0.8) * 0.12, y, z * pinch);
    }
    spineGeo.computeVertexNormals();

    const spineMat = new THREE.MeshPhysicalMaterial({
      color: 0xbef8ff,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.72,
      thickness: 1.4,
      ior: 1.45,
      iridescence: 0.85,
      transparent: true,
      opacity: 0.88,
      envMapIntensity: 1.8,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineGroup.add(spineMesh);

    // Crystalline Flora Petals clinging to & orbiting the glass spine
    const petalGeo = new THREE.OctahedronGeometry(0.14, 0);
    petalGeo.scale(1.2, 2.2, 0.35);
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0abfc,
      roughness: 0.14,
      metalness: 0.25,
      iridescence: 1,
      clearcoat: 0.9,
      envMapIntensity: 1.5,
    });
    const PETAL_COUNT = 95;
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    const dummy = new THREE.Object3D();
    const petalSeeds = Array.from({ length: PETAL_COUNT }, (_, i) => ({
      y: (i / PETAL_COUNT - 0.5) * 11.5,
      angle: i * 2.3999,
      r: 0.48 + (i % 5) * 0.14,
      spin: 0.5 + (i % 7) * 0.15,
    }));
    spineGroup.add(petalMesh);

    // Spiraling Frosted Glass Project Cards
    const cardGeo = new THREE.PlaneGeometry(2.55, 1.7, 16, 8);
    // Subtle concave curve along each panel
    const cPos = cardGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      cPos.setZ(i, -(x * x) * 0.08);
    }
    cardGeo.computeVertexNormals();

    const textures: THREE.CanvasTexture[] = [];
    const cardMaterials: THREE.MeshBasicMaterial[] = [];
    const cardMeshes: THREE.Group[] = [];
    const raycastTargets: THREE.Mesh[] = [];

    PROJECTS.forEach((proj, idx) => {
      const tex = createGlassCardTexture(proj);
      textures.push(tex);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.94,
        side: THREE.FrontSide,
      });
      cardMaterials.push(mat);

      // Front + right-reading rotated Back planes so panels never show mirror-flipped typography
      const group = new THREE.Group();
      const frontMesh = new THREE.Mesh(cardGeo, mat);
      frontMesh.position.z = 0.01;
      frontMesh.userData = { projectIndex: idx };

      const backMesh = new THREE.Mesh(cardGeo, mat);
      backMesh.position.z = -0.01;
      backMesh.rotation.y = Math.PI;
      backMesh.userData = { projectIndex: idx };

      group.add(frontMesh, backMesh);
      scene.add(group);
      cardMeshes.push(group);
      raycastTargets.push(frontMesh, backMesh);

      const img = new Image();
      img.onload = () => {
        const hydrated = createGlassCardTexture(proj, img);
        textures[idx]?.dispose();
        textures[idx] = hydrated;
        mat.map = hydrated;
        mat.needsUpdate = true;
      };
      img.src = proj.img;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let targetSpiral = 0.2;
    let currentSpiral = 0.2;
    let hoveredIdx = -1;

    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const maxPx = Math.max(track.offsetHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(-rect.top / maxPx, 0), 1);
      targetSpiral = p * Math.PI * 2.2;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerClick = () => {
      if (hoveredIdx >= 0) {
        setSelected(PROJECTS[hoveredIdx]);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 11.2 : 8.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    onScroll();
    const dom = renderer.domElement;
    window.addEventListener('scroll', onScroll, { passive: true });
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('click', onPointerClick);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const tick = (now: number) => {
      const t = now * 0.001;
      currentSpiral += (targetSpiral - currentSpiral) * 0.085;

      spineGroup.rotation.y = currentSpiral * 0.65 + t * 0.14;

      for (let i = 0; i < PETAL_COUNT; i++) {
        const s = petalSeeds[i];
        dummy.position.set(
          Math.cos(s.angle + t * 0.25) * s.r,
          s.y + Math.sin(t * 0.8 + i) * 0.08,
          Math.sin(s.angle + t * 0.25) * s.r,
        );
        dummy.rotation.set(t * s.spin, s.angle, i * 0.4);
        dummy.updateMatrix();
        petalMesh.setMatrixAt(i, dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      const catFilter = activeCatRef.current;

      for (let i = 0; i < cardMeshes.length; i++) {
        const mesh = cardMeshes[i];
        const proj = PROJECTS[i];
        const theta = i * 1.15 - currentSpiral + t * 0.08;
        const radius = 2.65;
        const yPos = (i - 2.3) * 1.15 + Math.sin(currentSpiral + i) * 0.35;

        mesh.position.set(Math.sin(theta) * radius, yPos * 0.65, Math.cos(theta) * radius);
        mesh.rotation.y = theta;

        const matches = catFilter === 'ALL' || proj.category === catFilter;
        const targetOp = matches ? (hoveredIdx === i ? 1.0 : 0.9) : 0.18;
        cardMaterials[i].opacity += (targetOp - cardMaterials[i].opacity) * 0.12;
        const sc = hoveredIdx === i ? 1.08 : 1.0;
        mesh.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14);
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        hoveredIdx = hits[0].object.userData.projectIndex as number;
        dom.style.cursor = 'pointer';
      } else {
        hoveredIdx = -1;
        dom.style.cursor = 'default';
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('click', onPointerClick);
      window.removeEventListener('resize', onResize);
      spineGeo.dispose();
      spineMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      cardGeo.dispose();
      textures.forEach((tx) => tx.dispose());
      cardMaterials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#06090e] text-white">
      {/* Studio Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#06090e]/70 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-cyan-300" />
          <span className="text-sm font-bold tracking-[0.16em]">VERDANT</span>
        </div>
        <nav className="hidden items-center gap-7 text-xs font-medium text-slate-300 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('helix')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Work
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById('installations')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="hover:text-white"
          >
            Installations
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Contact
          </button>
        </nav>
        <button
          type="button"
          onClick={() => setAskOpen(true)}
          className="rounded-full border border-cyan-300/40 bg-cyan-400/15 px-4 py-1.5 font-mono-code text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-300 hover:text-black"
        >
          Ask Anything
        </button>
      </header>

      {/* SECTION 1: Sticky Scroll-Driven 3D Action Spiral */}
      <section
        id="helix"
        ref={trackRef}
        className="relative h-[300vh] w-full"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #13222f 0%, #0a1118 52%, #06090e 100%)',
        }}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div ref={canvasRef} className="h-full w-full" />

          {/* Left Interactive Studio Filter Menu (matching video) */}
          <div className="pointer-events-auto absolute left-6 bottom-12 z-20 max-w-xs sm:left-12">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.22em] text-cyan-200/70">
              WHAT ARE YOU LOOKING FOR?
            </p>
            <div className="mt-3 flex flex-col items-start gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`font-mono-code text-xs tracking-wider transition ${
                    activeCat === cat
                      ? 'font-bold text-cyan-300 underline underline-offset-4'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {activeCat === cat ? `→ ${cat}` : cat}
                </button>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-slate-400">
              Scroll to rotate helix · Click any frosted glass panel
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Installations & Capabilities */}
      <section id="installations" className="border-t border-white/10 bg-[#080c12] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-cyan-300">
            SPATIAL INSTALLATIONS &amp; EXPERIENCES
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
            Where crystalline WebGL meets physical spaces.
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {PROJECTS.slice(0, 3).map((proj) => (
              <div
                key={proj.id}
                onClick={() => setSelected(proj)}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition hover:border-cyan-300/40"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={proj.img}
                    alt={proj.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span className="font-mono-code text-[10px]" style={{ color: proj.accent }}>
                    {proj.category}
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold">{proj.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{proj.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Contact Footer */}
      <section id="contact" className="border-t border-white/10 bg-[#06090e] py-20 px-6 sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs text-cyan-300">COMMISSIONS &amp; EXPERIMENTS</p>
            <div className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              hello@verdant.lab
            </div>
          </div>
          <p className="text-xs text-slate-500">
            London · Los Angeles · Template #11 in WebMagazine
          </p>
        </div>
      </section>

      {/* Project Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0c121b] text-white shadow-2xl">
            <img src={selected.img} alt={selected.title} className="aspect-video w-full object-cover" />
            <div className="p-7">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono-code text-[11px]" style={{ color: selected.accent }}>
                    {selected.category} · {selected.client}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold">{selected.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-white/15 p-2 hover:bg-white hover:text-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm text-slate-300">{selected.desc}</p>
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  document.getElementById('installations')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-cyan-300 px-5 py-2.5 text-xs font-bold text-black"
              >
                <span>Explore Installation</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ask Anything Modal */}
      {askOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#0c121b] p-7 text-white">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Ask Verdant Lab</h3>
              <button
                type="button"
                onClick={() => {
                  setAskOpen(false);
                  setInquirySent(false);
                }}
                className="rounded-full border border-white/15 p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setInquirySent(true);
              }}
              className="mt-4 space-y-3"
            >
              <input
                required
                placeholder="Your email"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs outline-none focus:border-cyan-300"
              />
              <textarea
                required
                rows={3}
                placeholder="Tell us about your website, installation, or XR project..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-xs outline-none focus:border-cyan-300"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-cyan-300 py-2.5 text-xs font-bold text-black"
              >
                {inquirySent ? 'Message Sent ✓' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
