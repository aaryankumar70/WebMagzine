import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

const ROLES = [
  {
    title: 'Staff Creative Technologist',
    studio: 'Active Theory Guild · Remote / LA',
    comp: '$185k – $220k',
    tag: 'WEBGL · SHADERS · FULL-TIME',
  },
  {
    title: 'Lead 3D Motion Designer',
    studio: 'Studio Lumina · New York',
    comp: '$165k – $195k',
    tag: 'HOUDINI · THREE.JS · HYBRID',
  },
  {
    title: 'Design Engineer — Interactive',
    studio: 'Linearity Research · Remote EU',
    comp: '€135k – €160k',
    tag: 'REACT · GSAP · REMOTE',
  },
  {
    title: 'Principal Experience Director',
    studio: 'Monolith Interactive · London',
    comp: '£140k – £175k',
    tag: 'ART DIRECTION · HYBRID',
  },
];

interface SculptedHandRig {
  root: THREE.Group;
  fingers: Array<{
    proximal: THREE.Group;
    middle: THREE.Group;
    distal: THREE.Group;
    baseCurl: number;
  }>;
  thumbProx: THREE.Group;
  thumbDist: THREE.Group;
}

function buildSculptedHand(
  material: THREE.Material,
  disposables: THREE.BufferGeometry[],
): SculptedHandRig {
  const root = new THREE.Group();

  // Smooth continuous wrist & forearm taper
  const wristProfile = [
    new THREE.Vector2(0.01, -2.2),
    new THREE.Vector2(0.44, -2.1),
    new THREE.Vector2(0.36, -1.2),
    new THREE.Vector2(0.38, -0.45),
    new THREE.Vector2(0.42, -0.15),
    new THREE.Vector2(0.01, -0.1),
  ];
  const wristGeo = new THREE.LatheGeometry(wristProfile, 32);
  wristGeo.scale(1.12, 1, 0.58);
  disposables.push(wristGeo);
  root.add(new THREE.Mesh(wristGeo, material));

  // Ergonomic beveled extruded metacarpal palm silhouette (eliminates round ball look!)
  const palmShape = new THREE.Shape();
  palmShape.moveTo(-0.42, -0.18);
  palmShape.quadraticCurveTo(-0.56, 0.35, -0.48, 0.86);
  palmShape.quadraticCurveTo(0, 0.96, 0.48, 0.78);
  palmShape.quadraticCurveTo(0.52, 0.25, 0.36, -0.18);
  palmShape.closePath();

  const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.11,
    bevelThickness: 0.12,
  });
  palmGeo.translate(0, 0, -0.12);
  disposables.push(palmGeo);
  root.add(new THREE.Mesh(palmGeo, material));

  // Smooth overlapping tapered phalanges with spherical joints (zero gaps!)
  const fingerSpecs = [
    { x: -0.4, y: 0.86, len1: 0.48, len2: 0.34, len3: 0.24, r: 0.105, curl: 0.12, spread: 0.14 },
    { x: -0.13, y: 0.92, len1: 0.56, len2: 0.38, len3: 0.27, r: 0.11, curl: 0.08, spread: 0.04 },
    { x: 0.16, y: 0.88, len1: 0.5, len2: 0.35, len3: 0.25, r: 0.104, curl: 0.14, spread: -0.04 },
    { x: 0.42, y: 0.78, len1: 0.39, len2: 0.28, len3: 0.22, r: 0.09, curl: 0.22, spread: -0.14 },
  ];

  const fingers = fingerSpecs.map((spec) => {
    const proximal = new THREE.Group();
    proximal.position.set(spec.x, spec.y, 0.01);
    proximal.rotation.z = spec.spread;

    const r1Top = spec.r * 0.9;
    const r2Top = spec.r * 0.8;
    const r3Top = spec.r * 0.68;

    const j0Geo = new THREE.SphereGeometry(spec.r, 14, 12);
    const p1Geo = new THREE.CylinderGeometry(r1Top, spec.r, spec.len1, 16);
    const j1Geo = new THREE.SphereGeometry(r1Top, 14, 12);
    const middle = new THREE.Group();
    middle.position.y = spec.len1;

    const p2Geo = new THREE.CylinderGeometry(r2Top, r1Top, spec.len2, 16);
    const j2Geo = new THREE.SphereGeometry(r2Top, 14, 12);
    const distal = new THREE.Group();
    distal.position.y = spec.len2;

    const p3Geo = new THREE.CylinderGeometry(r3Top, r2Top, spec.len3, 16);
    const tipGeo = new THREE.SphereGeometry(r3Top, 14, 12);

    disposables.push(j0Geo, p1Geo, j1Geo, p2Geo, j2Geo, p3Geo, tipGeo);

    proximal.add(new THREE.Mesh(j0Geo, material));
    const m1 = new THREE.Mesh(p1Geo, material);
    m1.position.y = spec.len1 * 0.5;
    proximal.add(m1);

    middle.add(new THREE.Mesh(j1Geo, material));
    const m2 = new THREE.Mesh(p2Geo, material);
    m2.position.y = spec.len2 * 0.5;
    middle.add(m2);
    proximal.add(middle);

    distal.add(new THREE.Mesh(j2Geo, material));
    const m3 = new THREE.Mesh(p3Geo, material);
    m3.position.y = spec.len3 * 0.5;
    const tip = new THREE.Mesh(tipGeo, material);
    tip.position.y = spec.len3;
    distal.add(m3, tip);
    middle.add(distal);

    root.add(proximal);
    return { proximal, middle, distal, baseCurl: spec.curl };
  });

  // Seamless Opposable Thumb
  const thumbProx = new THREE.Group();
  thumbProx.position.set(-0.5, 0.18, 0.08);
  thumbProx.rotation.set(0.18, 0.14, 0.72);

  const tj0 = new THREE.SphereGeometry(0.125, 14, 12);
  const t1Geo = new THREE.CylinderGeometry(0.108, 0.125, 0.44, 16);
  const tj1 = new THREE.SphereGeometry(0.108, 14, 12);
  const t2Geo = new THREE.CylinderGeometry(0.088, 0.108, 0.34, 16);
  const tTip = new THREE.SphereGeometry(0.088, 14, 12);
  disposables.push(tj0, t1Geo, tj1, t2Geo, tTip);

  thumbProx.add(new THREE.Mesh(tj0, material));
  const tm1 = new THREE.Mesh(t1Geo, material);
  tm1.position.y = 0.22;
  thumbProx.add(tm1);

  const thumbDist = new THREE.Group();
  thumbDist.position.y = 0.44;
  thumbDist.add(new THREE.Mesh(tj1, material));
  const tm2 = new THREE.Mesh(t2Geo, material);
  tm2.position.y = 0.17;
  const tipThumb = new THREE.Mesh(tTip, material);
  tipThumb.position.y = 0.34;
  thumbDist.add(tm2, tipThumb);
  thumbProx.add(thumbDist);
  root.add(thumbProx);

  return { root, fingers, thumbProx, thumbDist };
}

function createLagoonEnvTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#145345');
  grad.addColorStop(0.4, '#86efac');
  grad.addColorStop(0.54, '#fef3c7');
  grad.addColorStop(0.62, '#0d9488');
  grad.addColorStop(1, '#042f2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildClassicalColumn(
  stoneMat: THREE.Material,
  mossMat: THREE.Material,
  disposables: THREE.BufferGeometry[],
): THREE.Group {
  const col = new THREE.Group();

  const plinthGeo = new THREE.BoxGeometry(1.18, 0.3, 1.18);
  const baseTorusGeo = new THREE.CylinderGeometry(0.45, 0.54, 0.24, 24);
  const shaftGeo = new THREE.CylinderGeometry(0.36, 0.43, 4.2, 32, 8);
  const sPos = shaftGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const z = sPos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    if (r > 0.1) {
      const flute = 1 - Math.abs(Math.sin(angle * 10)) * 0.045;
      sPos.setX(i, x * flute);
      sPos.setZ(i, z * flute);
    }
  }
  shaftGeo.computeVertexNormals();

  const capitalGeo = new THREE.CylinderGeometry(0.64, 0.37, 0.38, 24);
  const abacusGeo = new THREE.BoxGeometry(1.24, 0.18, 1.24);
  disposables.push(plinthGeo, baseTorusGeo, shaftGeo, capitalGeo, abacusGeo);

  const plinth = new THREE.Mesh(plinthGeo, stoneMat);
  plinth.position.y = 0.15;
  const baseTorus = new THREE.Mesh(baseTorusGeo, stoneMat);
  baseTorus.position.y = 0.42;
  const shaft = new THREE.Mesh(shaftGeo, stoneMat);
  shaft.position.y = 2.6;
  const capital = new THREE.Mesh(capitalGeo, stoneMat);
  capital.position.y = 4.82;
  const abacus = new THREE.Mesh(abacusGeo, stoneMat);
  abacus.position.y = 5.06;

  col.add(plinth, baseTorus, shaft, capital, abacus);

  // Spiraling Ivy Vines & Crisp Diamond Leaf Sprigs wrapping fluted columns
  const vinePts: THREE.Vector3[] = [];
  for (let v = 0; v <= 30; v++) {
    const t = v / 30;
    const a = t * Math.PI * 3.4;
    const r = 0.41 - t * 0.04;
    vinePts.push(new THREE.Vector3(Math.cos(a) * r, 0.6 + t * 3.8, Math.sin(a) * r));
  }
  const vineGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vinePts), 36, 0.018, 6, false);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.08, 0.06, 0, 0.16);
  leafShape.quadraticCurveTo(-0.08, 0.06, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 4);
  disposables.push(vineGeo, leafGeo);

  col.add(new THREE.Mesh(vineGeo, mossMat));
  for (let l = 1; l < vinePts.length; l++) {
    const pt = vinePts[l];
    const leaf = new THREE.Mesh(leafGeo, mossMat);
    leaf.position.copy(pt);
    leaf.rotation.set(0.4 + (l % 3) * 0.3, l * 0.85, (l % 2 === 0 ? 1 : -1) * 0.5);
    col.add(leaf);
  }

  return col;
}

