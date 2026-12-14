import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Check, ShoppingBag, Sparkles } from 'lucide-react';
import { useLenis } from '../../hooks/useLenis';

type EdgePreset = 'liquid' | 'ink' | 'dissolve';

const PRESETS: Record<EdgePreset, { scale: number; carve: number; bubble: number; swirl: number }> = {
  liquid: { scale: 7.5, carve: 0.36, bubble: 0.48, swirl: 0.52 },
  ink: { scale: 4.2, carve: 0.55, bubble: 0.25, swirl: 0.78 },
  dissolve: { scale: 18.0, carve: 0.44, bubble: 0.72, swirl: 0.4 },
};

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SIM_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPrev;
  uniform vec2 uMouse;
  uniform vec2 uPrevMouse;
  uniform vec2 uVelocity;
  uniform float uStrokeOn;
  uniform float uRadius;
  uniform float uDecay;
  uniform float uSwirl;
  uniform float uAspect;
  uniform float uTexel;
  uniform float uClear;

  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    if (uClear > 0.5) {
      gl_FragColor = vec4(0.0, 0.5, 0.5, 1.0);
      return;
    }

    vec4 here = texture2D(uPrev, vUv);
    vec2 vel = (here.gb - 0.5) * 2.0;
    vec2 backUv = clamp(vUv - vel * 0.011, 0.002, 0.998);
    vec4 adv = texture2D(uPrev, backUv);
    vec2 advVel = (adv.gb - 0.5) * 2.0 * 0.955;

    float n1 = texture2D(uPrev, clamp(backUv + vec2(uTexel, 0.0), 0.002, 0.998)).r;
    float n2 = texture2D(uPrev, clamp(backUv - vec2(uTexel, 0.0), 0.002, 0.998)).r;
    float n3 = texture2D(uPrev, clamp(backUv + vec2(0.0, uTexel), 0.002, 0.998)).r;
    float n4 = texture2D(uPrev, clamp(backUv - vec2(0.0, uTexel), 0.002, 0.998)).r;
    float mask = mix(adv.r, max(adv.r, max(max(n1, n2), max(n3, n4))), 0.14) * uDecay;

    if (uStrokeOn > 0.5) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
      vec2 b = vec2(uMouse.x * uAspect, uMouse.y);
      float dist = sdSegment(p, a, b);
      float brush = smoothstep(uRadius, uRadius * 0.18, dist);
      if (brush > 0.001) {
        mask = max(mask, brush * 0.96);
        vec2 dir = normalize(uVelocity + vec2(1e-5, 0.0));
        vec2 perp = vec2(-dir.y, dir.x);
        float side = sign(dot(p - a, perp));
        float speed = clamp(length(uVelocity) * 24.0, 0.25, 1.3);
        vec2 injected = mix(dir, perp * side, uSwirl) * speed;
        advVel = mix(advVel, clamp(injected, -1.0, 1.0), brush * 0.65);
      }
    }

    gl_FragColor = vec4(clamp(mask, 0.0, 1.0), advVel * 0.5 + 0.5, 1.0);
  }
