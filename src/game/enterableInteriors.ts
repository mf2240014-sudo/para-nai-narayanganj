import * as THREE from 'three';
import { createHighwayCar, createLuxurySuv, createMotorbike } from './builders';
import { createSupercar } from './missionModels';
import type { ProceduralTextureLibrary, SignboardSpec } from './textures';
import type {
  BoxCollider,
  ElevatorDef,
  ElevatorFloorSpec,
  EscalatorDef,
  LandmarkDef,
  MallBoutiqueDef,
  MinimapRect,
  RestaurantCounterDef,
  ShowroomStandDef,
  UpazilaId,
  WalkableRamp,
  WalkableSurface,
  ZoneCluster,
} from './types';

export interface EnterableInteriorsContext {
  texLib: ProceduralTextureLibrary;
  shadowTex: THREE.Texture;
  colliders: BoxCollider[];
  walkables: WalkableSurface[];
  ramps: WalkableRamp[];
  escalators: EscalatorDef[];
  elevators: ElevatorDef[];
  showroomStands: ShowroomStandDef[];
  restaurants: RestaurantCounterDef[];
  boutiques: MallBoutiqueDef[];
  minimapBuildings: MinimapRect[];
  makeCluster: (
    id: string,
    upazila: UpazilaId,
    cx: number,
    cz: number,
    macroR?: number,
    detailR?: number,
    alwaysVisible?: boolean
  ) => ZoneCluster;
}

export const ENTERABLE_INTERIOR_LANDMARKS: LandmarkDef[] = [
  {
    id: 'almas_point_mall',
    upazila: 'sadar',
    name: 'Almas Point Shopping Mall',
    bn: 'আলমাস পয়েন্ট শপিং মল',
    subtitle: 'Enterable · Escalators · Clothing Boutiques',
    x: -36,
    z: -58,
    spawnX: -20.5,
    spawnZ: -58,
    spawnYaw: -Math.PI / 2,
    taka: 100,
    chaa: 25,
    kind: 'mall',
  },
  {
    id: 'shimanto_tower_mall',
    upazila: 'sadar',
    name: 'Shimanto Tower Mall',
    bn: 'সীমান্ত টাওয়ার শপিং কমপ্লেক্স',
    subtitle: 'Enterable · Escalators · Fashion & Shades',
    x: 34,
    z: -56,
    spawnX: 18.5,
    spawnZ: -56,
    spawnYaw: Math.PI / 2,
    taka: 100,
    chaa: 25,
    kind: 'mall',
  },
  {
    id: 'luxury_car_showroom',
    upazila: 'sadar',
    name: 'Narayanganj Luxury Car Showroom',
    bn: 'লাক্সারি কার শোরুম',
    subtitle: 'Supercar · Prado SUV · Touring Sedan',
    x: 35,
    z: -92,
    spawnX: 18.5,
    spawnZ: -92,
    spawnYaw: Math.PI / 2,
    taka: 120,
    chaa: 20,
    kind: 'showroom',
  },
  {
    id: 'chashara_bike_showroom',
    upazila: 'sadar',
    name: 'Chashara Superbike Showroom',
    bn: 'চাষাঢ়া সুপারবাইক শোরুম',
    subtitle: 'R15 · Ninja ZX · Duke 390 Bikes',
    x: -36,
    z: -124,
    spawnX: -20.5,
    spawnZ: -124,
    spawnYaw: -Math.PI / 2,
    taka: 110,
    chaa: 20,
    kind: 'showroom',
  },
  {
    id: 'chashara_grand_hotel',
    upazila: 'sadar',
    name: 'Chashara Grand Hotel & Rooftop',
    bn: 'চাষাঢ়া গ্র্যান্ড হোটেল ও রুফটপ',
    subtitle: 'Working Lift · Stairs · Sky Restaurant',
    x: 35,
    z: -126,
    spawnX: 19.5,
    spawnZ: -126,
    spawnYaw: Math.PI / 2,
    taka: 100,
    chaa: 35,
    kind: 'hotel',
  },
  {
    id: 'hotel_sonargaon_palace',
    upazila: 'sadar',
    name: 'Hotel Sonargaon Palace & Cafe',
    bn: 'হোটেল সোনারগাঁও প্যালেস',
    subtitle: 'Working Lift · Stairs · Rooftop Kacchi',
    x: 32,
    z: 62,
    spawnX: 17,
    spawnZ: 62,
    spawnYaw: Math.PI / 2,
    taka: 100,
    chaa: 35,
    kind: 'hotel',
  },
  {
    id: 'shitalakshya_rooftop_hotel',
    upazila: 'sadar',
    name: 'Shitalakshya Sky Cafe & Suites',
    bn: 'শীতলক্ষ্যা স্কাই রুফটপ ক্যাফে',
    subtitle: 'Working Lift · Stairs · Cold Coffee & Grill',
    x: -34,
    z: 88,
    spawnX: -19,
    spawnZ: 88,
    spawnYaw: -Math.PI / 2,
    taka: 95,
    chaa: 30,
    kind: 'hotel',
  },
];

/** Right-reading back-to-back FrontSide signboard (never mirrored from either viewing side). */
function createCleanSignboard(
  texLib: ProceduralTextureLibrary,
  w: number,
  h: number,
  spec: SignboardSpec,
  frameHex = 0x18181b
): THREE.Group {
  const g = new THREE.Group();
  const tex = texLib.createSignboardTexture(spec);
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
  const frameMat = new THREE.MeshLambertMaterial({ color: frameHex });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.18), frameMat);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  front.position.z = 0.10;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), faceMat);
  back.position.z = -0.10;
  back.rotation.y = Math.PI;
  g.add(frame, front, back);
  return g;
}

function createTileTexture(baseHex: string, groutHex: string, grid = 4): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  const step = 256 / grid;
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.035)';
      ctx.fillRect(x * step, y * step, step, step);
    }
  }
  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

/** Add a world-space solid box wall mesh + optional height-ranged BoxCollider. */
function addWall(
  parent: THREE.Object3D,
  colliders: BoxCollider[],
  x: number,
  yBottom: number,
  z: number,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  collide = true,
  kind: BoxCollider['kind'] = 'wall'
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, yBottom + h * 0.5, z);
  parent.add(m);
  if (collide) {
    colliders.push({
      minX: x - w * 0.5,
      maxX: x + w * 0.5,
      minZ: z - d * 0.5,
      maxZ: z + d * 0.5,
      minY: yBottom,
      maxY: yBottom + h,
      kind,
    });
  }
  return m;
}

/** Build a smooth walkable 3D staircase along Z (from zStart @ yStart -> zEnd @ yEnd). */
function buildWalkableStairZ(
  parent: THREE.Object3D,
  ramps: WalkableRamp[],
  cx: number,
  width: number,
  zStart: number,
  zEnd: number,
  yStart: number,
  yEnd: number,
  stepMat: THREE.Material,
  railMat: THREE.Material
): void {
  const stepCount = 12;
  const dz = (zEnd - zStart) / stepCount;
  const dy = (yEnd - yStart) / stepCount;
  const treadD = Math.abs(dz) + 0.06;
  const riserH = Math.abs(dy) + 0.08;
  for (let i = 0; i < stepCount; i++) {
    const sy = yStart + (i + 0.5) * dy;
    const sz = zStart + (i + 0.5) * dz;
    const step = new THREE.Mesh(new THREE.BoxGeometry(width, riserH, treadD), stepMat);
    step.position.set(cx, sy, sz);
    parent.add(step);
  }
  // Inclined side stringers / sleek steel handrails
  const run = zEnd - zStart;
  const rise = yEnd - yStart;
  const len = Math.hypot(run, rise);
  const angle = Math.atan2(rise, run);
  for (const side of [-1, 1]) {
    const rx = cx + side * (width * 0.5 + 0.06);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, len), railMat);
    beam.position.set(rx, (yStart + yEnd) * 0.5 + 0.92, (zStart + zEnd) * 0.5);
    beam.rotation.x = -angle;
    const postA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.08), railMat);
    postA.position.set(rx, yStart + 0.48, zStart);
    const postB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.08), railMat);
    postB.position.set(rx, yEnd + 0.48, zEnd);
    parent.add(beam, postA, postB);
  }

  const minZ = Math.min(zStart, zEnd);
  const maxZ = Math.max(zStart, zEnd);
  ramps.push({
    minX: cx - width * 0.5 - 0.12,
    maxX: cx + width * 0.5 + 0.12,
    minZ,
    maxZ,
    axis: 'z',
    yStart: zStart < zEnd ? yStart : yEnd,
    yEnd: zStart < zEnd ? yEnd : yStart,
    material: 'concrete',
  });
}

