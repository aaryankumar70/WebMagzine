import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StudioCardSpec {
  num: string;
  title: string;
  client: string;
  img: string;
}

const CARDS: StudioCardSpec[] = [
  {
    num: '1',
    title: 'Canary Islands x Expedia',
    client: 'INTERACTIVE EXPEDITION',
    img: '/assets/editorial-coastal.jpg',
  },
  {
    num: '2',
    title: 'Pavilion Archive',
    client: 'ARCHITECTURAL DIRECTION',
    img: '/assets/editorial-arch.jpg',
  },
  {
    num: '3',
    title: 'Precision Hardware',
    client: 'INDUSTRIAL DESIGN & WEBGL',
    img: '/assets/editorial-object.jpg',
  },
  {
    num: '4',
    title: 'Boba & Botanicals',
    client: 'PACKAGING & MOTION',
    img: '/assets/editorial-botanical.jpg',
  },
  {
    num: '5',
    title: 'Chrome Studies',
    client: 'IRIDESCENT BRAND SYSTEM',
    img: '/assets/metalab-chrome.jpg',
  },
  {
    num: '6',
    title: 'Circuit Portrait',
    client: 'MOTORSPORT EDITORIAL',
    img: '/assets/lando-front.jpg',
  },
];

function createGenieCardTexture(
  card: StudioCardSpec,
  maxAniso: number,
  photo?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm museum paper card
  ctx.fillStyle = '#f3f2ed';
  ctx.fillRect(0, 0, w, h);

  const imgX = 42;
  const imgY = 42;
  const imgW = w - 84;
  const imgH = h * 0.56;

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

  // Editorial index top-right under image
  ctx.fillStyle = '#111111';
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`0${card.num}`, w - 46, imgY + imgH + 54);
  ctx.textAlign = 'left';

  // Bold Instrument Serif title
  ctx.fillStyle = '#111111';
  ctx.font = '600 66px "Instrument Serif", Georgia, serif';
  ctx.fillText(card.title, 44, imgY + imgH + 124);

  ctx.fillStyle = 'rgba(17,17,17,0.55)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(card.client, 46, imgY + imgH + 174);

  ctx.strokeStyle = 'rgba(17,17,17,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, h - 42);
  ctx.lineTo(w - 44, h - 42);
  ctx.stroke();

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

    // Mac Genie curved inward pinch proportional to scroll velocity
    float dir = sign(uVelocity);
    float strength = min(abs(uVelocity) * 1.45, 0.58);

    float t = uv.y;
    float curve = dir >= 0.0
      ? pow(1.0 - t, 1.35) * sin(t * 2.55)
      : pow(t, 1.35) * sin((1.0 - t) * 2.55);

    float pinch = 1.0 - strength * clamp(curve * 1.45, 0.0, 0.72);
    pos.x *= pinch;
    pos.z -= strength * sin(t * 3.14159) * 0.2;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

// Codrops-inspired velocity chromatic micro-shift on active scroll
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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0d);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const cardW = 3.55;
    const cardH = 2.78;
    const gap = 0.42;
    const step = cardH + gap;
    const cardGeo = new THREE.PlaneGeometry(cardW, cardH, 32, 40);

    const sharedUniforms = {
      uVelocity: { value: 0 },
    };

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

      // Hydrate with crisp editorial photography
      const img = new Image();
      img.onload = () => {
        const hydrated = createGenieCardTexture(card, maxAniso, img);
        textures[idx]?.dispose();
        textures[idx] = hydrated;
        mat.uniforms.uMap.value = hydrated;
      };
      img.src = card.img;
    });

    let targetScroll = 0;
    let currentScroll = 0;
    let smoothVelocity = 0;
    const maxScroll = (CARDS.length - 1) * step;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetScroll = THREE.MathUtils.clamp(targetScroll + e.deltaY * 0.0045, 0, maxScroll);
    };

    let dragging = false;
    let lastY = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dy = lastY - e.clientY;
      lastY = e.clientY;
      targetScroll = THREE.MathUtils.clamp(targetScroll + dy * 0.012, 0, maxScroll);
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 9.5 : 7.2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Subtle opening Genie pulse
    targetScroll = step * 0.42;
    let rafId = 0;

    const tick = () => {
      const prev = currentScroll;
      currentScroll += (targetScroll - currentScroll) * 0.1;
      const rawVel = currentScroll - prev;
      smoothVelocity += (rawVel * 4.8 - smoothVelocity) * 0.22;

      sharedUniforms.uVelocity.value = smoothVelocity;

      for (let i = 0; i < meshes.length; i++) {
        meshes[i].position.y = currentScroll - i * step;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      cardGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b0b0d] text-[#f2f1ec]">
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex items-center justify-between px-6 sm:px-10">
        <div>
          <p className="font-mono-code text-[10px] uppercase tracking-[0.24em] text-neutral-400">
            THREE HUNDRED // DIGITAL STUDIO
          </p>
        </div>
        <div className="hidden font-mono-code text-[10px] uppercase tracking-[0.2em] text-neutral-500 sm:block">
          ABOUT · WORK · ARCHIVE
        </div>
      </div>

      <div ref={containerRef} className="h-full w-full cursor-ns-resize" />
    </div>
  );
}
