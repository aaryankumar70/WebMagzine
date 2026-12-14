import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowDown, ArrowUpRight, Check, Cpu, ShieldCheck, Waves } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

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
  { cx: 0, cy: -0.35, cz: 0, rx: 0.94, ry: 1.05, rz: 0.86, weight: 0.34 },
  { cx: 0, cy: 1.04, cz: 0.08, rx: 0.72, ry: 0.66, rz: 0.68, weight: 0.25 },
  { cx: 0, cy: 0.89, cz: 0.68, rx: 0.28, ry: 0.22, rz: 0.26, weight: 0.05 },
  { cx: -0.52, cy: 1.58, cz: -0.04, rx: 0.23, ry: 0.23, rz: 0.16, weight: 0.03 },
  { cx: 0.52, cy: 1.58, cz: -0.04, rx: 0.23, ry: 0.23, rz: 0.16, weight: 0.03 },
  { cx: -0.96, cy: -0.1, cz: 0.12, rx: 0.34, ry: 0.68, rz: 0.34, weight: 0.09 },
  { cx: 0.96, cy: -0.1, cz: 0.12, rx: 0.34, ry: 0.68, rz: 0.34, weight: 0.09 },
  { cx: -0.44, cy: -1.36, cz: 0.08, rx: 0.36, ry: 0.48, rz: 0.42, weight: 0.06 },
  { cx: 0.44, cy: -1.36, cz: 0.08, rx: 0.36, ry: 0.48, rz: 0.42, weight: 0.06 },
];

const PARTICLE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCursor;
  uniform vec3 uCursorVel;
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
    float influence = smoothstep(1.28, 0.04, d);

    vec3 pushDir = normalize(vec3(pos.xy - uCursor.xy, aSeed.z - 0.5) + 0.001);
    vec3 drift = swirlOffset(pos, uTime, aSeed) * 1.32;
    vec3 velocityTrail = uCursorVel * (2.8 + aSeed.x * 2.4);

    vec3 scatteredPos = pos + (pushDir * 1.38 + drift + velocityTrail) * pow(influence, 0.82);

    vScatter = influence;
    vShade = aShade;

    vec4 mvPos = modelViewMatrix * vec4(scatteredPos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (2.8 + influence * 4.2 + aSeed.y * 1.5) * uPixelRatio * (5.2 / -mvPos.z);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying float vScatter;
  varying float vShade;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float r = dot(c, c);
    if (r > 0.25) discard;

    float soft = smoothstep(0.25, 0.015, r);
    float halo = exp(-r * 14.0) * 0.65;
    float alpha = soft * 0.65 + halo * 0.55;
    vec3 coldCore = mix(vec3(0.42, 0.52, 0.66), vec3(0.88, 0.94, 1.0), vShade);
    vec3 iceGlow = vec3(0.84, 0.97, 1.0) * 1.35;
    vec3 col = mix(coldCore, iceGlow, pow(vScatter, 0.72));
    gl_FragColor = vec4(col, alpha * mix(0.75, 0.98, vScatter));
  }