/** Build an animated 3D Escalator with cycling metallic steps that physically carry the player! */
function buildAnimatedEscalatorZ(
  parent: THREE.Object3D,
  escalators: EscalatorDef[],
  id: string,
  cx: number,
  width: number,
  zMin: number,
  zMax: number,
  yAtMinZ: number,
  yAtMaxZ: number,
  dir: 1 | -1,
  glassMat: THREE.Material,
  metalMat: THREE.Material,
  accentHex: number
): void {
  const stepCount = 14;
  const stepMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const handrailMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const ledMat = new THREE.MeshBasicMaterial({ color: accentHex });

  const run = zMax - zMin;
  const rise = yAtMaxZ - yAtMinZ;
  const len = Math.hypot(run, rise);
  const slopeAngle = Math.atan2(rise, run);
  const midY = (yAtMinZ + yAtMaxZ) * 0.5;
  const midZ = (zMin + zMax) * 0.5;

  // Under-truss structural spine
  const truss = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.42, len + 0.3), metalMat);
  truss.position.set(cx, midY - 0.22, midZ);
  truss.rotation.x = -slopeAngle;
  parent.add(truss);

  // Glass balustrades, black rubber handrails & glowing LED strip guides
  for (const side of [-1, 1]) {
    const gx = cx + side * (width * 0.5 + 0.08);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, len), glassMat);
    panel.position.set(gx, midY + 0.44, midZ);
    panel.rotation.x = -slopeAngle;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, len + 0.45), handrailMat);
    rail.position.set(gx, midY + 0.92, midZ);
    rail.rotation.x = -slopeAngle;
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), ledMat);
    led.position.set(cx + side * (width * 0.5 - 0.02), midY + 0.14, midZ);
    led.rotation.x = -slopeAngle;
    parent.add(panel, rail, led);
  }

  // Landing plates with directional arrow hint stripe
  const arrowCol = dir === 1 ? 0x22c55e : 0x38bdf8;
  const padMat = new THREE.MeshBasicMaterial({ color: arrowCol });
  const padA = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, 0.42), padMat);
  padA.position.set(cx, yAtMinZ + 0.03, zMin - 0.18);
  const padB = new THREE.Mesh(new THREE.BoxGeometry(width, 0.05, 0.42), padMat);
  padB.position.set(cx, yAtMaxZ + 0.03, zMax + 0.18);
  parent.add(padA, padB);

  const steps: THREE.Mesh[] = [];
  const stepGeo = new THREE.BoxGeometry(width - 0.08, 0.2, run / stepCount + 0.08);
  const edgeGeo = new THREE.BoxGeometry(width - 0.1, 0.03, 0.05);
  for (let i = 0; i < stepCount; i++) {
    const sm = new THREE.Mesh(stepGeo, stepMat);
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.position.set(0, 0.105, dir > 0 ? 0.14 : -0.14);
    sm.add(edge);
    const t = i / stepCount;
    sm.position.set(cx, THREE.MathUtils.lerp(yAtMinZ, yAtMaxZ, t), THREE.MathUtils.lerp(zMin, zMax, t));
    parent.add(sm);
    steps.push(sm);
  }

  escalators.push({
    id,
    minX: cx - width * 0.5 - 0.1,
    maxX: cx + width * 0.5 + 0.1,
    minZ: zMin - 0.25,
    maxZ: zMax + 0.25,
    axis: 'z',
    yStart: yAtMinZ,
    yEnd: yAtMaxZ,
    dir,
    speed: 2.35,
    steps,
    phase: 0,
    stepCount,
  });
}

/** Build a working multi-story 3D Glass/Steel Elevator with animated sliding doors at every floor! */
function buildWorkingElevator(
  parent: THREE.Object3D,
  elevators: ElevatorDef[],
  id: string,
  buildingName: string,
  bn: string,
  cx: number,
  cz: number,
  doorFaceX: -1 | 1,
  floors: ElevatorFloorSpec[],
  shaftGlassMat: THREE.Material,
  steelMat: THREE.Material,
  accentHex: number
): void {
  const shaftW = 2.6;
  const shaftD = 2.6;
  const bottomY = floors[0].y;
  const topY = floors[floors.length - 1].y + 3.1;
  const totalH = topY - bottomY;

  // Vertical glass/steel shaft corner posts + top cap + back wall
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, totalH, 0.16), steelMat);
      post.position.set(cx + sx * (shaftW * 0.5), bottomY + totalH * 0.5, cz + sz * (shaftD * 0.5));
      parent.add(post);
    }
  }
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, totalH, shaftD), shaftGlassMat);
  backWall.position.set(cx - doorFaceX * (shaftW * 0.5), bottomY + totalH * 0.5, cz);
  const sideA = new THREE.Mesh(new THREE.BoxGeometry(shaftW, totalH, 0.08), shaftGlassMat);
  sideA.position.set(cx, bottomY + totalH * 0.5, cz - shaftD * 0.5);
  const sideB = sideA.clone();
  sideB.position.z = cz + shaftD * 0.5;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(shaftW + 0.24, 0.28, shaftD + 0.24), steelMat);
  cap.position.set(cx, topY + 0.14, cz);
  parent.add(backWall, sideA, sideB, cap);

  const doorMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const callGlowMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const floorDoors: Array<{ left: THREE.Mesh; right: THREE.Mesh }> = [];

  for (const fl of floors) {
    const doorX = cx + doorFaceX * (shaftW * 0.5);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.38, 1.05), doorMat);
    left.position.set(doorX, fl.y + 1.19, cz - 0.54);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.38, 1.05), doorMat);
    right.position.set(doorX, fl.y + 1.19, cz + 0.54);
    // Glowing header transom & illuminated call button panel beside door
    const transom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, shaftD), steelMat);
    transom.position.set(doorX, fl.y + 2.55, cz);
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 1.2), callGlowMat);
    ledBar.position.set(doorX + doorFaceX * 0.04, fl.y + 2.55, cz);
    const btnPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.2), steelMat);
    btnPanel.position.set(doorX + doorFaceX * 0.06, fl.y + 1.28, cz + 1.24);
    const btnDot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.08), callGlowMat);
    btnDot.position.set(doorX + doorFaceX * 0.08, fl.y + 1.28, cz + 1.24);
    parent.add(left, right, transom, ledBar, btnPanel, btnDot);
    floorDoors.push({ left, right });
  }

  // Moving illuminated lift cabin inside the shaft
  const cabinGroup = new THREE.Group();
  cabinGroup.position.set(cx, bottomY, cz);
  const cFloor = new THREE.Mesh(
    new THREE.BoxGeometry(shaftW - 0.24, 0.14, shaftD - 0.24),
    new THREE.MeshLambertMaterial({ color: 0x1e293b })
  );
  cFloor.position.y = 0.07;
  const cCeil = new THREE.Mesh(
    new THREE.BoxGeometry(shaftW - 0.24, 0.14, shaftD - 0.24),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  cCeil.position.y = 2.48;
  const cBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 2.38, shaftD - 0.28),
    new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
  );
  cBack.position.set(-doorFaceX * (shaftW * 0.5 - 0.16), 1.26, 0);
  const cLeftDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.32, 1.0),
    new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })
  );
  cLeftDoor.position.set(doorFaceX * (shaftW * 0.5 - 0.16), 1.22, -0.52);
  const cRightDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.32, 1.0),
    new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })
  );
  cRightDoor.position.set(doorFaceX * (shaftW * 0.5 - 0.16), 1.22, 0.52);
  cabinGroup.add(cFloor, cCeil, cBack, cLeftDoor, cRightDoor);
  parent.add(cabinGroup);

  elevators.push({
    id,
    buildingName,
    bn,
    x: cx,
    z: cz,
    exitX: cx + doorFaceX * (shaftW * 0.5 + 1.45),
    exitZ: cz,
    exitYaw: doorFaceX > 0 ? Math.PI / 2 : -Math.PI / 2,
    floors,
    currentFloorIdx: 0,
    targetFloorIdx: 0,
    cabinY: bottomY,
    cabinGroup,
    cabinLeftDoor: cLeftDoor,
    cabinRightDoor: cRightDoor,
    doorAxis: 'z',
    doorTravel: 0.88,
    doorOpenT: 0,
    state: 'idle',
    openTimer: 0,
    floorDoors,
  });
}

