import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ArrowUpRight, Check, Cpu, Eye, Radio } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface NodeHotspot {
  id: 'k8' | 'lidar' | 'dock';
  label: string;
  tag: string;
  worldPos: [number, number, number];
  camPos: [number, number, number];
  lookAt: [number, number, number];
  summary: string;
  specs: string[];
}

const HOTSPOTS: NodeHotspot[] = [
  {
    id: 'k8',
    label: 'K8 Quadruped',
    tag: 'ACTUATORS // 01',
    worldPos: [0, 0.72, 0],
    camPos: [4.8, 3.1, 5.8],
    lookAt: [-0.85, 0.4, 0],
    summary:
      'Proprietary direct-drive brushless actuators deliver 4.2 m/s dynamic locomotion across rubble, stairs, and steep terrain.',
    specs: ['12-DOF Torque Control', 'Payload 14 kg', 'IP67 Sealed'],
  },
  {
    id: 'lidar',
    label: 'Vision & LiDAR Pod',
    tag: 'PERCEPTION // 02',
    worldPos: [0.92, 1.05, 0],
    camPos: [3.2, 2.1, 2.7],
    lookAt: [0.85, 0.9, 0],
    summary:
      'Dual-spectrum stereo optics fused with 360° solid-state LiDAR generate dense 3D voxel maps at 90Hz in zero visibility.',
    specs: ['120m Range', '90Hz Voxel SLAM', 'Thermal Overlay'],
  },
  {
    id: 'dock',
    label: 'Telemetry Bay',
    tag: 'COMPUTE // 03',
    worldPos: [2.1, 0.55, 1.6],
    camPos: [4.2, 2.6, 4.4],
    lookAt: [1.4, 0.35, 1.0],
    summary:
      'Autonomous field inductive charging station with local 180 TOPS model distillation and encrypted mesh uplink.',
    specs: ['180 TOPS Edge AI', 'Inductive Fast Charge', 'Mesh Uplink'],
  },
];

