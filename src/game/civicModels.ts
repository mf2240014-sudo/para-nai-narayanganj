import * as THREE from 'three';
import type { LandmarkBuildContext } from './landmarks';

export interface LawVehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  redBeaconMat: THREE.MeshStandardMaterial;
  blueBeaconMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
}

export interface AnimatedBeaconPair {
  red: THREE.MeshStandardMaterial;
  blue: THREE.MeshStandardMaterial;
  phase: number;
}

export interface GarageVisualRefs {
  group: THREE.Group;
  padRing: THREE.Mesh;
  archMat: THREE.MeshStandardMaterial;
}

/** Crisp procedural livery decal texture for Police / RAB-11 / BGB vehicles & signs. */
function createBadgeTexture(
  label: string,
  sub: string,
  bg: string,
  fg: string,
  stripe: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 0, 256, 8);
  ctx.fillRect(0, 56, 256, 8);
  ctx.fillStyle = fg;
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, sub ? 27 : 33);
  if (sub) {
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = stripe;
    ctx.fillText(sub, 128, 46);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1–2 Star Law Enforcement: Narayanganj Police Double-Cab Patrol Pickup Truck
 */
export function createPolicePickup(shadowTex?: THREE.Texture): LawVehicleRig {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.34, metalness: 0.22 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f2d5c, roughness: 0.36, metalness: 0.28 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.72, metalness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x162738, roughness: 0.14, metalness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

  const liveryTex = createBadgeTexture('POLICE', 'NARAYANGANJ', '#0f2d5c', '#ffffff', '#ef4444');
  const liveryMat = new THREE.MeshStandardMaterial({ map: liveryTex, roughness: 0.35, metalness: 0.18 });

  if (shadowTex) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 5.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.42, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.04;
    g.add(sh);
  }

  // Chassis + lower navy skirt
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.72, 4.75), whiteMat);
  lower.position.set(0, 0.78, 0);
  lower.castShadow = true;
  g.add(lower);

  // Side POLICE stripe decals
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 3.6), liveryMat);
  sideL.position.set(-1.02, 0.82, -0.1);
  const sideR = sideL.clone();
  sideR.position.x = 1.02;
  g.add(sideL, sideR);

  // Hood navy trim
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 1.45), navyMat);
  hood.position.set(0, 1.15, 1.55);
  g.add(hood);

  // Front steel bullbar bumper
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.38, 0.32), darkMat);
  bumper.position.set(0, 0.56, 2.42);
  g.add(bumper);

  // Double-cab upper cabin
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.76, 1.95), whiteMat);
  cab.position.set(0, 1.5, 0.18);
  cab.castShadow = true;
  g.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.58, 0.08), glassMat);
  windshield.position.set(0, 1.52, 1.17);
  windshield.rotation.x = -0.22;
  g.add(windshield);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.46, 1.48), glassMat);
  sideWin.position.set(0, 1.54, 0.12);
  g.add(sideWin);

  // Open patrol pickup bed + steel guard rails
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.14, 1.65), darkMat);
  bedFloor.position.set(0, 0.92, -1.52);
  g.add(bedFloor);
  for (const sx of [-0.88, 0.88]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 1.58), darkMat);
    rail.position.set(sx, 1.44, -1.5);
    g.add(rail);
  }
  const canopyBar = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.1, 0.12), darkMat);
  canopyBar.position.set(0, 1.76, -1.55);
  g.add(canopyBar);

  // Red & Blue emergency siren lightbar on cab roof
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.28), darkMat);
  barBase.position.set(0, 1.94, 0.32);
  g.add(barBase);

  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: new THREE.Color(0xff1e1e),
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: new THREE.Color(0x3b82f6),
    emissiveIntensity: 0.4,
    roughness: 0.15,
  });
  const redLens = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.24), redBeaconMat);
  redLens.position.set(-0.34, 2.04, 0.32);
  const blueLens = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.24), blueBeaconMat);
  blueLens.position.set(0.34, 2.04, 0.32);
  g.add(redLens, blueLens);

  // Headlights & taillights
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: new THREE.Color(0xfff3c4),
    emissiveIntensity: 1.6,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xdc2626),
    emissiveIntensity: 1.1,
  });
  for (const sx of [-0.7, 0.7]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), headlightMat);
    hl.position.set(sx, 0.88, 2.38);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.08), tailMat);
    tl.position.set(sx, 0.9, -2.38);
    g.add(hl, tl);
  }

  // Wheels
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.28, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.3, 8);
  rimGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.02, 1.48],
    [1.02, 1.48],
    [-1.02, -1.42],
    [1.02, -1.42],
  ] as const) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.4, wz);
    wg.add(new THREE.Mesh(wheelGeo, tireMat), new THREE.Mesh(rimGeo, rimMat));
    g.add(wg);
    wheels.push(wg);
  }

  return { group: g, wheels, redBeaconMat, blueBeaconMat, headlightMat };
}