/** Add interior clothing boutique props (racks, colorful garments, stylized mannequins, illuminated counter). */
function decorateBoutiqueCorner(
  parent: THREE.Object3D,
  bx: number,
  by: number,
  bz: number,
  accentHex: number,
  woodMat: THREE.Material,
  metalMat: THREE.Material
): void {
  const ledMat = new THREE.MeshBasicMaterial({ color: accentHex });
  // Cashier/fitting counter + glowing strip
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.02, 0.85), woodMat);
  counter.position.set(bx, by + 0.51, bz);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.08, 0.88), ledMat);
  strip.position.set(bx, by + 1.02, bz);
  parent.add(counter, strip);

  // Two hanging clothing racks with varied colored jackets & panjabis
  const colors = [0x9e4730, 0x1d4ed8, 0x0f766e, 0xeab308, 0x1f2937, 0xb91c1c, 0xf8fafc];
  for (const rz of [-2.0, 2.0]) {
    const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 6), metalMat);
    rackBar.rotation.z = Math.PI / 2;
    rackBar.position.set(bx, by + 1.55, bz + rz);
    parent.add(rackBar);
    for (const sx of [-1.32, 1.32]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 6), metalMat);
      leg.position.set(bx + sx, by + 0.775, bz + rz);
      parent.add(leg);
    }
    for (let i = 0; i < 6; i++) {
      const col = colors[(i + (rz > 0 ? 3 : 0)) % colors.length];
      const item = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.78, 0.36),
        new THREE.MeshLambertMaterial({ color: col })
      );
      item.position.set(bx - 1.0 + i * 0.4, by + 1.12, bz + rz);
      parent.add(item);
    }
  }

  // Stylized boutique display mannequin on glowing pedestal
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.24, 10), woodMat);
  ped.position.set(bx + 2.3, by + 0.12, bz);
  const mTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.14, 0.72, 8),
    new THREE.MeshLambertMaterial({ color: accentHex })
  );
  mTorso.position.set(bx + 2.3, by + 1.25, bz);
  const mLegs = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.1, 0.75, 8),
    new THREE.MeshLambertMaterial({ color: 0x1e293b })
  );
  mLegs.position.set(bx + 2.3, by + 0.62, bz);
  const mHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
  );
  mHead.position.set(bx + 2.3, by + 1.76, bz);
  parent.add(ped, mTorso, mLegs, mHead);
}

/** Add glowing circular interaction ring on interior floor so player instantly spots interactive desks/stands. */
function addFloorInteractRing(parent: THREE.Object3D, x: number, y: number, z: number, colorHex: number, r = 1.05): void {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r * 0.76, r, 14),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(x, y + 0.04, z);
  parent.add(ring);
}

