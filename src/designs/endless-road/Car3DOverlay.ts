import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { TrafficFleet } from './TrafficVehicles';

export interface Car3DState {
  travel: number;
  speed: number;
  steerNorm: number;
  pitchMix: number;
  orbitMode: boolean;
  orbitYaw: number;
  orbitPitch: number;
  isStopped: boolean;
  dt: number;
  now: number;
}

export interface CarProjection {
  loaded: boolean;
  screenX: number;
  baseY: number;
  widthPx: number;
  wheelLX: number;
  wheelRX: number;
  tailY: number;
  showRoadReflections: boolean;
}

function createSunsetEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1b120e);

  const addPanel = (
    w: number,
    h: number,
    color: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Golden sunset horizon band straight ahead (-Z)
  addPanel(26, 4.5, 0xe8b272, [0, 2.2, -16]);
  addPanel(20, 6.5, 0xa85b35, [0, 5.8, -16]);
  // Soft dusk zenith overhead highlight bands for silky obsidian roof & rear decklid contours
  addPanel(14, 18, 0xb88b62, [0, 12, -2], [0, 0, -2]);
  addPanel(3.2, 24, 0xdfb98e, [-4.2, 9.5, 0], [0, 0, 0]);
  addPanel(3.2, 24, 0xdfb98e, [4.2, 9.5, 0], [0, 0, 0]);
  // Flanking bronze boulevard lamp reflection strips
  addPanel(28, 2.8, 0xc8955e, [-14, 3.6, 0]);
  addPanel(28, 2.8, 0xc8955e, [14, 3.6, 0]);
  // Rear fill card behind camera so obsidian rear bumper curves sculpt cleanly without glare
  addPanel(20, 5.0, 0x8f6b53, [0, 3.2, 15]);
  addPanel(7, 2.0, 0xd4aa7c, [6, 5.0, 12]);
  // Warm dark basalt ground bounce
  addPanel(40, 40, 0x160e0b, [0, -3.5, 0]);

  const rt = pmrem.fromScene(envScene, 0.045);
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (obj.material instanceof THREE.Material) obj.material.dispose();
    }
  });
  pmrem.dispose();
  return rt.texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 256, 20, 128, 256, 230);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.62)');
  grad.addColorStop(0.84, 'rgba(0, 0, 0, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export class Car3DOverlay {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envTex: THREE.Texture;
  private shadowTex: THREE.CanvasTexture;
  private carGroup = new THREE.Group();
  private carModel: THREE.Object3D | null = null;
  private wheels: THREE.Object3D[] = [];
  private taillightMats: THREE.MeshStandardMaterial[] = [];
  private shadowMesh: THREE.Mesh;
  private traffic: TrafficFleet;
  private dracoLoader: DRACOLoader;
  private loaded = false;
  private disposed = false;

  private width = 1280;
  private height = 720;
  private prevTravel = 0;
  private smoothCamY = 2.05;
  private smoothCamZ = 14.8;
  private smoothLookY = 1.6;
  private smoothLookZ = 0;
  private smoothCamX = 0;
  private smoothLookX = 0;
  private wheelAngle = 0;
  private smoothOrbitYaw = 0.58;
  private smoothOrbitPitch = 0.24;

  // Cached screen-space bounding box of the 3D car (replaces expensive CPU triangle raycasting on pointermove)
  private carBox = { minX: 0, maxX: 0, minY: 0, maxY: 0 };

  // Scratch vectors reused every frame (zero GC churn)
  private projCenter = new THREE.Vector3();
  private projLeft = new THREE.Vector3();
  private projRight = new THREE.Vector3();
  private projTail = new THREE.Vector3();
  private projTop = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, onReady?: () => void) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    // Cap DPR at 1.25 to keep fragment shading crisp yet silky 60fps across all displays
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    // Distant sunset horizon fog dissolves far-off highway traffic smoothly into dusk sky (zero fog on hero car)
    this.scene.fog = new THREE.Fog(0x9a6042, 42, 108);
    this.envTex = createSunsetEnvMap(this.renderer);
    this.scene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 140);
    this.camera.position.set(0, 2.05, 14.8);

    // Lightweight golden-hour directional rig (no dynamic per-fragment PointLights for smooth 60fps)
    const hemi = new THREE.HemisphereLight(0xdfa370, 0x1a100c, 0.92);
    this.scene.add(hemi);

    const sunKey = new THREE.DirectionalLight(0xffcb8c, 2.75);
    sunKey.position.set(0, 4.0, -14);
    this.scene.add(sunKey);

    const rearFill = new THREE.DirectionalLight(0xeac8a4, 1.65);
    rearFill.position.set(4.5, 5.2, 8.8);
    this.scene.add(rearFill);

    const flankRim = new THREE.DirectionalLight(0xd2946a, 1.45);
    flankRim.position.set(-6.5, 3.0, 4.5);
    this.scene.add(flankRim);

    // Soft underbody 3D ground shadow plane rotated with chassis footprint
    this.shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.72, 5.45);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.96,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.y = 0.008;
    this.carGroup.add(this.shadowMesh);

    this.scene.add(this.carGroup);

    // Multi-type highway traffic vehicles cruising along fixed outer parallel lanes
    this.traffic = new TrafficFleet();
    this.scene.add(this.traffic.group);

    // Luxury Via Solis 17 Materials (obsidian-espresso clearcoat, dark carbon trim, champagne alloy, deep ruby LEDs)
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x2c1e17,
      metalness: 0.9,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.94,
      envMapIntensity: 1.45,
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x161210,
      metalness: 0.72,
      roughness: 0.08,
      transparent: true,
      opacity: 0.58,
      envMapIntensity: 1.5,
    });

    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xc9a36f,
      metalness: 0.94,
      roughness: 0.24,
      envMapIntensity: 1.45,
    });

    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xd4aa6f,
      metalness: 0.88,
      roughness: 0.28,
      envMapIntensity: 1.35,
    });

    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x12100e,
      roughness: 0.88,
      metalness: 0.05,
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x161210,
      roughness: 0.42,
      metalness: 0.45,
      envMapIntensity: 0.95,
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x311911,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.5,
    });

    const tailLedMat = new THREE.MeshStandardMaterial({
      color: 0xb80804,
      emissive: new THREE.Color(0xe60c06),
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.08,
      envMapIntensity: 0.35,
      transparent: true,
      opacity: 0.96,
    });
    this.taillightMats.push(tailLedMat);

    const headLedMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: new THREE.Color(0xffdca4),
      emissiveIntensity: 1.35,
      roughness: 0.14,
      metalness: 0.15,
      transparent: true,
      opacity: 0.9,
    });

    const brakeDiscMat = new THREE.MeshStandardMaterial({
      color: 0x766c64,
      metalness: 0.9,
      roughness: 0.34,
    });

    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('/draco/gltf/');

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(this.dracoLoader);

    gltfLoader.load(
      '/assets/ferrari.glb',
      (gltf) => {
        if (this.disposed) return;
        const root = gltf.scene.children[0] ?? gltf.scene;

        const body = root.getObjectByName('body') as THREE.Mesh | undefined;
        if (body) body.material = bodyMat;

        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const n = obj.name.toLowerCase();
          if (n === 'body') {
            obj.material = bodyMat;
          } else if (n === 'glass') {
            obj.material = glassMat;
          } else if (n === 'lights_red' || n === 'brakes' || n === 'leds' || n === 'steering_red_lights') {
            obj.material = tailLedMat;
          } else if (n === 'lights') {
            obj.material = headLedMat;
          } else if (n.startsWith('rim_') || n === 'metal' || n === 'chrome' || n === 'wheel' || n === 'steering_metal') {
            obj.material = alloyMat;
          } else if (n === 'yellow_trim' || n === 'centre' || n === 'steering_centre') {
            obj.material = goldAccentMat;
          } else if (n === 'tire') {
            obj.material = tireMat;
          } else if (n === 'brake') {
            obj.material = brakeDiscMat;
          } else if (n.includes('leather')) {
            obj.material = leatherMat;
          } else if (
            n.includes('carbon') ||
            n === 'grills' ||
            n === 'plastic_gray' ||
            n === 'wipers' ||
            n === 'blue' ||
            n === 'trim' ||
            n === 'steering_trim' ||
            n === 'interior_light' ||
            n === 'interior_dark' ||
            n === 'carpet'
          ) {
            obj.material = carbonMat;
          }
        });

        this.wheels = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']
          .map((name) => root.getObjectByName(name))
          .filter((w): w is THREE.Object3D => Boolean(w));

        this.carModel = root;
        this.carGroup.add(root);
        this.loaded = true;
        onReady?.();
      },
      undefined,
      () => {
        // Keep silent fail-safe if WebGL model load is aborted during unmount
      }
    );
  }

  public resize(w: number, h: number) {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height, false);
  }

  public hitTestCar(clientX: number, clientY: number): boolean {
    if (!this.loaded) return false;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    return (
      lx >= this.carBox.minX &&
      lx <= this.carBox.maxX &&
      ly >= this.carBox.minY &&
      ly <= this.carBox.maxY
    );
  }

  public update(state: Car3DState): CarProjection {
    const { travel, speed, pitchMix, orbitMode, orbitYaw, orbitPitch, isStopped, dt, now } = state;

    const deltaTravel = travel - this.prevTravel;
    this.prevTravel = travel;
    this.wheelAngle -= deltaTravel * 0.0115;

    for (const w of this.wheels) {
      w.rotation.x = this.wheelAngle;
    }

    const speedMag = Math.min(1, Math.abs(speed) / 260);
    const isBraking = isStopped || speed < -40;
    const brakeIntensity = isStopped ? 0.9 : isBraking ? Math.min(1, Math.abs(speed) / 360) : 0;

    // Advance outer-lane highway traffic along fixed parallel tracks (hidden during 360° orbit inspection)
    this.traffic.update(dt, speed, !orbitMode);

    // Locked dead-straight in the center lane (zero left/right drift, yaw, or roll)
    const bounce = orbitMode ? 0 : Math.sin(now * 0.022) * 0.01 * speedMag;
    const pitch = orbitMode ? 0 : THREE.MathUtils.clamp(speed * 0.000038, -0.014, 0.012);
    this.carGroup.position.set(0, bounce, 0);
    this.carGroup.rotation.set(pitch, 0, 0);

    // Rich ruby-crimson taillight LED glow (holds bright brake lights cleanly when tapped to stop)
    const ledGlow = 1.45 + brakeIntensity * 2.55;
    for (const m of this.taillightMats) {
      m.emissiveIntensity = ledGlow;
    }

    // Scale-matched road chase framing: camera pitch locks to exact 2D horizon (45% Street Eye / 37% High Cam)
    const aspect = this.width / Math.max(1, this.height);
    const zoomAdjust = aspect < 1.25 ? 1.15 : 1.0;

    let tCamX: number;
    let tCamY: number;
    let tCamZ: number;
    let tLookX: number;
    let tLookY: number;
    let tLookZ: number;

    if (orbitMode) {
      this.smoothOrbitYaw += (orbitYaw - this.smoothOrbitYaw) * Math.min(1, dt * 8.5);
      this.smoothOrbitPitch += (orbitPitch - this.smoothOrbitPitch) * Math.min(1, dt * 8.5);
      const radius = 8.4 * zoomAdjust;
      const cp = Math.cos(this.smoothOrbitPitch);
      tCamX = Math.sin(this.smoothOrbitYaw) * cp * radius;
      tCamY = Math.max(0.65, Math.sin(this.smoothOrbitPitch) * radius + 0.62);
      tCamZ = Math.cos(this.smoothOrbitYaw) * cp * radius;
      tLookX = 0;
      tLookY = 0.88;
      tLookZ = 0;
    } else {
      tCamX = 0;
      tCamY = THREE.MathUtils.lerp(2.05, 3.25, pitchMix);
      tCamZ = THREE.MathUtils.lerp(14.8, 14.0, pitchMix) * zoomAdjust;
      tLookX = 0;
      tLookY = THREE.MathUtils.lerp(1.6, 2.14, pitchMix);
      tLookZ = 0;
    }

    const camLerp = Math.min(1, dt * 6.5);
    this.smoothCamX += (tCamX - this.smoothCamX) * camLerp;
    this.smoothCamY += (tCamY - this.smoothCamY) * camLerp;
    this.smoothCamZ += (tCamZ - this.smoothCamZ) * camLerp;
    this.smoothLookX += (tLookX - this.smoothLookX) * camLerp;
    this.smoothLookY += (tLookY - this.smoothLookY) * camLerp;
    this.smoothLookZ += (tLookZ - this.smoothLookZ) * camLerp;

    this.camera.position.set(this.smoothCamX, this.smoothCamY, this.smoothCamZ);
    this.camera.lookAt(this.smoothLookX, this.smoothLookY, this.smoothLookZ);

    this.renderer.render(this.scene, this.camera);

    // Project exact rear-tire ground coordinates for locked wet-asphalt reflections & tap hit-box
    this.carGroup.updateMatrixWorld(true);
    this.projCenter.set(0, 0, 1.35).applyMatrix4(this.carGroup.matrixWorld).project(this.camera);
    this.projLeft.set(-0.96, 0, 1.35).applyMatrix4(this.carGroup.matrixWorld).project(this.camera);
    this.projRight.set(0.96, 0, 1.35).applyMatrix4(this.carGroup.matrixWorld).project(this.camera);
    this.projTail.set(0, 0.72, 2.25).applyMatrix4(this.carGroup.matrixWorld).project(this.camera);
    this.projTop.set(0, 1.32, 0).applyMatrix4(this.carGroup.matrixWorld).project(this.camera);

    const toScreenX = (x: number) => (x * 0.5 + 0.5) * this.width;
    const toScreenY = (y: number) => (-y * 0.5 + 0.5) * this.height;

    const screenX = toScreenX(this.projCenter.x);
    const baseY = toScreenY(this.projCenter.y);
    const wheelLX = toScreenX(this.projLeft.x);
    const wheelRX = toScreenX(this.projRight.x);
    const tailY = toScreenY(this.projTail.y);
    const topY = toScreenY(this.projTop.y);

    this.carBox.minX = Math.min(wheelLX, wheelRX) - 16;
    this.carBox.maxX = Math.max(wheelLX, wheelRX) + 16;
    this.carBox.minY = Math.min(topY, baseY) - 18;
    this.carBox.maxY = Math.max(topY, baseY) + 18;

    return {
      loaded: this.loaded,
      screenX,
      baseY,
      widthPx: Math.max(96, Math.abs(wheelRX - wheelLX) * 1.04),
      wheelLX,
      wheelRX,
      tailY,
      showRoadReflections: !orbitMode && this.loaded,
    };
  }

  public dispose() {
    this.disposed = true;
    this.traffic.dispose();
    this.dracoLoader.dispose();
    this.envTex.dispose();
    this.shadowTex.dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) m.dispose();
      }
    });
    this.renderer.dispose();
    void this.canvas;
    void this.carModel;
    void this.shadowMesh;
  }
}
