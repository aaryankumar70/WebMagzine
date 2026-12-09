import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface FingerJoint {
  proximal: THREE.Group;
  distal: THREE.Group;
  baseCurl: number;
  spreadZ: number;
}

const ROLES = [
  { title: 'Senior WebGL & Shader Engineer', studio: 'Kinetic Lab', comp: '$185k – $220k', tag: 'REMOTE' },
  { title: 'Creative Technologist (Three.js)', studio: 'Oktave Studio', comp: '$160k – $195k', tag: 'HYBRID' },
  { title: 'Staff Design Systems Architect', studio: 'Atelier Vera', comp: '$210k + Equity', tag: 'REMOTE' },
  { title: 'Interactive Motion Director', studio: 'Three Hundred', comp: '$175k – $205k', tag: 'NYC / REMOTE' },
];

export default function DynamicHand() {
  useLenis(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState<'lagoon' | 'theater'>('lagoon');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'REMOTE' | 'HYBRID'>('ALL');
  const [betaEmail, setBetaEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const actRef = useRef(act);
  actRef.current = act;

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 10, 16);
    rimLight.position.set(-3, 2, 4);
    scene.add(rimLight);

    // Sculpted Articulated 3D Hand
    const handRoot = new THREE.Group();
    scene.add(handRoot);

    const handMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
      iridescence: 0.45,
      envMapIntensity: 1.3,
    });

    // Forearm + Wrist
    const armGeo = new THREE.CylinderGeometry(0.42, 0.48, 2.2, 24);
    const armMesh = new THREE.Mesh(armGeo, handMat);
    armMesh.position.y = -1.65;
    handRoot.add(armMesh);

    // Sculpted Palm
    const palmGeo = new THREE.BoxGeometry(1.32, 1.4, 0.52, 8, 8, 4);
    const palmMesh = new THREE.Mesh(palmGeo, handMat);
    palmMesh.position.y = -0.15;
    handRoot.add(palmMesh);

    // Smooth knuckle bridge spheres
    const knuckleSphere = new THREE.SphereGeometry(0.66, 24, 16);
    knuckleSphere.scale(1.02, 0.95, 0.46);
    const palmCore = new THREE.Mesh(knuckleSphere, handMat);
    palmCore.position.y = -0.08;
    handRoot.add(palmCore);

    // 5 Articulated Fingers (Thumb + 4 Fingers)
    const fingerSpecs = [
      { x: -0.52, y: 0.52, len1: 0.62, len2: 0.48, r: 0.145, spread: 0.22, curl: 0.18 }, // Index
      { x: -0.17, y: 0.58, len1: 0.7, len2: 0.52, r: 0.15, spread: 0.06, curl: 0.12 }, // Middle
      { x: 0.19, y: 0.55, len1: 0.64, len2: 0.48, r: 0.145, spread: -0.07, curl: 0.2 }, // Ring
      { x: 0.51, y: 0.46, len1: 0.48, len2: 0.38, r: 0.125, spread: -0.22, curl: 0.28 }, // Pinky
    ];

    const fingers: FingerJoint[] = [];
    const segGeos: THREE.BufferGeometry[] = [armGeo, palmGeo, knuckleSphere];

    for (const spec of fingerSpecs) {
      const proximal = new THREE.Group();
      proximal.position.set(spec.x, spec.y, 0);
      proximal.rotation.z = spec.spread;

      const g1 = new THREE.CapsuleGeometry(spec.r, spec.len1, 8, 16);
      segGeos.push(g1);
      const m1 = new THREE.Mesh(g1, handMat);
      m1.position.y = spec.len1 * 0.5;
      proximal.add(m1);

      const distal = new THREE.Group();
      distal.position.y = spec.len1;
      const g2 = new THREE.CapsuleGeometry(spec.r * 0.88, spec.len2, 8, 16);
      segGeos.push(g2);
      const m2 = new THREE.Mesh(g2, handMat);
      m2.position.y = spec.len2 * 0.5;
      distal.add(m2);

      proximal.add(distal);
      handRoot.add(proximal);
      fingers.push({ proximal, distal, baseCurl: spec.curl, spreadZ: spec.spread });
    }

    // Articulated Thumb
    const thumbProx = new THREE.Group();
    thumbProx.position.set(-0.68, -0.35, 0.12);
    thumbProx.rotation.z = 0.72;
    thumbProx.rotation.y = 0.35;
    const tGeo1 = new THREE.CapsuleGeometry(0.165, 0.5, 8, 16);
    const tGeo2 = new THREE.CapsuleGeometry(0.145, 0.42, 8, 16);
    segGeos.push(tGeo1, tGeo2);
    const tm1 = new THREE.Mesh(tGeo1, handMat);
    tm1.position.y = 0.25;
    thumbProx.add(tm1);
    const thumbDist = new THREE.Group();
    thumbDist.position.y = 0.5;
    const tm2 = new THREE.Mesh(tGeo2, handMat);
    tm2.position.y = 0.21;
    thumbDist.add(tm2);
    thumbProx.add(thumbDist);
    handRoot.add(thumbProx);

    // Floating Glass Shards / Orbital Elements around the Hand
    const shardGeo = new THREE.PlaneGeometry(0.75, 0.48);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.75,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      envMapIntensity: 1.6,
    });
    const shards: Array<{ mesh: THREE.Mesh; angle: number; r: number; y: number }> = [];
    for (let i = 0; i < 7; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      const angle = (i / 7) * Math.PI * 2;
      const r = 1.9 + (i % 3) * 0.45;
      const y = ((i % 3) - 1) * 0.75;
      scene.add(mesh);
      shards.push({ mesh, angle, r, y });
    }

    const pointer = new THREE.Vector2(0, 0);
    let gripPulse = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = () => {
      gripPulse = 1;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 9.6 : 7.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    const lagoonCol = new THREE.Color(0x34d399);
    const theaterCol = new THREE.Color(0xf87171);

    let rafId = 0;
    const tick = (now: number) => {
      const t = now * 0.001;
      gripPulse *= 0.92;

      const isTheater = actRef.current === 'theater';
      handMat.color.lerp(isTheater ? theaterCol : lagoonCol, 0.08);
      rimLight.color.lerp(isTheater ? theaterCol : lagoonCol, 0.08);

      // Subtle anatomical breathing & pointer-tracking wrist orientation
      const targetRotY = pointer.x * 0.55 + Math.sin(t * 0.7) * 0.12;
      const targetRotX = -pointer.y * 0.35 + (isTheater ? 0.1 : -0.15);
      handRoot.rotation.y += (targetRotY - handRoot.rotation.y) * 0.08;
      handRoot.rotation.x += (targetRotX - handRoot.rotation.x) * 0.08;
      handRoot.rotation.z = (isTheater ? -0.05 : -0.32) + Math.sin(t * 0.9) * 0.05;
      handRoot.position.x = isTheater ? 0.85 : 1.15;
      handRoot.position.y = -0.35 + Math.sin(t * 1.2) * 0.08;

      fingers.forEach((f, idx) => {
        const wave = Math.sin(t * 1.8 - idx * 0.45) * 0.12 + gripPulse * 0.75;
        f.proximal.rotation.x = f.baseCurl + Math.max(0, wave);
        f.distal.rotation.x = f.baseCurl * 1.4 + Math.max(0, wave * 1.25);
      });
      thumbProx.rotation.x = 0.25 + gripPulse * 0.55;
      thumbDist.rotation.x = 0.3 + gripPulse * 0.45;

      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        const a = s.angle + t * 0.28;
        s.mesh.position.set(
          Math.cos(a) * s.r + (isTheater ? 0.85 : 1.15),
          s.y + Math.sin(t * 1.3 + i) * 0.16,
          Math.sin(a) * s.r * 0.65,
        );
        s.mesh.rotation.y = -a + t * 0.4;
        s.mesh.rotation.x = Math.sin(t + i) * 0.25;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      segGeos.forEach((g) => g.dispose());
      shardGeo.dispose();
      handMat.dispose();
      shardMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const filteredRoles =
    roleFilter === 'ALL' ? ROLES : ROLES.filter((r) => r.tag.includes(roleFilter));

  return (
    <div className="min-h-screen w-full bg-[#091c16] text-white">
      {/* Guild Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/15 bg-black/35 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-300" />
          <span className="text-sm font-bold tracking-tight">VERVE GUILD</span>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium text-white/75 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Stage
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('roles')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Open Roles
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('beta')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Join Beta
          </button>
        </nav>

        <button
          type="button"
          onClick={() => document.getElementById('beta')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-200"
        >
          Join Beta
        </button>
      </header>

      {/* SECTION 1: Dual-Stage Dynamic Hand Hero */}
      <section
        id="stage"
        className="relative flex min-h-screen w-full items-center overflow-hidden pt-16 transition-all duration-700"
        style={{
          background:
            act === 'lagoon'
              ? 'radial-gradient(circle at 55% 45%, #86efac 0%, #10b981 36%, #064e3b 78%, #042f2e 100%)'
              : 'radial-gradient(circle at 55% 45%, #b91c1c 0%, #7f1d1d 42%, #3b0709 80%, #140203 100%)',
        }}
      >
        {/* Subtle Stage Texture */}
        {act === 'theater' && (
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.4) 0px, transparent 36px, rgba(0,0,0,0.35) 72px)',
            }}
          />
        )}

        <div ref={canvasRef} className="absolute inset-0 z-10 cursor-pointer" />

        <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-6 py-16 sm:px-12 lg:flex-row lg:items-end">
          <div className="max-w-lg rounded-3xl bg-black/15 p-5 backdrop-blur-[2px] drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)] sm:p-6">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-white/80">
              {act === 'lagoon' ? 'CAREER COMPANION // ACT I' : 'MARKET REALITY // ACT II'}
            </p>
            <h1 className="mt-2 text-5xl font-normal leading-[0.95] tracking-tight sm:text-7xl font-serif-editorial">
              {act === 'lagoon' ? (
                <>
                  Your next chapter, <span className="italic">in hand.</span>
                </>
              ) : (
                <>
                  50% of creative talent <span className="italic">outgrew job boards.</span>
                </>
              )}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/85">
              Move cursor to steer the sculpted 3D hand or click to flex grip. Switch between Dawn Lagoon and Crimson Theater acts.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-white/25 bg-black/35 p-1.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setAct('lagoon')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                act === 'lagoon' ? 'bg-emerald-300 text-black' : 'text-white/80 hover:text-white'
              }`}
            >
              Act I · Lagoon Dawn
            </button>
            <button
              type="button"
              onClick={() => setAct('theater')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                act === 'theater' ? 'bg-rose-400 text-black' : 'text-white/80 hover:text-white'
              }`}
            >
              Act II · Crimson Stage
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Curated Studio Roles */}
      <section id="roles" className="bg-[#090d0c] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-emerald-300">
                GUILD PLACEMENTS
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                Curated Studio Roles
              </h2>
            </div>
            <div className="flex gap-1.5">
              {(['ALL', 'REMOTE', 'HYBRID'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRoleFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 font-mono-code text-[11px] transition ${
                    roleFilter === f
                      ? 'bg-emerald-300 font-bold text-black'
                      : 'border border-white/15 text-neutral-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 divide-y divide-white/10 border-b border-white/10">
            {filteredRoles.map((role) => (
              <div
                key={role.title}
                className="group flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-semibold group-hover:text-emerald-300">
                      {role.title}
                    </span>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono-code text-[10px] text-emerald-200">
                      {role.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-400">{role.studio}</p>
                </div>
                <div className="flex items-center gap-5">
                  <span className="font-mono-code text-xs text-neutral-300">{role.comp}</span>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('beta')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition group-hover:bg-white group-hover:text-black"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Beta Signup + Footer */}
      <section id="beta" className="border-t border-white/10 bg-[#060908] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-emerald-300">
            INVITATION ACCESS
          </p>
          <h2 className="mt-3 text-4xl font-normal font-serif-editorial sm:text-6xl">
            Stop applying into a void.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-neutral-400">
            Join 4,200+ creative developers, 3D artists, and design leaders matched directly with founding teams.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (betaEmail.trim()) setJoined(true);
            }}
            className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <input
              type="email"
              required
              value={betaEmail}
              onChange={(e) => setBetaEmail(e.target.value)}
              placeholder="name@studio.com"
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs text-white outline-none focus:border-emerald-300"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-300 px-6 py-3 text-xs font-bold text-black transition hover:bg-emerald-200"
            >
              {joined ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Waitlist Confirmed</span>
                </>
              ) : (
                <span>Request Beta</span>
              )}
            </button>
          </form>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">VERVE CREATIVE GUILD © 2026</span>
            <span>London · San Francisco · Template #12 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