/** Build an enterable 3-story shopping mall (Almas Point / Shimanto Tower) with working escalators, stairs & boutiques. */
function buildEnterableShoppingMall(
  ctx: EnterableInteriorsContext,
  opts: {
    id: string;
    name: string;
    bn: string;
    sub: string;
    cx: number;
    cz: number;
    faceDir: 1 | -1; // +1 faces East (+X), -1 faces West (-X)
    facadeHex: number;
    accentHex: number;
    accentCss: string;
    tileHex: string;
  }
): void {
  const { texLib, colliders, walkables, ramps, escalators, boutiques, minimapBuildings, makeCluster } = ctx;
  const { id, name, bn, sub, cx, cz, faceDir, facadeHex, accentHex, accentCss, tileHex } = opts;
  const cl = makeCluster(`interior_${id}`, 'sadar', cx, cz, 440, 260, true);
  const g = cl.macroGroup;

  const W = 22; // along X
  const D = 20; // along Z
  const fH = 4.2;
  const y0 = 0.16;
  const y1 = y0 + fH; // 4.36
  const y2 = y1 + fH; // 8.56 (Roof Lounge)
  const minX = cx - W / 2;
  const maxX = cx + W / 2;
  const minZ = cz - D / 2;
  const maxZ = cz + D / 2;
  const frontX = faceDir > 0 ? maxX : minX;
  const backX = faceDir > 0 ? minX : maxX;

  const tileTex = createTileTexture(tileHex, '#cbd5e1', 4);
  const floorMat = new THREE.MeshLambertMaterial({ map: tileTex });
  const facadeMat = new THREE.MeshLambertMaterial({ color: facadeHex });
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const ceilLedMat = new THREE.MeshBasicMaterial({ color: 0xfefce8 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.5,
  });
  glassMat.userData.keepGlossy = true;
  glassMat.userData.glossShininess = 150;
  const railGlassMat = new THREE.MeshLambertMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.42 });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const stepMat = new THREE.MeshLambertMaterial({ color: 0xd6d3d1 });

  // Ground entry plaza & Ground marble atrium slab
  const groundSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 3.6, 0.24, D + 2.4), floorMat);
  groundSlab.position.set(cx + faceDir * 0.8, 0.04, cz);
  g.add(groundSlab);
  walkables.push({
    minX: minX - (faceDir < 0 ? 3.2 : 0.6),
    maxX: maxX + (faceDir > 0 ? 3.2 : 0.6),
    minZ: minZ - 0.8,
    maxZ: maxZ + 0.8,
    height: y0,
    material: 'concrete',
  });

  // Floor 2 slab with wide central atrium cutout for escalators & open mall sightline!
  // Front & back balconies + north & south walkways leave center [cx-3.2..cx+3.2, cz-5.2..cz+5.2] open
  const f2Panels: Array<[number, number, number, number]> = [
    [minX, cx - 3.2, minZ, maxZ], // west gallery wing
    [cx + 3.2, maxX, minZ, maxZ], // east gallery wing
    [cx - 3.2, cx + 3.2, minZ, cz - 4.4], // north bridge landing (escalator/stair top)
    [cx - 3.2, cx + 3.2, cz + 4.4, maxZ], // south bridge landing (escalator/stair base)
  ];
  for (const [xA, xB, zA, zB] of f2Panels) {
    const pw = xB - xA;
    const pd = zB - zA;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.26, pd), floorMat);
    slab.position.set((xA + xB) / 2, y1 - 0.13, (zA + zB) / 2);
    g.add(slab);
    walkables.push({ minX: xA, maxX: xB, minZ: zA, maxZ: zB, height: y1, material: 'concrete' });
  }
  // Bright interior recessed LED ceiling strips under Floor 2 & Roof
  for (const lz of [-7, 0, 7]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(W - 4, 0.08, 0.55), ceilLedMat);
    led.position.set(cx, y2 - 0.34, cz + lz);
    g.add(led);
  }

  // Roof deck slab (Floor 3 Sky Terrace — with stair opening only at north-west/east corner)
  const stairX = cx - faceDir * 7.8;
  const rPanels: Array<[number, number, number, number]> =
    faceDir > 0
      ? [
          [cx - 5.8, maxX, minZ, maxZ],
          [minX, cx - 5.8, minZ, cz - 3.6],
          [minX, cx - 5.8, cz + 4.6, maxZ],
        ]
      : [
          [minX, cx + 5.8, minZ, maxZ],
          [cx + 5.8, maxX, minZ, cz - 3.6],
          [cx + 5.8, maxX, cz + 4.6, maxZ],
        ];
  for (const [xA, xB, zA, zB] of rPanels) {
    const pw = xB - xA;
    const pd = zB - zA;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.3, pd), floorMat);
    slab.position.set((xA + xB) / 2, y2 - 0.15, (zA + zB) / 2);
    g.add(slab);
    walkables.push({ minX: xA, maxX: xB, minZ: zA, maxZ: zB, height: y2, material: 'concrete' });
  }
  // Skylight frame over roof atrium
  const skylight = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 8.2), glassMat);
  skylight.position.set(cx, y2 + 0.06, cz);
  g.add(skylight);

  // Exterior walls — Ground Floor leaves a HUGE 7.6m wide OPEN glass entrance facing Link Road!
  const doorHalf = 3.8;
  const sideWingLen = D / 2 - doorHalf;
  // Front wall wings (ground floor open doorway in center!)
  addWall(g, colliders, frontX, y0, minZ + sideWingLen / 2, 0.36, fH * 2, sideWingLen, glassMat, true);
  addWall(g, colliders, frontX, y0, maxZ - sideWingLen / 2, 0.36, fH * 2, sideWingLen, glassMat, true);
  // Upper front curtain wall above doorway (starts at y1 so Ground doorway is 100% unobstructed!)
  addWall(g, colliders, frontX, y1, cz, 0.36, fH, doorHalf * 2, glassMat, true);

  // Entry canopy overhang + illuminated frame framing the open mall doorway
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, doorHalf * 2 + 2.2), trimMat);
  canopy.position.set(frontX + faceDir * 1.5, y1 - 0.1, cz);
  const canopyNeon = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.1, doorHalf * 2 + 2.26), accentMat);
  canopyNeon.position.set(frontX + faceDir * 1.5, y1 - 0.25, cz);
  g.add(canopy, canopyNeon);

  // Back wall & North/South side walls
  addWall(g, colliders, backX, y0, cz, 0.45, fH * 2, D, facadeMat, true);
  addWall(g, colliders, cx, y0, minZ, W, fH * 2, 0.42, facadeMat, true);
  addWall(g, colliders, cx, y0, maxZ, W, fH * 2, 0.42, facadeMat, true);

  // Sleek architectural facade ribs & glowing neon fascia bands
  for (let pz = minZ; pz <= maxZ; pz += 5) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, fH * 2 + 1.2, 0.55), trimMat);
    col.position.set(frontX, y0 + fH + 0.4, pz);
    g.add(col);
  }
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.45, D + 0.5), accentMat);
  fascia.position.set(cx, y2 + 0.1, cz);
  g.add(fascia);

  // Rooftop perimeter glass/concrete parapet railings (minY = y2 so never blocks lower floors!)
  addWall(g, colliders, minX + 0.2, y2, cz, 0.32, 1.15, D, railGlassMat, true);
  addWall(g, colliders, maxX - 0.2, y2, cz, 0.32, 1.15, D, railGlassMat, true);
  addWall(g, colliders, cx, y2, minZ + 0.2, W, 1.15, 0.32, railGlassMat, true);
  addWall(g, colliders, cx, y2, maxZ - 0.2, W, 1.15, 0.32, railGlassMat, true);

  // Floor 2 atrium glass safety railings (along west & east inner atrium edges)
  addWall(g, colliders, cx - 3.15, y1, cz, 0.12, 1.0, 8.6, railGlassMat, true);
  addWall(g, colliders, cx + 3.15, y1, cz, 0.12, 1.0, 8.6, railGlassMat, true);

  // WORKING ANIMATED 3D ESCALATORS in central atrium (UP going north -Z, DOWN going south +Z!)
  buildAnimatedEscalatorZ(
    g,
    escalators,
    `${id}_esc_up`,
    cx - 1.25,
    1.75,
    cz - 4.3,
    cz + 4.3,
    y1,
    y0,
    -1, // carries player from south (+Z, Ground) UP to north (-Z, Floor 2)!
    railGlassMat,
    metalMat,
    0x22c55e
  );
  buildAnimatedEscalatorZ(
    g,
    escalators,
    `${id}_esc_down`,
    cx + 1.25,
    1.75,
    cz - 4.3,
    cz + 4.3,
    y1,
    y0,
    1, // carries player from north (-Z, Floor 2) DOWN to south (+Z, Ground)!
    railGlassMat,
    metalMat,
    0x38bdf8
  );

  // Walkable 3D Staircases: Ground -> Floor 2 AND Floor 2 -> Roof Terrace
  buildWalkableStairZ(g, ramps, stairX, 2.2, cz + 4.3, cz - 3.4, y0, y1, stepMat, metalMat);
  buildWalkableStairZ(g, ramps, stairX, 2.2, cz + 4.3, cz - 3.4, y1, y2, stepMat, metalMat);

  // Enterable Clothing & Sunglasses Boutiques (Ground Floor + Floor 2!)
  const bX = cx - faceDir * 6.5;
  const gBoutiqueZ = cz - 6.6;
  decorateBoutiqueCorner(g, bX, y0, gBoutiqueZ, accentHex, woodMat, metalMat);
  addFloorInteractRing(g, bX + faceDir * 2.1, y0, gBoutiqueZ, accentHex, 1.1);
  boutiques.push({
    id: `${id}_boutique_g`,
    mallName: name,
    shopName: `${name} Fashion House`,
    bn: `${bn} ফ্যাশন`,
    x: bX + faceDir * 2.1,
    y: y0,
    z: gBoutiqueZ,
  });

  const f2BoutiqueX = cx + faceDir * 6.2;
  const f2BoutiqueZ = cz;
  decorateBoutiqueCorner(g, f2BoutiqueX, y1, f2BoutiqueZ, 0xf59e0b, woodMat, metalMat);
  addFloorInteractRing(g, f2BoutiqueX - faceDir * 2.1, y1, f2BoutiqueZ, 0xf59e0b, 1.1);
  boutiques.push({
    id: `${id}_boutique_2`,
    mallName: name,
    shopName: `${name} Panjabi & Shades`,
    bn: 'পাঞ্জাবি ও সানগ্লাস শপ',
    x: f2BoutiqueX - faceDir * 2.1,
    y: y1,
    z: f2BoutiqueZ,
  });

  // Interior boutique wall signs (right-reading FrontSide)
  const bSign = createCleanSignboard(texLib, 4.4, 1.0, {
    bn: 'ফ্যাশন ও সানগ্লাস বুটিক',
    en: 'CLOTHING & SHADES · PRESS E',
    sub: 'JACKETS · PANJABI · JEANS',
    bg: '#0f172a',
    border: accentCss,
    text: '#ffffff',
    accent: accentCss,
  });
  bSign.position.set(bX + faceDir * 0.2, y0 + 2.85, gBoutiqueZ);
  bSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(bSign);

  // Iconic grand exterior rooftop signboard + entrance signboard (clean back-to-back FrontSide!)
  const mainSign = createCleanSignboard(texLib, 12.8, 2.7, {
    bn,
    en: name.toUpperCase(),
    sub,
    bg: '#0b1324',
    border: accentCss,
    text: '#ffffff',
    accent: accentCss,
  });
  mainSign.position.set(frontX + faceDir * 0.35, y2 + 1.85, cz);
  mainSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(mainSign);

  const doorSign = createCleanSignboard(texLib, 6.8, 1.15, {
    bn: 'প্রবেশ পথ · খোলা',
    en: 'OPEN · ESCALATORS & BOUTIQUES INSIDE',
    sub: name.toUpperCase(),
    bg: '#09101d',
    border: '#facc15',
    text: '#ffffff',
    accent: '#fde047',
  });
  doorSign.position.set(frontX + faceDir * 3.05, y1 + 0.55, cz);
  doorSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(doorSign);

  // Rooftop lounge benches & planter accents
  for (const rz of [-5.8, 5.8]) {
    const planter = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.55, 1.1),
      new THREE.MeshLambertMaterial({ color: 0x334155 })
    );
    planter.position.set(cx + faceDir * 6.5, y2 + 0.28, cz + rz);
    const shrub = new THREE.Mesh(
      new THREE.BoxGeometry(2.9, 0.45, 0.85),
      new THREE.MeshLambertMaterial({ color: 0x15803d })
    );
    shrub.position.set(cx + faceDir * 6.5, y2 + 0.72, cz + rz);
    g.add(planter, shrub);
  }

  minimapBuildings.push({ x: cx, z: cz, w: W, d: D, color: accentCss });
}