/**
 * 3–4 Star Law Enforcement: RAB-11 Battalion Matte-Black Tactical Armored Jeep
 */
export function createRabJeep(shadowTex?: THREE.Texture): LawVehicleRig {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';

  const matteBlack = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.42, metalness: 0.48 });
  const gunmetal = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.45, metalness: 0.65 });
  const tintGlass = new THREE.MeshStandardMaterial({ color: 0x090d12, roughness: 0.1, metalness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141517, roughness: 0.92 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.3, metalness: 0.8 });

  const rabTex = createBadgeTexture('RAB-11', 'RAPID ACTION BATTALION', '#0b0d10', '#ffffff', '#f59e0b');
  const rabMat = new THREE.MeshStandardMaterial({ map: rabTex, roughness: 0.32, metalness: 0.25 });

  if (shadowTex) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, 5.5),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.48, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.04;
    g.add(sh);
  }

  // Heavy SUV armored hull
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.84, 4.7), matteBlack);
  body.position.set(0, 0.88, 0);
  body.castShadow = true;
  g.add(body);

  // Side RAB-11 gold-trimmed insignia panels
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 3.4), rabMat);
  sideL.position.set(-1.1, 0.94, 0);
  const sideR = sideL.clone();
  sideR.position.x = 1.1;
  g.add(sideL, sideR);

  // Heavy push ram bumper + twin grille bars
  const ram = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.56, 0.38), gunmetal);
  ram.position.set(0, 0.72, 2.46);
  g.add(ram);

  // Enclosed tactical cabin + tinted bulletproof windows
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.84, 3.0), matteBlack);
  cabin.position.set(0, 1.66, -0.32);
  cabin.castShadow = true;
  g.add(cabin);

  const wind = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.58, 0.08), tintGlass);
  wind.position.set(0, 1.66, 1.19);
  wind.rotation.x = -0.18;
  g.add(wind);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.44, 2.55), tintGlass);
  sideWin.position.set(0, 1.68, -0.34);
  g.add(sideWin);

  // Roof tactical rack + radio whip antenna
  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.1, 2.2), gunmetal);
  rack.position.set(0, 2.13, -0.45);
  g.add(rack);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.3, 4), gunmetal);
  ant.position.set(-0.75, 2.7, -1.4);
  g.add(ant);

  // High-intensity LED strobe lightbar
  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff1122,
    emissive: new THREE.Color(0xff1122),
    emissiveIntensity: 2.8,
    roughness: 0.12,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.4,
    roughness: 0.12,
  });
  const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.24), redBeaconMat);
  rBar.position.set(-0.36, 2.2, 0.86);
  const bBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.24), blueBeaconMat);
  bBar.position.set(0.36, 2.2, 0.86);
  g.add(rBar, bBar);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: new THREE.Color(0xbae6fd),
    emissiveIntensity: 2.0,
  });
  for (const sx of [-0.76, 0.76]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), headlightMat);
    hl.position.set(sx, 0.98, 2.38);
    g.add(hl);
  }

  // Off-road chunky tires
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.34, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 8);
  rimGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.08, 1.48],
    [1.08, 1.48],
    [-1.08, -1.45],
    [1.08, -1.45],
  ] as const) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.46, wz);
    wg.add(new THREE.Mesh(wheelGeo, tireMat), new THREE.Mesh(rimGeo, rimMat));
    g.add(wg);
    wheels.push(wg);
  }

  return { group: g, wheels, redBeaconMat, blueBeaconMat, headlightMat };
}

