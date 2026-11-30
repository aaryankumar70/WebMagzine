import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface FlavorSpec {
  id: string;
  name: string;
  bg: string;
  canMain: string;
  canStripe: string;
  accent: string;
  tagline: string;
  notes: string;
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
  },
  {
    id: 'blueberry-yuzu',
    name: 'Blueberry Yuzu',
    bg: '#8fa9ff',
    canMain: '#f5f7ff',
    canStripe: '#312e81',
    accent: '#fde047',
    tagline: 'CRISP NORDIC TONIC',
    notes: 'WILD BLUEBERRY · YUZU ZEST · ADAPT OGENS',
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
    ctx.fillStyle = 'rgba(249, 250, 243, 0.25)';
    ctx.fillRect(0, 0, w, h);
  } else {
    // Rich curved multi-band wrap artwork
    ctx.fillStyle = flavor.canStripe;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.18);
    ctx.bezierCurveTo(w * 0.3, h * 0.04, w * 0.65, h * 0.38, w, h * 0.16);
    ctx.lineTo(w, h * 0.72);
    ctx.bezierCurveTo(w * 0.62, h * 0.88, w * 0.32, h * 0.56, 0, h * 0.76);
    ctx.closePath();
    ctx.fill();

    // Organic citrus/berry slices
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

  // Front & back bold editorial label lockup
  for (const xCenter of [w * 0.25, w * 0.75]) {
    ctx.save();
    ctx.translate(xCenter, h * 0.5);

    // Clean cream label plaque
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
  const containerRef = useRef<HTMLDivElement>(null);
  const [flavorIdx, setFlavorIdx] = useState(0);
  const spinStateRef = useRef({ angle: 0 });
  const targetFlavorIdxRef = useRef(0);
  const appliedTextureIdxRef = useRef(0);
  const labelTexturesRef = useRef<THREE.CanvasTexture[]>([]);
  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  const stepFlavor = (dir: number) => {
    const next = (targetFlavorIdxRef.current + dir + FLAVORS.length) % FLAVORS.length;
    targetFlavorIdxRef.current = next;
    setFlavorIdx(next);

    gsap.to(spinStateRef.current, {
      angle: spinStateRef.current.angle + dir * Math.PI * 2,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (appliedTextureIdxRef.current !== targetFlavorIdxRef.current) {
          // Swap texture cleanly mid-rotation when label seam crosses back side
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Realistic HDR reflections for brushed aluminum rims & satin label sleeve
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const labelTextures = FLAVORS.map((f) => createCanLabelTexture(f));
    labelTexturesRef.current = labelTextures;

    // Decode botanical artwork for crisp Melon & Mint sleeve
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
    canGroup.position.y = -0.2;
    scene.add(canGroup);

    let wheelCooldown = 0;
    let rafId = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      if (now - wheelCooldown < 460) return;
      if (Math.abs(e.deltaY) > 12 || Math.abs(e.deltaX) > 12) {
        wheelCooldown = now;
        const dir = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) > 0 ? 1 : -1;
        stepFlavor(dir);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = h < 660 ? 7.4 : w < 640 ? 7.8 : 6.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const t = now * 0.001;
      canGroup.rotation.y = spinStateRef.current.angle + Math.sin(t * 1.1) * 0.14;
      canGroup.position.y = -0.2 + Math.sin(t * 1.8) * 0.06;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.killTweensOf(spinStateRef.current);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      bodyGeo.dispose();
      capGeo.dispose();
      bodyMat.dispose();
      metalMat.dispose();
      labelTexturesRef.current.forEach((tex) => tex.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  const current = FLAVORS[flavorIdx];

  return (
    <div
      className="relative h-full w-full overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: current.bg }}
    >
      {/* Crisp Botanical / Packaging Decorative Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/assets/editorial-botanical.jpg"
          alt=""
          className="h-full w-full object-cover opacity-20 mix-blend-multiply transition-transform duration-700"
          style={{ transform: `scale(1.1) rotate(${flavorIdx * 18}deg)` }}
        />
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle at 50% 52%, transparent 25%, ${current.bg} 82%)`,
          }}
        />
      </div>

      {/* Brand Wordmark Header */}
      <div className="pointer-events-none fixed inset-x-0 top-14 z-20 flex flex-col items-center text-center">
        <p className="font-mono-code text-[10px] font-semibold tracking-[0.26em] text-[#111111]/75">
          {current.tagline}
        </p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-4xl">
          MANA
        </h1>
      </div>

      {/* 3D Can Canvas */}
      <div ref={containerRef} className="relative z-10 h-full w-full" />

      {/* Flavor Selector Dock */}
      <div className="fixed bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3">
        <button
          type="button"
          onClick={() => stepFlavor(-1)}
          aria-label="Previous flavor"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111] shadow-md transition hover:scale-105"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="whitespace-nowrap rounded-full bg-[#111111] px-5 py-2 text-xs font-semibold tracking-wide text-white shadow-md">
          {current.name}
        </div>
        <button
          type="button"
          onClick={() => stepFlavor(1)}
          aria-label="Next flavor"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111] shadow-md transition hover:scale-105"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