/** Build an enterable glass-walled Luxury Car or Heavy Superbike Showroom with 3 slowly rotating turntables! */
function buildEnterableShowroom(
  ctx: EnterableInteriorsContext,
  opts: {
    id: string;
    name: string;
    bn: string;
    sub: string;
    cx: number;
    cz: number;
    faceDir: 1 | -1;
    kind: 'cars' | 'bikes';
    accentHex: number;
    accentCss: string;
  }
): void {
  const { texLib, shadowTex, colliders, walkables, showroomStands, minimapBuildings, makeCluster } = ctx;
  const { id, name, bn, sub, cx, cz, faceDir, kind, accentHex, accentCss } = opts;
  const cl = makeCluster(`showroom_${id}`, 'sadar', cx, cz, 440, 260, true);
  const g = cl.macroGroup;

  const W = kind === 'cars' ? 22 : 18;
  const D = kind === 'cars' ? 20 : 17;
  const H = 5.4;
  const y0 = 0.16;
  const minX = cx - W / 2;
  const maxX = cx + W / 2;
  const minZ = cz - D / 2;
  const maxZ = cz + D / 2;
  const frontX = faceDir > 0 ? maxX : minX;
  const backX = faceDir > 0 ? minX : maxX;

  const tileTex = createTileTexture(kind === 'cars' ? '#f1f5f9' : '#1e2430', '#64748b', 4);
  const floorMat = new THREE.MeshLambertMaterial({ map: tileTex });
  const roofMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const darkWallMat = new THREE.MeshLambertMaterial({ color: kind === 'cars' ? 0x1e293b : 0x111827 });
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.28,
    roughness: 0.06,
    metalness: 0.55,
  });
  glassMat.userData.keepGlossy = true;
  glassMat.userData.glossShininess = 160;
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Polished showroom floor & front delivery apron
  const slab = new THREE.Mesh(new THREE.BoxGeometry(W + 4.4, 0.24, D + 2.0), floorMat);
  slab.position.set(cx + faceDir * 1.1, 0.04, cz);
  g.add(slab);
  walkables.push({
    minX: minX - (faceDir < 0 ? 3.8 : 0.6),
    maxX: maxX + (faceDir > 0 ? 3.8 : 0.6),
    minZ: minZ - 0.8,
    maxZ: maxZ + 0.8,
    height: y0,
    material: 'concrete',
  });

  // Roof slab + crisp recessed overhead showroom light grids
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 2.2, 0.45, D + 1.2), roofMat);
  roof.position.set(cx + faceDir * 0.6, y0 + H + 0.2, cz);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 2.35, 0.16, D + 1.35), accentMat);
  roofTrim.position.set(cx + faceDir * 0.6, y0 + H, cz);
  g.add(roof, roofTrim);
  for (const lz of [-5.5, 0, 5.5]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W - 4, 0.08, 0.48), ledStripMat);
    bar.position.set(cx, y0 + H - 0.06, cz + lz);
    g.add(bar);
  }

  // Wide-open glass front (7.2m wide open archway so player walks in & out effortlessly!)
  const doorHalf = 3.6;
  const wingLen = D / 2 - doorHalf;
  addWall(g, colliders, frontX, y0, minZ + wingLen / 2, 0.24, H, wingLen, glassMat, true);
  addWall(g, colliders, frontX, y0, maxZ - wingLen / 2, 0.24, H, wingLen, glassMat, true);
  // Glass north & south walls + sleek dark back feature wall
  addWall(g, colliders, cx, y0, minZ, W, H, 0.26, glassMat, true);
  addWall(g, colliders, cx, y0, maxZ, W, H, 0.26, glassMat, true);
  addWall(g, colliders, backX, y0, cz, 0.42, H, D, darkWallMat, true);

  // Corner steel mullions
  for (const sx of [minX, maxX]) {
    for (const sz of [minZ, maxZ]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, 0.45), roofMat);
      m.position.set(sx, y0 + H * 0.5, sz);
      g.add(m);
    }
  }

  // Grand Exterior Signboard & Back Interior Wall Sign (always right-reading FrontSide!)
  const extSign = createCleanSignboard(texLib, 12.2, 2.5, {
    bn,
    en: name.toUpperCase(),
    sub,
    bg: '#090d16',
    border: accentCss,
    text: '#ffffff',
    accent: accentCss,
  });
  extSign.position.set(frontX + faceDir * 1.55, y0 + H + 1.55, cz);
  extSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(extSign);

  const backSign = createCleanSignboard(texLib, 9.6, 1.8, {
    bn: 'প্ল্যাটফর্মের কাছে গিয়ে E চাপুন',
    en: 'WALK TO ANY TURNTABLE · PRESS E TO BUY',
    sub: name.toUpperCase(),
    bg: '#0b1120',
    border: accentCss,
    text: '#ffffff',
    accent: accentCss,
  });
  backSign.position.set(backX + faceDir * 0.34, y0 + 3.85, cz);
  backSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(backSign);

  // 3 Rotating Display Turntables with sleek luxury vehicles!
  const podiumRadius = kind === 'cars' ? 2.75 : 1.85;
  const podiumMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const rimLedMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const spawnX = frontX + faceDir * 6.8;
  const spawnYaw = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;

  const specs =
    kind === 'cars'
      ? [
          {
            id: 'stand_supercar',
            mode: 'supercar' as const,
            name: 'Narayanganj GT Apex',
            bn: 'জিটি সুপারকার (ল্যাম্বরগিনি স্টাইল)',
            category: 'Supercar',
            topSpeedLabel: '235 km/h',
            price: 6500,
            colorHex: '#f59e0b',
            x: cx - faceDir * 2.2,
            z: cz,
            build: () => createSupercar(shadowTex, 0xf59e0b, 0x111317).group,
          },
          {
            id: 'stand_suv',
            mode: 'suv' as const,
            name: 'Land Cruiser Prado V8',
            bn: 'ল্যান্ড ক্রুজার প্রাডো ভি৮',
            category: 'Luxury SUV',
            topSpeedLabel: '176 km/h',
            price: 4200,
            colorHex: '#f1f5f9',
            x: cx - faceDir * 0.6,
            z: cz - 6.2,
            build: () => createLuxurySuv(shadowTex, 0xf1f5f9).group,
          },
          {
            id: 'stand_sedan',
            mode: 'car' as const,
            name: 'Dhaka Touring Sedan GT',
            bn: 'ট্যুরিং সেডান জিটি',
            category: 'Executive Sedan',
            topSpeedLabel: '128 km/h',
            price: 0,
            colorHex: '#1d4ed8',
            x: cx - faceDir * 0.6,
            z: cz + 6.2,
            build: () => createHighwayCar(shadowTex, 0x1d4ed8).group,
          },
        ]
      : [
          {
            id: 'stand_bike_r15',
            mode: 'motorbike' as const,
            bikeStyle: 'r15' as const,
            name: 'Padma R15 V4 Superbike',
            bn: 'আর১৫ ভি৪ স্পোর্টস বাইক',
            category: 'Track Sportbike',
            topSpeedLabel: '164 km/h',
            price: 1800,
            colorHex: '#e11d48',
            x: cx - faceDir * 1.4,
            z: cz - 4.8,
            build: () => createMotorbike(shadowTex, 0xe11d48, 'r15', false).group,
          },
          {
            id: 'stand_bike_ninja',
            mode: 'motorbike' as const,
            bikeStyle: 'ninja' as const,
            name: 'Ninja ZX-10R Replica',
            bn: 'নিনজা জেডএক্স স্পোর্টস বাইক',
            category: 'Heavy Superbike',
            topSpeedLabel: '178 km/h',
            price: 2600,
            colorHex: '#16a34a',
            x: cx - faceDir * 2.0,
            z: cz,
            build: () => createMotorbike(shadowTex, 0x16a34a, 'ninja', false).group,
          },
          {
            id: 'stand_bike_duke',
            mode: 'motorbike' as const,
            bikeStyle: 'duke' as const,
            name: 'Duke 390 Streetfighter',
            bn: 'ডিউক ৩৯০ স্ট্রিটফাইটার',
            category: 'Naked Sportbike',
            topSpeedLabel: '168 km/h',
            price: 2200,
            colorHex: '#f97316',
            x: cx - faceDir * 1.4,
            z: cz + 4.8,
            build: () => createMotorbike(shadowTex, 0xf97316, 'duke', false).group,
          },
        ];

  specs.forEach((sp, idx) => {
    const turntable = new THREE.Group();
    turntable.position.set(sp.x, y0 + 0.16, sp.z);
    turntable.rotation.y = idx * 0.9 + (faceDir > 0 ? 0.6 : -0.6);

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(podiumRadius, podiumRadius + 0.18, 0.24, 18), podiumMat);
    disc.position.y = -0.04;
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(podiumRadius + 0.04, 0.055, 5, 20), rimLedMat);
    ledRing.rotation.x = Math.PI / 2;
    ledRing.position.y = 0.07;

    const veh = sp.build();
    veh.position.y = 0.08;
    if (kind === 'bikes') {
      veh.scale.setScalar(1.22);
    }
    turntable.add(disc, ledRing, veh);
    g.add(turntable);

    // Price plaque stand slightly in front of each turntable
    const priceLabel = sp.price === 0 ? 'OWNED · FREE SPAWN' : `৳${sp.price.toLocaleString()} · PRESS E`;
    const plaque = createCleanSignboard(texLib, 2.2, 0.65, {
      bn: sp.name,
      en: priceLabel,
      sub: sp.topSpeedLabel,
      bg: '#090d16',
      border: accentCss,
      text: '#ffffff',
      accent: '#fde047',
    });
    plaque.position.set(sp.x + faceDir * (podiumRadius + 0.65), y0 + 0.85, sp.z);
    plaque.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    g.add(plaque);

    showroomStands.push({
      id: sp.id,
      showroomName: name,
      mode: sp.mode,
      bikeStyle: 'bikeStyle' in sp ? sp.bikeStyle : undefined,
      name: sp.name,
      bn: sp.bn,
      category: sp.category,
      topSpeedLabel: sp.topSpeedLabel,
      price: sp.price,
      colorHex: sp.colorHex,
      x: sp.x + faceDir * (podiumRadius + 0.55),
      z: sp.z,
      y: y0,
      spawnX,
      spawnZ: sp.z,
      spawnYaw,
      turntable,
    });
  });

  minimapBuildings.push({ x: cx, z: cz, w: W, d: D, color: accentCss });
}