`;

const FINISHES = [
  { id: 'glacier', name: 'Glacier Titanium', hex: '#cbd5e1', code: 'AE-01-TI' },
  { id: 'obsidian', name: 'Obsidian Frost', hex: '#1e293b', code: 'AE-01-OB' },
  { id: 'cobalt', name: 'Polar Cobalt', hex: '#38bdf8', code: 'AE-01-CO' },
];

const EDITIONS = [
  { id: 'core', name: 'Aether-01 Studio', price: '$890', amp: '450W GaN', snr: '124 dB' },
  { id: 'ref', name: 'Aether-01 Reference', price: '$1,290', amp: '750W Dual-Mono', snr: '128 dB' },
];

export default function ParticleDisintegration() {
  useLenis(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [finishIdx, setFinishIdx] = useState(0);
  const [editionIdx, setEditionIdx] = useState(0);
  const [reserved, setReserved] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const cdf: number[] = [];
    let acc = 0;
    for (const p of BEAR_PARTS) {
      acc += p.weight;
      cdf.push(acc);
    }

    const COUNT = 48000;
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
    points.position.x = width >= 900 ? 0.85 : 0;
    scene.add(points);

    const ringGeo1 = new THREE.RingGeometry(1.52, 1.56, 96);
    ringGeo1.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    ring1.position.set(points.position.x, -1.92, 0);
    scene.add(ring1);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const targetCursor = new THREE.Vector3(99, 99, 0);
    const smoothCursor = new THREE.Vector3(99, 99, 0);
    const prevCursor = new THREE.Vector3(99, 99, 0);
    const rayHit = new THREE.Vector3();
    const velTmp = new THREE.Vector3();
    let hasPointer = false;
    let inView = true;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.intersectPlane(plane, rayHit)) {
        points.worldToLocal(rayHit);
        targetCursor.copy(rayHit);
        if (!hasPointer) {
          smoothCursor.copy(rayHit);
          prevCursor.copy(rayHit);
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
      points.position.x = w >= 900 ? 0.85 : 0;
      ring1.position.x = points.position.x;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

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
      uniforms.uTime.value = t;
      points.rotation.y = Math.sin(t * 0.35) * 0.3;

      if (hasPointer) {
        smoothCursor.lerp(targetCursor, 0.22);
        uniforms.uCursor.value.copy(smoothCursor);
        velTmp.copy(smoothCursor).sub(prevCursor);
        uniforms.uCursorVel.value.lerp(velTmp, 0.35);
        prevCursor.copy(smoothCursor);
      } else {
        const sweepX = Math.sin(t * 1.1) * 1.25;
        const sweepY = Math.cos(t * 0.7) * 0.8 + 0.2;
        smoothCursor.set(sweepX, sweepY, 0);
        uniforms.uCursor.value.copy(smoothCursor);
        uniforms.uCursorVel.value.set(Math.cos(t * 1.1) * 0.06, 0, 0);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      ringGeo1.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const currentFinish = FINISHES[finishIdx];
  const currentEdition = EDITIONS[editionIdx];

  return (
    <div className="min-h-screen w-full bg-[#07090e] text-white">
      {/* Luxury Cryo Hardware Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#07090e]/75 px-6 py-3.5 backdrop-blur-xl sm:px-12">
        <div className="flex items-center gap-2.5">
          <span className="h-3 w-3 rotate-45 border border-sky-300 bg-sky-300/20" />
          <span className="text-sm font-bold tracking-[0.18em]">AETHER</span>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium tracking-wider text-slate-400 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('engineering')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Acoustics
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('configure')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Configure
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('specs')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-white"
          >
            Specs
          </button>
        </nav>

        <button
          type="button"
          onClick={() => document.getElementById('configure')?.scrollIntoView({ behavior: 'smooth' })}
          className="rounded-full bg-sky-300 px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-sky-200"
        >
          Reserve — {currentEdition.price}
        </button>
      </header>

      {/* SECTION 1: 48,000-Particle Sculptural Product Hero */}
      <section
        className="relative flex h-screen w-full items-center overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 60% 44%, #263142 0%, #10151f 52%, #07090e 100%)',
        }}
      >
        <div ref={containerRef} className="absolute inset-0 cursor-crosshair" />

        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-12">
          <div className="max-w-xl">
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-sky-300">
              SERIES 01 · AUTONOMOUS ACOUSTIC SCULPTURE
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl">
              Sound sculpted in suspended frost.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
              Sweep the cursor through 48,000 crystalline acoustic nodes. Aether-01 maps every room reflection in real time.
            </p>
            <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => document.getElementById('configure')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold text-black transition hover:bg-sky-200"
              >
                <span>Configure Aether-01</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => document.getElementById('engineering')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <span>Engineering</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Hardware Engineering & Materials */}
      <section id="engineering" className="border-t border-white/10 bg-[#0a0d14] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-black lg:col-span-6">
              <img
                src="/assets/editorial-object.jpg"
                alt="Aether-01 CNC milled aluminum and smoked glass chassis"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="space-y-6 lg:col-span-6">
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-sky-300">
                01 // ACOUSTIC ARCHITECTURE
              </p>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
                Machined from a single billet of 7075 alloy.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Every Aether-01 enclosure is cryogenically stabilized and paired with smoked borosilicate chambers to eliminate internal resonance down to 18 Hz.
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                {[
                  { Icon: Waves, label: '360° Planar Array', sub: 'Omnidirectional dispersion' },
                  { Icon: Cpu, label: '0.02ms Neural DSP', sub: 'Real-time room calibration' },
                  { Icon: ShieldCheck, label: 'Zero Vibration', sub: 'Solid basalt isolation base' },
                ].map(({ Icon, label, sub }) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <Icon className="h-4 w-4 text-sky-300" />
                    <div className="mt-3 text-xs font-semibold text-white">{label}</div>
                    <div className="mt-1 text-[11px] text-slate-400">{sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Interactive Product Configurator */}
      <section id="configure" className="bg-[#07090e] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl rounded-3xl border border-white/15 bg-gradient-to-br from-slate-900/90 to-slate-950 p-8 sm:p-12">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-sky-300">
                02 // RESERVE EDITION
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Configure your unit
              </h2>
              <p className="mt-2 text-xs text-slate-400">
                Batch 04 ships globally in custom flight cases · Est. Dispatch Q2 2026
              </p>

              {/* Finish Selector */}
              <div className="mt-7">
                <div className="font-mono-code text-[11px] uppercase tracking-wider text-slate-400">
                  Chassis Finish — {currentFinish.name}
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {FINISHES.map((f, idx) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFinishIdx(idx);
                        setReserved(false);
                      }}
                      className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                        finishIdx === idx
                          ? 'border-sky-300 bg-white/10 text-white'
                          : 'border-white/15 text-slate-400 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: f.hex }}
                      />
                      <span>{f.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Edition Selector */}
              <div className="mt-7">
                <div className="font-mono-code text-[11px] uppercase tracking-wider text-slate-400">
                  Amplification Stage
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {EDITIONS.map((ed, idx) => (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => {
                        setEditionIdx(idx);
                        setReserved(false);
                      }}
                      className={`rounded-2xl border p-4 text-left transition ${
                        editionIdx === idx
                          ? 'border-sky-300 bg-sky-300/10'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{ed.name}</span>
                        <span className="font-mono-code text-xs font-bold text-sky-300">
                          {ed.price}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono-code text-[10px] text-slate-400">
                        {ed.amp} · {ed.snr} SNR
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/50 p-7 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="font-mono-code text-[10px] text-slate-400">SUMMARY SKU</span>
                  <div className="font-mono-code text-sm font-bold text-sky-300">
                    {currentFinish.code}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono-code text-[10px] text-slate-400">TOTAL</span>
                  <div className="text-2xl font-bold">{currentEdition.price}</div>
                </div>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                <li className="flex justify-between">
                  <span className="text-slate-400">Finish</span>
                  <span>{currentFinish.name}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-400">Output Stage</span>
                  <span>{currentEdition.amp}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-400">Dynamic Range</span>
                  <span>{currentEdition.snr}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-400">Warranty</span>
                  <span>5-Year Studio Care</span>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => setReserved(true)}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-sky-300 py-3.5 text-xs font-bold text-slate-950 transition hover:bg-sky-200"
              >
                {reserved ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Reservation Confirmed ({currentFinish.code})</span>
                  </>
                ) : (
                  <span>Reserve {currentEdition.name} — {currentEdition.price}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Specs & Listening Architecture Footer */}
      <section id="specs" className="border-t border-white/10 bg-[#0a0d14] py-20 px-6 sm:px-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-sky-300">
            03 // TECHNICAL SPECIFICATIONS
          </p>
          <div className="mt-8 grid gap-x-10 gap-y-4 border-y border-white/10 py-8 text-xs sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Frequency Response', '18 Hz – 42 kHz (±1.5 dB)'],
              ['Acoustic Topology', '360° Planar + Sub-Cryo Port'],
              ['Connectivity', 'Lossless Wi-Fi 7, USB-C DAC, Optical'],
              ['Enclosure Mass', '6.4 kg CNC 7075 Alloy & Basalt'],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="font-mono-code text-[10px] uppercase text-slate-400">{k}</div>
                <div className="mt-1 font-semibold text-white">{v}</div>
              </div>
            ))}
          </div>

          <footer className="mt-16 flex flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
            <span className="font-semibold text-white">AETHER ACOUSTIC LABS © 2026</span>
            <span>Zurich · Reykjavik · Kyoto · Template #04 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