/**
 * 5 Star Law Enforcement: BGB (Border Guard Bangladesh) Heavy Armored Patrol Carrier
 */
export function createBgbHeavyTruck(shadowTex?: THREE.Texture): LawVehicleRig {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';

  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3a4a2e, roughness: 0.62, metalness: 0.28 });
  const maroonMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.48, metalness: 0.25 });
  const armorDark = new THREE.MeshStandardMaterial({ color: 0x242824, roughness: 0.55, metalness: 0.52 });
  const slitGlass = new THREE.MeshStandardMaterial({ color: 0x101c1a, roughness: 0.12, metalness: 0.8 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151615, roughness: 0.94 });

  const bgbTex = createBadgeTexture('BGB', 'BORDER GUARD BANGLADESH', '#3a4a2e', '#fef08a', '#991b1b');
  const bgbMat = new THREE.MeshStandardMaterial({ map: bgbTex, roughness: 0.48 });

  if (shadowTex) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 7.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.04;
    g.add(sh);
  }

  // Heavy lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.92, 6.2), armorDark);
  chassis.position.set(0, 0.96, 0);
  chassis.castShadow = true;
  g.add(chassis);

  // Front armored hood + cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.38, 2.3), oliveMat);
  cab.position.set(0, 1.88, 1.65);
  cab.castShadow = true;
  g.add(cab);

  const wind = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 0.1), slitGlass);
  wind.position.set(0, 2.02, 2.81);
  g.add(wind);

  // Rear heavy troop/patrol compartment
  const rear = new THREE.Mesh(new THREE.BoxGeometry(2.52, 1.56, 3.65), oliveMat);
  rear.position.set(0, 2.06, -1.32);
  rear.castShadow = true;
  g.add(rear);

  // Maroon BGB crest stripe & side panels
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.24, 6.0), maroonMat);
  stripe.position.set(0, 1.48, -0.05);
  g.add(stripe);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 3.0), bgbMat);
  pL.position.set(-1.27, 2.1, -1.32);
  const pR = pL.clone();
  pR.position.x = 1.27;
  g.add(pL, pR);

  // Heavy wedge plow bumper
  const plow = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.72, 0.45), armorDark);
  plow.position.set(0, 0.85, 3.22);
  g.add(plow);

  // Roof observation hatch ring
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.28, 10), armorDark);
  hatch.position.set(0, 2.95, -0.6);
  g.add(hatch);

  // Flashing beacons
  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: new THREE.Color(0xff2222),
    emissiveIntensity: 3.0,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: new THREE.Color(0x3b82f6),
    emissiveIntensity: 0.4,
  });
  const rLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.26, 8), redBeaconMat);
  rLamp.position.set(-0.72, 2.7, 2.25);
  const bLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.26, 8), blueBeaconMat);
  bLamp.position.set(0.72, 2.7, 2.25);
  g.add(rLamp, bLamp);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: new THREE.Color(0xfde047),
    emissiveIntensity: 2.0,
  });
  for (const sx of [-0.9, 0.9]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.1), headlightMat);
    hl.position.set(sx, 1.08, 3.12);
    g.add(hl);
  }

  // 6 Heavy off-road wheels
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.4, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.28, 2.05],
    [1.28, 2.05],
    [-1.28, -0.75],
    [1.28, -0.75],
    [-1.28, -2.15],
    [1.28, -2.15],
  ] as const) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.56, wz);
    wg.add(new THREE.Mesh(wheelGeo, tireMat));
    g.add(wg);
    wheels.push(wg);
  }

  return { group: g, wheels, redBeaconMat, blueBeaconMat, headlightMat };
}

