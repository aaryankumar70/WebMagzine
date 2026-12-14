import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

interface SpiralProject {
  id: string;
  titleLine1: string;
  titleLine2: string;
  client: string;
  category: 'WEBSITES' | 'INSTALLATIONS' | 'AR / VR / XR' | 'MULTIPLAYER' | 'GAMES';
  accent: string;
  tint: string;
  img: string;
  year: string;
  desc: string;
}

const PROJECTS: SpiralProject[] = [
  {
    id: 'gears-xbox',
    titleLine1: 'GEARS',
    titleLine2: 'XBOX',
    client: 'Microsoft Gaming',
    category: 'WEBSITES',
    accent: '#22d3ee',
    tint: 'rgba(18, 92, 112, 0.58)',
    img: '/assets/editorial-object.jpg',
    year: '2026',
    desc: 'Interactive WebGL campaign chronicle celebrating next-gen hardware engineering with real-time light refraction.',
  },
  {
    id: 'frontier',
    titleLine1: 'FRONTIER',
    titleLine2: 'WITHIN',
    client: 'National Geographic Lab',
    category: 'INSTALLATIONS',
    accent: '#e879f9',
    tint: 'rgba(98, 42, 128, 0.56)',
    img: '/assets/spiral-installation.jpg',
    year: '2026',
    desc: 'Multi-screen spatial audio-reactive crystal installation inside a darkened brutalist museum pavilion.',
  },
  {
    id: 'google-racer',
    titleLine1: 'Google',
    titleLine2: 'RACER',
    client: 'Chrome Creative Lab',
    category: 'MULTIPLAYER',
    accent: '#fb923c',
    tint: 'rgba(128, 66, 28, 0.58)',
    img: '/assets/lando-back.jpg',
    year: '2025',
    desc: 'Cross-device real-time multiplayer slot-car track spanning paired phones via low-latency WebSockets.',
  },
  {
    id: 'hogwarts',
    titleLine1: 'WELCOME TO',
    titleLine2: 'HOGWARTS',
    client: 'Interactive Archive',
    category: 'AR / VR / XR',
    accent: '#93c5fd',
    tint: 'rgba(38, 64, 108, 0.58)',
    img: '/assets/editorial-arch.jpg',
    year: '2025',
    desc: 'Spatial WebXR storybook portal powered by volumetric particle fog and procedural lantern shaders.',
  },
  {
    id: 'chrome-craft',
    titleLine1: 'DICHROIC',
    titleLine2: 'MONOLITH',
    client: 'Atelier Vera',
    category: 'INSTALLATIONS',
    accent: '#818cf8',
    tint: 'rgba(49, 46, 129, 0.56)',
    img: '/assets/metalab-chrome.jpg',
    year: '2026',
    desc: 'Sculptural WebGL launch experience pairing refractive dichroic glass panes with spatial audio synthesis.',
  },
  {
    id: 'botanical-vr',
    titleLine1: 'AOMU',
    titleLine2: 'RITUALS',
    client: 'AOMU Studio',
    category: 'GAMES',
    accent: '#c084fc',
    tint: 'rgba(59, 28, 92, 0.58)',
    img: '/assets/gems-aomu.jpg',
    year: '2026',
    desc: 'Playful sensory WebGL micro-world exploring glass vessel acoustics and mist dispersion.',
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

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(186,230,253,0.75)');
  grad.addColorStop(0.6, 'rgba(216,180,254,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createRefractivePanelTexture(
  project: SpiralProject,
  photo?: HTMLImageElement,
): THREE.CanvasTexture {
  const w = 960;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 26);
  ctx.clip();

  // Frosted colored glass base
  ctx.fillStyle = project.tint;
  ctx.fillRect(0, 0, w, h);

  if (photo) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    const ir = photo.naturalWidth / Math.max(photo.naturalHeight, 1);
    const br = w / h;
    let sx = 0;
    let sy = 0;
    let sw = photo.naturalWidth;
    let sh = photo.naturalHeight;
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

  // Atmospheric studio haze & diagonal glass specular sheen
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  baseGrad.addColorStop(0.45, 'rgba(10, 16, 26, 0.28)');
  baseGrad.addColorStop(1, 'rgba(6, 10, 18, 0.78)');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal specular glaze highlight across top-left glass pane
  const sheen = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.65);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  sheen.addColorStop(0.38, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Top-left category hairline badge + top-right project index
  ctx.fillStyle = project.accent;
  ctx.fillRect(46, 48, 22, 2);
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText(project.category, 78, 54);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.fillText(`// ${project.year}`, w - 46, 54);
  ctx.textAlign = 'left';

  // Crisp stacked architectural display title matching Active Theory glass cards
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '300 58px "Space Grotesk", sans-serif';
  ctx.fillText(project.titleLine1, 46, h * 0.56);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 72px "Space Grotesk", sans-serif';
  ctx.fillText(project.titleLine2, 46, h * 0.56 + 76);

  // Client footer + interactive crosshair glyph
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '400 20px "JetBrains Mono", monospace';
  ctx.fillText(project.client.toUpperCase(), 46, h - 44);

  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(w - 58, h - 52, 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Sharp glass chamfer outer rim + luminous colored top accent stroke
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 26);
  const borderGrad = ctx.createLinearGradient(0, 0, w, h);
  borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  borderGrad.addColorStop(0.5, project.accent);
  borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCuppedPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.18, 0.28, 0.04, 0.62);
  shape.quadraticCurveTo(0, 0.68, -0.04, 0.62);
  shape.quadraticCurveTo(-0.18, 0.28, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    pos.setZ(i, Math.sin(py * 2.4) * 0.08 - (px * px) * 0.45);
  }
  geo.computeVertexNormals();
  return geo;
}