/** Build an enterable multi-story Hotel & Rooftop Restaurant with walkable stairs + working animated sliding-door Elevator/Lift! */
function buildEnterableHotelRooftop(
  ctx: EnterableInteriorsContext,
  opts: {
    id: string;
    name: string;
    bn: string;
    sub: string;
    cx: number;
    cz: number;
    faceDir: 1 | -1;
    wallHex: number;
    accentHex: number;
    accentCss: string;
  }
): void {
  const { texLib, colliders, walkables, ramps, elevators, restaurants, minimapBuildings, makeCluster } = ctx;
  const { id, name, bn, sub, cx, cz, faceDir, wallHex, accentHex, accentCss } = opts;
  const cl = makeCluster(`hotel_${id}`, 'sadar', cx, cz, 440, 260, true);
  const g = cl.macroGroup;

  const W = 20;
  const D = 18;
  const fH = 4.0;
  const y0 = 0.16;
  const y1 = y0 + fH; // 4.16 (Dining Hall)
  const y2 = y1 + fH; // 8.16 (Sky Rooftop Cafe & Restaurant!)
  const minX = cx - W / 2;
  const maxX = cx + W / 2;
  const minZ = cz - D / 2;
  const maxZ = cz + D / 2;
  const frontX = faceDir > 0 ? maxX : minX;
  const backX = faceDir > 0 ? minX : maxX;

  const tileTex = createTileTexture('#f5f0e6', '#d6cfc2', 4);
  const floorMat = new THREE.MeshLambertMaterial({ map: tileTex });
  const roofTileMat = new THREE.MeshLambertMaterial({ color: 0xc9b99b });
  const wallMat = new THREE.MeshLambertMaterial({ color: wallHex });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x1f2937 });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4226 });
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
  const fairyMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.45,
  });
  glassMat.userData.keepGlossy = true;
  glassMat.userData.glossShininess = 140;

  // Ground Lobby slab + front portico apron
  const gSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 3.4, 0.24, D + 1.8), floorMat);
  gSlab.position.set(cx + faceDir * 0.7, 0.04, cz);
  g.add(gSlab);
  walkables.push({
    minX: minX - (faceDir < 0 ? 3.2 : 0.6),
    maxX: maxX + (faceDir > 0 ? 3.2 : 0.6),
    minZ: minZ - 0.8,
    maxZ: maxZ + 0.8,
    height: y0,
    material: 'concrete',
  });

  // Stairwell lives along north-back edge [stairX-1.3..stairX+1.3, cz-3.4..cz+4.0]
  // Elevator shaft lives at south-back corner (liftX, cz - 5.6)
  const stairX = cx - faceDir * 6.8;
  const liftX = cx - faceDir * 6.4;
  const liftZ = cz - 6.0;

  // Floor 2 (Grand Dining Hall) & Floor 3 (Sky Rooftop Terrace) slabs with stairwell & elevator cutouts
  const addSplitSlab = (yTop: number, mat: THREE.Material) => {
    const panels: Array<[number, number, number, number]> =
      faceDir > 0
        ? [
            [cx - 4.8, maxX, minZ, maxZ], // main broad floor wing
            [minX, cx - 4.8, minZ, cz - 4.0], // north/lift landing wing
            [minX, cx - 4.8, cz + 4.4, maxZ], // south stair landing
          ]
        : [
            [minX, cx + 4.8, minZ, maxZ],
            [cx + 4.8, maxX, minZ, cz - 4.0],
            [cx + 4.8, maxX, cz + 4.4, maxZ],
          ];
    for (const [xA, xB, zA, zB] of panels) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(xB - xA, 0.26, zB - zA), mat);
      m.position.set((xA + xB) / 2, yTop - 0.13, (zA + zB) / 2);
      g.add(m);
      walkables.push({ minX: xA, maxX: xB, minZ: zA, maxZ: zB, height: yTop, material: 'concrete' });
    }
  };
  addSplitSlab(y1, floorMat);
  addSplitSlab(y2, roofTileMat);

  // Exterior walls with wide 6.4m OPEN grand hotel entrance facing road!
  const doorHalf = 3.2;
  const wing = D / 2 - doorHalf;
  addWall(g, colliders, frontX, y0, minZ + wing / 2, 0.34, fH * 2, wing, glassMat, true);
  addWall(g, colliders, frontX, y0, maxZ - wing / 2, 0.34, fH * 2, wing, glassMat, true);
  addWall(g, colliders, frontX, y1, cz, 0.34, fH, doorHalf * 2, glassMat, true);

  addWall(g, colliders, backX, y0, cz, 0.42, fH * 2, D, wallMat, true);
  addWall(g, colliders, cx, y0, minZ, W, fH * 2, 0.38, wallMat, true);
  addWall(g, colliders, cx, y0, maxZ, W, fH * 2, 0.38, wallMat, true);

  // Rooftop glass safety parapet railings (minY = y2!)
  addWall(g, colliders, minX + 0.18, y2, cz, 0.24, 1.12, D, glassMat, true);
  addWall(g, colliders, maxX - 0.18, y2, cz, 0.24, 1.12, D, glassMat, true);
  addWall(g, colliders, cx, y2, minZ + 0.18, W, 1.12, 0.24, glassMat, true);
  addWall(g, colliders, cx, y2, maxZ - 0.18, W, 1.12, 0.24, glassMat, true);

  // Ground Lobby reception desk + red welcome carpet
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 0.03, 3.6),
    new THREE.MeshLambertMaterial({ color: 0x991b1b })
  );
  carpet.position.set(cx + faceDir * 4.5, y0 + 0.02, cz);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 4.4), woodMat);
  desk.position.set(cx + faceDir * 1.2, y0 + 0.525, cz + 4.8);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 4.5), accentMat);
  deskTop.position.set(cx + faceDir * 1.2, y0 + 1.07, cz + 4.8);
  g.add(carpet, desk, deskTop);

  // Entry porte-cochere canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, doorHalf * 2 + 2.0), darkMat);
  canopy.position.set(frontX + faceDir * 1.6, y1 - 0.12, cz);
  const canopyGold = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.09, doorHalf * 2 + 2.06), accentMat);
  canopyGold.position.set(frontX + faceDir * 1.6, y1 - 0.26, cz);
  g.add(canopy, canopyGold);

  // WALKABLE 3D STAIRCASES: Ground -> Dining Hall -> Sky Rooftop
  const stepMat = new THREE.MeshLambertMaterial({ color: 0xe7e5e4 });
  buildWalkableStairZ(g, ramps, stairX, 2.2, cz + 4.1, cz - 3.6, y0, y1, stepMat, metalMat);
  buildWalkableStairZ(g, ramps, stairX, 2.2, cz + 4.1, cz - 3.6, y1, y2, stepMat, metalMat);

  // WORKING ANIMATED GLASS ELEVATOR / LIFT: Ground Lobby (G) <-> Dining Hall (2) <-> Rooftop Restaurant (R)
  const floors: ElevatorFloorSpec[] = [
    { shortCode: 'G', label: 'Grand Lobby', bn: 'গ্রাউন্ড লবি', y: y0 },
    { shortCode: '2', label: 'Dining Hall', bn: 'ডাইনিং হল', y: y1 },
    { shortCode: 'R', label: 'Sky Rooftop Cafe', bn: 'রুফটপ রেস্টুরেন্ট', y: y2 },
  ];
  buildWorkingElevator(
    g,
    elevators,
    `${id}_lift`,
    name,
    bn,
    liftX,
    liftZ,
    faceDir,
    floors,
    glassMat,
    metalMat,
    accentHex
  );
  // Floor rings right in front of lift on every floor!
  const liftExitX = liftX + faceDir * (1.3 + 1.45);
  for (const fl of floors) {
    addFloorInteractRing(g, liftExitX, fl.y, liftZ, 0x38bdf8, 0.95);
  }

  // Dining Hall (Floor 2) & Open-Air Sky Rooftop Restaurant (Floor 3) tables, umbrellas, string lights & food counters!
  const buildDiningSet = (tx: number, ty: number, tz: number, withUmbrella: boolean, umbHex: number) => {
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.07, 10), woodMat);
    tTop.position.set(tx, ty + 0.76, tz);
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.76, 7), darkMat);
    tLeg.position.set(tx, ty + 0.38, tz);
    g.add(tTop, tLeg);
    for (const [cxo, czo] of [[-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]] as const) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.42), darkMat);
      ch.position.set(tx + cxo, ty + 0.23, tz + czo);
      g.add(ch);
    }
    if (withUmbrella) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.55, 6), metalMat);
      pole.position.set(tx, ty + 1.28, tz);
      const can = new THREE.Mesh(
        new THREE.ConeGeometry(1.55, 0.52, 8),
        new THREE.MeshLambertMaterial({ color: umbHex })
      );
      can.position.set(tx, ty + 2.52, tz);
      g.add(pole, can);
    }
  };

  // Floor 2 indoor restaurant tables + counter
  for (const [ox, oz] of [[2.8, -3.5], [2.8, 2.2], [6.4, -3.5], [6.4, 2.2]] as const) {
    buildDiningSet(cx + faceDir * ox, y1, cz + oz, false, 0);
  }
  const f2BarX = cx + faceDir * 4.5;
  const f2BarZ = cz + 6.4;
  const f2Bar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.05, 1.0), woodMat);
  f2Bar.position.set(f2BarX, y1 + 0.525, f2BarZ);
  const f2Glow = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.08, 1.04), accentMat);
  f2Glow.position.set(f2BarX, y1 + 1.06, f2BarZ);
  g.add(f2Bar, f2Glow);
  addFloorInteractRing(g, f2BarX, y1, f2BarZ - 1.55, 0x22c55e, 1.05);
  restaurants.push({
    id: `${id}_rest_f2`,
    venueName: `${name} · Dining Hall`,
    bn: `${bn} · ডাইনিং`,
    floorLabel: '2nd Floor Dining Hall',
    x: f2BarX,
    y: y1,
    z: f2BarZ - 1.55,
  });

  // Floor 3 Open-Air Sky Rooftop Cafe tables with colorful parasols & warm pergola string lights!
  const paraColors = [0xd97706, 0x0d9488, 0xb91c1c, 0x2563eb];
  const roofSpots: Array<[number, number]> = [[2.2, -4.0], [2.2, 2.0], [6.2, -4.0], [6.2, 2.0]];
  roofSpots.forEach(([ox, oz], idx) => {
    buildDiningSet(cx + faceDir * ox, y2, cz + oz, true, paraColors[idx % paraColors.length]);
  });

  // Rooftop pergola corner poles & glowing warm overhead fairy-light bars
  const pMinX = faceDir > 0 ? cx - 2.0 : minX + 1.2;
  const pMaxX = faceDir > 0 ? maxX - 1.2 : cx + 2.0;
  for (const px of [pMinX, pMaxX]) {
    for (const pz of [minZ + 1.4, maxZ - 1.4]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.2, 6), darkMat);
      pole.position.set(px, y2 + 1.6, pz);
      g.add(pole);
    }
  }
  for (let lz = minZ + 2.0; lz <= maxZ - 2.0; lz += 3.5) {
    const stringBar = new THREE.Mesh(new THREE.BoxGeometry(pMaxX - pMinX, 0.08, 0.08), fairyMat);
    stringBar.position.set((pMinX + pMaxX) / 2, y2 + 3.1, lz);
    g.add(stringBar);
  }

  // Rooftop Kitchen / Espresso Ordering Counter
  const rBarX = cx + faceDir * 4.2;
  const rBarZ = cz + 6.5;
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.08, 1.15), woodMat);
  rBar.position.set(rBarX, y2 + 0.54, rBarZ);
  const rCan = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 2.2), darkMat);
  rCan.position.set(rBarX, y2 + 2.9, rBarZ);
  const rGlow = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.09, 1.2), fairyMat);
  rGlow.position.set(rBarX, y2 + 1.1, rBarZ);
  g.add(rBar, rCan, rGlow);
  addFloorInteractRing(g, rBarX, y2, rBarZ - 1.6, 0x22c55e, 1.15);
  restaurants.push({
    id: `${id}_rest_roof`,
    venueName: `${name} · Sky Rooftop`,
    bn: `${bn} · রুফটপ ক্যাফে`,
    floorLabel: 'Sky Rooftop Terrace',
    x: rBarX,
    y: y2,
    z: rBarZ - 1.6,
  });

  // Grand Exterior Rooftop Signboard & Entrance Sign (clean right-reading FrontSide!)
  const mainSign = createCleanSignboard(texLib, 12.0, 2.5, {
    bn,
    en: name.toUpperCase(),
    sub,
    bg: '#1c1208',
    border: accentCss,
    text: '#ffffff',
    accent: accentCss,
  });
  mainSign.position.set(frontX + faceDir * 0.35, y2 + 2.1, cz);
  mainSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(mainSign);

  const entSign = createCleanSignboard(texLib, 6.2, 1.1, {
    bn: 'লিফট ও সিঁড়ি খোলা আছে',
    en: 'OPEN · LIFT & ROOFTOP CAFE',
    sub: 'ORDER FOOD · HEAL 100%',
    bg: '#0f172a',
    border: '#38bdf8',
    text: '#ffffff',
    accent: '#7dd3fc',
  });
  entSign.position.set(frontX + faceDir * 3.25, y1 + 0.5, cz);
  entSign.rotation.y = faceDir > 0 ? Math.PI / 2 : -Math.PI / 2;
  g.add(entSign);

  // Subtle exterior floor accent band
  const band = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.24, D + 0.4), accentMat);
  band.position.set(cx, y1, cz);
  const band2 = band.clone();
  band2.position.y = y2;
  g.add(band, band2);

  minimapBuildings.push({ x: cx, z: cz, w: W, d: D, color: accentCss });
}

