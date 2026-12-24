import * as THREE from 'three';

export type VehicleKind = 'suv' | 'sedan' | 'van' | 'truck' | 'coupe';

interface TrafficInstance {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  laneX: number;
  direction: 1 | -1; // -1 = away (-Z, same as hero), 1 = oncoming (+Z, facing viewer)
  z: number;
  speedRatio: number;
  wheelRadius: number;
}

const LANE_MIN_Z = -112;
const LANE_MAX_Z = 14;
const LANE_SPAN = LANE_MAX_Z - LANE_MIN_Z;

function createSoftShadowTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 12, 64, 128, 114);
  grad.addColorStop(0, 'rgba(0,0,0,0.92)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.58)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// Extrude side profile [z (-front -> +rear), y] centered across X with smooth automotive bevels
function extrudeSide(
  pts: Array<[number, number]>,
  width: number,
  bevelSize = 0.08,
  bevelThickness = 0.14
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();

  const innerW = Math.max(0.3, width - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 3,
  });
  geo.translate(0, 0, -innerW / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function addDetailedWheels(
  group: THREE.Group,
  halfTrack: number,
  frontZ: number,
  rearZ: number,
  radius: number,
  tireGeo: THREE.BufferGeometry,
  rimRingGeo: THREE.BufferGeometry,
  hubGeo: THREE.BufferGeometry,
  tireMat: THREE.Material,
  alloyMat: THREE.Material,
  darkHubMat: THREE.Material
): THREE.Object3D[] {
  const wheels: THREE.Object3D[] = [];
  const positions: Array<[number, number]> = [
    [-halfTrack, frontZ],
    [halfTrack, frontZ],
    [-halfTrack, rearZ],
    [halfTrack, rearZ],
  ];
  for (const [x, z] of positions) {
    const sign = x < 0 ? -1 : 1;
    const pivot = new THREE.Group();
    pivot.position.set(x, radius, z);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    const ring = new THREE.Mesh(rimRingGeo, alloyMat);
    ring.position.x = sign * 0.02;
    const hub = new THREE.Mesh(hubGeo, darkHubMat);
    hub.position.x = sign * 0.026;
    pivot.add(tire, ring, hub);
    group.add(pivot);
    wheels.push(pivot);
  }
  return wheels;
}

export class TrafficFleet {
  public readonly group = new THREE.Group();
  private instances: TrafficInstance[] = [];
  private disposables: Array<{ dispose: () => void }> = [];

  constructor() {
    const shadowTex = createSoftShadowTex();
    this.disposables.push(shadowTex);

    // Shared photorealistic dark automotive trim & lighting materials
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0e0c0b,
      metalness: 0.9,
      roughness: 0.08,
      envMapIntensity: 1.55,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x131110,
      roughness: 0.56,
      metalness: 0.32,
      envMapIntensity: 0.9,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x100f0e,
      roughness: 0.88,
      metalness: 0.04,
    });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xbda078,
      metalness: 0.92,
      roughness: 0.24,
      envMapIntensity: 1.35,
    });
    const exhaustMat = new THREE.MeshStandardMaterial({
      color: 0x9b8c7d,
      metalness: 0.95,
      roughness: 0.2,
    });
    const darkLensMat = new THREE.MeshBasicMaterial({ color: 0x1a0806 });
    const tailLedMat = new THREE.MeshBasicMaterial({ color: 0xe62014 });
    const headHousingMat = new THREE.MeshBasicMaterial({ color: 0x1e1a16 });
    const headLedMat = new THREE.MeshBasicMaterial({ color: 0xffe8c2 });
    const plateMat = new THREE.MeshBasicMaterial({ color: 0xcabca6 });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x6f645b,
      metalness: 0.84,
      roughness: 0.32,
    });
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });

    this.disposables.push(
      glassMat,
      trimMat,
      tireMat,
      alloyMat,
      exhaustMat,
      darkLensMat,
      tailLedMat,
      headHousingMat,
      headLedMat,
      plateMat,
      railMat,
      shadowMat
    );

    // Reusable wheel & detail geometries
    const stdTireGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 16);
    stdTireGeo.rotateZ(Math.PI / 2);
    const stdRimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.265, 14);
    stdRimGeo.rotateZ(Math.PI / 2);
    const stdHubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.268, 10);
    stdHubGeo.rotateZ(Math.PI / 2);

    const tallTireGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.29, 16);
    tallTireGeo.rotateZ(Math.PI / 2);
    const tallRimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.295, 14);
    tallRimGeo.rotateZ(Math.PI / 2);
    const tallHubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.298, 10);
    tallHubGeo.rotateZ(Math.PI / 2);

    const shadowGeo = new THREE.PlaneGeometry(2.42, 5.4);
    shadowGeo.rotateX(-Math.PI / 2);
    const mirrorGeo = new THREE.BoxGeometry(0.22, 0.1, 0.13);
    const exhaustGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.14, 10);
    exhaustGeo.rotateX(Math.PI / 2);
    const plateGeo = new THREE.BoxGeometry(0.46, 0.11, 0.04);

    this.disposables.push(
      stdTireGeo,
      stdRimGeo,
      stdHubGeo,
      tallTireGeo,
      tallRimGeo,
      tallHubGeo,
      shadowGeo,
      mirrorGeo,
      exhaustGeo,
      plateGeo
    );

    const addTrimDetails = (
      car: THREE.Group,
      kind: VehicleKind,
      widthX: number,
      lengthZ: number,
      mirrorY: number,
      mirrorZ: number,
      tailY: number,
      headY: number,
      bumperH: number
    ) => {
      // Lower dark matte carbon bumper skirts & rear diffuser valance
      const rearValanceGeo = new THREE.BoxGeometry(widthX * 0.94, bumperH, 0.18);
      const rearValance = new THREE.Mesh(rearValanceGeo, trimMat);
      rearValance.position.set(0, 0.36 + bumperH * 0.5, lengthZ * 0.5 - 0.02);
      car.add(rearValance);

      const frontSplitterGeo = new THREE.BoxGeometry(widthX * 0.92, bumperH * 0.72, 0.18);
      const frontSplitter = new THREE.Mesh(frontSplitterGeo, trimMat);
      frontSplitter.position.set(0, 0.34 + bumperH * 0.36, -lengthZ * 0.5 + 0.02);
      car.add(frontSplitter);

      // Front dark intake grille frame
      const grilleGeo = new THREE.BoxGeometry(widthX * 0.52, bumperH * 0.85, 0.1);
      const grille = new THREE.Mesh(grilleGeo, trimMat);
      grille.position.set(0, headY - 0.14, -lengthZ * 0.5 - 0.01);
      car.add(grille);

      // Side door wing mirrors
      const mL = new THREE.Mesh(mirrorGeo, trimMat);
      const mR = new THREE.Mesh(mirrorGeo, trimMat);
      mL.position.set(-widthX * 0.5 - 0.05, mirrorY, mirrorZ);
      mR.position.set(widthX * 0.5 + 0.05, mirrorY, mirrorZ);
      car.add(mL, mR);

      // Twin brushed metallic exhaust tips on rear diffuser
      const eL = new THREE.Mesh(exhaustGeo, exhaustMat);
      const eR = new THREE.Mesh(exhaustGeo, exhaustMat);
      eL.position.set(-widthX * 0.32, 0.42, lengthZ * 0.5 + 0.03);
      eR.position.set(widthX * 0.32, 0.42, lengthZ * 0.5 + 0.03);
      car.add(eL, eR);

      // Recessed rear license plate plaque
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.set(0, tailY - 0.24, lengthZ * 0.5 + 0.04);
      car.add(plate);

      // Smoked taillight housing + razor-thin crimson LED blades / lightbar
      const rearZ = lengthZ * 0.5 + 0.03;
      const rearHousingGeo = new THREE.BoxGeometry(widthX * 0.86, 0.11, 0.05);
      const rearHousing = new THREE.Mesh(rearHousingGeo, darkLensMat);
      rearHousing.position.set(0, tailY, rearZ - 0.01);
      car.add(rearHousing);

      if (kind === 'suv' || kind === 'truck' || kind === 'van') {
        // Sleek slim full-width LED signature blade
        const barGeo = new THREE.BoxGeometry(widthX * 0.78, 0.038, 0.04);
        const bar = new THREE.Mesh(barGeo, tailLedMat);
        bar.position.set(0, tailY, rearZ + 0.012);
        car.add(bar);
        // Bright outer corner lamps
        const cornerGeo = new THREE.BoxGeometry(0.18, 0.065, 0.045);
        const cL = new THREE.Mesh(cornerGeo, tailLedMat);
        const cR = new THREE.Mesh(cornerGeo, tailLedMat);
        cL.position.set(-widthX * 0.34, tailY, rearZ + 0.015);
        cR.position.set(widthX * 0.34, tailY, rearZ + 0.015);
        car.add(cL, cR);
        this.disposables.push(barGeo, cornerGeo);
      } else {
        // Split crisp horizontal LED tail blades for sedan & coupe
        const tailBladeGeo = new THREE.BoxGeometry(0.36, 0.045, 0.04);
        const tL = new THREE.Mesh(tailBladeGeo, tailLedMat);
        const tR = new THREE.Mesh(tailBladeGeo, tailLedMat);
        tL.position.set(-widthX * 0.31, tailY, rearZ + 0.015);
        tR.position.set(widthX * 0.31, tailY, rearZ + 0.015);
        car.add(tL, tR);
        this.disposables.push(tailBladeGeo);
      }

      // Dark headlight pockets + crisp warm-white slim DRL light strips
      const frontZ = -lengthZ * 0.5 - 0.025;
      const headHGeo = new THREE.BoxGeometry(0.42, 0.11, 0.05);
      const hHL = new THREE.Mesh(headHGeo, headHousingMat);
      const hHR = new THREE.Mesh(headHGeo, headHousingMat);
      hHL.position.set(-widthX * 0.32, headY, frontZ + 0.01);
      hHR.position.set(widthX * 0.32, headY, frontZ + 0.01);
      car.add(hHL, hHR);

      const drlGeo = new THREE.BoxGeometry(0.34, 0.042, 0.04);
      const dL = new THREE.Mesh(drlGeo, headLedMat);
      const dR = new THREE.Mesh(drlGeo, headLedMat);
      dL.position.set(-widthX * 0.32, headY + 0.012, frontZ - 0.01);
      dR.position.set(widthX * 0.32, headY + 0.012, frontZ - 0.01);
      car.add(dL, dR);

      this.disposables.push(rearValanceGeo, frontSplitterGeo, grilleGeo, rearHousingGeo, headHGeo, drlGeo);
    };

    const makeVehicle = (
      kind: VehicleKind,
      paintHex: number,
      laneX: number,
      startZ: number,
      direction: 1 | -1,
      speedRatio: number
    ) => {
      const paintMat = new THREE.MeshPhysicalMaterial({
        color: paintHex,
        metalness: 0.86,
        roughness: 0.24,
        clearcoat: 0.72,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.45,
      });
      this.disposables.push(paintMat);

      const car = new THREE.Group();
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.y = 0.01;
      car.add(shadow);

      let wheels: THREE.Object3D[] = [];
      let wheelRadius = 0.35;

      if (kind === 'suv') {
        wheelRadius = 0.41;
        // Sculpted lower waist beltline + separate narrower tapered cabin greenhouse (tumblehome!)
        const lowerGeo = extrudeSide(
          [
            [-2.28, 0.42],
            [-2.32, 0.94],
            [-2.04, 1.12],
            [2.18, 1.15],
            [2.28, 0.96],
            [2.26, 0.42],
          ],
          1.96,
          0.08,
          0.14
        );
        const cabinGeo = extrudeSide(
          [
            [-1.08, 1.06],
            [-0.46, 1.66],
            [1.62, 1.68],
            [2.12, 1.12],
          ],
          1.6,
          0.06,
          0.11
        );
        const glassGeo = extrudeSide(
          [
            [-0.96, 1.14],
            [-0.42, 1.6],
            [1.58, 1.61],
            [2.05, 1.16],
          ],
          1.66,
          0.02,
          0.06
        );
        const rearGlassGeo = new THREE.BoxGeometry(1.36, 0.42, 0.08);
        const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
        rearGlass.position.set(0, 1.42, 2.02);
        rearGlass.rotation.x = 0.65;
        const frontGlassGeo = new THREE.BoxGeometry(1.38, 0.56, 0.08);
        const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
        frontGlass.position.set(0, 1.38, -0.78);
        frontGlass.rotation.x = -0.82;

        const railGeo = new THREE.BoxGeometry(0.045, 0.055, 1.88);
        const rL = new THREE.Mesh(railGeo, railMat);
        const rR = new THREE.Mesh(railGeo, railMat);
        rL.position.set(-0.56, 1.77, 0.56);
        rR.position.set(0.56, 1.77, 0.56);

        car.add(
          new THREE.Mesh(lowerGeo, paintMat),
          new THREE.Mesh(cabinGeo, paintMat),
          new THREE.Mesh(glassGeo, glassMat),
          rearGlass,
          frontGlass,
          rL,
          rR
        );
        this.disposables.push(lowerGeo, cabinGeo, glassGeo, rearGlassGeo, frontGlassGeo, railGeo);
        addTrimDetails(car, kind, 1.96, 4.82, 1.14, -0.76, 1.04, 0.88, 0.24);
        wheels = addDetailedWheels(
          car,
          0.93,
          -1.4,
          1.4,
          wheelRadius,
          tallTireGeo,
          tallRimGeo,
          tallHubGeo,
          tireMat,
          alloyMat,
          trimMat
        );
      } else if (kind === 'sedan') {
        wheelRadius = 0.35;
        const lowerGeo = extrudeSide(
          [
            [-2.34, 0.34],
            [-2.32, 0.72],
            [-1.96, 0.88],
            [2.12, 0.94],
            [2.32, 0.74],
            [2.32, 0.34],
          ],
          1.88,
          0.08,
          0.14
        );
        const cabinGeo = extrudeSide(
          [
            [-1.08, 0.86],
            [-0.38, 1.38],
            [0.84, 1.38],
            [1.64, 0.92],
          ],
          1.52,
          0.05,
          0.1
        );
        const glassGeo = extrudeSide(
          [
            [-0.95, 0.92],
            [-0.36, 1.32],
            [0.8, 1.32],
            [1.54, 0.94],
          ],
          1.58,
          0.02,
          0.05
        );
        const frontGlassGeo = new THREE.BoxGeometry(1.3, 0.56, 0.08);
        const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
        frontGlass.position.set(0, 1.15, -0.74);
        frontGlass.rotation.x = -0.96;
        const rearGlassGeo = new THREE.BoxGeometry(1.26, 0.52, 0.08);
        const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
        rearGlass.position.set(0, 1.16, 1.28);
        rearGlass.rotation.x = 1.05;

        car.add(
          new THREE.Mesh(lowerGeo, paintMat),
          new THREE.Mesh(cabinGeo, paintMat),
          new THREE.Mesh(glassGeo, glassMat),
          frontGlass,
          rearGlass
        );
        this.disposables.push(lowerGeo, cabinGeo, glassGeo, frontGlassGeo, rearGlassGeo);
        addTrimDetails(car, kind, 1.88, 4.86, 0.94, -0.72, 0.84, 0.66, 0.18);
        wheels = addDetailedWheels(
          car,
          0.89,
          -1.42,
          1.42,
          wheelRadius,
          stdTireGeo,
          stdRimGeo,
          stdHubGeo,
          tireMat,
          alloyMat,
          trimMat
        );
      } else if (kind === 'van') {
        wheelRadius = 0.35;
        const lowerGeo = extrudeSide(
          [
            [-2.4, 0.38],
            [-2.42, 0.98],
            [-1.9, 1.18],
            [2.32, 1.18],
            [2.42, 0.98],
            [2.4, 0.38],
          ],
          1.98,
          0.08,
          0.14
        );
        const cabinGeo = extrudeSide(
          [
            [-1.84, 1.1],
            [-1.12, 1.82],
            [2.16, 1.82],
            [2.36, 1.14],
          ],
          1.72,
          0.07,
          0.12
        );
        const glassGeo = extrudeSide(
          [
            [-1.64, 1.17],
            [-1.08, 1.72],
            [2.08, 1.72],
            [2.28, 1.17],
          ],
          1.78,
          0.02,
          0.05
        );
        const rearGlassGeo = new THREE.BoxGeometry(1.42, 0.56, 0.08);
        const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
        rearGlass.position.set(0, 1.46, 2.28);
        rearGlass.rotation.x = 0.25;
        const frontGlassGeo = new THREE.BoxGeometry(1.48, 0.64, 0.08);
        const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
        frontGlass.position.set(0, 1.48, -1.48);
        frontGlass.rotation.x = -0.78;

        car.add(
          new THREE.Mesh(lowerGeo, paintMat),
          new THREE.Mesh(cabinGeo, paintMat),
          new THREE.Mesh(glassGeo, glassMat),
          rearGlass,
          frontGlass
        );
        this.disposables.push(lowerGeo, cabinGeo, glassGeo, rearGlassGeo, frontGlassGeo);
        addTrimDetails(car, kind, 1.98, 5.04, 1.22, -1.2, 1.02, 0.84, 0.22);
        wheels = addDetailedWheels(
          car,
          0.93,
          -1.48,
          1.5,
          wheelRadius,
          stdTireGeo,
          stdRimGeo,
          stdHubGeo,
          tireMat,
          alloyMat,
          trimMat
        );
      } else if (kind === 'truck') {
        wheelRadius = 0.41;
        const lowerGeo = extrudeSide(
          [
            [-2.48, 0.44],
            [-2.48, 1.08],
            [-1.24, 1.18],
            [2.44, 1.16],
            [2.48, 0.96],
            [2.46, 0.44],
          ],
          2.02,
          0.08,
          0.14
        );
        const cabinGeo = extrudeSide(
          [
            [-1.24, 1.1],
            [-0.78, 1.74],
            [0.64, 1.74],
            [0.72, 1.12],
          ],
          1.66,
          0.06,
          0.11
        );
        const glassGeo = extrudeSide(
          [
            [-1.08, 1.18],
            [-0.72, 1.66],
            [0.54, 1.66],
            [0.62, 1.18],
          ],
          1.72,
          0.02,
          0.05
        );
        const bedGeo = new THREE.BoxGeometry(1.74, 0.14, 1.62);
        const bed = new THREE.Mesh(bedGeo, trimMat);
        bed.position.set(0, 1.18, 1.62);
        const rearGlassGeo = new THREE.BoxGeometry(1.36, 0.46, 0.08);
        const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
        rearGlass.position.set(0, 1.44, 0.72);
        const frontGlassGeo = new THREE.BoxGeometry(1.4, 0.56, 0.08);
        const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
        frontGlass.position.set(0, 1.44, -1.04);
        frontGlass.rotation.x = -0.68;

        car.add(
          new THREE.Mesh(lowerGeo, paintMat),
          new THREE.Mesh(cabinGeo, paintMat),
          new THREE.Mesh(glassGeo, glassMat),
          bed,
          rearGlass,
          frontGlass
        );
        this.disposables.push(lowerGeo, cabinGeo, glassGeo, bedGeo, rearGlassGeo, frontGlassGeo);
        addTrimDetails(car, kind, 2.02, 5.16, 1.18, -0.84, 1.0, 0.9, 0.25);
        wheels = addDetailedWheels(
          car,
          0.95,
          -1.52,
          1.52,
          wheelRadius,
          tallTireGeo,
          tallRimGeo,
          tallHubGeo,
          tireMat,
          alloyMat,
          trimMat
        );
      } else {
        // coupe
        wheelRadius = 0.35;
        const lowerGeo = extrudeSide(
          [
            [-2.14, 0.33],
            [-2.12, 0.68],
            [-1.74, 0.86],
            [1.92, 0.92],
            [2.14, 0.74],
            [2.12, 0.34],
          ],
          1.88,
          0.08,
          0.14
        );
        const cabinGeo = extrudeSide(
          [
            [-0.86, 0.82],
            [-0.14, 1.32],
            [0.96, 1.28],
            [1.76, 0.88],
          ],
          1.48,
          0.05,
          0.1
        );
        const glassGeo = extrudeSide(
          [
            [-0.72, 0.89],
            [-0.1, 1.25],
            [0.9, 1.22],
            [1.64, 0.9],
          ],
          1.54,
          0.02,
          0.05
        );
        const frontGlassGeo = new THREE.BoxGeometry(1.26, 0.52, 0.08);
        const frontGlass = new THREE.Mesh(frontGlassGeo, glassMat);
        frontGlass.position.set(0, 1.1, -0.5);
        frontGlass.rotation.x = -1.0;
        const rearGlassGeo = new THREE.BoxGeometry(1.22, 0.5, 0.08);
        const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
        rearGlass.position.set(0, 1.1, 1.4);
        rearGlass.rotation.x = 1.08;

        car.add(
          new THREE.Mesh(lowerGeo, paintMat),
          new THREE.Mesh(cabinGeo, paintMat),
          new THREE.Mesh(glassGeo, glassMat),
          frontGlass,
          rearGlass
        );
        this.disposables.push(lowerGeo, cabinGeo, glassGeo, frontGlassGeo, rearGlassGeo);
        addTrimDetails(car, kind, 1.88, 4.48, 0.9, -0.58, 0.82, 0.64, 0.17);
        wheels = addDetailedWheels(
          car,
          0.89,
          -1.32,
          1.3,
          wheelRadius,
          stdTireGeo,
          stdRimGeo,
          stdHubGeo,
          tireMat,
          alloyMat,
          trimMat
        );
      }

      // Fixed straight heading: 0 = away (-Z), Math.PI = oncoming (+Z)
      car.rotation.y = direction === 1 ? Math.PI : 0;
      car.position.set(laneX, 0, startZ);

      this.group.add(car);
      this.instances.push({
        group: car,
        wheels,
        laneX,
        direction,
        z: startZ,
        speedRatio,
        wheelRadius,
      });
    };

    // Right Outer Fixed Lane (x = +3.18m, dead-center inside right lane, heading forward away -Z)
    makeVehicle('suv', 0x2e2a27, 3.18, -24, -1, 11.4);
    makeVehicle('van', 0x352920, 3.18, -58, -1, 10.2);
    makeVehicle('truck', 0x3e3c3a, 3.18, -92, -1, 9.6);

    // Left Outer Fixed Lane (x = -3.18m, dead-center inside left lane, oncoming +Z with slim DRL headlights)
    makeVehicle('sedan', 0x5c524a, -3.18, -24, 1, 12.0);
    makeVehicle('coupe', 0x4f3224, -3.18, -60, 1, 12.8);
    makeVehicle('suv', 0x282e35, -3.18, -96, 1, 11.6);
  }

  public update(dt: number, heroSpeedPx: number, visible: boolean) {
    this.group.visible = visible;
    if (!visible) return;

    const heroMps = heroSpeedPx * 0.095;

    for (const v of this.instances) {
      // Strictly fixed lane X coordinate — zero lateral drift or lane weaving
      const relVel = v.direction === -1 ? heroMps - v.speedRatio : heroMps + v.speedRatio;
      v.z += relVel * dt;
      if (v.z > LANE_MAX_Z) v.z -= LANE_SPAN;
      if (v.z < LANE_MIN_Z) v.z += LANE_SPAN;

      v.group.position.set(v.laneX, 0, v.z);

      const spinDelta = (v.speedRatio * dt) / v.wheelRadius;
      for (const w of v.wheels) {
        w.rotation.x -= spinDelta;
      }
    }
  }

  public dispose() {
    for (const d of this.disposables) d.dispose();
  }
}