export default function ActionSpiral() {
  useLenis(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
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
    scene.fog = new THREE.FogExp2(0x060b12, 0.048);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 8.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));
    const cyanLight = new THREE.PointLight(0x22d3ee, 22, 20);
    cyanLight.position.set(2.8, 3.6, 4.2);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(0xe879f9, 18, 20);
    magentaLight.position.set(-3.2, -1.8, 3.5);
    scene.add(magentaLight);

    const rimBackLight = new THREE.DirectionalLight(0xa5f3fc, 2.2);
    rimBackLight.position.set(0, 4, -5);
    scene.add(rimBackLight);

    // Sculptural Braided Iridescent Glass Spine + Crystal Flora Blooms
    const spineGroup = new THREE.Group();
    scene.add(spineGroup);

    const glassSpineMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8f3ff,
      roughness: 0.06,
      metalness: 0.24,
      iridescence: 1.0,
      iridescenceIOR: 1.75,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.68,
      envMapIntensity: 2.3,
    });

    // Twin intertwined organic helical glass veins + sculpted central core
    const helixPtsA: THREE.Vector3[] = [];
    const helixPtsB: THREE.Vector3[] = [];
    const helixPtsCore: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const tNorm = i / 72;
      const y = (tNorm - 0.5) * 14;
      const a = tNorm * Math.PI * 6;
      const rad = 0.28 + Math.sin(tNorm * Math.PI * 3) * 0.12;
      helixPtsA.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
      helixPtsB.push(new THREE.Vector3(Math.cos(a + Math.PI) * rad, y, Math.sin(a + Math.PI) * rad));
      helixPtsCore.push(new THREE.Vector3(Math.sin(a * 0.5) * 0.08, y, Math.cos(a * 0.5) * 0.08));
    }
    const strandGeoA = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsA), 72, 0.14, 12, false);
    const strandGeoB = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsB), 72, 0.11, 12, false);
    const coreGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsCore), 72, 0.24, 14, false);
    spineGroup.add(
      new THREE.Mesh(coreGeo, glassSpineMat),
      new THREE.Mesh(strandGeoA, glassSpineMat),
      new THREE.Mesh(strandGeoB, glassSpineMat),
    );

    // Dense Open-Blooming Crystalline Lotus Petals merged into 2 InstancedMesh draw calls
    const petalGeo = createCuppedPetalGeometry();
    const crystalFlowerMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9d5ff,
      emissive: 0x3b0764,
      emissiveIntensity: 0.34,
      roughness: 0.09,
      metalness: 0.22,
      iridescence: 1.0,
      iridescenceIOR: 1.95,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      envMapIntensity: 2.2,
    });
    const turquoiseBloomMat = new THREE.MeshPhysicalMaterial({
      color: 0xa5f3fc,
      emissive: 0x083344,
      emissiveIntensity: 0.3,
      roughness: 0.1,
      metalness: 0.2,
      iridescence: 1.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
      envMapIntensity: 2.2,
    });

    const CLUSTER_COUNT = 26;
    const PETALS_PER_BLOOM = 7;
    const halfClusters = CLUSTER_COUNT / 2;
    const perInstCount = halfClusters * PETALS_PER_BLOOM;
    const lavenderInst = new THREE.InstancedMesh(petalGeo, crystalFlowerMat, perInstCount);
    const cyanInst = new THREE.InstancedMesh(petalGeo, turquoiseBloomMat, perInstCount);
    const pDummy = new THREE.Object3D();
    const cDummy = new THREE.Object3D();
    let lavIdx = 0;
    let cyaIdx = 0;

    for (let c = 0; c < CLUSTER_COUNT; c++) {
      const tNorm = c / (CLUSTER_COUNT - 1);
      const y = (tNorm - 0.5) * 11.4;
      const angle = c * 1.92;
      const offsetR = 0.24 + (c % 3) * 0.1;

      cDummy.position.set(Math.cos(angle) * offsetR, y, Math.sin(angle) * offsetR);
      cDummy.rotation.set((c % 2 === 0 ? 1 : -1) * 0.48, -angle + Math.PI * 0.5, 0.3);
      cDummy.updateMatrix();

      const targetMesh = c % 2 === 0 ? lavenderInst : cyanInst;
      for (let p = 0; p < PETALS_PER_BLOOM; p++) {
        pDummy.position.set(0, 0, 0);
        pDummy.rotation.set(0.98 + (p % 2) * 0.24, (p / PETALS_PER_BLOOM) * Math.PI * 2, 0);
        pDummy.scale.setScalar(0.75 + (c % 4) * 0.16);
        pDummy.updateMatrix();
        pDummy.matrix.premultiply(cDummy.matrix);
        if (c % 2 === 0) {
          targetMesh.setMatrixAt(lavIdx++, pDummy.matrix);
        } else {
          targetMesh.setMatrixAt(cyaIdx++, pDummy.matrix);
        }
      }
    }
    lavenderInst.instanceMatrix.needsUpdate = true;
    cyanInst.instanceMatrix.needsUpdate = true;
    spineGroup.add(lavenderInst, cyanInst);

    // Floating Atmospheric Bokeh & Crystal Dust Particles
    const glowTex = createGlowSpriteTexture();
    const DUST_COUNT = 220;
    const dustPositions = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 5.2;
      dustPositions[i * 3] = Math.cos(a) * r;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      dustPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.18,
      map: glowTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: 0xbae6fd,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Spiraling Wide Curved Frosted Glass Project Panels
    const cardGeo = new THREE.PlaneGeometry(2.85, 1.72, 20, 8);
    const cPos = cardGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      cPos.setZ(i, -(x * x) * 0.055);
    }
    cardGeo.computeVertexNormals();

    const textures: THREE.CanvasTexture[] = [];
    const cardMaterials: THREE.MeshBasicMaterial[] = [];
    const cardGroups: THREE.Group[] = [];
    const raycastTargets: THREE.Mesh[] = [];

    PROJECTS.forEach((proj, idx) => {
      const tex = createRefractivePanelTexture(proj);
      textures.push(tex);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        side: THREE.FrontSide,
      });
      cardMaterials.push(mat);

      const group = new THREE.Group();
      const frontMesh = new THREE.Mesh(cardGeo, mat);
      frontMesh.position.z = 0.012;
      frontMesh.userData = { projectIndex: idx };

      const backMesh = new THREE.Mesh(cardGeo, mat);
      backMesh.position.z = -0.012;
      backMesh.rotation.y = Math.PI;
      backMesh.userData = { projectIndex: idx };

      group.add(frontMesh, backMesh);
      scene.add(group);
      cardGroups.push(group);
      raycastTargets.push(frontMesh, backMesh);

      const img = new Image();
      img.onload = () => {
        const hydrated = createRefractivePanelTexture(proj, img);
        textures[idx]?.dispose();
        textures[idx] = hydrated;
        mat.map = hydrated;
        mat.needsUpdate = true;
      };
      img.src = proj.img;
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    const pointerTarget = new THREE.Vector2(0, 0);
    let targetSpiral = 0.25;
    let currentSpiral = 0.25;
    let hoveredIdx = -1;

    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const maxPx = Math.max(track.offsetHeight - window.innerHeight, 1);
      const p = Math.min(Math.max(-rect.top / maxPx, 0), 1);
      targetSpiral = 0.25 + p * Math.PI * 2.5;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerTarget.set(pointer.x * 0.45, pointer.y * 0.28);

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${e.clientX - 18}px, ${e.clientY - 18}px, 0)`;
        reticleRef.current.style.opacity = '1';
      }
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
      camera.position.z = w < 640 ? 11.4 : 8.8;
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

    const scaleVec = new THREE.Vector3();
    let pointerDirty = false;
    let inView = true;

    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    obs.observe(container);

    const onPointerMoveFlag = () => {
      pointerDirty = true;
    };
    dom.addEventListener('pointermove', onPointerMoveFlag);

    let rafId = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView || document.hidden) return;
      const t = now * 0.001;
      currentSpiral += (targetSpiral - currentSpiral) * 0.085;

      // Subtle parallax camera drift matching video
      camera.position.x += (pointerTarget.x - camera.position.x) * 0.05;
      camera.position.y += (0.15 + pointerTarget.y - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      spineGroup.rotation.y = currentSpiral * 0.72 + t * 0.14;
      dustPoints.rotation.y = -t * 0.05;

      const catFilter = activeCatRef.current;

      for (let i = 0; i < cardGroups.length; i++) {
        const group = cardGroups[i];
        const proj = PROJECTS[i];
        const theta = i * 1.32 - currentSpiral + t * 0.06;
        const radius = 3.15;
        const yPos = ((i - 2.4) * 1.12 + Math.sin(currentSpiral * 0.8 + i) * 0.36) * 0.68;

        group.position.set(Math.sin(theta) * radius, yPos, Math.cos(theta) * radius);
        group.rotation.y = theta;

        const matches = catFilter === 'ALL' || proj.category === catFilter;
        const targetOp = matches ? (hoveredIdx === i ? 1.0 : 0.93) : 0.14;
        cardMaterials[i].opacity += (targetOp - cardMaterials[i].opacity) * 0.12;
        const sc = hoveredIdx === i ? 1.06 : 1.0;
        scaleVec.set(sc, sc, sc);
        group.scale.lerp(scaleVec, 0.14);
      }

      if (pointerDirty) {
        pointerDirty = false;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(raycastTargets, false);
        hoveredIdx = hits.length > 0 ? (hits[0].object.userData.projectIndex as number) : -1;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      dom.removeEventListener('pointermove', onPointerMoveFlag);
      window.removeEventListener('scroll', onScroll);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('click', onPointerClick);
      window.removeEventListener('resize', onResize);
      strandGeoA.dispose();
      strandGeoB.dispose();
      coreGeo.dispose();
      petalGeo.dispose();
      lavenderInst.dispose();
      cyanInst.dispose();
      dustGeo.dispose();
      cardGeo.dispose();
      glowTex.dispose();
      glassSpineMat.dispose();
      crystalFlowerMat.dispose();
      turquoiseBloomMat.dispose();
      dustMat.dispose();
      textures.forEach((tx) => tx.dispose());
      cardMaterials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#060b12] text-white">
      {/* Studio HUD Top Bar matching Active Theory reference */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 sm:px-12">
        <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/35 px-3.5 py-1.5 backdrop-blur-xl">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span className="font-mono-code text-[11px] font-bold tracking-[0.22em]">VERDANT</span>
        </div>
        <nav className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => document.getElementById('helix')?.scrollIntoView({ behavior: 'smooth' })}
            className="rounded-full border border-white/20 bg-black/35 px-4 py-1.5 font-mono-code text-[10px] tracking-[0.18em] text-slate-200 backdrop-blur-xl transition hover:border-cyan-300 hover:text-white"
          >
            WORK
          </button>
          <button
            type="button"
            onClick={() =>
              document.getElementById('installations')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="rounded-full border border-white/20 bg-black/35 px-4 py-1.5 font-mono-code text-[10px] tracking-[0.18em] text-slate-200 backdrop-blur-xl transition hover:border-cyan-300 hover:text-white"
          >
            ARCHIVE
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="rounded-full border border-white/20 bg-black/35 px-4 py-1.5 font-mono-code text-[10px] tracking-[0.18em] text-slate-200 backdrop-blur-xl transition hover:border-cyan-300 hover:text-white"
          >
            CONTACT
          </button>
        </nav>
      </header>

      {/* SECTION 1: Sticky Scroll-Driven Crystal Flora Action Spiral */}
      <section
        id="helix"
        ref={trackRef}
        className="relative h-[300vh] w-full"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, #152b3b 0%, #0d1926 42%, #070d16 78%, #04070c 100%)',
        }}
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <div ref={canvasRef} className="h-full w-full" />

          {/* Circular HUD Cursor Reticle inside Stage */}
          <div
            ref={reticleRef}
            className="pointer-events-none fixed left-0 top-0 z-30 hidden h-9 w-9 items-center justify-center rounded-full border border-white/70 opacity-0 mix-blend-screen transition-opacity duration-150 md:flex"
          >
            <div className="h-1 w-1 rounded-full bg-cyan-300" />
          </div>

          {/* Left Interactive Category Filter + Ask Pill raised cleanly above WM bar */}
          <div className="pointer-events-auto absolute left-6 bottom-24 z-20 max-w-xs sm:left-12">
            <p className="font-mono-code text-[10px] uppercase tracking-[0.22em] text-cyan-200/80">
              WHAT ARE YOU LOOKING FOR?
            </p>
            <div className="mt-3 flex flex-col items-start gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`font-mono-code text-[11px] tracking-[0.16em] transition ${
                    activeCat === cat
                      ? 'font-bold text-white underline decoration-cyan-300 underline-offset-4'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {activeCat === cat ? `→  ${cat}` : `   ${cat}`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAskOpen(true)}
              className="mt-5 rounded-full border border-white/25 bg-black/40 px-4 py-1.5 font-mono-code text-[10px] tracking-[0.2em] text-slate-200 backdrop-blur-md transition hover:border-cyan-300 hover:text-white"
            >
              ASK ME ANYTHING
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Spatial Installations */}
      <section id="installations" className="border-t border-white/10 bg-[#070b11] py-24 px-6 sm:px-12">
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
                className="group cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] transition hover:border-cyan-300/45"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={proj.img}
                    alt={`${proj.titleLine1} ${proj.titleLine2}`}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <span className="font-mono-code text-[10px]" style={{ color: proj.accent }}>
                    {proj.category} · {proj.year}
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold">
                    {proj.titleLine1} {proj.titleLine2}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{proj.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Contact Footer */}
      <section id="contact" className="border-t border-white/10 bg-[#05080d] py-20 px-6 sm:px-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs text-cyan-300">COMMISSIONS &amp; EXPERIMENTS</p>
            <div className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              hello@verdant.lab
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Venice · Tokyo · Template #11 in WebMagazine
          </p>
        </div>
      </section>

      {/* Project Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0c121b] text-white shadow-2xl">
            <img
              src={selected.img}
              alt={`${selected.titleLine1} ${selected.titleLine2}`}
              className="aspect-video w-full object-cover"
            />
            <div className="p-7">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono-code text-[11px]" style={{ color: selected.accent }}>
                    {selected.category} · {selected.client}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold">
                    {selected.titleLine1} {selected.titleLine2}
                  </h3>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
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