/** Steel roadblock jersey barrier + flashing strobe cones used by RAB-11 & BGB blockades. */
export function createRoadblockBarrier(width = 3.2): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: new THREE.Color(0x991b1b),
    emissiveIntensity: 0.4,
    roughness: 0.55,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, 1.05, 0.62), baseMat);
  body.position.y = 0.525;
  body.castShadow = true;
  g.add(body);
  for (let x = -width * 0.36; x <= width * 0.38; x += 0.9) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.66), redMat);
    band.position.set(x, 0.72, 0);
    g.add(band);
  }
  const warn = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff9f1c })
  );
  warn.position.set(0, 1.18, 0);
  g.add(warn);
  return g;
}

/**
 * Administrative Landmark 1: Narayanganj Zila Parishad & DC Office (Link Road)
 */
export function createDcOffice(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.65 });
  const govtGreen = new THREE.MeshStandardMaterial({ color: 0x0b6641, roughness: 0.52, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a426, roughness: 0.28, metalness: 0.75 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x1e3545,
    emissive: new THREE.Color(0xffdfa0),
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  ctx.emissiveAccentMats.push(winMat);

  // Paved courtyard & raised lawn plinth
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(36, 0.22, 26), ctx.concreteMat);
  plaza.position.set(0, 0.11, 2);
  plaza.receiveShadow = true;
  g.add(plaza);

  // Main secretariat wings (3-story symmetrical Bangladesh Govt. facade)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(30, 10.6, 11.5), creamMat);
  wing.position.set(0, 5.5, -4);
  wing.castShadow = true;
  wing.receiveShadow = true;
  g.add(wing);

  // Horizontal emerald accent floor bands
  for (const fy of [3.8, 7.2, 10.75]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.48, 12.1), govtGreen);
    band.position.set(0, fy, -4);
    g.add(band);
  }

  // Grand central projecting entrance portico + arched rooftop dome
  const center = new THREE.Mesh(new THREE.BoxGeometry(10.8, 11.8, 4.2), creamMat);
  center.position.set(0, 6.1, 2.8);
  center.castShadow = true;
  g.add(center);

  for (const cx of [-4.2, -1.6, 1.6, 4.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 10.8, 10), ctx.marbleMat);
    col.position.set(cx, 5.6, 5.1);
    g.add(col);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), govtGreen);
  dome.position.set(0, 12.0, 1.2);
  g.add(dome);
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 1.8, 8), goldMat);
  finial.position.set(0, 15.8, 1.2);
  g.add(finial);

  // Golden Government Emblem seal disc on facade
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.18, 18), goldMat);
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, 9.6, 5.0);
  g.add(seal);

  // Symmetric lit office windows
  for (let wx = -12.5; wx <= 12.5; wx += 3.1) {
    if (Math.abs(wx) < 5.5) continue;
    for (const wy of [2.1, 5.5, 8.9]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 0.16), winMat);
      pane.position.set(wx, wy, 1.8);
      g.add(pane);
    }
  }

  // Bangladesh National Flagpole on front island
  const island = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.45, 16), ctx.grassMat);
  island.position.set(0, 0.42, 10.6);
  g.add(island);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 12.5, 8), ctx.ironMat);
  mast.position.set(0, 6.5, 10.6);
  g.add(mast);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 1.68, 4, 1),
    new THREE.MeshStandardMaterial({ map: ctx.bdFlagTex, side: THREE.DoubleSide, roughness: 0.72 })
  );
  flag.position.set(1.42, 11.8, 10.6);
  g.add(flag);
  ctx.animatedFlags.push(flag);

  return g;
}

/**
 * Administrative Landmark 2: Narayanganj Judge Court (with golden Scales of Justice)
 */
