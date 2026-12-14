import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Plus } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface PhysicsCross {
  group: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  radius: number;
  colorIdx: number;
}

const PALETTE = [0x141416, 0x84cc16, 0xef4444, 0x7c3aed, 0xfacc15, 0xf4f4f5];

const CASE_STUDIES = [
  {
    title: 'Veloce Acoustic Hardware',
    sector: 'INDUSTRIAL 3D · WEBGL',
    year: '2026',
    img: '/assets/editorial-object.jpg',
  },
  {
    title: 'Solstice Pavilion',
    sector: 'SPATIAL ARCHITECTURE',
    year: '2026',
    img: '/assets/editorial-arch.jpg',
  },
  {
    title: 'Vera Iridescent Identity',
    sector: 'BRAND & SHADERS',
    year: '2025',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    title: 'Atlantic Monograph',
    sector: 'EDITORIAL COMMERCE',
    year: '2025',
    img: '/assets/editorial-coastal.jpg',
  },
];

const DISCIPLINES = [
  {
    name: 'Real-Time WebGL & Physics',
    desc: 'Custom GLSL shaders, rigid-body particle solvers, and physical materials engineered to run at 60fps across desktop and mobile.',
  },
  {
    name: 'Spatial Product Storytelling',
    desc: 'Interactive 3D hardware configurators and editorial product launches that turn technical complexity into tactile emotion.',
  },
  {
    name: 'Brand & Kinetic Systems',
    desc: 'Typography systems, fluid transitions, and custom motion choreography that distinguish flagship digital products.',
  },
  {
    name: 'Full-Stack Creative Engineering',
    desc: 'Production React, TypeScript, and WebGPU architecture ready to scale to millions of global visitors.',
  },
];

function createCrossGeometryGroup(color: number): {
  group: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.25,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.2,
  });

  const barGeo = new THREE.CapsuleGeometry(0.27, 0.9, 12, 24);
  const armX = new THREE.Mesh(barGeo, mat);
  armX.rotation.z = Math.PI / 2;
  const armY = new THREE.Mesh(barGeo, mat);
  const armZ = new THREE.Mesh(barGeo, mat);
  armZ.rotation.x = Math.PI / 2;

  group.add(armX, armY, armZ);
  return { group, materials: [mat] };
}

