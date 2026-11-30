import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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
  { title: 'VOL. 01', sub: 'SPATIAL WEB', bg: '#111111', fg: '#ffffff' },
  { title: 'SHADERS', sub: 'GLSL ARCHIVE', bg: '#1d4ed8', fg: '#ffffff' },
  { title: 'MOTION', sub: 'KINETIC UI', bg: '#f5f4f0', fg: '#111111' },
  { title: 'CRAFT', sub: 'ANTI-SLOP', bg: '#e11d48', fg: '#ffffff' },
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

    // Subtle editorial caption strip at bottom
    const grad = ctx.createLinearGradient(0, h * 0.65, 0, h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText(`SPECIMEN ${(idx + 1).toString().padStart(2, '0')}`, 28, h - 42);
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [warpMode, setWarpMode] = useState(false);
  const warpRef = useRef(false);
  const velocityBoostRef = useRef(0);

  warpRef.current = warpMode;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f8fa);
    scene.fog = new THREE.Fog(0xf8f8fa, 18, 42);

    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 100);
    camera.position.set(0, 0, 2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    // Polished golden focal orb down the vanishing center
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

    const RINGS = 11;
    const PER_RING = 10;
    const RING_SPACING = 3.2;
    const TUNNEL_LEN = RINGS * RING_SPACING;
    const RADIUS = 3.25;

    const TILE_COUNT = 16;
    const textures = Array.from({ length: TILE_COUNT }, (_, i) =>
      createEditorialTileTexture(EDITORIAL_SPREADS[i % EDITORIAL_SPREADS.length], i),
    );

    const tileGeo = new THREE.PlaneGeometry(1.55, 2.35);

    interface TunnelTile {
      mesh: THREE.Mesh;
      baseZ: number;
    }

    const tiles: TunnelTile[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];

    for (let r = 0; r < RINGS; r++) {
      for (let s = 0; s < PER_RING; s++) {
        const angle = (s / PER_RING) * Math.PI * 2 + r * 0.22;
        const texIdx = (r * PER_RING + s) % TILE_COUNT;
        const mat = new THREE.MeshBasicMaterial({
          map: textures[texIdx],
          side: THREE.DoubleSide,
        });
        materials.push(mat);

        const mesh = new THREE.Mesh(tileGeo, mat);
        const baseZ = -r * RING_SPACING;

        const nx = -Math.cos(angle);
        const ny = -Math.sin(angle);
        const xAxis = new THREE.Vector3(Math.sin(angle), -Math.cos(angle), 0);
        const yAxis = new THREE.Vector3(0, 0, 1);
        const zAxis = new THREE.Vector3(nx, ny, 0);
        const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);

        mesh.position.set(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS, baseZ);
        mesh.quaternion.setFromRotationMatrix(basis);

        scene.add(mesh);
        tiles.push({ mesh, baseZ });
      }
    }

    // Hydrate photographic tiles once loaded
    PHOTO_URLS.forEach((url, pIdx) => {
      const img = new Image();
      img.onload = () => {
        // Assign photo texture to alternating slots so editorial typography + photography interleave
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
    let scrollVelocity = 0.04;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      scrollVelocity += e.deltaY * 0.0022;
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
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const tick = (now: number) => {
      const t = now * 0.001;

      if (warpRef.current) {
        scrollVelocity += (0.56 - scrollVelocity) * 0.08;
      } else {
        scrollVelocity += velocityBoostRef.current;
        velocityBoostRef.current *= 0.85;
        scrollVelocity = scrollVelocity * 0.93 + 0.015 * 0.07;
      }

      zTravel += scrollVelocity;

      const absVel = Math.min(Math.abs(scrollVelocity), 0.95);
      const targetFov = 60 + absVel * 54;
      camera.fov += (targetFov - camera.fov) * 0.14;
      camera.updateProjectionMatrix();

      camera.position.x = Math.sin(t * 0.8) * 0.12;
      camera.position.y = Math.cos(t * 0.65) * 0.12;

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
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      tileGeo.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      textures.forEach((tx) => tx.dispose());
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f8f8fa] text-[#111111]">
      <div ref={containerRef} className="h-full w-full" />

      <div className="fixed bottom-16 right-6 z-30 flex items-center gap-2 rounded-full border border-black/15 bg-white/90 p-1 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={() => {
            velocityBoostRef.current += 0.36;
          }}
          className="rounded-full px-3.5 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-black/10"
        >
          Warp Pulse
        </button>
        <button
          type="button"
          onClick={() => setWarpMode((w) => !w)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            warpMode ? 'bg-[#111111] text-white' : 'text-neutral-700 hover:text-black'
          }`}
        >
          {warpMode ? 'Cruise: Hyper' : 'Cruise: Normal'}
        </button>
      </div>
    </div>
  );
}