export function createJudgeCourt(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.74 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x8a3022, roughness: 0.76 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c430,
    emissive: new THREE.Color(0x9a6d09),
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.88,
  });
  ctx.emissiveAccentMats.push(goldMat);

  // Courthouse raised marble terrace & grand steps
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(32, 0.9, 20), ctx.marbleMat);
  terrace.position.set(0, 0.45, -1);
  terrace.receiveShadow = true;
  g.add(terrace);
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(16 + s * 1.4, 0.3, 1.2), ctx.marbleMat);
    step.position.set(0, 0.75 - s * 0.28, 9.4 + s * 1.0);
    g.add(step);
  }

  // Main courthouse body (colonial brick & sandstone justice hall)
  const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 9.8, 12.5), terracottaMat);
  hall.position.set(0, 5.8, -3.5);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.85, 13.6), stoneMat);
  cornice.position.set(0, 10.9, -3.5);
  g.add(cornice);

  // Neoclassical 6-column portico + grand triangular pediment
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.75, 5.4), stoneMat);
  porticoRoof.position.set(0, 10.6, 5.1);
  g.add(porticoRoof);
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3.4, 4), stoneMat);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.18, 1, 0.42);
  pediment.position.set(0, 12.6, 5.1);
  pediment.castShadow = true;
  g.add(pediment);

  for (let i = 0; i < 6; i++) {
    const cx = -6.25 + i * 2.5;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 9.6, 10), stoneMat);
    col.position.set(cx, 5.6, 6.8);
    col.castShadow = true;
    g.add(col);
  }

  // Iconic Golden Scales of Justice (দাঁড়িপাল্লা) atop pediment!
  const scaleGroup = new THREE.Group();
  scaleGroup.position.set(0, 14.3, 5.2);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.8, 8), goldMat);
  stem.position.y = 1.4;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), goldMat);
  beam.position.y = 2.6;
  scaleGroup.add(stem, beam);
  for (const sx of [-1.6, 1.6]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 5), goldMat);
    chain.position.set(sx, 2.0, 0);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.35, 0.18, 10), goldMat);
    pan.position.set(sx, 1.4, 0);
    scaleGroup.add(chain, pan);
  }
  g.add(scaleGroup);

  // Dark arched courthouse entrance doors
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.6 });
  for (const dx of [-3.2, 0, 3.2]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.6, 0.2), doorMat);
    door.position.set(dx, 2.7, 2.82);
    g.add(door);
  }

  // Glowing golden Bail & Legal Desk circle right at foot of courthouse steps!
  const bailRing = new THREE.Mesh(
    new THREE.RingGeometry(2.0, 2.55, 28),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  bailRing.rotation.x = -Math.PI / 2;
  bailRing.position.set(0, 0.12, 13.8);
  g.add(bailRing);

  return g;
}

/**
 * Security Landmark 3: Fatullah Model Thana (Police Station + 2 parked Police Pickups)
 */
export function createFatullahThana(
  ctx: LandmarkBuildContext,
  beaconsOut: AnimatedBeaconPair[]
): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62 });
  const policeBlue = new THREE.MeshStandardMaterial({ color: 0x0f3b7a, roughness: 0.45, metalness: 0.18 });
  const policeRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.48 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x162a42,
    emissive: new THREE.Color(0xbae6fd),
    emissiveIntensity: 0.3,
    roughness: 0.2,
  });
  ctx.emissiveAccentMats.push(winMat);

  // Paved station forecourt
  const lot = new THREE.Mesh(new THREE.BoxGeometry(30, 0.18, 28), ctx.concreteMat);
  lot.position.set(0, 0.09, 2);
  lot.receiveShadow = true;
  g.add(lot);

  // Main blue-and-white Police Station building
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 8.6, 11), whiteMat);
  body.position.set(0, 4.48, -5);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const blueBand = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.35, 11.4), policeBlue);
  blueBand.position.set(0, 8.2, -5);
  const redTrim = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.38, 11.5), policeRed);
  redTrim.position.set(0, 7.35, -5);
  const midBand = new THREE.Mesh(new THREE.BoxGeometry(22.3, 0.45, 11.3), policeBlue);
  midBand.position.set(0, 4.1, -5);
  g.add(blueBand, redTrim, midBand);

  // Entrance canopy + guard booth
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.42, 3.6), policeBlue);
  canopy.position.set(0, 3.6, 2.2);
  g.add(canopy);
  for (const sx of [-3.1, 3.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 3.5, 8), whiteMat);
    post.position.set(sx, 1.85, 3.6);
    g.add(post);
  }

  for (let wx = -8.5; wx <= 8.5; wx += 3.4) {
    if (Math.abs(wx) < 2) continue;
    for (const wy of [2.2, 5.7]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.55, 0.16), winMat);
      w.position.set(wx, wy, 0.56);
      g.add(w);
    }
  }

  // Rooftop flashing Red/Blue Police beacon domes + radio antenna
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xff2222,
    emissive: new THREE.Color(0xff1e1e),
    emissiveIntensity: 2.5,
  });
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: new THREE.Color(0x3b82f6),
    emissiveIntensity: 0.4,
  });
  beaconsOut.push({ red: redMat, blue: blueMat, phase: 0 });
  const rDome = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.6, 10), redMat);
  rDome.position.set(-4.2, 9.2, 0.1);
  const bDome = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.6, 10), blueMat);
  bDome.position.set(4.2, 9.2, 0.1);
  g.add(rDome, bDome);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 7.5, 6), ctx.ironMat);
  mast.position.set(7.5, 12.4, -5);
  g.add(mast);

  // 2 Parked Narayanganj Police Pickup Trucks right in front!
  const p1 = createPolicePickup(ctx.shadowTex);
  p1.group.position.set(-8.2, 0.18, 8.2);
  p1.group.rotation.y = 0.25;
  beaconsOut.push({ red: p1.redBeaconMat, blue: p1.blueBeaconMat, phase: 1.2 });
  g.add(p1.group);

  const p2 = createPolicePickup(ctx.shadowTex);
  p2.group.position.set(8.2, 0.18, 8.2);
  p2.group.rotation.y = -0.25;
  beaconsOut.push({ red: p2.redBeaconMat, blue: p2.blueBeaconMat, phase: 2.8 });
  g.add(p2.group);

  // Glowing cyan/gold bail clearance zone at front entrance
  const bailRing = new THREE.Mesh(
    new THREE.RingGeometry(1.8, 2.3, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
  );
  bailRing.rotation.x = -Math.PI / 2;
  bailRing.position.set(0, 0.22, 6.2);
  g.add(bailRing);

  return g;
}

