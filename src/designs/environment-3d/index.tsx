import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ArrowUpRight, Check, Cpu, Eye, Radio } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface NodeHotspot {
  id: 'k8' | 'lidar' | 'dock';
  code: string;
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
    code: '01',
    label: 'K8 Chassis',
    tag: 'ACTUATORS // 01',
    worldPos: [-1.25, 1.45, 0.45],
    camPos: [2.5, 1.65, 2.95],
    lookAt: [0.15, 0.58, 0.08],
    summary:
      'Proprietary direct-drive brushless actuators deliver 4.2 m/s dynamic locomotion across rubble, stairs, and steep terrain.',
    specs: ['12-DOF Torque Control', 'Payload 14 kg', 'IP67 Sealed'],
  },
  {
    id: 'lidar',
    code: '02',
    label: 'LiDAR Pod',
    tag: 'PERCEPTION // 02',
    worldPos: [1.55, 1.78, -0.15],
    camPos: [2.15, 1.45, 2.05],
    lookAt: [1.1, 1.15, 0],
    summary:
      'Dual-spectrum stereo optics fused with 360° solid-state LiDAR generate dense 3D voxel maps at 90Hz in zero visibility.',
    specs: ['120m Range', '90Hz Voxel SLAM', 'Thermal Overlay'],
  },
  {
    id: 'dock',
    code: '03',
    label: 'Telemetry Bay',
    tag: 'COMPUTE // 03',
    worldPos: [2.75, 0.85, 1.55],
    camPos: [3.65, 1.95, 3.35],
    lookAt: [2.1, 0.48, 1.15],
    summary:
      'Autonomous field inductive charging station with local 180 TOPS model distillation and encrypted mesh uplink.',
    specs: ['180 TOPS Edge AI', 'Inductive Fast Charge', 'Mesh Uplink'],
  },
];

function createRadarFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, 'rgba(239, 68, 68, 0.92)');
  grad.addColorStop(0.32, 'rgba(220, 38, 38, 0.58)');
  grad.addColorStop(0.68, 'rgba(153, 27, 27, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function buildSpotQuadruped(disposables: THREE.BufferGeometry[], mats: THREE.Material[]) {
  const robot = new THREE.Group();

  const graphiteMat = new THREE.MeshPhysicalMaterial({
    color: 0x626773,
    roughness: 0.3,
    metalness: 0.78,
    clearcoat: 0.45,
    envMapIntensity: 1.8,
  });
  const matteDarkMat = new THREE.MeshStandardMaterial({
    color: 0x22242a,
    roughness: 0.55,
    metalness: 0.45,
  });
  const redLaserMat = new THREE.MeshBasicMaterial({ color: 0xef4444, fog: false });
  const wireCageMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    wireframe: true,
    transparent: true,
    opacity: 0.85,
    fog: false,
  });
  mats.push(graphiteMat, matteDarkMat, redLaserMat, wireCageMat);

  // Sculpted Spot-Style Chamfered Chassis Torso
  const chassisGeo = new THREE.BoxGeometry(1.48, 0.28, 0.54);
  const spineDeckGeo = new THREE.BoxGeometry(1.16, 0.1, 0.38);
  const railGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.05, 12);
  railGeo.rotateZ(Math.PI / 2);
  const batteryBarGeo = new THREE.BoxGeometry(0.68, 0.05, 0.56);
  disposables.push(chassisGeo, spineDeckGeo, railGeo, batteryBarGeo);

  const chassis = new THREE.Mesh(chassisGeo, graphiteMat);
  chassis.position.y = 0.76;
  chassis.userData = { hotspotId: 'k8' };
  robot.add(chassis);

  const spineDeck = new THREE.Mesh(spineDeckGeo, matteDarkMat);
  spineDeck.position.set(-0.04, 0.92, 0);
  spineDeck.userData = { hotspotId: 'k8' };
  robot.add(spineDeck);

  const railL = new THREE.Mesh(railGeo, graphiteMat);
  railL.position.set(-0.04, 1.0, 0.16);
  const railR = new THREE.Mesh(railGeo, graphiteMat);
  railR.position.set(-0.04, 1.0, -0.16);
  robot.add(railL, railR);

  const ledStrip = new THREE.Mesh(batteryBarGeo, redLaserMat);
  ledStrip.position.set(0, 0.76, 0);
  robot.add(ledStrip);

  // Front Articulated Head Sensor Visor + Rotating Solid-State LiDAR Dome
  const neckGeo = new THREE.BoxGeometry(0.32, 0.24, 0.38);
  const headGeo = new THREE.BoxGeometry(0.3, 0.18, 0.36);
  const lensGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 16);
  lensGeo.rotateZ(Math.PI / 2);
  const lidarGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.19, 24);
  const ringGeo = new THREE.TorusGeometry(0.155, 0.018, 8, 32);
  ringGeo.rotateX(Math.PI / 2);
  disposables.push(neckGeo, headGeo, lensGeo, lidarGeo, ringGeo);

  const headGroup = new THREE.Group();
  headGroup.position.set(0.84, 0.86, 0);
  const headBase = new THREE.Mesh(neckGeo, graphiteMat);
  headBase.userData = { hotspotId: 'lidar' };
  const visor = new THREE.Mesh(headGeo, matteDarkMat);
  visor.position.set(0.12, -0.02, 0);
  visor.userData = { hotspotId: 'lidar' };
  const eyeL = new THREE.Mesh(lensGeo, redLaserMat);
  eyeL.position.set(0.28, -0.01, 0.09);
  const eyeR = new THREE.Mesh(lensGeo, redLaserMat);
  eyeR.position.set(0.28, -0.01, -0.09);
  const lidarDome = new THREE.Mesh(lidarGeo, matteDarkMat);
  lidarDome.position.set(0.02, 0.18, 0);
  lidarDome.userData = { hotspotId: 'lidar' };
  const lidarLaserRing = new THREE.Mesh(ringGeo, redLaserMat);
  lidarLaserRing.position.set(0.02, 0.21, 0);
  headGroup.add(headBase, visor, eyeL, eyeR, lidarDome, lidarLaserRing);
  robot.add(headGroup);

  // Articulated 2-Segment Spot Legs (Hip joint -> Upper thigh -> Knee joint -> Tapered shin -> Foot pad)
  const hipGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.14, 16);
  hipGeo.rotateX(Math.PI / 2);
  const upperLegGeo = new THREE.BoxGeometry(0.11, 0.42, 0.09);
  const kneeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.12, 14);
  kneeGeo.rotateX(Math.PI / 2);
  const lowerLegGeo = new THREE.CylinderGeometry(0.055, 0.036, 0.46, 12);
  const footGeo = new THREE.SphereGeometry(0.055, 12, 10);
  disposables.push(hipGeo, upperLegGeo, kneeGeo, lowerLegGeo, footGeo);

  const legOffsets: Array<[number, number]> = [
    [0.54, 0.28],
    [0.54, -0.28],
    [-0.54, 0.28],
    [-0.54, -0.28],
  ];

  legOffsets.forEach(([lx, lz]) => {
    const hip = new THREE.Group();
    hip.position.set(lx, 0.72, lz);

    const hipActuator = new THREE.Mesh(hipGeo, matteDarkMat);
    const upper = new THREE.Group();
    upper.rotation.z = -0.34;
    const upperMesh = new THREE.Mesh(upperLegGeo, graphiteMat);
    upperMesh.position.y = -0.2;
    upper.add(upperMesh);

    const knee = new THREE.Group();
    knee.position.y = -0.4;
    knee.rotation.z = 0.68;
    const kneeJoint = new THREE.Mesh(kneeGeo, redLaserMat);
    const lowerMesh = new THREE.Mesh(lowerLegGeo, matteDarkMat);
    lowerMesh.position.y = -0.23;
    const footMesh = new THREE.Mesh(footGeo, graphiteMat);
    footMesh.position.y = -0.46;
    knee.add(kneeJoint, lowerMesh, footMesh);
    upper.add(knee);

    hip.add(hipActuator, upper);
    robot.add(hip);
  });

  // Glowing Crimson Wireframe Containment Cage matching video
  const cageGeo = new THREE.BoxGeometry(2.35, 1.48, 1.48);
  disposables.push(cageGeo);
  const cageMesh = new THREE.Mesh(cageGeo, wireCageMat);
  cageMesh.position.y = 0.72;
  robot.add(cageMesh);

  return { robot, chassis, headGroup, wireCageMat, cageMesh };
}