export default function ObjectClickMomentum() {
  useLenis(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [gravityMode, setGravityMode] = useState<'zero-g' | 'floor'>('zero-g');
  const [openDiscipline, setOpenDiscipline] = useState(0);
  const gravityRef = useRef<'zero-g' | 'floor'>('zero-g');
  const burstTriggerRef = useRef(0);

  gravityRef.current = gravityMode;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6e6e3);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 12.6);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 9, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.9);
    rimLight.position.set(-7, -4, 5);
    scene.add(rimLight);

    const items: PhysicsCross[] = [];
    const total = 16;

    for (let i = 0; i < total; i++) {
      const colorIdx = i % PALETTE.length;
      const { group, materials } = createCrossGeometryGroup(PALETTE[colorIdx]);
      const angle = (i / total) * Math.PI * 2;
      const spread = 1.5 + (i % 3) * 0.85;
      const pos = new THREE.Vector3(
        Math.cos(angle) * spread,
        Math.sin(angle * 1.4) * (spread * 0.62) - 0.1,
        ((i % 4) - 1.5) * 0.68,
      );
      group.position.copy(pos);
      group.rotation.set(i * 0.4, i * 0.7, i * 0.2);
      scene.add(group);

      items.push({
        group,
        materials,
        pos,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.01,
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.014,
          (Math.random() - 0.5) * 0.014,
          (Math.random() - 0.5) * 0.014,
        ),
        radius: 0.9,
        colorIdx,
      });
    }

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);
    const pointerWorld = new THREE.Vector3(99, 99, 0);
    const prevPointerWorld = new THREE.Vector3(99, 99, 0);
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let pointerActive = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
        if (!pointerActive) {
          prevPointerWorld.copy(hitPt);
          pointerActive = true;
        }
        pointerWorld.copy(hitPt);
      }
    };

    const allMeshes = items.flatMap((item) => item.group.children);

    const onPointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(allMeshes, false);
      if (hits.length > 0) {
        const hitItem = items.find((it) => it.group === hits[0].object.parent);
        if (hitItem) {
          hitItem.colorIdx = (hitItem.colorIdx + 1) % PALETTE.length;
          hitItem.materials[0].color.setHex(PALETTE[hitItem.colorIdx]);
          hitItem.vel.add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0.16, 0.15));
          hitItem.rotVel.set(
            (Math.random() - 0.5) * 0.22,
            (Math.random() - 0.5) * 0.22,
            (Math.random() - 0.5) * 0.22,
          );
        }
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 16.5 : 12.6;
      camera.lookAt(0, 0.15, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    const deltaVec = new THREE.Vector3();
    const relVelVec = new THREE.Vector3();
    const pointerVel = new THREE.Vector3();
    const centerAttractor = new THREE.Vector3(0, -0.1, 0);
    let lastBurst = 0;
    let rafId = 0;
    let inView = true;

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(container);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;

      pointerVel.copy(pointerWorld).sub(prevPointerWorld);
      prevPointerWorld.copy(pointerWorld);

      if (burstTriggerRef.current !== lastBurst) {
        lastBurst = burstTriggerRef.current;
        for (const it of items) {
          it.vel.x += (Math.random() - 0.5) * 0.28;
          it.vel.y += 0.18 + Math.random() * 0.15;
          it.vel.z += (Math.random() - 0.5) * 0.16;
        }
      }

      for (const it of items) {
        if (gravityRef.current === 'zero-g') {
          deltaVec.copy(it.pos).sub(centerAttractor);
          it.vel.addScaledVector(deltaVec, -0.004);
        } else {
          it.vel.y -= 0.009;
          it.vel.x -= it.pos.x * 0.0015;
          it.vel.z -= it.pos.z * 0.003;
        }

        if (pointerActive) {
          deltaVec.copy(it.pos).sub(pointerWorld);
          const dist = deltaVec.length();
          if (dist < 2.0 && dist > 0.001) {
            deltaVec.normalize();
            it.vel.addScaledVector(deltaVec, (2.0 - dist) * 0.025);
            it.vel.addScaledVector(pointerVel, 0.14);
          }
        }
      }

      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          deltaVec.copy(b.pos).sub(a.pos);
          const dist = deltaVec.length();
          const minDist = a.radius + b.radius;
          if (dist < minDist && dist > 0.0001) {
            const overlap = (minDist - dist) * 0.5;
            deltaVec.normalize();
            a.pos.addScaledVector(deltaVec, -overlap);
            b.pos.addScaledVector(deltaVec, overlap);
            const relVel = relVelVec.copy(b.vel).sub(a.vel).dot(deltaVec);
            if (relVel < 0) {
              const impulse = -relVel * 0.74;
              a.vel.addScaledVector(deltaVec, -impulse);
              b.vel.addScaledVector(deltaVec, impulse);
            }
          }
        }
      }

      for (const it of items) {
        it.vel.multiplyScalar(0.955);
        it.rotVel.multiplyScalar(0.965);
        it.pos.add(it.vel);
        if (gravityRef.current === 'floor' && it.pos.y < -2.35) {
          it.pos.y = -2.35;
          it.vel.y *= -0.58;
        }
        it.group.position.copy(it.pos);
        it.group.rotation.x += it.rotVel.x;
        it.group.rotation.y += it.rotVel.y;
        it.group.rotation.z += it.rotVel.z;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      items.forEach((it) => {
        it.group.children.forEach((c) => (c as THREE.Mesh).geometry.dispose());
        it.materials.forEach((m) => m.dispose());
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#e6e6e3] text-[#111111]">
      {/* Agency Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#e6e6e3]/80 px-6 py-3.5 backdrop-blur-md sm:px-12">
        <span className="text-base font-bold tracking-tight">KINETIC®</span>
        <nav className="hidden items-center gap-8 text-xs font-medium uppercase tracking-widest text-neutral-600 md:flex">
          <button type="button" onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Work</button>
          <button type="button" onClick={() => document.getElementById('capabilities')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Capabilities</button>
          <button type="button" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-black">Contact</button>
        </nav>
        <button
          type="button"
          onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          Start a Project
        </button>
      </header>

      {/* SECTION 1: Full-Viewport 3D Physics Hero */}
      <section className="relative h-screen w-full overflow-hidden">
        <div ref={containerRef} className="absolute inset-0 cursor-pointer" />

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pt-24 pb-10 sm:px-12">
          <div className="max-w-xl">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-neutral-600">
              CREATIVE TECHNOLOGY STUDIO
            </p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              We build 3D worlds people want to touch.
            </h1>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono-code text-[11px] text-neutral-600">
              Knock crosses with cursor · Click objects to shift pigment
            </p>
            <div className="flex items-center gap-1.5 rounded-full border border-black/15 bg-white/80 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setGravityMode('zero-g')}
                className={`rounded-full px-3 py-1 font-mono-code text-[11px] transition ${
                  gravityMode === 'zero-g' ? 'bg-[#111111] text-white' : 'text-neutral-700'
                }`}
              >
                Zero-G Orbit
              </button>
              <button
                type="button"
                onClick={() => setGravityMode('floor')}
                className={`rounded-full px-3 py-1 font-mono-code text-[11px] transition ${
                  gravityMode === 'floor' ? 'bg-[#111111] text-white' : 'text-neutral-700'
                }`}
              >
                Gravity Drop
              </button>
              <button
                type="button"
                onClick={() => {
                  burstTriggerRef.current += 1;
                }}
                className="rounded-full px-3 py-1 font-mono-code text-[11px] text-neutral-700 hover:bg-black/10"
              >
                Scatter
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Selected Work Grid */}
      <section id="work" className="bg-white py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between border-b border-black/10 pb-8">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
                SELECTED BUILDS
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                Recent Digital Flagships
              </h2>
            </div>
            <span className="hidden font-mono-code text-xs text-neutral-500 sm:block">
              AWWWARDS SOTD ×6 · FWA ×4
            </span>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {CASE_STUDIES.map((cs) => (
              <article key={cs.title} className="group cursor-pointer">
                <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-100">
                  <img
                    src={cs.img}
                    alt={cs.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight group-hover:underline">
                      {cs.title}
                    </h3>
                    <p className="mt-1 font-mono-code text-xs text-neutral-500">{cs.sector}</p>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15 transition group-hover:bg-black group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Capabilities Accordion & Studio Footer */}
      <section id="capabilities" className="bg-[#111111] py-24 text-white px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-lime-400">
            PRACTICE &amp; CAPABILITIES
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
            Where sculpture meets engineering.
          </h2>

          <div className="mt-12 divide-y divide-white/15 border-y border-white/15">
            {DISCIPLINES.map((disc, idx) => (
              <div key={disc.name} className="py-6">
                <button
                  type="button"
                  onClick={() => setOpenDiscipline(idx)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="text-xl font-semibold tracking-tight sm:text-2xl">
                    {disc.name}
                  </span>
                  <Plus
                    className={`h-5 w-5 text-lime-400 transition-transform ${
                      openDiscipline === idx ? 'rotate-45' : ''
                    }`}
                  />
                </button>
                {openDiscipline === idx && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-400">
                    {disc.desc}
                  </p>
                )}
              </div>
            ))}
          </div>

          <footer
            id="contact"
            className="mt-20 flex flex-col justify-between gap-8 pt-6 sm:flex-row sm:items-end"
          >
            <div>
              <p className="font-mono-code text-xs text-neutral-400">NEW COMMISSIONS — Q2/Q3</p>
              <div className="mt-2 text-3xl font-bold tracking-tight text-lime-400 sm:text-5xl">
                hello@kinetic.studio
              </div>
            </div>
            <p className="text-xs text-neutral-500">
              Bristol · Amsterdam · Tokyo · Template #03 in WebMagazine
            </p>
          </footer>
        </div>
      </section>
    </div>
  );
}
