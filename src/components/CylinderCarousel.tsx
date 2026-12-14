import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { DesignEntry } from '../types/design';
import { createDesignCardTexture } from '../utils/cardTexture';

export interface CylinderCarouselProps {
  items: DesignEntry[];
  onSelect: (item: DesignEntry) => void;
  onFocusChange?: (index: number, item: DesignEntry) => void;
  externalIndex?: number;
  radius?: number;
  tiltY?: number;
  cardHeight?: number;
  cardArc?: number;
  damping?: number;
  autoDrift?: number;
}

interface CardSlot {
  mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  itemIndex: number;
  hoverAmount: number;
}

function wrapAngle(a: number): number {
  const twoPi = Math.PI * 2;
  let res = (((a + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
  if (res < -Math.PI) res += twoPi;
  return res;
}

export function CylinderCarousel({
  items,
  onSelect,
  onFocusChange,
  externalIndex,
  radius = 6.2,
  tiltY = 1.56,
  cardHeight = 2.04,
  cardArc = 0.44,
  damping = 0.085,
  autoDrift = 0,
}: CylinderCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const focusedIdxRef = useRef(-1);
  const activeRingRef = useRef(0);
  const onSelectRef = useRef(onSelect);
  const onFocusChangeRef = useRef(onFocusChange);

  onSelectRef.current = onSelect;
  onFocusChangeRef.current = onFocusChange;

  const maxPerRing = 16;
  const count = Math.max(items.length, 1);
  const itemsInRing = Math.min(count, maxPerRing);
  // Keep physical card width (~2.73 units) constant as ring grows past 10 cards
  const effectiveRadius = itemsInRing > 10 ? radius * (itemsInRing / 10) * 0.86 : radius;
  const effectiveCardArc = (radius * cardArc) / effectiveRadius;
  const stepAngle = itemsInRing <= 3 ? 0.56 : (Math.PI * 2) / Math.max(itemsInRing, 8);
  const isClosedLoop = itemsInRing >= 8;

  useEffect(() => {
    if (externalIndex === undefined || items.length === 0) return;
    activeRingRef.current = Math.floor(externalIndex / maxPerRing);
    const colIdx = externalIndex % maxPerRing;
    const desiredAngle = -colIdx * stepAngle;
    const diff = isClosedLoop
      ? wrapAngle(desiredAngle - targetRotationRef.current)
      : desiredAngle - targetRotationRef.current;
    targetRotationRef.current += diff;
  }, [externalIndex, items.length, stepAngle, isClosedLoop]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || items.length === 0) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, tiltY, effectiveRadius + 5.75);
    camera.lookAt(0, -0.05, effectiveRadius * 0.42);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const group = new THREE.Group();
    scene.add(group);

    // Curved arc patch on cylinder facing +Z
    const cardGeo = new THREE.CylinderGeometry(
      effectiveRadius,
      effectiveRadius,
      cardHeight,
      36,
      1,
      true,
      -effectiveCardArc / 2,
      effectiveCardArc,
    );

    const textures: THREE.CanvasTexture[] = [];
    const slots: CardSlot[] = items.map((item, idx) => {
      const texture = createDesignCardTexture(item, maxAniso);
      textures.push(texture);

      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.userData = { itemIndex: idx };
      group.add(mesh);

      return { mesh, itemIndex: idx, hoverAmount: 0 };
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    const visibleRayMeshes: THREE.Mesh[] = [];
    let pointerDirty = false;
    let isDragging = false;
    let dragDistance = 0;
    let lastClientX = 0;
    let velocity = 0;
    let hoveredSlotIndex: number | null = null;
    let rafId = 0;
    let lastTime = performance.now();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerDirty = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastClientX = e.clientX;
      velocity = 0;
      updatePointer(e.clientX, e.clientY);
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      if (!isDragging) return;
      const dx = e.clientX - lastClientX;
      lastClientX = e.clientX;
      dragDistance += Math.abs(dx);
      const deltaAngle = dx * 0.0036;
      targetRotationRef.current += deltaAngle;
      velocity = deltaAngle;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = hoveredSlotIndex !== null ? 'pointer' : 'grab';

      if (Math.abs(velocity) > 0.002) {
        targetRotationRef.current += velocity * 9;
      }

      if (dragDistance < 7) {
        updatePointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(
          slots.map((s) => s.mesh),
          false,
        );
        const visibleHit = hits.find((h) => {
          const m = h.object as THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
          return m.material.opacity > 0.25;
        });
        if (visibleHit) {
          const idx = visibleHit.object.userData.itemIndex as number;
          const chosen = items[idx];
          if (chosen) {
            onSelectRef.current(chosen);
          }
        }
      }
    };

    const onPointerLeave = () => {
      isDragging = false;
      pointer.set(-99, -99);
      hoveredSlotIndex = null;
      renderer.domElement.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dominantDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetRotationRef.current -= dominantDelta * 0.0014;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        targetRotationRef.current -= stepAngle;
      } else if (e.key === 'ArrowLeft') {
        targetRotationRef.current += stepAngle;
      } else if (e.key === 'Enter' && focusedIdxRef.current >= 0) {
        const current = items[focusedIdxRef.current];
        if (current) onSelectRef.current(current);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      const responsiveZoom = w < 640 ? 2.6 : w < 1024 ? 1.2 : 0;
      camera.position.set(0, tiltY, effectiveRadius + 5.75 + responsiveZoom);
      camera.lookAt(0, -0.05, effectiveRadius * 0.42);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    onResize();

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDragging && hoveredSlotIndex === null && autoDrift !== 0) {
        targetRotationRef.current -= autoDrift * dt;
      }

      const rotDiff = targetRotationRef.current - currentRotationRef.current;
      currentRotationRef.current += rotDiff * damping;

      const activeRing = activeRingRef.current;
      let bestIdx = 0;
      let bestAbsAngle = Infinity;
      visibleRayMeshes.length = 0;

      for (let i = 0; i < slots.length; i++) {
        const slot = slots[i];
        const ringIdx = Math.floor(i / maxPerRing);
        const colIdx = i % maxPerRing;
        const rawAngle = colIdx * stepAngle + currentRotationRef.current;
        const wrapped = isClosedLoop ? wrapAngle(rawAngle) : rawAngle;
        const absAngle = Math.abs(wrapped);

        if (ringIdx === activeRing && absAngle < bestAbsAngle) {
          bestAbsAngle = absAngle;
          bestIdx = i;
        }

        const targetHover = hoveredSlotIndex === i && !isDragging ? 1 : 0;
        slot.hoverAmount += (targetHover - slot.hoverAmount) * 0.16;

        const fadeStart = Math.PI * 0.42;
        const fadeEnd = Math.PI * 0.58;
        let opacity = 1;
        if (absAngle > fadeStart) {
          opacity = Math.max(0, 1 - (absAngle - fadeStart) / (fadeEnd - fadeStart));
        }

        slot.mesh.visible = opacity > 0.01;
        slot.mesh.material.opacity = opacity;
        slot.mesh.rotation.y = wrapped;
        if (slot.mesh.visible && opacity > 0.45) {
          visibleRayMeshes.push(slot.mesh);
        }

        // Subtle kinetic lean during fast rotation + gentle hover lift
        slot.mesh.rotation.z = THREE.MathUtils.clamp(-rotDiff * 0.055, -0.04, 0.04);

        const scaleBump = 1 + slot.hoverAmount * 0.04;
        slot.mesh.scale.set(scaleBump, scaleBump, scaleBump);
        const targetY = (activeRing - ringIdx) * (cardHeight + 0.38) + slot.hoverAmount * 0.1;
        slot.mesh.position.y += (targetY - slot.mesh.position.y) * 0.15;
      }

      if (bestIdx !== focusedIdxRef.current) {
        focusedIdxRef.current = bestIdx;
        const focusedItem = items[bestIdx];
        if (focusedItem) {
          onFocusChangeRef.current?.(bestIdx, focusedItem);
        }
      }

      if (!isDragging && pointerDirty && pointer.x > -2) {
        pointerDirty = false;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(visibleRayMeshes, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.itemIndex as number;
          hoveredSlotIndex = hitIdx;
          dom.style.cursor = 'pointer';
        } else {
          hoveredSlotIndex = null;
          dom.style.cursor = 'grab';
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);

      cardGeo.dispose();
      textures.forEach((t) => t.dispose());
      slots.forEach((s) => s.mesh.material.dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [items, effectiveRadius, tiltY, cardHeight, effectiveCardArc, damping, autoDrift, stepAngle, isClosedLoop]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none touch-none"
      aria-label="3D Cylinder Carousel of WebMagazine UI Designs"
    />
  );
}