export function buildAllEnterableInteriors(ctx: EnterableInteriorsContext): void {
  // 1. Almas Point Shopping Mall (West side of Link Road north of Shaheed Minar)
  buildEnterableShoppingMall(ctx, {
    id: 'almas_point',
    name: 'Almas Point',
    bn: 'আলমাস পয়েন্ট শপিং মল',
    sub: 'ESCALATORS · CLOTHING · SHADES · CHASHARA',
    cx: -36,
    cz: -58,
    faceDir: 1,
    facadeHex: 0xd8d2c7,
    accentHex: 0xf59e0b,
    accentCss: '#f59e0b',
    tileHex: '#f4f0e8',
  });

  // 2. Shimanto Tower Shopping Mall (East side of Link Road directly opposite Almas Point!)
  buildEnterableShoppingMall(ctx, {
    id: 'shimanto_tower',
    name: 'Shimanto Tower',
    bn: 'সীমান্ত টাওয়ার শপিং কমপ্লেক্স',
    sub: 'ESCALATORS · PANJABI · JEANS · CHASHARA',
    cx: 34,
    cz: -56,
    faceDir: -1,
    facadeHex: 0xcbd5e1,
    accentHex: 0x0ea5e9,
    accentCss: '#0ea5e9',
    tileHex: '#eef2f6',
  });

  // 3. Narayanganj Luxury Car Showroom (East side of Link Road opposite DC Office)
  buildEnterableShowroom(ctx, {
    id: 'luxury_cars',
    name: 'Luxury Car Showroom',
    bn: 'নারায়ণগঞ্জ লাক্সারি কার শোরুম',
    sub: 'GT APEX SUPERCAR · PRADO SUV · TOURING SEDAN',
    cx: 35,
    cz: -92,
    faceDir: -1,
    kind: 'cars',
    accentHex: 0xf59e0b,
    accentCss: '#f59e0b',
  });

  // 4. Chashara Superbike Showroom (West side of Link Road north of DC Office)
  buildEnterableShowroom(ctx, {
    id: 'superbikes',
    name: 'Superbike Showroom',
    bn: 'চাষাঢ়া সুপারবাইক শোরুম',
    sub: 'R15 V4 · NINJA ZX · DUKE 390 · HEAVY BIKES',
    cx: -36,
    cz: -124,
    faceDir: 1,
    kind: 'bikes',
    accentHex: 0xef4444,
    accentCss: '#ef4444',
  });

  // 5. Chashara Grand Hotel & Sky Rooftop Restaurant (East side of Link Road)
  buildEnterableHotelRooftop(ctx, {
    id: 'chashara_grand',
    name: 'Chashara Grand Hotel',
    bn: 'চাষাঢ়া গ্র্যান্ড হোটেল ও রুফটপ',
    sub: 'WORKING LIFT · STAIRS · SKY ROOFTOP CAFE',
    cx: 35,
    cz: -126,
    faceDir: -1,
    wallHex: 0xe6dfd3,
    accentHex: 0xf59e0b,
    accentCss: '#f59e0b',
  });

  // 6. Hotel Sonargaon Palace & Rooftop Kacchi (Bangabandhu Road south of 2 No. Rail Gate)
  buildEnterableHotelRooftop(ctx, {
    id: 'sonargaon_palace',
    name: 'Hotel Sonargaon Palace',
    bn: 'হোটেল সোনারগাঁও প্যালেস',
    sub: 'WORKING LIFT · ROOFTOP KACCHI & GRILL',
    cx: 32,
    cz: 62,
    faceDir: -1,
    wallHex: 0xdccbb8,
    accentHex: 0x10b981,
    accentCss: '#10b981',
  });

  // 7. Shitalakshya Sky Cafe & Suites (Bangabandhu Road west side south of Swarnapatti)
  buildEnterableHotelRooftop(ctx, {
    id: 'shitalakshya_sky',
    name: 'Shitalakshya Sky Cafe',
    bn: 'শীতলক্ষ্যা স্কাই রুফটপ ক্যাফে',
    sub: 'WORKING LIFT · STAIRS · COLD COFFEE & TEHARI',
    cx: -34,
    cz: 88,
    faceDir: 1,
    wallHex: 0xd4dbe3,
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
  });
}