export default function Environment3D() {
  useLenis(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activeId, setActiveId] = useState<'k8' | 'lidar' | 'dock'>('k8');
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const camTargetRef = useRef({
    px: 2.5,
    py: 1.65,
    pz: 2.95,
    lx: 0.15,
    ly: 0.58,
    lz: 0.08,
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
    scene.background = new THREE.Color(0x050506);
    scene.fog = new THREE.FogExp2(0x050506, 0.032);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(2.5, 1.65, 2.95);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimWhite = new THREE.DirectionalLight(0xe4e4e7, 1.8);
    rimWhite.position.set(-4, 5, -3);
    scene.add(rimWhite);

    const crimsonUnder = new THREE.PointLight(0xef4444, 24, 14);
    crimsonUnder.position.set(0, 0.75, 0);
    scene.add(crimsonUnder);

    const disposables: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    // Isometric Wireframe Terrain Grid + Topographic Dots (Mecha Corp style)
    const terrainGeo = new THREE.PlaneGeometry(24, 24, 52, 52);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const dist = Math.hypot(x, z);
      const ridge =
        dist > 2.8
          ? (Math.sin(x * 0.6) * Math.cos(z * 0.6) * 1.15 + Math.sin(dist * 0.7) * 0.35) *
            Math.min((dist - 2.8) / 3.4, 1)
          : 0;
      tPos.setY(i, ridge - 0.04);
    }
    terrainGeo.computeVertexNormals();
    disposables.push(terrainGeo);

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x52525b,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });
    const ptsMat = new THREE.PointsMaterial({
      color: 0xf4f4f5,
      size: 0.05,
      transparent: true,
      opacity: 0.62,
    });
    mats.push(terrainMat, ptsMat);
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));
    scene.add(new THREE.Points(terrainGeo, ptsMat));

    // Glowing Red Radar Floor Pool & Crisp Concentric Rings under K8
    const radarTex = createRadarFloorTexture();
    const glowPlaneGeo = new THREE.PlaneGeometry(5.8, 5.8);
    glowPlaneGeo.rotateX(-Math.PI / 2);
    disposables.push(glowPlaneGeo);
    const glowPlaneMat = new THREE.MeshBasicMaterial({
      map: radarTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    mats.push(glowPlaneMat);
    const floorGlow = new THREE.Mesh(glowPlaneGeo, glowPlaneMat);
    floorGlow.position.y = 0.005;
    scene.add(floorGlow);

    const ringGeo = new THREE.RingGeometry(1.75, 1.82, 64);
    ringGeo.rotateX(-Math.PI / 2);
    disposables.push(ringGeo);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      fog: false,
    });
    mats.push(ringMat);
    const radarRing = new THREE.Mesh(ringGeo, ringMat);
    radarRing.position.y = 0.0;
    scene.add(radarRing);

    const { robot, chassis, headGroup, wireCageMat } = buildSpotQuadruped(disposables, mats);
    robot.scale.setScalar(1.38);
    scene.add(robot);

    // Telemetry Docking Bay Module
    const dockGeo = new THREE.BoxGeometry(0.92, 0.78, 0.92);
    const dockCoreGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    disposables.push(dockGeo, dockCoreGeo);
    const redAccent = new THREE.MeshBasicMaterial({ color: 0xef4444, fog: false });
    mats.push(redAccent);

    const dockMesh = new THREE.Mesh(dockGeo, wireCageMat);
    dockMesh.position.set(2.65, 0.42, 1.55);
    dockMesh.userData = { hotspotId: 'dock' };
    const dockCore = new THREE.Mesh(dockCoreGeo, redAccent);
    dockCore.position.copy(dockMesh.position);
    dockCore.userData = { hotspotId: 'dock' };
    scene.add(dockMesh, dockCore);

    const interactiveMeshes = [chassis, headGroup, dockMesh, dockCore];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };

    const onClick = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, true);
      if (hits.length > 0) {
        const id = (hits[0].object.userData.hotspotId ?? 'k8') as 'k8' | 'lidar' | 'dock';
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

      const tgt = camTargetRef.current;
      camera.position.set(
        tgt.px + pointer.x * 0.28,
        tgt.py + pointer.y * 0.16,
        tgt.pz,
      );
      lookVec.set(tgt.lx, tgt.ly, tgt.lz);
      camera.lookAt(lookVec);

      robot.position.y = Math.sin(t * 1.9) * 0.025;
      headGroup.rotation.y = Math.sin(t * 1.1) * 0.16;
      dockCore.rotation.y = t * 0.85;
      radarRing.scale.setScalar(1 + Math.sin(t * 2.2) * 0.03);

      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      HOTSPOTS.forEach((spot) => {
        const btn = pinRefs.current[spot.id];
        if (!btn) return;
        projVec.set(spot.worldPos[0], spot.worldPos[1], spot.worldPos[2]);
        projVec.project(camera);

        if (projVec.z > 1) {
          btn.style.opacity = '0';
          return;
        }
        const sx = (projVec.x * 0.5 + 0.5) * cw;
        const sy = (-projVec.y * 0.5 + 0.5) * ch;
        btn.style.opacity = '1';
        const pinShift =
          spot.id === 'k8'
            ? 'translate(-115%, -190%)'
            : spot.id === 'lidar'
              ? 'translate(22%, -165%)'
              : 'translate(22%, 15%)';
        btn.style.transform = `translate3d(${sx}px, ${sy}px, 0) ${pinShift}`;
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      disposables.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      radarTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const currentSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];

  return (
    <div className="min-h-screen w-full bg-[#050506] text-white">
      {/* Minimalist Top-Right Utility Nav matching Mecha Corp */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-4 sm:px-10">
        <div className="flex items-center gap-2 font-mono-code text-[10px] tracking-[0.22em] text-neutral-400">
          <span className="text-red-500">1</span>
          <span>/</span>
          <span>0</span>
        </div>

        <nav className="hidden items-center gap-7 font-mono-code text-[11px] uppercase tracking-wider text-neutral-400 md:flex">
          <button
            type="button"
            onClick={() =>
              document.getElementById('environment')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="hover:text-white"
          >
            Environment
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
          onClick={() => focusHotspot(HOTSPOTS[0])}
          className="rounded-full border border-white/15 bg-black/60 px-3.5 py-1 font-mono-code text-[10px] tracking-widest text-neutral-200 backdrop-blur-xl transition hover:border-red-500 hover:text-white"
        >
          RESET VIEW
        </button>
      </header>

      {/* SECTION 1: Interactive Mecha Corporation 3D Arena matching reference */}
      <section id="environment" className="relative h-screen w-full overflow-hidden">
        <div ref={containerRef} className="absolute inset-0" />

        {/* Subtle Hairline 3D Hotspot Diamonds (matching non-intrusive reference styling) */}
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
                className={`pointer-events-auto absolute left-0 top-0 flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono-code text-[10px] tracking-wider backdrop-blur-md transition ${
                  isActive
                    ? 'border-red-500 bg-red-500/20 text-white shadow-[0_0_20px_rgba(239,68,68,0.4)]'
                    : 'border-white/20 bg-black/65 text-neutral-300 hover:border-red-400 hover:text-white'
                }`}
              >
                <span className={`h-1.5 w-1.5 rotate-45 ${isActive ? 'bg-red-500' : 'bg-white/70'}`} />
                <span>{spot.code} // {spot.label}</span>
              </button>
            );
          })}
        </div>

        {/* Exact Reference Typography Layout Overlay */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pt-16 pb-8 sm:px-10">
          <div className="flex items-start justify-between gap-6">
            {/* Top-Left Giant Slanted Editorial Serif Title */}
            <div>
              <h1 className="font-serif-editorial text-5xl italic font-normal leading-[0.88] tracking-tight text-white sm:text-7xl">
                Mecha
                <br />
                Corporation
              </h1>
            </div>

            {/* Top-Right Jagged Red Topographic Island Card matching reference */}
            <button
              type="button"
              onClick={() => focusHotspot(HOTSPOTS[1])}
              className="pointer-events-auto hidden max-w-[240px] flex-col items-end text-right sm:flex group"
            >
              <svg
                viewBox="0 0 120 48"
                className="h-10 w-24 fill-red-500/85 stroke-red-400 transition group-hover:scale-105"
                strokeWidth="1.2"
              >
                <polygon points="8,36 28,12 46,24 68,6 92,18 112,8 104,40 42,44" />
              </svg>
              <p className="mt-2 font-serif-editorial text-sm italic leading-snug text-neutral-300 group-hover:text-white">
                Meet K8, our first autonomous robot for AI research &amp; development.
              </p>
            </button>
          </div>

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            {/* Bottom-Left Wireframe Cube Icon + Serif Mission Statement */}
            <div className="flex items-start gap-4 max-w-xs">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded border border-red-500/60 bg-red-500/10">
                <div className="h-3.5 w-3.5 rotate-45 border border-red-500" />
              </div>
              <p className="font-serif-editorial text-xl italic leading-tight text-neutral-100 sm:text-2xl">
                Mecha builds artificially intelligent autonomous robots.
              </p>
            </div>

            {/* Bottom-Center Mailing List Trigger + Bottom-Right Active Spec Card */}
            <div className="pointer-events-auto flex flex-col items-end gap-3">
              <div className="rounded-xl border border-white/15 bg-black/80 p-4 backdrop-blur-xl sm:max-w-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[10px] text-red-400">{currentSpot.tag}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
                </div>
                <h2 className="mt-1 text-base font-semibold tracking-tight">{currentSpot.label}</h2>
                <p className="mt-1 text-xs leading-relaxed text-neutral-400">{currentSpot.summary}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {currentSpot.specs.map((sp) => (
                    <span
                      key={sp}
                      className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono-code text-[9px] text-neutral-200"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  document.getElementById('mailing')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="rounded-full border border-white/15 bg-black/70 px-5 py-1.5 font-serif-editorial text-xs italic text-neutral-200 backdrop-blur-md transition hover:border-red-500 hover:text-white"
              >
                Mailing List ↓
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Hardware Capabilities & Telemetry */}
      <section id="specs" className="border-t border-white/10 bg-[#090a0d] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-red-400">
            K8 PLATFORM TELEMETRY
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Field-tested autonomy at the edge.
          </h2>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Cpu,
                stat: '180 TOPS',
                title: 'On-Device Reasoning',
                copy: 'Runs vision-language-action policies locally without cloud roundtrips or remote tethers.',
              },
              {
                icon: Eye,
                stat: '90 Hz',
                title: 'Dense Spatial SLAM',
                copy: 'Continuous 360-degree terrain voxelization rebuilds obstacles at sub-centimeter resolution.',
              },
              {
                icon: Radio,
                stat: '4.5 hrs',
                title: 'Continuous Mission Runtime',
                copy: 'Hot-swappable high-density Li-Ion cells pair with autonomous inductive dock alignment.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.025] p-7 transition hover:border-red-500/40"
                >
                  <Icon className="h-5 w-5 text-red-400" />
                  <div className="mt-4 font-mono-code text-3xl font-bold">{item.stat}</div>
                  <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-400">{item.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: Developer Mailing List & Footer */}
      <section id="mailing" className="border-t border-white/10 bg-[#050506] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-red-400">
            SDK &amp; HARDWARE ACCESS
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
            Join the Mecha Developer Mailing List
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-neutral-400">
            Early access to K8 DevKit reservations, simulation URDF bundles, and firmware releases.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email.trim()) setJoined(true);
            }}
            className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="researcher@lab.org"
              className="flex-1 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs text-white outline-none focus:border-red-400"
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
                <span>Join Mailing List</span>
              )}
            </button>
          </form>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
            <span className="font-mono-code font-bold text-white">MECHA CORPORATION © 2026</span>
            <span>Pittsburgh · Zurich · Template #15 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
