import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

interface SpherePart {
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  ry: number;
  rz: number;
  weight: number;
}

const BEAR_PARTS: SpherePart[] = [
  { cx: 0, cy: -0.35, cz: 0, rx: 0.94, ry: 1.05, rz: 0.86, weight: 0.34 }, // Torso
  { cx: 0, cy: 1.04, cz: 0.08, rx: 0.72, ry: 0.66, rz: 0.68, weight: 0.25 }, // Head
  { cx: 0, cy: 0.89, cz: 0.68, rx: 0.28, ry: 0.22, rz: 0.26, weight: 0.05 }, // Snout
  { cx: -0.52, cy: 1.58, cz: -0.04, rx: 0.23, ry: 0.23, rz: 0.16, weight: 0.03 }, // L Ear
  { cx: 0.52, cy: 1.58, cz: -0.04, rx: 0.23, ry: 0.23, rz: 0.16, weight: 0.03 }, // R Ear
  { cx: -0.96, cy: -0.1, cz: 0.12, rx: 0.34, ry: 0.68, rz: 0.34, weight: 0.09 }, // L Arm
  { cx: 0.96, cy: -0.1, cz: 0.12, rx: 0.34, ry: 0.68, rz: 0.34, weight: 0.09 }, // R Arm
  { cx: -0.44, cy: -1.36, cz: 0.08, rx: 0.36, ry: 0.48, rz: 0.42, weight: 0.06 }, // L Leg
  { cx: 0.44, cy: -1.36, cz: 0.08, rx: 0.36, ry: 0.48, rz: 0.42, weight: 0.06 }, // R Leg
];

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCursor;
  uniform vec3 uCursorVel;
  uniform float uRadius;
  uniform float uTurbulence;
  uniform float uPixelRatio;

  attribute vec3 aSeed;
  attribute float aShade;

  varying float vScatter;
  varying float vShade;

  vec3 swirlOffset(vec3 p, float t, vec3 seed) {
    float a = p.y * 2.4 + t * 2.3 + seed.x * 6.2831;
    float b = p.x * 2.4 - t * 1.9 + seed.y * 6.2831;
    return vec3(
      sin(a) * 0.6 + cos(b * 1.4) * 0.45,
      cos(b) * 0.48 + 0.38,
      sin(b + seed.z * 6.2831) * 0.6
    );
  }

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 1.15 + position.x * 0.45) * 0.035;

    float d = distance(pos.xy, uCursor.xy);
    float influence = smoothstep(uRadius, 0.04, d);

    vec3 pushDir = normalize(vec3(pos.xy - uCursor.xy, aSeed.z - 0.5) + 0.001);
    vec3 drift = swirlOffset(pos, uTime, aSeed) * uTurbulence;
    vec3 velocityTrail = uCursorVel * (2.8 + aSeed.x * 2.4);

    vec3 scatteredPos = pos + (pushDir * 1.38 + drift + velocityTrail) * pow(influence, 0.82);

    vScatter = influence;
    vShade = aShade;

    vec4 mvPos = modelViewMatrix * vec4(scatteredPos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.0 + influence * 2.8 + aSeed.y * 1.1) * uPixelRatio * (5.2 / -mvPos.z);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying float vScatter;
  varying float vShade;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = dot(c, c);
    if (r > 0.25) discard;

    float alpha = smoothstep(0.25, 0.03, r);
    vec3 coldCore = mix(vec3(0.40, 0.48, 0.60), vec3(0.84, 0.91, 1.0), vShade);
    vec3 iceGlow = vec3(0.82, 0.96, 1.0) * 1.45;
    vec3 col = mix(coldCore, iceGlow, pow(vScatter, 0.75));

    gl_FragColor = vec4(col, alpha * mix(0.84, 0.98, vScatter));
  }