/** Per-frame lightweight animation for rotating showroom turntables, moving escalator steps, and sliding elevator doors. */
export function updateEnterableInteriors(
  escalators: EscalatorDef[],
  elevators: ElevatorDef[],
  showroomStands: ShowroomStandDef[],
  dt: number
): void {
  // 1. Slowly rotate all glass showroom display turntables
  for (let i = 0; i < showroomStands.length; i++) {
    showroomStands[i].turntable.rotation.y += dt * 0.42;
  }

  // 2. Continuously cycle visible 3D escalator steps along their inclined ramp
  for (let i = 0; i < escalators.length; i++) {
    const esc = escalators[i];
    const span = esc.axis === 'z' ? esc.maxZ - esc.minZ - 0.5 : esc.maxX - esc.minX - 0.5;
    if (span <= 0.1) continue;
    esc.phase = (esc.phase + (esc.dir * esc.speed * dt) / span) % 1;
    if (esc.phase < 0) esc.phase += 1;

    const zA = esc.minZ + 0.25;
    const zB = esc.maxZ - 0.25;
    for (let s = 0; s < esc.steps.length; s++) {
      let t = (s / esc.stepCount + esc.phase) % 1;
      if (t < 0) t += 1;
      const sm = esc.steps[s];
      sm.position.y = THREE.MathUtils.lerp(esc.yStart, esc.yEnd, t);
      if (esc.axis === 'z') {
        sm.position.z = THREE.MathUtils.lerp(zA, zB, t);
      } else {
        sm.position.x = THREE.MathUtils.lerp(esc.minX + 0.25, esc.maxX - 0.25, t);
      }
    }
  }

  // 3. Animate elevator sliding doors and smooth vertical cabin movement
  const doorSpeed = 2.6;
  const liftSpeed = 4.6;
  for (let i = 0; i < elevators.length; i++) {
    const el = elevators[i];
    if (el.state === 'opening') {
      el.doorOpenT = Math.min(1, el.doorOpenT + dt * doorSpeed);
      if (el.doorOpenT >= 1) {
        el.state = 'open';
        el.openTimer = 4.2;
      }
    } else if (el.state === 'open') {
      el.openTimer -= dt;
      if (el.openTimer <= 0) {
        el.state = 'closing';
      }
    } else if (el.state === 'closing') {
      el.doorOpenT = Math.max(0, el.doorOpenT - dt * doorSpeed);
      if (el.doorOpenT <= 0) {
        if (el.targetFloorIdx !== el.currentFloorIdx) {
          el.state = 'moving';
        } else {
          el.state = 'idle';
        }
      }
    } else if (el.state === 'moving') {
      const targetY = el.floors[el.targetFloorIdx].y;
      const diff = targetY - el.cabinY;
      const step = liftSpeed * dt;
      if (Math.abs(diff) <= step) {
        el.cabinY = targetY;
        el.currentFloorIdx = el.targetFloorIdx;
        el.state = 'opening';
      } else {
        el.cabinY += Math.sign(diff) * step;
      }
      el.cabinGroup.position.y = el.cabinY;
    }

    // Apply sliding door offset to cabin & active floor outer doors
    const offset = el.doorOpenT * el.doorTravel;
    if (el.doorAxis === 'z') {
      el.cabinLeftDoor.position.z = -0.52 - offset;
      el.cabinRightDoor.position.z = 0.52 + offset;
    }
    for (let f = 0; f < el.floorDoors.length; f++) {
      const d = el.floorDoors[f];
      const fOff = f === el.currentFloorIdx && el.state !== 'moving' ? offset : 0;
      d.left.position.z = el.z - 0.54 - fOff;
      d.right.position.z = el.z + 0.54 + fOff;
    }
  }
}
