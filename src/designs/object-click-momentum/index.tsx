import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface PhysicsCross {
  group: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  radius: number;
  colorIdx: number;
}

const PALETTE = [0x141416, 0x84cc16, 0xef4444, 0x7c3aed, 0xfacc15, 0xf4f4f5];

function createCrossGeometryGroup(color: number): {
  group: THREE.Group;
  materials: THREE.MeshPhysicalMaterial[];
} {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.26,
    metalness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.15,
  });

  const barGeo = new THREE.CapsuleGeometry(0.27, 0.9, 12, 24);
  const armX = new THREE.Mesh(barGeo, mat);
  armX.rotation.z = Math.PI / 2;
  armX.castShadow = true;
  armX.receiveShadow = true;

  const armY = new THREE.Mesh(barGeo, mat);
  armY.castShadow = true;
  armY.receiveShadow = true;

  const armZ = new THREE.Mesh(barGeo, mat);
  armZ.rotation.x = Math.PI / 2;
  armZ.castShadow = true;
  armZ.receiveShadow = true;

  group.add(armX, armY, armZ);
  return { group, materials: [mat] };
}

export default function ObjectClickMomentum() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [clicks, setClicks] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6e6e3);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 12.6);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio HDR environment via RoomEnvironment for realistic clearcoat reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 9, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.9);
    rimLight.position.set(-7, -4, 5);
    scene.add(rimLight);

    const items: PhysicsCross[] = [];
    const total = 16;

    for (let i = 0; i < total; i++) {
      const colorIdx = i % PALETTE.length;
      const { group, materials } = createCrossGeometryGroup(PALETTE[colorIdx]);
      const angle = (i / total) * Math.PI * 2;
      const spread = 1.4 + (i % 3) * 0.85;
      const pos = new THREE.Vector3(
        Math.cos(angle) * spread,
        Math.sin(angle * 1.4) * (spread * 0.62) - 0.15,
        ((i % 4) - 1.5) * 0.68,
      );
      group.position.copy(pos);
      group.rotation.set(i * 0.4, i * 0.7, i * 0.2);
      group.userData = { index: i };
      scene.add(group);

      items.push({
        group,
        materials,
        pos,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.01,
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.014,
          (Math.random() - 0.5) * 0.014,
          (Math.random() - 0.5) * 0.014,
        ),
        radius: 0.9,
        colorIdx,
      });
    }

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);
    const pointerWorld = new THREE.Vector3(99, 99, 0);
    const prevPointerWorld = new THREE.Vector3(99, 99, 0);
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let pointerActive = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
        if (!pointerActive) {
          prevPointerWorld.copy(hitPt);
          pointerActive = true;
        }
        pointerWorld.copy(hitPt);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const meshes = items.flatMap((item) => item.group.children);
      const hits = raycaster.intersectObjects(meshes, false);

      if (hits.length > 0) {
        const parent = hits[0].object.parent;
        const hitItem = items.find((it) => it.group === parent);
        if (hitItem) {
          hitItem.colorIdx = (hitItem.colorIdx + 1) % PALETTE.length;
          hitItem.materials[0].color.setHex(PALETTE[hitItem.colorIdx]);

          hitItem.vel.z += 0.16;
          hitItem.vel.x += (Math.random() - 0.5) * 0.25;
          hitItem.vel.y += 0.14;
          hitItem.rotVel.set(
            (Math.random() - 0.5) * 0.22,
            (Math.random() - 0.5) * 0.22,
            (Math.random() - 0.5) * 0.22,
          );

          for (const other of items) {
            if (other === hitItem) continue;
            const delta = other.pos.clone().sub(hitItem.pos);
            const dist = Math.max(delta.length(), 0.2);
            if (dist < 3.8) {
              other.vel.addScaledVector(delta.normalize(), (3.8 - dist) * 0.045);
            }
          }
          setClicks((c) => c + 1);
        }
      } else {
        for (const it of items) {
          const delta = it.pos.clone().sub(pointerWorld);
          const dist = Math.max(delta.length(), 0.3);
          if (dist < 4.5) {
            it.vel.addScaledVector(delta.normalize(), (4.5 - dist) * 0.04);
          }
        }
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 16.5 : 12.6;
      camera.lookAt(0, 0.35, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();
    const dom = renderer.domElement;
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    const deltaVec = new THREE.Vector3();
    const pointerVel = new THREE.Vector3();
    const centerAttractor = new THREE.Vector3(0, -0.15, 0);
    let rafId = 0;

    const tick = () => {
      pointerVel.copy(pointerWorld).sub(prevPointerWorld);
      prevPointerWorld.copy(pointerWorld);

      for (const it of items) {
        deltaVec.copy(it.pos).sub(centerAttractor);
        it.vel.addScaledVector(deltaVec, -0.004);

        if (pointerActive) {
          deltaVec.copy(it.pos).sub(pointerWorld);
          const dist = deltaVec.length();
          const hitDist = 2.0;
          if (dist < hitDist && dist > 0.001) {
            const push = (hitDist - dist) * 0.025;
            deltaVec.normalize();
            it.vel.addScaledVector(deltaVec, push);
            it.vel.addScaledVector(pointerVel, 0.14);
            it.rotVel.x += pointerVel.y * 0.08;
            it.rotVel.y -= pointerVel.x * 0.08;
          }
        }
      }

      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i];
          const b = items[j];
          deltaVec.copy(b.pos).sub(a.pos);
          const dist = deltaVec.length();
          const minDist = a.radius + b.radius;
          if (dist < minDist && dist > 0.0001) {
            const overlap = (minDist - dist) * 0.5;
            deltaVec.normalize();
            a.pos.addScaledVector(deltaVec, -overlap);
            b.pos.addScaledVector(deltaVec, overlap);

            const relVel = b.vel.clone().sub(a.vel).dot(deltaVec);
            if (relVel < 0) {
              const impulse = -relVel * 0.74;
              a.vel.addScaledVector(deltaVec, -impulse);
              b.vel.addScaledVector(deltaVec, impulse);
              a.rotVel.addScaledVector(deltaVec, 0.015);
              b.rotVel.addScaledVector(deltaVec, -0.015);
            }
          }
        }
      }

      for (const it of items) {
        it.vel.multiplyScalar(0.955);
        it.rotVel.multiplyScalar(0.965);
        it.pos.add(it.vel);
        it.group.position.copy(it.pos);
        it.group.rotation.x += it.rotVel.x;
        it.group.rotation.y += it.rotVel.y;
        it.group.rotation.z += it.rotVel.z;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);

      items.forEach((it) => {
        it.group.children.forEach((c) => (c as THREE.Mesh).geometry.dispose());
        it.materials.forEach((m) => m.dispose());
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e6e6e3] text-[#111111]">
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 mx-auto flex max-w-5xl items-start justify-between px-6 sm:px-10">
        <div>
          <p className="font-mono-code text-[11px] font-bold tracking-[0.22em] text-neutral-500">
            LUSION // PBR RIGID IMPULSE
          </p>
          <h1 className="mt-0.5 max-w-md text-lg font-semibold leading-snug tracking-tight sm:text-2xl">
            We create 3D visual storytelling with tactile physics.
          </h1>
        </div>
        <div className="hidden rounded-full border border-black/15 bg-white/80 px-3.5 py-1.5 font-mono-code text-xs backdrop-blur-md sm:block">
          Impacts: {clicks}
        </div>
      </div>

      <div ref={containerRef} className="h-full w-full cursor-pointer" />
    </div>
  );
}