`;

export default function ParticleDisintegration() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(1.25);
  const [turbulence, setTurbulence] = useState(1.3);
  const radiusRef = useRef(radius);
  const turbRef = useRef(turbulence);

  radiusRef.current = radius;
  turbRef.current = turbulence;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    // Post-processing Composer with UnrealBloom for Igloo-style luminous particle scatter
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.42,
      0.55,
      0.72,
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Build CDF for weighted part sampling
    const cdf: number[] = [];
    let acc = 0;
    for (const p of BEAR_PARTS) {
      acc += p.weight;
      cdf.push(acc);
    }

    const COUNT = 150000;
    const positions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT * 3);
    const shades = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const roll = Math.random() * acc;
      let partIdx = 0;
      while (partIdx < cdf.length - 1 && roll > cdf[partIdx]) partIdx++;

      const part = BEAR_PARTS[partIdx];
      const u = Math.random() * 2 - 1;
      const theta = Math.random() * Math.PI * 2;
      const shell = 0.72 + Math.pow(Math.random(), 0.3) * 0.28;
      const s = Math.sqrt(1 - u * u);

      const lx = s * Math.cos(theta) * shell;
      const ly = u * shell;
      const lz = s * Math.sin(theta) * shell;

      positions[i * 3] = part.cx + lx * part.rx;
      positions[i * 3 + 1] = part.cy + ly * part.ry;
      positions[i * 3 + 2] = part.cz + lz * part.rz;

      seeds[i * 3] = Math.random();
      seeds[i * 3 + 1] = Math.random();
      seeds[i * 3 + 2] = Math.random();

      shades[i] = THREE.MathUtils.clamp(0.45 + ly * 0.35 + lx * 0.25 + lz * 0.25, 0.08, 1.0);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
    geometry.setAttribute('aShade', new THREE.BufferAttribute(shades, 1));

    const uniforms = {
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector3(99, 99, 0) },
      uCursorVel: { value: new THREE.Vector3(0, 0, 0) },
      uRadius: { value: radiusRef.current },
      uTurbulence: { value: turbRef.current },
      uPixelRatio: { value: dpr },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Concentric crystalline pedestal rings
    const ringGeo1 = new THREE.RingGeometry(1.52, 1.56, 96);
    ringGeo1.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    ring1.position.y = -1.92;
    scene.add(ring1);

    const ringGeo2 = new THREE.RingGeometry(1.88, 1.9, 96);
    ringGeo2.rotateX(-Math.PI / 2);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat);
    ring2.position.y = -1.92;
    scene.add(ring2);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const targetCursor = new THREE.Vector3(99, 99, 0);
    const smoothCursor = new THREE.Vector3(99, 99, 0);
    const prevCursor = new THREE.Vector3(99, 99, 0);
    let hasPointer = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, hit)) {
        points.worldToLocal(hit);
        targetCursor.copy(hit);
        if (!hasPointer) {
          smoothCursor.copy(hit);
          prevCursor.copy(hit);
          hasPointer = true;
        }
      }
    };

    const onPointerLeave = () => {
      hasPointer = false;
      targetCursor.set(99, 99, 0);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 8.4 : 6.4;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const tick = (now: number) => {
      const t = now * 0.001;
      uniforms.uTime.value = t;
      uniforms.uRadius.value = radiusRef.current;
      uniforms.uTurbulence.value = turbRef.current;

      points.rotation.y = Math.sin(t * 0.38) * 0.32;

      if (hasPointer) {
        smoothCursor.lerp(targetCursor, 0.22);
        uniforms.uCursor.value.copy(smoothCursor);
        const vel = smoothCursor.clone().sub(prevCursor);
        uniforms.uCursorVel.value.lerp(vel, 0.35);
        prevCursor.copy(smoothCursor);
      } else {
        const sweepX = Math.sin(t * 1.1) * 1.25;
        const sweepY = Math.cos(t * 0.7) * 0.8 + 0.2;
        smoothCursor.set(sweepX, sweepY, 0);
        uniforms.uCursor.value.copy(smoothCursor);
        uniforms.uCursorVel.value.set(Math.cos(t * 1.1) * 0.06, 0, 0);
      }

      composer.render();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      ringMat.dispose();
      composer.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      className="relative h-full w-full overflow-hidden text-white"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #2c3545 0%, #131821 54%, #080a0f 100%)',
      }}
    >
      <div className="pointer-events-none fixed left-6 top-16 z-20 rounded-full border border-white/10 bg-black/45 px-3.5 py-1.5 backdrop-blur-sm sm:left-10">
        <p className="font-mono-code text-[11px] font-semibold tracking-[0.24em] text-sky-200/90">
          IGLOO // 150,000 GPU PARTICLES + BLOOM
        </p>
      </div>

      <div ref={containerRef} className="h-full w-full cursor-crosshair" />

      <div className="fixed bottom-16 right-6 z-30 flex flex-col gap-2 rounded-2xl border border-white/15 bg-black/55 p-3.5 text-xs backdrop-blur-md">
        <label className="flex items-center justify-between gap-4 font-mono-code text-[11px] text-neutral-300">
          <span>Radius</span>
          <input
            type="range"
            min="0.6"
            max="2.2"
            step="0.05"
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
            className="w-24 accent-sky-300"
          />
        </label>
        <label className="flex items-center justify-between gap-4 font-mono-code text-[11px] text-neutral-300">
          <span>Disperse</span>
          <input
            type="range"
            min="0.4"
            max="2.5"
            step="0.05"
            value={turbulence}
            onChange={(e) => setTurbulence(parseFloat(e.target.value))}
            className="w-24 accent-sky-300"
          />
        </label>
      </div>
    </div>
  );
}