`;

const DISPLAY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uFrontTex;
  uniform sampler2D uBackTex;
  uniform sampler2D uMaskTex;
  uniform vec2 uResolution;
  uniform vec2 uTexRes;
  uniform float uTime;
  uniform float uScale;
  uniform float uCarve;
  uniform float uBubble;
  uniform float uTexel;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    float rs = res.x / max(res.y, 1.0);
    float rt = texRes.x / max(texRes.y, 1.0);
    vec2 scale = rs < rt ? vec2(rs / rt, 1.0) : vec2(1.0, rt / rs);
    return (uv - 0.5) * scale + 0.5;
  }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(11.3, 7.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float field = texture2D(uMaskTex, vUv).r;
    float r = texture2D(uMaskTex, vUv + vec2(uTexel, 0.0)).r;
    float l = texture2D(uMaskTex, vUv - vec2(uTexel, 0.0)).r;
    float u = texture2D(uMaskTex, vUv + vec2(0.0, uTexel)).r;
    float d = texture2D(uMaskTex, vUv - vec2(0.0, uTexel)).r;
    vec2 grad = vec2(r - l, u - d);

    float n = fbm(vUv * uScale + vec2(uTime * 0.22, -uTime * 0.18));
    float carveNoise = (n - 0.5) * uCarve;
    float rings = abs(sin(n * 2.6 * 6.2831));
    float hole = smoothstep(0.18, 0.45, rings) * uBubble * (1.0 - smoothstep(0.65, 0.95, field));

    float cut = field + carveNoise - hole * 0.28;
    float reveal = smoothstep(0.18, 0.24, cut);
    float rim = smoothstep(0.14, 0.21, cut) * (1.0 - smoothstep(0.21, 0.32, cut));

    vec2 baseUv = coverUv(vUv, uResolution, uTexRes);
    vec3 frontCol = texture2D(uFrontTex, clamp(baseUv - grad * 0.036, 0.001, 0.999)).rgb;
    vec3 backCol = texture2D(uBackTex, clamp(baseUv + grad * 0.024, 0.001, 0.999)).rgb;

    vec3 col = mix(frontCol, backCol, reveal);
    col += vec3(0.95, 0.98, 1.0) * rim * 0.28;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CAPSULE_ITEMS = [
  {
    id: 'jacket',
    name: 'Paddock Knit Zip Jacket',
    price: '$290',
    tag: 'LIMITED DROP',
    colors: ['#141416', '#e6e4dc'],
    img: '/assets/lando-front.jpg',
  },
  {
    id: 'helmet',
    name: 'LN4 Topographic 1:2 Helmet',
    price: '$185',
    tag: 'CARBON REPLICA',
    colors: ['#facc15', '#141416'],
    img: '/assets/lando-back.jpg',
  },
  {
    id: 'chrono',
    name: 'Telemetry Field Receiver',
    price: '$420',
    tag: 'GARAGE HARDWARE',
    colors: ['#64748b', '#141416'],
    img: '/assets/editorial-object.jpg',
  },
];

const CIRCUITS = [
  { name: 'Silverstone GP', round: 'RD 12', speed: '332 km/h', sector: 'Maggots-Becketts 5.1G' },
  { name: 'Monaco Street', round: 'RD 08', speed: '291 km/h', sector: 'Swimming Pool Chicane' },
  { name: 'Suzuka Figure-8', round: 'RD 04', speed: '341 km/h', sector: '130R Full Throttle' },
];

export default function LiquidCursorReveal() {
  useLenis(true);
  const hostRef = useRef<HTMLDivElement>(null);
  const [preset, setPreset] = useState<EdgePreset>('liquid');
  const [persist, setPersist] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeCircuit, setActiveCircuit] = useState(0);

  const presetRef = useRef(preset);
  const persistRef = useRef(persist);
  presetRef.current = preset;
  persistRef.current = persist;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const texRes = new THREE.Vector2(1024, 768);
    const frontTex = loader.load('/assets/lando-front.jpg', (t) => {
      texRes.set(t.image.width || 1024, t.image.height || 768);
    });
    frontTex.colorSpace = THREE.SRGBColorSpace;
    const backTex = loader.load('/assets/lando-back.jpg');
    backTex.colorSpace = THREE.SRGBColorSpace;

    const SIM_RES = 256;
    const rtOpts: THREE.RenderTargetOptions = {
      type: THREE.UnsignedByteType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    };
    let rtA = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);
    let rtB = new THREE.WebGLRenderTarget(SIM_RES, SIM_RES, rtOpts);
    renderer.setClearColor(new THREE.Color(0, 0.5, 0.5), 1);
    renderer.setRenderTarget(rtA);
    renderer.clear();
    renderer.setRenderTarget(rtB);
    renderer.clear();
    renderer.setRenderTarget(null);

    const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.PlaneGeometry(2, 2);

    const simUniforms = {
      uPrev: { value: rtA.texture },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uStrokeOn: { value: 0 },
      uRadius: { value: 0.14 },
      uDecay: { value: 0.985 },
      uSwirl: { value: 0.52 },
      uAspect: { value: width / height },
      uTexel: { value: 1 / SIM_RES },
      uClear: { value: 0 },
    };
    const simMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: SIM_FRAG,
      uniforms: simUniforms,
    });
    const simScene = new THREE.Scene();
    simScene.add(new THREE.Mesh(quad, simMat));

    const displayUniforms = {
      uFrontTex: { value: frontTex },
      uBackTex: { value: backTex },
      uMaskTex: { value: rtB.texture },
      uResolution: { value: new THREE.Vector2(width, height) },
      uTexRes: { value: texRes },
      uTime: { value: 0 },
      uScale: { value: PRESETS.liquid.scale },
      uCarve: { value: PRESETS.liquid.carve },
      uBubble: { value: PRESETS.liquid.bubble },
      uTexel: { value: 1 / SIM_RES },
    };
    const displayMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: DISPLAY_FRAG,
      uniforms: displayUniforms,
    });
    const displayScene = new THREE.Scene();
    displayScene.add(new THREE.Mesh(quad, displayMat));

    const pointer = new THREE.Vector2(0.5, 0.5);
    const prevPointer = new THREE.Vector2(0.5, 0.5);
    let pointerActive = false;
    let lastMoveTime = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
      if (!pointerActive) {
        prevPointer.set(nx, ny);
        pointerActive = true;
      }
      pointer.set(nx, ny);
      lastMoveTime = performance.now();
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      simUniforms.uAspect.value = w / h;
      displayUniforms.uResolution.value.set(w, h);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);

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
      const cfg = PRESETS[presetRef.current];
      const idleDelay = now - lastMoveTime > 950;
      let strokeOn = 0;

      if (pointerActive && now - lastMoveTime < 150) {
        strokeOn = 1;
      } else if (!pointerActive && idleDelay && !persistRef.current) {
        const ax = 0.5 + Math.sin(t * 1.35) * 0.16;
        const ay = 0.55 + Math.sin(t * 2.7) * 0.13;
        if (lastMoveTime < 0) prevPointer.set(ax, ay);
        pointer.set(ax, ay);
        strokeOn = 1;
      }

      simUniforms.uPrev.value = rtA.texture;
      simUniforms.uMouse.value.copy(pointer);
      simUniforms.uPrevMouse.value.copy(prevPointer);
      simUniforms.uVelocity.value.set(pointer.x - prevPointer.x, pointer.y - prevPointer.y);
      simUniforms.uStrokeOn.value = strokeOn;
      simUniforms.uSwirl.value = cfg.swirl;
      simUniforms.uDecay.value = persistRef.current ? 1.0 : 0.985;

      renderer.setRenderTarget(rtB);
      renderer.render(simScene, ortho);

      displayUniforms.uMaskTex.value = rtB.texture;
      displayUniforms.uTime.value = t;
      displayUniforms.uScale.value = cfg.scale;
      displayUniforms.uCarve.value = cfg.carve;
      displayUniforms.uBubble.value = cfg.bubble;

      renderer.setRenderTarget(null);
      renderer.render(displayScene, ortho);

      prevPointer.copy(pointer);
      const tmp = rtA;
      rtA = rtB;
      rtB = tmp;
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      ro.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      quad.dispose();
      simMat.dispose();
      displayMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      rtA.dispose();
      rtB.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  const handleAddBag = (id: string) => {
    setBagCount((c) => c + 1);
    setAddedId(id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="min-h-screen w-full bg-[#eceae3] text-[#111111]">
      {/* Authentic Motorsport Navbar */}
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-black/10 bg-[#eceae3]/80 px-6 py-3.5 backdrop-blur-md sm:px-12">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#111111] font-mono-code text-xs font-bold text-[#facc15]">
            LN4
          </span>
          <span className="text-sm font-bold tracking-wider uppercase">Apex Motorsport</span>
        </div>

        <nav className="hidden items-center gap-8 text-xs font-medium uppercase tracking-widest text-neutral-700 md:flex">
          <button
            type="button"
            onClick={() => document.getElementById('telemetry')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Telemetry
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('capsule')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Capsule Drop
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('calendar')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-black"
          >
            Calendar
          </button>
        </nav>

        <button
          type="button"
          onClick={() => document.getElementById('capsule')?.scrollIntoView({ behavior: 'smooth' })}
          className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
        >
          <ShoppingBag className="h-3.5 w-3.5 text-[#facc15]" />
          <span>Bag ({bagCount})</span>
        </button>
      </header>

      {/* SECTION 1: Full-Viewport Liquid Reveal Hero */}
      <section className="relative flex h-screen w-full items-end overflow-hidden pt-16">
        <div ref={hostRef} className="absolute inset-0 cursor-crosshair" />

        {/* Subtle Dark Bottom Scrim for Legible Editorial Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-6 pb-10 text-white sm:flex-row sm:items-end sm:px-12">
          <div>
            <p className="font-mono-code text-[11px] uppercase tracking-[0.26em] text-[#facc15]">
              2026 FORMULA EDITION · MOVE CURSOR OVER PORTRAIT
            </p>
            <h1 className="mt-2 text-4xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
              BEYOND THE <br />
              <span className="font-serif-editorial italic font-normal text-[#facc15]">
                visor line
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-white/20 bg-black/55 p-1 backdrop-blur-md">
              {(['liquid', 'ink', 'dissolve'] as EdgePreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={`rounded-full px-3 py-1 font-mono-code text-[11px] capitalize transition ${
                    preset === p ? 'bg-[#facc15] font-semibold text-black' : 'text-neutral-200'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPersist((v) => !v)}
                className={`rounded-full px-3 py-1 font-mono-code text-[11px] transition ${
                  persist ? 'bg-white font-semibold text-black' : 'text-neutral-300'
                }`}
              >
                {persist ? 'Locked' : 'Live Heal'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => document.getElementById('telemetry')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
              aria-label="Scroll down"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Season Telemetry & Helmet Engineering */}
      <section id="telemetry" className="bg-[#0b0c10] py-24 text-white px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-12 md:flex-row md:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.24em] text-[#facc15]">
                01 // TELEMETRY &amp; AERO
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                Built for 348 km/h precision.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-neutral-400">
              Every detail from our 2026 carbon weave shell to the paddock knitwear capsule is engineered under wind-tunnel load and real-time track telemetry.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['348 km/h', 'Peak Trap Speed', 'Monza qualifying setup'],
              ['4.8 G', 'Lateral Cornering', 'Silverstone Copse entry'],
              ['980 g', 'Carbon Shell Mass', 'FIA 8860-2018 ABP spec'],
              ['0.18 s', 'Lights-Out Reaction', 'Season average launch'],
            ].map(([val, title, sub]) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <div className="text-3xl font-bold tracking-tight text-[#facc15] sm:text-4xl">
                  {val}
                </div>
                <div className="mt-3 text-sm font-semibold text-white">{title}</div>
                <div className="mt-1 font-mono-code text-[11px] text-neutral-400">{sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: Capsule Collection Storefront */}
      <section id="capsule" className="bg-[#f4f2ec] py-24 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
                02 // PADDOCK STOREFRONT
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
                2026 Trackside Capsule
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs text-neutral-600">
              <Sparkles className="h-3.5 w-3.5" /> Worldwide Dispatch
            </span>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {CAPSULE_ITEMS.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-neutral-900">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-black/80 px-3 py-1 font-mono-code text-[10px] font-semibold tracking-wider text-[#facc15]">
                    {item.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold tracking-tight">{item.name}</h3>
                      <span className="font-mono-code text-base font-bold">{item.price}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      {item.colors.map((c) => (
                        <span
                          key={c}
                          className="h-4 w-4 rounded-full border border-black/20"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddBag(item.id)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] py-3 text-xs font-semibold text-white transition hover:bg-neutral-800"
                  >
                    {addedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#facc15]" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <span>Add to Bag — {item.price}</span>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Circuit Telemetry Switcher + Footer */}
      <section id="calendar" className="border-t border-black/10 bg-[#eceae3] py-20 px-6 sm:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono-code text-xs uppercase tracking-[0.22em] text-neutral-500">
                03 // CIRCUIT BENCHMARKS
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Key Sectors &amp; Aero Load
              </h2>
              <div className="mt-6 flex flex-wrap gap-2">
                {CIRCUITS.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setActiveCircuit(idx)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      activeCircuit === idx
                        ? 'bg-[#111111] text-[#facc15]'
                        : 'border border-black/15 bg-white text-neutral-700 hover:border-black'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-black/10 bg-white p-8 lg:col-span-7">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs uppercase tracking-widest text-neutral-500">
                  {CIRCUITS[activeCircuit].round} TELEMETRY
                </span>
                <ArrowUpRight className="h-4 w-4 text-neutral-400" />
              </div>
              <div className="mt-4 text-3xl font-bold tracking-tight">
                {CIRCUITS[activeCircuit].name}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-6 border-t border-black/10 pt-6">
                <div>
                  <div className="font-mono-code text-[11px] text-neutral-500">TOP SPEED</div>
                  <div className="mt-1 text-2xl font-bold">{CIRCUITS[activeCircuit].speed}</div>
                </div>
                <div>
                  <div className="font-mono-code text-[11px] text-neutral-500">SIGNATURE SECTOR</div>
                  <div className="mt-1 text-base font-semibold">
                    {CIRCUITS[activeCircuit].sector}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-black/15 pt-8 text-xs text-neutral-600 sm:flex-row sm:items-center">
            <span className="font-semibold text-[#111111]">LN4 APEX MOTORSPORT © 2026</span>
            <span>Silverstone · Monaco · Suzuka · Template #01 in WebMagazine</span>
          </footer>
        </div>
      </section>
    </div>
  );
}