/**
 * Security Landmark 4: Jalkuri BGB Camp (Highway Checkpoint, Watchtower & Heavy Patrol Truck)
 */
export function createJalkuriBgbCamp(
  ctx: LandmarkBuildContext,
  beaconsOut: AnimatedBeaconPair[]
): THREE.Group {
  const g = new THREE.Group();
  const khakiMat = new THREE.MeshStandardMaterial({ color: 0x4b573b, roughness: 0.78 });
  const maroonMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.56 });
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xb09b72, roughness: 0.94 });

  // Compound pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(32, 0.18, 26), ctx.concreteMat);
  pad.position.set(0, 0.09, 0);
  pad.receiveShadow = true;
  g.add(pad);

  // Main BGB Battalion Barracks
  const hq = new THREE.Mesh(new THREE.BoxGeometry(20, 7.6, 10.5), khakiMat);
  hq.position.set(2, 3.95, -5.5);
  hq.castShadow = true;
  hq.receiveShadow = true;
  g.add(hq);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.0, 11.1), maroonMat);
  trim.position.set(2, 7.55, -5.5);
  g.add(trim);

  // Elevated Watchtower with glowing searchlight sprite
  const tower = new THREE.Group();
  tower.position.set(-11, 0.18, 6);
  for (const [lx, lz] of [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.2, 6), ctx.ironMat);
    leg.position.set(lx, 4.6, lz);
    tower.add(leg);
  }
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 3.8), khakiMat);
  cab.position.y = 9.9;
  cab.castShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.3, 4), maroonMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 11.6;
  tower.add(cab, roof);
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: ctx.glowTex,
      color: 0xfff0b3,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.scale.set(9, 9, 1);
  sp.position.set(-1.9, 10.2, 0);
  tower.add(sp);
  ctx.floodlightSprites.push(sp);
  g.add(tower);

  // Sandbag fortified highway security checkpoint booth + striped boom barrier
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.25, 2.6), sandMat);
  bunker.position.set(-13, 0.8, -3.5);
  const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 2.4), khakiMat);
  booth.position.set(-13, 2.0, -3.5);
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.35, 2.9), maroonMat);
  bRoof.position.set(-13, 3.5, -3.5);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.2), maroonMat);
  boom.position.set(-14.6, 1.35, 0.2);
  boom.rotation.x = -0.35; // Raised slightly so players can drive in cleanly
  g.add(bunker, booth, bRoof, boom);

  // Perimeter jersey barriers
  for (const bz of [-8.5, 9.5]) {
    const jb = createRoadblockBarrier(3.4);
    jb.rotation.y = Math.PI / 2;
    jb.position.set(-14.5, 0.18, bz);
    g.add(jb);
  }

  // Flagpole
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 11.2, 8), ctx.ironMat);
  mast.position.set(11.5, 5.7, 8.5);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.5, 4, 1),
    new THREE.MeshStandardMaterial({ map: ctx.bdFlagTex, side: THREE.DoubleSide })
  );
  flag.position.set(12.78, 10.4, 8.5);
  g.add(mast, flag);
  ctx.animatedFlags.push(flag);

  // Parked BGB Heavy Armored Patrol Carrier
  const truck = createBgbHeavyTruck(ctx.shadowTex);
  truck.group.position.set(2.5, 0.18, 6.2);
  truck.group.rotation.y = -Math.PI / 2 + 0.18;
  beaconsOut.push({ red: truck.redBeaconMat, blue: truck.blueBeaconMat, phase: 0.7 });
  g.add(truck.group);

  return g;
}

