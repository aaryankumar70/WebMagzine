import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type EdgePreset = 'liquid' | 'ink' | 'dissolve' | 'shatter' | 'clean';
type BrushMode = 'trail' | 'persist' | 'spotlight';

interface PresetConfig {
  scale: number;
  carve: number;
  bubble: number;
  bubbleScale: number;
  swirl: number;
  refract: number;
}

const PRESETS: Record<EdgePreset, PresetConfig> = {
  liquid: { scale: 7.5, carve: 0.36, bubble: 0.48, bubbleScale: 2.6, swirl: 0.52, refract: 0.012 },
  ink: { scale: 4.2, carve: 0.55, bubble: 0.25, bubbleScale: 1.8, swirl: 0.78, refract: 0.02 },
  dissolve: { scale: 18.0, carve: 0.44, bubble: 0.72, bubbleScale: 3.8, swirl: 0.4, refract: 0.008 },
  shatter: { scale: 11.5, carve: 0.65, bubble: 0.35, bubbleScale: 2.2, swirl: 0.25, refract: 0.014 },
  clean: { scale: 1.0, carve: 0.0, bubble: 0.0, bubbleScale: 1.0, swirl: 0.1, refract: 0.0 },
};

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Velocity-field advection solver encoded in RGBA8 (R = mask, GB = velocity centered at 0.5)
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
  uniform float uSpotlight;

  float sdSegment(vec2 p, vec2 a, vec2 b, out float along) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = max(dot(ba, ba), 1e-6);
    along = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    return length(pa - ba * along);
  }

  void main() {
    if (uClear > 0.5) {
      gl_FragColor = vec4(0.0, 0.5, 0.5, 1.0);
      return;
    }

    if (uSpotlight > 0.5) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 m = vec2(uMouse.x * uAspect, uMouse.y);
      float d = distance(p, m);
      float spot = smoothstep(uRadius * 1.15, uRadius * 0.2, d) * uStrokeOn;
      gl_FragColor = vec4(spot, 0.5, 0.5, 1.0);
      return;
    }

    vec4 here = texture2D(uPrev, vUv);
    vec2 vel = (here.gb - 0.5) * 2.0;

    // Advect mask & momentum forward along stored velocity field
    vec2 backUv = clamp(vUv - vel * 0.011, 0.002, 0.998);
    vec4 adv = texture2D(uPrev, backUv);
    vec2 advVel = (adv.gb - 0.5) * 2.0 * 0.955;

    // Gentle neighbor spread for wet organic creeping
    float n1 = texture2D(uPrev, clamp(backUv + vec2(uTexel, 0.0), 0.002, 0.998)).r;
    float n2 = texture2D(uPrev, clamp(backUv - vec2(uTexel, 0.0), 0.002, 0.998)).r;
    float n3 = texture2D(uPrev, clamp(backUv + vec2(0.0, uTexel), 0.002, 0.998)).r;
    float n4 = texture2D(uPrev, clamp(backUv - vec2(0.0, uTexel), 0.002, 0.998)).r;
    float neighborMax = max(max(n1, n2), max(n3, n4));

    float mask = mix(adv.r, max(adv.r, neighborMax), 0.14) * uDecay;

    if (uStrokeOn > 0.5) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
      vec2 b = vec2(uMouse.x * uAspect, uMouse.y);
      float tSeg = 0.0;
      float dist = sdSegment(p, a, b, tSeg);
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
  uniform float uBubbleScale;
  uniform float uRefract;
  uniform float uTexel;

  vec2 coverUv(vec2 uv, vec2 res, vec2 texRes) {
    float rs = res.x / max(res.y, 1.0);
    float rt = texRes.x / max(texRes.y, 1.0);
    vec2 scale = rs < rt ? vec2(rs / rt, 1.0) : vec2(1.0, rt / rs);
    return (uv - 0.5) * scale + 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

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
    vec4 sim = texture2D(uMaskTex, vUv);
    float field = sim.r;

    // Gradient for liquid edge meniscus refraction
    float r = texture2D(uMaskTex, vUv + vec2(uTexel, 0.0)).r;
    float l = texture2D(uMaskTex, vUv - vec2(uTexel, 0.0)).r;
    float u = texture2D(uMaskTex, vUv + vec2(0.0, uTexel)).r;
    float d = texture2D(uMaskTex, vUv - vec2(0.0, uTexel)).r;
    vec2 grad = vec2(r - l, u - d);

    float n = fbm(vUv * uScale + vec2(uTime * 0.22, -uTime * 0.18));
    float carveNoise = (n - 0.5) * uCarve;

    // Banded vortex-core island cutouts inside uncovered zone
    float rings = abs(sin(n * uBubbleScale * 6.2831));
    float hole = smoothstep(0.18, 0.45, rings) * uBubble * (1.0 - smoothstep(0.65, 0.95, field));

    float cut = field + carveNoise - hole * 0.28;
    float reveal = smoothstep(0.18, 0.24, cut);
    float rim = smoothstep(0.14, 0.21, cut) * (1.0 - smoothstep(0.21, 0.32, cut));

    vec2 baseUv = coverUv(vUv, uResolution, uTexRes);
    vec2 frontUv = clamp(baseUv - grad * uRefract * 3.0, 0.001, 0.999);
    vec2 backUv = clamp(baseUv + grad * uRefract * 2.2, 0.001, 0.999);

    vec3 frontCol = texture2D(uFrontTex, frontUv).rgb;
    vec3 backCol = texture2D(uBackTex, backUv).rgb;

    vec3 col = mix(frontCol, backCol, reveal);
    col += vec3(0.95, 0.98, 1.0) * rim * 0.28;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function LiquidCursorReveal() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [edgePreset, setEdgePreset] = useState<EdgePreset>('liquid');
  const [brushMode, setBrushMode] = useState<BrushMode>('trail');
  const [uncoveredPct, setUncoveredPct] = useState(0);

  const presetRef = useRef<EdgePreset>(edgePreset);
  const modeRef = useRef<BrushMode>(brushMode);
  const clearFlagRef = useRef(false);

  presetRef.current = edgePreset;
  modeRef.current = brushMode;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 980;
    const height = container.clientHeight || 608;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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

    // UnsignedByteType ping-pong targets work reliably on all GPUs + SwiftShader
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

    // Initialize both targets with zero mask & neutral velocity (0.5, 0.5)
    renderer.setClearColor(new THREE.Color(0, 0.5, 0.5), 1);
    renderer.setRenderTarget(rtA);
    renderer.clear();
    renderer.setRenderTarget(rtB);
    renderer.clear();
    renderer.setRenderTarget(null);

    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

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
      uSpotlight: { value: 0 },
    };

    const simMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: SIM_FRAG,
      uniforms: simUniforms,
    });
    const simScene = new THREE.Scene();
    simScene.add(new THREE.Mesh(quadGeo, simMat));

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
      uBubbleScale: { value: PRESETS.liquid.bubbleScale },
      uRefract: { value: PRESETS.liquid.refract },
      uTexel: { value: 1 / SIM_RES },
    };

    const displayMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: DISPLAY_FRAG,
      uniforms: displayUniforms,
    });
    const displayScene = new THREE.Scene();
    displayScene.add(new THREE.Mesh(quadGeo, displayMat));

    const pointer = new THREE.Vector2(0.5, 0.5);
    const prevPointer = new THREE.Vector2(0.5, 0.5);
    let pointerActive = false;
    let lastMoveTime = -9999;
    let pointerCoverage = 0;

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
      const w = container.clientWidth || 980;
      const h = container.clientHeight || 608;
      renderer.setSize(w, h);
      simUniforms.uAspect.value = w / h;
      displayUniforms.uResolution.value.set(w, h);
    };

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;
    let hudTimer = 0;

    const tick = (now: number) => {
      const t = now * 0.001;
      const cfg = PRESETS[presetRef.current];
      const mode = modeRef.current;

      // Autopilot figure-8 sweep whenever untouched & not in persist mode
      const idleDelay = now - lastMoveTime > 950;
      let strokeOn = 0;

      if (pointerActive && (mode === 'spotlight' || now - lastMoveTime < 140)) {
        strokeOn = 1;
      } else if (!pointerActive && idleDelay && mode !== 'persist') {
        const ax = 0.5 + Math.sin(t * 1.45) * 0.18;
        const ay = 0.52 + Math.sin(t * 2.9) * 0.14;
        if (lastMoveTime < 0) prevPointer.set(ax, ay);
        pointer.set(ax, ay);
        strokeOn = 1;
      }

      const vx = pointer.x - prevPointer.x;
      const vy = pointer.y - prevPointer.y;

      simUniforms.uPrev.value = rtA.texture;
      simUniforms.uMouse.value.copy(pointer);
      simUniforms.uPrevMouse.value.copy(prevPointer);
      simUniforms.uVelocity.value.set(vx, vy);
      simUniforms.uStrokeOn.value = strokeOn;
      simUniforms.uSwirl.value = cfg.swirl;
      simUniforms.uDecay.value = mode === 'persist' ? 1.0 : 0.985;
      simUniforms.uSpotlight.value = mode === 'spotlight' ? 1 : 0;
      simUniforms.uClear.value = clearFlagRef.current ? 1 : 0;

      if (clearFlagRef.current) {
        pointerCoverage = 0;
        setUncoveredPct(0);
        clearFlagRef.current = false;
      }

      if (strokeOn > 0.5) {
        const stepDist = Math.hypot(vx, vy);
        pointerCoverage =
          mode === 'spotlight'
            ? 14
            : mode === 'persist'
              ? Math.min(100, pointerCoverage + 1.8 + stepDist * 65)
              : Math.min(68, Math.max(12, pointerCoverage * 0.97 + 1.6 + stepDist * 50));
      } else {
        pointerCoverage = mode === 'persist' ? pointerCoverage : pointerCoverage * 0.97;
      }

      if (now - hudTimer > 120) {
        hudTimer = now;
        setUncoveredPct(Math.round(pointerCoverage));
      }

      renderer.setRenderTarget(rtB);
      renderer.render(simScene, orthoCamera);

      displayUniforms.uMaskTex.value = rtB.texture;
      displayUniforms.uTime.value = t;
      displayUniforms.uScale.value = cfg.scale;
      displayUniforms.uCarve.value = cfg.carve;
      displayUniforms.uBubble.value = cfg.bubble;
      displayUniforms.uBubbleScale.value = cfg.bubbleScale;
      displayUniforms.uRefract.value = cfg.refract;

      renderer.setRenderTarget(null);
      renderer.render(displayScene, orthoCamera);

      prevPointer.copy(pointer);
      const tmp = rtA;
      rtA = rtB;
      rtB = tmp;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      quadGeo.dispose();
      simMat.dispose();
      displayMat.dispose();
      frontTex.dispose();
      backTex.dispose();
      rtA.dispose();
      rtB.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#eceae3] text-[#111111]">
      {/* Studio Backdrop Framing */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 mx-auto flex max-w-6xl items-center justify-between px-6 sm:px-10">
        <div>
          <p className="font-mono-code text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-500">
            LANDO NORRIS // VELOCITY FLUID SOLVER
          </p>
          <h1 className="mt-0.5 text-lg font-semibold tracking-tight sm:text-xl">
            Wet-Edge Vortex Mask Reveal
          </h1>
        </div>
        <div className="hidden items-center gap-3 font-mono-code text-[11px] text-neutral-500 sm:flex">
          <span>REVEALED: {uncoveredPct}%</span>
        </div>
      </div>

      {/* Main Aligned Dual-Plate WebGL Stage */}
      <div className="relative flex h-full w-full items-center justify-center p-4 pt-24 pb-20 sm:p-10 sm:pt-24 sm:pb-24">
        <div
          ref={hostRef}
          className="relative aspect-[4/3] max-h-full w-full max-w-[980px] cursor-crosshair overflow-hidden rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.14)] ring-1 ring-black/10"
        />
      </div>

      {/* Controls Bar */}
      <div className="fixed bottom-16 right-6 z-30 flex flex-wrap items-center gap-2 rounded-2xl border border-black/12 bg-white/90 p-1.5 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-0.5 rounded-xl bg-black/[0.04] p-0.5">
          {(Object.keys(PRESETS) as EdgePreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setEdgePreset(p)}
              className={`rounded-lg px-2.5 py-1 font-mono-code text-[11px] capitalize transition ${
                edgePreset === p
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-0.5 rounded-xl bg-black/[0.04] p-0.5">
          {(['trail', 'persist', 'spotlight'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setBrushMode(m)}
              className={`rounded-lg px-2.5 py-1 font-mono-code text-[11px] capitalize transition ${
                brushMode === m
                  ? 'bg-amber-400 font-semibold text-black'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            clearFlagRef.current = true;
          }}
          className="rounded-xl px-2.5 py-1 font-mono-code text-[11px] text-neutral-700 transition hover:bg-black/10"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