function createShardCardTexture(headline: string, subline: string, bigStat?: string): THREE.CanvasTexture {
  const w = 512;
  const h = 360;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Shattered jagged polygonal glass silhouette clip
  const pts: Array<[number, number]> = [
    [32, 18],
    [w - 48, 8],
    [w - 14, h * 0.42],
    [w - 28, h - 24],
    [76, h - 10],
    [12, h * 0.56],
  ];
  ctx.save();
  ctx.beginPath();
  pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Glass fracture hairline reflection
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.24);
  ctx.lineTo(w, h * 0.65);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  if (bigStat) {
    ctx.font = '700 84px "Instrument Serif", Georgia, serif';
    ctx.fillText(bigStat, 46, 152);
    ctx.font = '400 24px "Instrument Serif", Georgia, serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(headline, 46, 205);
    ctx.font = '500 18px "Space Grotesk", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillText(subline, 46, 240);
  } else {
    ctx.font = '700 44px "Instrument Serif", Georgia, serif';
    ctx.fillText(headline, 46, 158);
    ctx.font = '400 21px "Space Grotesk", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(subline, 46, 208);
  }
  ctx.restore();

  ctx.beginPath();
  pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.82));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(2.5, 5.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 18, 22);
    rimLight.position.set(-4.5, 2.2, 3.2);
    scene.add(rimLight);

    const warmDawnLight = new THREE.PointLight(0xfde68a, 14, 18);
    warmDawnLight.position.set(0, 0.6, -2.5);
    scene.add(warmDawnLight);

    const disposables: THREE.BufferGeometry[] = [];

    // Primary Sculpted Hand (Emerald Jade in Act I Lagoon, Warm Stone in Act II Theater)
    const handMat = new THREE.MeshPhysicalMaterial({
      color: 0x22c55e,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: 0.28,
      clearcoatRoughness: 0.28,
      sheen: 0.45,
      sheenColor: new THREE.Color(0x86efac),
      envMapIntensity: 1.2,
    });
    const primaryHand = buildSculptedHand(handMat, disposables);
    scene.add(primaryHand.root);

    // Secondary Foreground Warm Skin-Toned Reaching Hand (Act I bottom-right corner detail)
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xd69e82,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.2,
      envMapIntensity: 0.9,
    });
    const secondaryHand = buildSculptedHand(skinMat, disposables);
    secondaryHand.root.scale.setScalar(0.88);
    secondaryHand.root.position.set(3.4, -2.05, 1.15);
    secondaryHand.root.rotation.set(-0.35, -0.55, 0.58);
    scene.add(secondaryHand.root);

    // Act I World Group: Classical Fluted Ruins + Dawn Golden Lagoon Reflection + Cherry Petals
    const lagoonGroup = new THREE.Group();
    scene.add(lagoonGroup);

    const lagoonEnvTex = createLagoonEnvTexture();

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xd6dfd2,
      roughness: 0.74,
      metalness: 0.08,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x2f6f44,
      roughness: 0.82,
      side: THREE.DoubleSide,
    });

    const leftCol = buildClassicalColumn(stoneMat, mossMat, disposables);
    leftCol.position.set(-3.2, -2.55, -2.2);
    leftCol.rotation.y = 0.4;
    const rightCol = buildClassicalColumn(stoneMat, mossMat, disposables);
    rightCol.position.set(3.2, -2.65, -2.5);
    rightCol.rotation.y = -0.35;
    lagoonGroup.add(leftCol, rightCol);

    const waterGeo = new THREE.PlaneGeometry(28, 16, 48, 24);
    waterGeo.rotateX(-Math.PI / 2);
    disposables.push(waterGeo);
    const waterTime = { value: 0 };
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f5143,
      roughness: 0.09,
      metalness: 0.78,
      clearcoat: 1.0,
      reflectivity: 1.0,
      envMap: lagoonEnvTex,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.92,
    });
    waterMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWaterTime = waterTime;
      shader.vertexShader = `uniform float uWaterTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed.y += sin(transformed.x * 0.9 + uWaterTime * 1.4) * 0.035 + cos(transformed.z * 1.2 + uWaterTime) * 0.025;`,
      );
    };
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = -1.65;
    lagoonGroup.add(waterMesh);

    // Subtle Dawn Sunbeam Rays behind Classical Ruins
    const rayTexCanvas = document.createElement('canvas');
    rayTexCanvas.width = 128;
    rayTexCanvas.height = 256;
    const rCtx = rayTexCanvas.getContext('2d')!;
    const rGrad = rCtx.createLinearGradient(0, 0, 0, 256);
    rGrad.addColorStop(0, 'rgba(254, 243, 199, 0.45)');
    rGrad.addColorStop(0.6, 'rgba(167, 243, 208, 0.16)');
    rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 128, 256);
    const rayTex = new THREE.CanvasTexture(rayTexCanvas);
    const rayGeo = new THREE.PlaneGeometry(3.8, 9);
    disposables.push(rayGeo);
    const rayMat = new THREE.MeshBasicMaterial({
      map: rayTex,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rayLeft = new THREE.Mesh(rayGeo, rayMat);
    rayLeft.position.set(-0.9, 1.4, -2.8);
    rayLeft.rotation.z = -0.22;
    const rayRight = new THREE.Mesh(rayGeo, rayMat);
    rayRight.position.set(1.1, 1.5, -2.9);
    rayRight.rotation.z = 0.2;
    lagoonGroup.add(rayLeft, rayRight);

    // Floating Teardrop Sakura Petals in Lagoon Air
    const sakuraShape = new THREE.Shape();
    sakuraShape.moveTo(0, 0);
    sakuraShape.quadraticCurveTo(0.08, 0.05, 0.04, 0.14);
    sakuraShape.lineTo(0, 0.11);
    sakuraShape.lineTo(-0.04, 0.14);
    sakuraShape.quadraticCurveTo(-0.08, 0.05, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(sakuraShape, 6);
    disposables.push(petalGeo);
    const petalMat = new THREE.MeshBasicMaterial({
      color: 0xfbcfe8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const petals: Array<{ mesh: THREE.Mesh; speed: number; phase: number }> = [];
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(petalGeo, petalMat);
      m.position.set((Math.random() - 0.5) * 9.5, (Math.random() - 0.4) * 5, (Math.random() - 0.5) * 3);
      lagoonGroup.add(m);
      petals.push({ mesh: m, speed: 0.35 + Math.random() * 0.5, phase: Math.random() * Math.PI * 2 });
    }

    // Act II World Group: Full-Viewport Fluted Crimson Velvet Curtains + Clear Shattered Glass Shards
    const theaterGroup = new THREE.Group();
    scene.add(theaterGroup);

    const curtainGeo = new THREE.PlaneGeometry(36, 26, 56, 10);
    const curPos = curtainGeo.attributes.position;
    for (let i = 0; i < curPos.count; i++) {
      const x = curPos.getX(i);
      const y = curPos.getY(i);
      const pleat = Math.sin(x * 2.8) * 0.54 + Math.cos(x * 5.6) * 0.18;
      curPos.setZ(i, pleat * (1 + Math.sin(y * 0.2) * 0.1));
    }
    curtainGeo.computeVertexNormals();
    disposables.push(curtainGeo);

    const curtainMat = new THREE.MeshPhysicalMaterial({
      color: 0x7a0f16,
      roughness: 0.62,
      metalness: 0.08,
      sheen: 1.0,
      sheenRoughness: 0.38,
      sheenColor: new THREE.Color(0xf87171),
      envMapIntensity: 0.65,
    });
    const curtainMesh = new THREE.Mesh(curtainGeo, curtainMat);
    curtainMesh.position.set(0, -0.5, -3.8);
    theaterGroup.add(curtainMesh);

    const shardDefs = [
      {
        headline: "say it's the hardest",
        subline: "thing they've ever done",
        bigStat: '50%',
        pos: new THREE.Vector3(-1.95, 1.05, 0.85),
        rot: new THREE.Euler(0.06, 0.18, -0.05),
      },
      {
        headline: 'Worst since 1988',
        subline: 'Lowest share of young adults in 37 yrs',
        pos: new THREE.Vector3(2.2, -0.05, 0.95),
        rot: new THREE.Euler(-0.05, -0.18, 0.04),
      },
    ];
    const shardTexList: THREE.CanvasTexture[] = [];
    const shardGeo = new THREE.PlaneGeometry(2.55, 1.8);
    disposables.push(shardGeo);
    const shardMeshes = shardDefs.map((def) => {
      const tex = createShardCardTexture(def.headline, def.subline, def.bigStat);
      shardTexList.push(tex);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      mesh.position.copy(def.pos);
      mesh.rotation.copy(def.rot);
      theaterGroup.add(mesh);
      return { mesh, base: def.pos.clone(), mat };
    });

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
      camera.position.z = w < 640 ? 9.8 : 7.8;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const emeraldHandCol = new THREE.Color(0x22c55e);
    const theaterHandCol = new THREE.Color(0xd99b84);
    const emeraldSheenCol = new THREE.Color(0x86efac);
    const theaterSheenCol = new THREE.Color(0xfca5a5);
    const emeraldRimCol = new THREE.Color(0x34d399);
    const theaterRimCol = new THREE.Color(0xf87171);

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
      gripPulse *= 0.92;

      const isTheater = actRef.current === 'theater';
      lagoonGroup.visible = !isTheater;
      secondaryHand.root.visible = !isTheater;
      theaterGroup.visible = isTheater;

      handMat.color.lerp(isTheater ? theaterHandCol : emeraldHandCol, 0.08);
      handMat.sheenColor.lerp(isTheater ? theaterSheenCol : emeraldSheenCol, 0.08);
      rimLight.color.lerp(isTheater ? theaterRimCol : emeraldRimCol, 0.08);
      warmDawnLight.intensity = isTheater ? 2 : 16;

      if (!isTheater) {
        // Act I Lagoon: emerald hand reaches gracefully across from left edge pointing beside JOB
        primaryHand.root.position.set(-2.95 + pointer.x * 0.24, 0.25 + Math.sin(t * 1.1) * 0.1, 0.4);
        primaryHand.root.rotation.set(
          -0.25 + pointer.y * 0.22,
          0.35 + pointer.x * 0.28,
          -1.26 + Math.sin(t * 0.9) * 0.04,
        );
        primaryHand.root.scale.setScalar(1.0);

        // GPU shader wave uniform (zero CPU vertex mutation or upload!)
        waterTime.value = t;

        petals.forEach((p, idx) => {
          p.mesh.position.y -= 0.008 * p.speed;
          p.mesh.position.x += Math.sin(t * p.speed + p.phase) * 0.006;
          p.mesh.rotation.x += 0.02;
          p.mesh.rotation.z += 0.015;
          if (p.mesh.position.y < -1.7) {
            p.mesh.position.y = 2.8;
            p.mesh.position.x = (Math.random() - 0.5) * 9;
          }
          if (idx % 2 === 0) p.mesh.rotation.y += 0.01;
        });

        secondaryHand.root.rotation.x = -0.35 + pointer.y * 0.15;
      } else {
        // Act II Theater: hand rises upward through spotlight surrounded by jagged glass shards
        primaryHand.root.position.set(
          pointer.x * 0.35,
          -0.85 + Math.sin(t * 1.1) * 0.08,
          0.25,
        );
        primaryHand.root.rotation.set(
          -0.12 - pointer.y * 0.22,
          pointer.x * 0.45 + Math.sin(t * 0.7) * 0.1,
          -0.12,
        );
        primaryHand.root.scale.setScalar(1.1);

        shardMeshes.forEach((s, i) => {
          s.mesh.position.y = s.base.y + Math.sin(t * 1.25 + i * 1.6) * 0.1;
          s.mesh.position.x = s.base.x + pointer.x * (0.24 - i * 0.08);
          s.mesh.rotation.y = (i === 0 ? 0.18 : -0.18) + pointer.x * 0.16;
        });
      }

      // Organic finger curl articulation on pointer click
      primaryHand.fingers.forEach((f, idx) => {
        const wave = Math.sin(t * 1.9 - idx * 0.45) * 0.08 + gripPulse * 0.65;
        f.proximal.rotation.x = f.baseCurl + Math.max(0, wave);
        f.middle.rotation.x = f.baseCurl * 1.15 + Math.max(0, wave * 0.85);
        f.distal.rotation.x = f.baseCurl * 1.3 + Math.max(0, wave * 0.6);
      });
      primaryHand.thumbProx.rotation.x = 0.2 + gripPulse * 0.45;
      primaryHand.thumbDist.rotation.x = 0.25 + gripPulse * 0.35;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      resizeObs.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      disposables.forEach((g) => g.dispose());
      shardTexList.forEach((tx) => tx.dispose());
      lagoonEnvTex.dispose();
      rayTex.dispose();
      rayMat.dispose();
      shardMeshes.forEach((s) => s.mat.dispose());
      handMat.dispose();
      skinMat.dispose();
      stoneMat.dispose();
      mossMat.dispose();
      waterMat.dispose();
      petalMat.dispose();
      curtainMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const filteredRoles =
    roleFilter === 'ALL' ? ROLES : ROLES.filter((r) => r.tag.includes(roleFilter));

  return (
    <div className="min-h-screen w-full bg-[#071813] text-white">
      {/* Guild Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-black/30 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-300" />
          <span className="text-sm font-bold tracking-tight">VERVE GUILD</span>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium text-white/80 md:flex">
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

      {/* SECTION 1: Dual-Stage Sculpted Dynamic Hand Hero matching reference video */}
      <section
        id="stage"
        className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-16 transition-all duration-700"
        style={{
          background:
            act === 'lagoon'
              ? 'radial-gradient(circle at 50% 42%, #ecfdf5 0%, #86efac 26%, #145345 64%, #062822 100%)'
              : 'radial-gradient(circle at 50% 35%, #b91c1c 0%, #7f1d1d 45%, #2b0406 85%, #120102 100%)',
        }}
      >
        <div ref={canvasRef} className="absolute inset-0 z-10 cursor-pointer" />

        {/* Centered Editorial Title Layer matching reference */}
        <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center px-6 text-center">
          {act === 'lagoon' ? (
            <div className="translate-y-[-8%]">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.28em] text-emerald-950/70">
                CAREER COMPANION // ACT I
              </p>
              <h1
                className="mt-1 font-serif-editorial text-[5.5rem] font-normal italic leading-none tracking-tight sm:text-[8.5rem]"
                style={{
                  background: 'linear-gradient(180deg, #22c55e 0%, #059669 55%, #064e3b 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 10px 28px rgba(6,78,59,0.28))',
                }}
              >
                JOB
              </h1>
              <p className="mx-auto mt-2 max-w-md text-xs font-medium text-emerald-950/80 sm:text-sm">
                Move cursor to steer the sculpted emerald hand or click to flex grip across classical dawn ruins.
              </p>
            </div>
          ) : (
            <div className="mt-auto mb-6 rounded-2xl border border-white/15 bg-black/60 px-6 py-3 shadow-2xl backdrop-blur-md">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.28em] text-rose-300">
                MARKET REALITY // ACT II
              </p>
              <p className="mt-1 max-w-md text-xs text-white/90 sm:text-sm">
                Inspect shattered employment insights floating before fluted crimson velvet curtains.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Dock matching video ("Beta is open to everyone. Start now" + Act Toggle) */}
        <div className="pointer-events-none relative z-30 mx-auto mb-8 flex flex-col items-center gap-3 px-4">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/15 bg-black/80 px-4 py-2.5 shadow-2xl backdrop-blur-xl">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-xs text-white/90">
              Beta is open to everyone. Start now
            </span>
            <button
              type="button"
              onClick={() => document.getElementById('beta')?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-black transition hover:bg-emerald-300"
            >
              Join Beta
            </button>
            <span className="hidden h-4 w-px bg-white/15 sm:inline-block" />
            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setAct('lagoon')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  act === 'lagoon' ? 'bg-emerald-300 text-black' : 'text-white/75 hover:text-white'
                }`}
              >
                Act I · Lagoon Dawn
              </button>
              <button
                type="button"
                onClick={() => setAct('theater')}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  act === 'theater' ? 'bg-rose-400 text-black' : 'text-white/75 hover:text-white'
                }`}
              >
                Act II · Crimson Stage
              </button>
            </div>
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