/**
 * Security Landmark 5: RAB-11 Battalion Camp (Adamjee / Siddhirganj Zone — Matte-Black HQ + Patrol Jeeps)
 */
export function createRab11Camp(
  ctx: LandmarkBuildContext,
  beaconsOut: AnimatedBeaconPair[]
): THREE.Group {
  const g = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.45, metalness: 0.35 });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x2c323d, roughness: 0.55, metalness: 0.3 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.72 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0x0b121c,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.28,
    roughness: 0.12,
  });
  ctx.emissiveAccentMats.push(winMat);

  // Fortified dark asphalt compound
  const pad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.18, 28), slateMat);
  pad.position.set(0, 0.09, 0);
  pad.receiveShadow = true;
  g.add(pad);

  // Sleek Matte-Black Tactical HQ Building
  const hq = new THREE.Mesh(new THREE.BoxGeometry(22, 9.2, 12), blackMat);
  hq.position.set(-2, 4.78, -5.5);
  hq.castShadow = true;
  hq.receiveShadow = true;
  g.add(hq);

  const goldBand = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.52, 12.4), goldMat);
  goldBand.position.set(-2, 8.7, -5.5);
  const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(22.3, 0.3, 12.3), goldMat);
  lowerBand.position.set(-2, 4.4, -5.5);
  g.add(goldBand, lowerBand);

  // Horizontal tinted command strip windows
  for (const wy of [2.5, 6.4]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(19, 1.15, 0.18), winMat);
    strip.position.set(-2, wy, 0.55);
    g.add(strip);
  }

  // Rooftop communications radar dome
  const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 1.2, 10), slateMat);
  domeBase.position.set(-7.5, 9.95, -5.5);
  const radome = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  radome.position.set(-7.5, 11.7, -5.5);
  g.add(domeBase, radome);

  // Tactical perimeter wall segments (open east gate facing highway)
  const wN = new THREE.Mesh(new THREE.BoxGeometry(34, 2.2, 0.6), slateMat);
  wN.position.set(0, 1.2, -13.7);
  const wW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.2, 28), slateMat);
  wW.position.set(-16.7, 1.2, 0);
  const wS = new THREE.Mesh(new THREE.BoxGeometry(34, 2.2, 0.6), slateMat);
  wS.position.set(0, 1.2, 13.7);
  g.add(wN, wW, wS);

  // 2 Parked Matte-Black RAB-11 Patrol Jeeps ready to scramble!
  const j1 = createRabJeep(ctx.shadowTex);
  j1.group.position.set(-5.5, 0.18, 6.8);
  j1.group.rotation.y = Math.PI / 2 - 0.18;
  beaconsOut.push({ red: j1.redBeaconMat, blue: j1.blueBeaconMat, phase: 0.2 });
  g.add(j1.group);

  const j2 = createRabJeep(ctx.shadowTex);
  j2.group.position.set(6.5, 0.18, 6.8);
  j2.group.rotation.y = Math.PI / 2 + 0.14;
  beaconsOut.push({ red: j2.redBeaconMat, blue: j2.blueBeaconMat, phase: 2.0 });
  g.add(j2.group);

  // Glowing RAB-11 HQ rooftop strobe pair
  const rMat = new THREE.MeshStandardMaterial({
    color: 0xff1e2d,
    emissive: new THREE.Color(0xff1e2d),
    emissiveIntensity: 2.6,
  });
  const bMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 0.4,
  });
  beaconsOut.push({ red: rMat, blue: bMat, phase: 1.5 });
  const rL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.35), rMat);
  rL.position.set(3.2, 9.6, 0.2);
  const bL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.35), bMat);
  bL.position.set(5.4, 9.6, 0.2);
  g.add(rL, bL);

  return g;
}