export default function Environment3D() {
  useLenis(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeId, setActiveId] = useState<'k8' | 'lidar' | 'dock'>('k8');
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const camTargetRef = useRef({
    px: 4.8,
    py: 3.1,
    pz: 5.8,
    lx: -0.85,
    ly: 0.4,
    lz: 0,
  });

  const focusHotspot = (spot: NodeHotspot) => {
    setActiveId(spot.id);
    gsap.to(camTargetRef.current, {
      px: spot.camPos[0],
      py: spot.camPos[1],
      pz: spot.camPos[2],
      lx: spot.lookAt[0],
      ly: spot.lookAt[1],
      lz: spot.lookAt[2],
      duration: 1.05,
      ease: 'power3.inOut',
    });
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080b);
    scene.fog = new THREE.FogExp2(0x07080b, 0.058);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(4.8, 3.1, 5.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const redGlow = new THREE.PointLight(0xef4444, 14, 14);
    redGlow.position.set(0, 1.2, 0);
    scene.add(redGlow);

    // Sculpted Wireframe Terrain Grid (Mecha Corp style)
    const terrainGeo = new THREE.PlaneGeometry(24, 24, 48, 48);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const dist = Math.hypot(x, z);
      // Flat central robotics pad, rising rugged ridges around perimeter
      const ridge =
        dist > 3.2
          ? (Math.sin(x * 0.55) * Math.cos(z * 0.55) * 0.85 + Math.sin(dist * 0.6) * 0.35) *
            Math.min((dist - 3.2) / 3.5, 1)
          : 0;
      tPos.setY(i, ridge - 0.05);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x3f3f46,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    // Crimson Perimeter Radar Rings
    const ringGeo = new THREE.RingGeometry(1.75, 1.82, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    const radarRing = new THREE.Mesh(ringGeo, ringMat);
    radarRing.position.y = -0.02;
    scene.add(radarRing);

    // Articulated K8 Quadruped Robot
    const robotGroup = new THREE.Group();
    scene.add(robotGroup);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.32,
      metalness: 0.78,
    });
    const accentMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
    });

    const bodyGeo = new THREE.BoxGeometry(1.45, 0.36, 0.72);
    const bodyMesh = new THREE.Mesh(bodyGeo, chassisMat);
    bodyMesh.position.y = 0.72;
    bodyMesh.userData = { hotspotId: 'k8' };
    robotGroup.add(bodyMesh);

    // Glowing bounding wireframe cage around K8
    const cageGeo = new THREE.BoxGeometry(2.15, 1.45, 1.45);
    const cageMesh = new THREE.Mesh(cageGeo, wireMat);
    cageMesh.position.y = 0.72;
    robotGroup.add(cageMesh);

    // LiDAR Head Dome
    const headGeo = new THREE.CylinderGeometry(0.18, 0.22, 0.28, 24);
    const headMesh = new THREE.Mesh(headGeo, chassisMat);
    headMesh.position.set(0.86, 0.92, 0);
    headMesh.userData = { hotspotId: 'lidar' };
    robotGroup.add(headMesh);

    const sensorRingGeo = new THREE.TorusGeometry(0.2, 0.025, 8, 32);
    sensorRingGeo.rotateX(Math.PI / 2);
    const sensorRing = new THREE.Mesh(sensorRingGeo, accentMat);
    sensorRing.position.set(0.86, 0.98, 0);
    robotGroup.add(sensorRing);

    // 4 Articulated Legs
    const legGeo = new THREE.BoxGeometry(0.14, 0.68, 0.14);
    const legOffsets: Array<[number, number]> = [
      [0.52, 0.3],
      [0.52, -0.3],
      [-0.52, 0.3],
      [-0.52, -0.3],
    ];
    const legMeshes: THREE.Mesh[] = [];
    for (const [lx, lz] of legOffsets) {
      const leg = new THREE.Mesh(legGeo, chassisMat);
      leg.position.set(lx, 0.34, lz);
      robotGroup.add(leg);
      legMeshes.push(leg);
    }

    // Telemetry Docking Bay Cube in scene
    const dockGeo = new THREE.BoxGeometry(0.95, 0.85, 0.95);
    const dockMesh = new THREE.Mesh(dockGeo, wireMat);
    dockMesh.position.set(2.1, 0.42, 1.6);
    dockMesh.userData = { hotspotId: 'dock' };
    scene.add(dockMesh);

    const dockCoreGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
    const dockCore = new THREE.Mesh(dockCoreGeo, accentMat);
    dockCore.position.copy(dockMesh.position);
    dockCore.userData = { hotspotId: 'dock' };
    scene.add(dockCore);

    const interactiveMeshes = [bodyMesh, headMesh, dockMesh, dockCore];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };

    const onClick = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.hotspotId as 'k8' | 'lidar' | 'dock';
        const spot = HOTSPOTS.find((h) => h.id === id);
        if (spot) focusHotspot(spot);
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

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    const projVec = new THREE.Vector3();
    const lookVec = new THREE.Vector3();
    let rafId = 0;

    const tick = (now: number) => {
      const t = now * 0.001;

      // Subtle robotic idle breathing & rotating radar/dock
      robotGroup.position.y = Math.sin(t * 2.1) * 0.03;
      headMesh.rotation.y = Math.sin(t * 1.1) * 0.45;
      dockCore.rotation.y = t * 0.8;
      radarRing.scale.setScalar(1 + Math.sin(t * 1.8) * 0.05);

      const ct = camTargetRef.current;
      camera.position.set(
        ct.px + Math.sin(t * 0.35) * 0.25,
        ct.py + Math.cos(t * 0.4) * 0.12,
        ct.pz,
      );
      lookVec.set(ct.lx, ct.ly, ct.lz);
      camera.lookAt(lookVec);

      // Project 3D world hotspots cleanly to 2D screen pins
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      for (const spot of HOTSPOTS) {
        const btn = pinRefs.current[spot.id];
        if (!btn) continue;
        projVec.set(spot.worldPos[0], spot.worldPos[1], spot.worldPos[2]);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * cw;
        const sy = (-projVec.y * 0.5 + 0.5) * ch;
        btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -120%)`;
        btn.style.opacity = projVec.z < 1 ? '1' : '0';
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.killTweensOf(camTargetRef.current);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      terrainGeo.dispose();
      ringGeo.dispose();
      bodyGeo.dispose();
      cageGeo.dispose();
      headGeo.dispose();
      sensorRingGeo.dispose();
      legGeo.dispose();
      dockGeo.dispose();
      dockCoreGeo.dispose();
      terrainMat.dispose();
      ringMat.dispose();
      chassisMat.dispose();
      accentMat.dispose();
      wireMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const currentSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];

  return (
    <div className="min-h-screen w-full bg-[#07080b] text-white">
      {/* Deep-Tech Robotics Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#07080b]/75 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 bg-red-500" />
          <span className="font-mono-code text-xs font-bold uppercase tracking-[0.2em]">
            Mecha Corporation
          </span>
        </div>

        <nav className="hidden items-center gap-8 font-mono-code text-[11px] uppercase tracking-wider text-neutral-400 md:flex">
          <button
            type="button"
            onClick={() =>
              document.getElementById('environment')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="hover:text-white"
          >
            K8 Environment
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('specs')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Hardware
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('mailing')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Mailing List
          </button>
        </nav>

        <button
          type="button"
          onClick={() => document.getElementById('mailing')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full border border-red-500/50 bg-red-500/15 px-4 py-1.5 font-mono-code text-[11px] font-semibold text-red-300 transition hover:bg-red-500 hover:text-white"
        >
          1 // 0 K8
        </button>
      </header>

      {/* SECTION 1: Interactive Clickable 3D Robotics Environment Hero */}
      <section id="environment" className="relative h-screen w-full overflow-hidden">
        <div ref={containerRef} className="absolute inset-0" />

        {/* Live 3D-Projected Interactive Button Pins */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {HOTSPOTS.map((spot) => {
            const isActive = activeId === spot.id;
            return (
              <button
                key={spot.id}
                ref={(el) => {
                  pinRefs.current[spot.id] = el;
                }}
                type="button"
                onClick={() => focusHotspot(spot)}
                className={`pointer-events-auto absolute left-0 top-0 flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono-code text-[10px] font-semibold backdrop-blur-md transition-colors ${
                  isActive
                    ? 'border-red-400 bg-red-500 text-white shadow-[0_0_24px_rgba(239,68,68,0.6)]'
                    : 'border-white/25 bg-black/75 text-neutral-200 hover:border-red-400'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                <span>{spot.label}</span>
              </button>
            );
          })}
        </div>

        {/* Left Hero Editorial Copy */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pt-24 pb-10 sm:px-12">
          <div className="max-w-lg">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-red-400">
              1 // 0 AUTONOMOUS RESEARCH UNIT
            </p>
            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Mecha builds artificially intelligent autonomous robots.
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
              Click any glowing subsystem directly in the 3D environment to orbit the camera and inspect K8 hardware specs.
            </p>
          </div>

          {/* Bottom-Right Live Subsystem Inspector Card */}
          <div className="pointer-events-auto self-end rounded-2xl border border-white/15 bg-black/80 p-5 backdrop-blur-xl sm:max-w-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono-code text-[10px] text-red-400">{currentSpot.tag}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
            </div>
            <h2 className="mt-1 text-lg font-bold tracking-tight">{currentSpot.label}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-neutral-300">{currentSpot.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {currentSpot.specs.map((sp) => (
                <span
                  key={sp}
                  className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono-code text-[10px] text-neutral-200"
                >
                  {sp}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Hardware Benchmarks */}
      <section id="specs" className="border-t border-white/10 bg-[#0b0c11] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-red-400">
            K8 PLATFORM TELEMETRY
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Field-tested autonomy at the edge.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { Icon: Cpu, val: '180 TOPS', title: 'Onboard Inference', sub: 'Zero cloud dependency in denied zones' },
              { Icon: Eye, val: '90 Hz', title: 'Dense Voxel SLAM', sub: 'Sub-centimeter LiDAR + stereo fusion' },
              { Icon: Radio, val: '4.5 hrs', title: 'Hot-Swap Runtime', sub: 'Autonomous inductive bay docking' },
            ].map(({ Icon, val, title, sub }) => (
              <div key={title} className="rounded-3xl border border-white/10 bg-white/[0.03] p-7">
                <Icon className="h-5 w-5 text-red-400" />
                <div className="mt-4 text-3xl font-bold">{val}</div>
                <div className="mt-1 text-sm font-semibold text-white">{title}</div>
                <p className="mt-1.5 text-xs text-neutral-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Mailing List & Footer */}
      <section id="mailing" className="border-t border-white/10 bg-[#07080b] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-red-400">
            RESEARCH DISPATCHES
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
            Join the Mecha Developer Mailing List
          </h2>
          <p className="mx-auto mt-3 max-w-md text-xs text-neutral-400 sm:text-sm">
            Receive K8 SDK releases, hardware notes, and field simulation benchmarks.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setJoined(true);
            }}
            className="mx-auto mt-7 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="researcher@robotics.org"
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs text-white outline-none focus:border-red-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-red-500 px-6 py-3 text-xs font-bold text-white transition hover:bg-red-400"
            >
              {joined ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Subscribed</span>
                </>
              ) : (
                <span>Join List</span>
              )}
            </button>
          </form>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">MECHA CORPORATION © 2026</span>
            <span>Palo Alto · Zurich · Template #15 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