/**
 * Glowing Drive-In Repair & Paint Garage (Chashara & Fatullah)
 */
export function createRepairGarage(
  ctx: LandmarkBuildContext,
  titleEn: string,
  titleBn: string
): GarageVisualRefs {
  const g = new THREE.Group();
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.42, metalness: 0.65 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2d3642, roughness: 0.68 });
  const archMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.9,
    roughness: 0.15,
  });
  ctx.emissiveAccentMats.push(archMat);

  // Checkered workshop floor pad
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.16, 11.5),
    new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.8 })
  );
  floor.position.y = 0.08;
  floor.receiveShadow = true;
  g.add(floor);

  // Back tool wall & side office bay (front & sides remain open drive-in!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.2, 4.6, 0.7), wallMat);
  backWall.position.set(0, 2.38, -5.2);
  backWall.castShadow = true;
  g.add(backWall);

  // Overhead steel canopy roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.65, 12.2), darkSteel);
  roof.position.set(0, 4.95, 0);
  roof.castShadow = true;
  g.add(roof);

  // 4 corner hydraulic/support steel pillars with cyan neon trim strips
  for (const [px, pz] of [
    [-6.6, -4.8],
    [6.6, -4.8],
    [-6.6, 4.8],
    [6.6, 4.8],
  ] as const) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.8, 0.55), darkSteel);
    col.position.set(px, 2.48, pz);
    col.castShadow = true;
    g.add(col);
  }

  // Twin glowing neon arch frame framing the front bay entrance
  const topNeon = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.22, 0.24), archMat);
  topNeon.position.set(0, 4.65, 6.08);
  const leftNeon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.4, 0.18), archMat);
  leftNeon.position.set(-6.6, 2.4, 5.14);
  const rightNeon = leftNeon.clone();
  rightNeon.position.x = 6.6;
  g.add(topNeon, leftNeon, rightNeon);

  // Red hydraulic car lift posts inside the bay (wide enough for supercar drive-in)
  const liftMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4, metalness: 0.5 });
  for (const lx of [-3.4, 3.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.32), liftMat);
    post.position.set(lx, 1.8, -1.6);
    g.add(post);
  }

  // Glowing overhead double-sided Repair & Paint signboard
  const sTex = ctx.texLib.createSignboardTexture({
    bn: titleBn,
    en: titleEn,
    sub: 'REPAIR · RESPRAY PAINT · LOSE WANTED STARS',
    bg: '#083344',
    border: '#22d3ee',
    text: '#ffffff',
    accent: '#22d3ee',
  });
  const sMat = new THREE.MeshStandardMaterial({
    map: sTex,
    emissive: new THREE.Color('#22d3ee'),
    emissiveMap: sTex,
    emissiveIntensity: 0.72,
    roughness: 0.25,
  });
  ctx.signMats.push(sMat);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.0, 0.28), [
    darkSteel,
    darkSteel,
    darkSteel,
    darkSteel,
    sMat,
    sMat,
  ]);
  sign.position.set(0, 6.25, 5.4);
  g.add(sign);

  // Pulsing glowing ground drive-in circle
  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(2.9, 3.55, 32),
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.set(0, 0.21, 0.8);
  g.add(padRing);

  return { group: g, padRing, archMat };
}
