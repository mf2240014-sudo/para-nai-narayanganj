import * as THREE from 'three';
import { createContactShadow } from './builders';

export interface SupercarRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
  nitroFlames: THREE.Mesh[];
}

export interface ArmoredBoatRig {
  group: THREE.Group;
  strobeRed: THREE.MeshStandardMaterial;
  strobeBlue: THREE.MeshStandardMaterial;
  turret: THREE.Group;
  muzzleFlash: THREE.Mesh;
}

export interface HelicopterRig {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
  searchlightCone: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
}

export interface GuardRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  coneMat: THREE.MeshBasicMaterial;
  alertDot: THREE.MeshStandardMaterial;
}

export interface HealthBarRig {
  group: THREE.Group;
  fill: THREE.Mesh;
  fillMat: THREE.MeshBasicMaterial;
}

export function createOverheadHealthBar(width = 3.0): HealthBarRig {
  const group = new THREE.Group();
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.14, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x0f0e0d, side: THREE.DoubleSide })
  );
  group.add(bg);

  const fillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.2), fillMat);
  fill.position.z = 0.02;
  group.add(fill);

  return { group, fill, fillMat };
}

export function createHelipadTexture(accentHex = '#facc15', label = 'H'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#242930';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concrete grid seams
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 3;
  for (let i = 64; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Outer hazard ring
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 198, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dashed ring
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 8;
  ctx.setLineDash([28, 18]);
  ctx.beginPath();
  ctx.arc(256, 256, 158, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp H center mark
  ctx.fillStyle = accentHex;
  ctx.font = '900 220px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 266);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBannerSignTexture(
  title: string,
  subtitle: string,
  bgHex = '#101828',
  accentHex = '#38bdf8'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 48, 470);

  ctx.fillStyle = accentHex;
  ctx.font = '700 24px sans-serif';
  ctx.fillText(subtitle, 256, 92, 470);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSupercar(
  shadowTex: THREE.Texture,
  bodyHex = 0xff3b2f,
  stripeHex = 0x111317
): SupercarRig {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const wheels: THREE.Object3D[] = [];

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    roughness: 0.14,
    metalness: 0.78,
  });
  paintMat.userData.keepGlossy = true;
  paintMat.userData.glossShininess = 145;

  const carbonMat = new THREE.MeshStandardMaterial({
    color: stripeHex,
    roughness: 0.3,
    metalness: 0.55,
  });
  carbonMat.userData.keepGlossy = true;
  carbonMat.userData.glossShininess = 75;

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0b1624,
    roughness: 0.06,
    metalness: 0.8,
  });
  glassMat.userData.keepGlossy = true;
  glassMat.userData.glossShininess = 175;
  glassMat.userData.glossSpecular = 0xdbeafe;

  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7eb,
    roughness: 0.16,
    metalness: 0.92,
  });
  alloyMat.userData.keepGlossy = true;
  alloyMat.userData.glossShininess = 155;

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x131518, roughness: 0.9 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe0f7ff,
    emissive: new THREE.Color(0xbae6fd),
    emissiveIntensity: 1.4,
    roughness: 0.08,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e27,
    emissive: new THREE.Color(0xff1e27),
    emissiveIntensity: 1.4,
    roughness: 0.12,
  });

  group.add(createContactShadow(shadowTex, 2.85, 5.25, 0.72));

  // Aggressive Lamborghini/Ferrari beveled wedge silhouette (+Z forward)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.32, 0.24);
  hullShape.lineTo(2.30, 0.20);
  hullShape.lineTo(2.40, 0.36);
  hullShape.lineTo(2.14, 0.56);
  hullShape.lineTo(1.22, 0.74);
  hullShape.lineTo(-1.12, 0.80);
  hullShape.lineTo(-2.24, 0.78);
  hullShape.lineTo(-2.36, 0.52);
  hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.96,
    bevelEnabled: true,
    bevelThickness: 0.10,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  hullGeo.translate(0, 0, -0.98);
  hullGeo.rotateY(-Math.PI / 2);
  hullGeo.computeVertexNormals();
  group.add(new THREE.Mesh(hullGeo, paintMat));

  // Sleek low teardrop fighter-jet canopy glasshouse
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-1.72, 0.78);
  cabShape.lineTo(1.18, 0.72);
  cabShape.lineTo(0.26, 1.15);
  cabShape.lineTo(-0.56, 1.16);
  cabShape.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cabShape, {
    depth: 1.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabGeo.translate(0, 0, -0.71);
  cabGeo.rotateY(-Math.PI / 2);
  cabGeo.computeVertexNormals();
  group.add(new THREE.Mesh(cabGeo, glassMat));

  // Painted roof spine + roof air scoop + rear mid-engine glass louvers
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.92), paintMat);
  roof.position.set(0, 1.18, -0.14);
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.58), carbonMat);
  scoop.position.set(0, 1.24, -0.54);
  group.add(roof, scoop);

  for (let lz = -0.82; lz >= -1.66; lz -= 0.21) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.12), carbonMat);
    louver.position.set(0, 0.99 + (lz + 0.82) * 0.2, lz);
    louver.rotation.x = 0.26;
    group.add(louver);
  }

  // Front carbon aero splitter, twin intake grille & rear diffuser
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.09, 0.78), carbonMat);
  splitter.position.set(0, 0.19, 2.18);
  const noseIntake = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 0.12), carbonMat);
  noseIntake.position.set(0, 0.34, 2.38);
  const rearDiff = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 0.26), carbonMat);
  rearDiff.position.set(0, 0.27, -2.32);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 1.25), carbonMat);
  stripe.position.set(0, 0.67, 1.56);
  stripe.rotation.x = 0.19;
  group.add(splitter, noseIntake, rearDiff, stripe);

  // Widebody carbon side skirts, dramatic mid-engine side air ducts & aero mirrors
  for (const sx of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 2.42), carbonMat);
    skirt.position.set(sx * 1.08, 0.26, -0.04);
    const duct = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.68), carbonMat);
    duct.position.set(sx * 1.07, 0.56, -0.68);
    duct.rotation.y = sx * -0.14;
    const fenderRear = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 1.26), paintMat);
    fenderRear.position.set(sx * 1.04, 0.64, -1.38);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.14), paintMat);
    mirror.position.set(sx * 1.04, 0.88, 0.52);
    mirror.rotation.y = sx * -0.22;
    group.add(skirt, duct, fenderRear, mirror);
  }

  // Swan-neck elevated GT carbon rear spoiler wing
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.075, 0.46), carbonMat);
  wingBlade.position.set(0, 1.18, -2.18);
  wingBlade.rotation.x = -0.15;
  group.add(wingBlade);
  for (const sx of [-0.66, 0.66]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.46, 0.26), carbonMat);
    pylon.position.set(sx, 0.94, -2.08);
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.56), paintMat);
    endplate.position.set(sx * 1.62, 1.16, -2.18);
    group.add(pylon, endplate);
  }

  // Razor-sharp Y-inspired LED headlight blades & full-width neon rear lightbar
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.075, 0.12), headlightMat);
    hl.position.set(sx * 0.72, 0.52, 2.28);
    hl.rotation.y = sx * 0.24;
    hl.rotation.x = 0.22;
    group.add(hl);
  }
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.09, 0.08), taillightMat);
  tailBar.position.set(0, 0.68, -2.38);
  group.add(tailBar);

  // Subtle underglow cyan neon rim
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 4.2),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  underglow.rotation.x = -Math.PI / 2;
  underglow.position.y = 0.06;
  group.add(underglow);

  // Quad chrome exhausts + twin animated cyan Nitro flames
  const nitroFlames: THREE.Mesh[] = [];
  const flameGeo = new THREE.ConeGeometry(0.14, 1.35, 8);
  flameGeo.rotateX(-Math.PI / 2);
  flameGeo.translate(0, 0, -0.68);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (const sx of [-0.52, -0.34, 0.34, 0.52]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.26, 8), alloyMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(sx, 0.32, -2.4);
    group.add(pipe);
  }
  for (const sx of [-0.43, 0.43]) {
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(sx, 0.32, -2.48);
    flame.visible = false;
    group.add(flame);
    nitroFlames.push(flame);
  }

  // Wide low-profile alloy wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.32, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 10);
  rimGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.02, 1.42],
    [1.02, 1.42],
    [-1.06, -1.36],
    [1.06, -1.36],
  ] as const) {
    const wHolder = new THREE.Group();
    wHolder.position.set(wx, 0.36, wz);
    wHolder.add(new THREE.Mesh(wheelGeo, tireMat), new THREE.Mesh(rimGeo, alloyMat));
    group.add(wHolder);
    wheels.push(wHolder);
  }

  // Headlight volumetric cone
  const coneGeo = new THREE.ConeGeometry(2.1, 11.5, 12, 1, true);
  coneGeo.translate(0, -5.75, 0);
  coneGeo.rotateX(-Math.PI / 2 + 0.08);
  const headlightCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({
      color: 0xd8f3ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  headlightCone.position.set(0, 0.56, 2.35);
  group.add(headlightCone);

  return { group, wheels, headlightMat, headlightCone, taillightMat, nitroFlames };
}

export function createArmoredSpeedboat(): ArmoredBoatRig {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x26313d,
    roughness: 0.42,
    metalness: 0.65,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.5,
    metalness: 0.72,
  });
  const rescueStripe = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.35,
    metalness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    roughness: 0.1,
    metalness: 0.6,
  });

  // Heavy ballistic patrol hull (+Z forward)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.05, 6.4), armorMat);
  hull.position.y = 0.42;
  hull.castShadow = true;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.18, 2.8, 4), armorMat);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1.0, 1.0, 0.48);
  bow.position.set(0, 0.48, 4.5);
  group.add(bow);

  // Side armored sponsons with Coast Guard rescue stripe
  for (const sx of [-1.62, 1.62]) {
    const sponson = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 6.2, 8), trimMat);
    sponson.rotation.x = Math.PI / 2;
    sponson.position.set(sx, 0.48, 0.2);
    group.add(sponson);
  }
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 5.4), rescueStripe);
  stripe.position.set(0, 0.78, 0.3);
  group.add(stripe);

  // Armored tactical bridge cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.25, 2.85), armorMat);
  cabin.position.set(0, 1.48, -0.35);
  cabin.castShadow = true;
  group.add(cabin);

  const ws = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.56, 0.14), glassMat);
  ws.position.set(0, 1.68, 1.12);
  ws.rotation.x = -0.22;
  group.add(ws);

  // Flashing red/blue rescue patrol lightbar
  const strobeRed = new THREE.MeshStandardMaterial({
    color: 0xff2b2b,
    emissive: new THREE.Color(0xff2b2b),
    emissiveIntensity: 3.0,
  });
  const strobeBlue = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 3.0,
  });
  const barR = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.28), strobeRed);
  barR.position.set(-0.42, 2.22, 0.35);
  const barB = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.28), strobeBlue);
  barB.position.set(0.42, 2.22, 0.35);
  group.add(barR, barB);

  // Forward high-pressure water-cannon / tactical pulse turret
  const turret = new THREE.Group();
  turret.position.set(0, 1.08, 2.55);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.36, 10), trimMat);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.65, 8), trimMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.12, 0.78);
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 8, 6),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  muzzleFlash.position.set(0, 0.12, 1.75);
  muzzleFlash.visible = false;
  turret.add(tBase, barrel, muzzleFlash);
  group.add(turret);

  // Twin rear water-jet engines
  for (const sx of [-0.75, 0.75]) {
    const jet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.95, 0.7), trimMat);
    jet.position.set(sx, 0.65, -3.45);
    group.add(jet);
  }

  return { group, strobeRed, strobeBlue, turret, muzzleFlash };
}

export function createVipYacht(): { group: THREE.Group; radar: THREE.Object3D; healthBar: HealthBarRig } {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.15 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.08, metalness: 0.65 });

  // Gleaming luxury hull (+Z forward)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 13.5), whiteMat);
  hull.position.y = 0.75;
  hull.castShadow = true;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(3.9, 4.6, 4), whiteMat);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1.0, 1.0, 0.46);
  bow.position.set(0, 0.85, 8.9);
  group.add(bow);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.72, 0.28, 13.2), goldMat);
  stripe.position.y = 1.28;
  group.add(stripe);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 12.2), teakMat);
  deck.position.y = 1.68;
  group.add(deck);

  // Two-tier panoramic VIP lounge & upper bridge
  const lowerCabin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.85, 7.6), whiteMat);
  lowerCabin.position.set(0, 2.6, -0.4);
  group.add(lowerCabin);

  const lowerWin = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.72, 6.2), glassMat);
  lowerWin.position.set(0, 2.75, 0.05);
  group.add(lowerWin);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 4.4), whiteMat);
  upperDeck.position.set(0, 4.15, -0.6);
  group.add(upperDeck);

  const upperWin = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.56, 3.3), glassMat);
  upperWin.position.set(0, 4.25, -0.2);
  group.add(upperWin);

  // Warm glowing VIP marker beacon & rotating radar bar
  const radar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.24), whiteMat);
  radar.position.set(0, 5.45, -0.4);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 8), goldMat);
  mast.position.set(0, 5.1, -0.4);
  group.add(mast, radar);

  const healthBar = createOverheadHealthBar(5.2);
  healthBar.group.position.set(0, 7.2, 0);
  group.add(healthBar.group);

  return { group, radar, healthBar };
}

export function createHostileBoat(): {
  group: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  healthBar: HealthBarRig;
} {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.65, metalness: 0.4 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.82, 5.0), darkMat);
  hull.position.y = 0.35;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.62, 2.1, 4), darkMat);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1, 1, 0.48);
  bow.position.set(0, 0.4, 3.5);
  group.add(bow);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.22, 4.8), redMat);
  stripe.position.y = 0.58;
  group.add(stripe);

  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 1.3), darkMat);
  consoleBox.position.set(0, 1.12, -0.2);
  group.add(consoleBox);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff3b3b,
    emissive: new THREE.Color(0xff2222),
    emissiveIntensity: 3.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), beaconMat);
  beacon.position.set(0, 1.85, -0.2);
  group.add(beacon);

  const healthBar = createOverheadHealthBar(2.8);
  healthBar.group.position.set(0, 3.2, 0);
  healthBar.fillMat.color.setHex(0xef4444);
  group.add(healthBar.group);

  return { group, beaconMat, healthBar };
}

export function createArmoredBankTruck(shadowTex: THREE.Texture): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  beaconMat: THREE.MeshStandardMaterial;
  healthBar: HealthBarRig;
} {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const wheels: THREE.Object3D[] = [];

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x2b3645,
    roughness: 0.38,
    metalness: 0.72,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.7,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.12, metalness: 0.5 });

  group.add(createContactShadow(shadowTex, 3.2, 7.6, 0.72));

  // Heavy vault cargo box (+Z forward)
  const vault = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.35, 4.95), steelMat);
  vault.position.set(0, 1.72, -0.95);
  vault.castShadow = true;
  group.add(vault);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.34, 4.98), goldMat);
  stripe.position.set(0, 1.78, -0.95);
  group.add(stripe);

  // Armored front cab & bullbar
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.95, 2.1), steelMat);
  cab.position.set(0, 1.52, 2.45);
  cab.castShadow = true;
  group.add(cab);

  const ws = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 0.12), glassMat);
  ws.position.set(0, 2.02, 3.52);
  group.add(ws);

  const bullbar = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.65, 0.35), darkMat);
  bullbar.position.set(0, 0.85, 3.68);
  group.add(bullbar);

  // Amber escort lightbar
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 3.0,
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.36), beaconMat);
  bar.position.set(0, 2.68, 2.6);
  group.add(bar);

  // Side glowing "CITY BANK" sign panels
  const signTex = createBannerSignTexture('CITY BANK', 'ARMORED CONVOY', '#17202e', '#fbbf24');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.35,
  });
  for (const sx of [-1.29, 1.29]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), signMat);
    p.position.set(sx, 2.25, -0.95);
    p.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(p);
  }

  // Heavy 6-wheel axles
  const wGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 12);
  wGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.24, 2.45],
    [1.24, 2.45],
    [-1.24, -0.95],
    [1.24, -0.95],
    [-1.24, -2.25],
    [1.24, -2.25],
  ] as const) {
    const w = new THREE.Mesh(wGeo, darkMat);
    w.position.set(wx, 0.48, wz);
    group.add(w);
    wheels.push(w);
  }

  const healthBar = createOverheadHealthBar(3.6);
  healthBar.group.position.set(0, 4.1, 0);
  group.add(healthBar.group);

  return { group, wheels, beaconMat, healthBar };
}

export function createAmbushSUV(shadowTex: THREE.Texture): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  strobeMat: THREE.MeshStandardMaterial;
  healthBar: HealthBarRig;
} {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const wheels: THREE.Object3D[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x15171c,
    roughness: 0.32,
    metalness: 0.6,
  });
  const redTrim = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.92 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.65 });

  group.add(createContactShadow(shadowTex, 2.55, 4.9, 0.68));

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 4.5), bodyMat);
  lower.position.y = 0.72;
  lower.castShadow = true;
  group.add(lower);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.76, 2.95), bodyMat);
  cabin.position.set(0, 1.46, -0.35);
  group.add(cabin);

  const ws = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.58, 0.12), glassMat);
  ws.position.set(0, 1.48, 1.14);
  ws.rotation.x = -0.18;
  group.add(ws);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.16, 4.45), redTrim);
  stripe.position.y = 0.86;
  group.add(stripe);

  // Heavy front ram bumper
  const ram = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.42, 0.32), redTrim);
  ram.position.set(0, 0.56, 2.38);
  group.add(ram);

  // Red roof hazard strobe
  const strobeMat = new THREE.MeshStandardMaterial({
    color: 0xff2b2b,
    emissive: new THREE.Color(0xff1e1e),
    emissiveIntensity: 3.4,
  });
  const strobe = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.28), strobeMat);
  strobe.position.set(0, 1.94, 0.35);
  group.add(strobe);

  // Bright headlights
  const hlMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xffe4b5),
    emissiveIntensity: 2.2,
  });
  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), hlMat);
    hl.position.set(sx, 0.84, 2.26);
    group.add(hl);
  }

  const wGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.32, 10);
  wGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [
    [-1.02, 1.42],
    [1.02, 1.42],
    [-1.02, -1.42],
    [1.02, -1.42],
  ] as const) {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, 0.4, wz);
    group.add(w);
    wheels.push(w);
  }

  const healthBar = createOverheadHealthBar(2.6);
  healthBar.group.position.set(0, 2.95, 0);
  healthBar.fillMat.color.setHex(0xef4444);
  group.add(healthBar.group);

  return { group, wheels, strobeMat, healthBar };
}

export function createStealthGuard(visionRange = 13.5, halfAngleRad = 0.46): GuardRig {
  const group = new THREE.Group();
  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.3 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xa66c49, roughness: 0.72 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.24), uniformMat);
  leftLeg.position.set(-0.15, 0.41, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.82, 0.24), uniformMat);
  rightLeg.position.set(0.15, 0.41, 0);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.32), vestMat);
  torso.position.y = 1.18;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), skinMat);
  head.position.y = 1.76;
  group.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.12, 10), capMat);
  cap.position.y = 1.92;
  group.add(cap);

  // Floating overhead status beacon (visible at night)
  const alertDot = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 2.2,
  });
  const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), alertDot);
  dot.position.y = 2.38;
  group.add(dot);

  // Crisp flat ground vision cone sector along local +Z
  const sectorGeo = new THREE.CircleGeometry(
    visionRange,
    18,
    Math.PI / 2 - halfAngleRad,
    halfAngleRad * 2
  );
  // Rotate circle into XZ plane so +Y in 2D maps to +Z in 3D
  sectorGeo.rotateX(Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const coneMesh = new THREE.Mesh(sectorGeo, coneMat);
  coneMesh.position.y = 0.14;
  group.add(coneMesh);

  // Subtle volumetric flashlight tip
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  );
  flash.position.set(0.28, 1.24, 0.36);
  group.add(flash);

  return { group, leftLeg, rightLeg, coneMat, alertDot };
}

export function createNationalArtifact(): { group: THREE.Group; relic: THREE.Group } {
  const group = new THREE.Group();
  const marble = new THREE.MeshStandardMaterial({ color: 0xe7dfd3, roughness: 0.35 });
  const velvet = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.9 });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.26,
    roughness: 0.08,
    metalness: 0.3,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 1.4,
    roughness: 0.16,
    metalness: 0.92,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 0.35, 8), marble);
  base.position.y = 0.18;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 1.15), marble);
  plinth.position.y = 0.88;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.95), velvet);
  pad.position.y = 1.48;
  const caseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 1.05), glass);
  caseGlass.position.y = 2.15;
  group.add(base, plinth, pad, caseGlass);

  // Rotating Pala-era golden crown & royal medallion relic
  const relic = new THREE.Group();
  relic.position.y = 2.15;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gold);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 12), gold);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 6), gold);
  crown.position.y = 0.38;
  relic.add(core, ring, crown);
  group.add(relic);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.2, 8.5, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd24c,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 4.25;
  group.add(beam);

  return { group, relic };
}

export function createEncryptedDataCore(): { group: THREE.Group; ring: THREE.Object3D } {
  const group = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.78 });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x0ea5e9),
    emissiveIntensity: 2.4,
  });

  const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.9), darkMat);
  rack.position.y = 0.75;
  group.add(rack);

  for (const sy of [0.45, 0.78, 1.1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 0.94), cyanMat);
    strip.position.y = sy;
    group.add(strip);
  }

  const ring = new THREE.Group();
  ring.position.y = 2.1;
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 12), cyanMat);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), cyanMat);
  ring.add(torus, cube);
  group.add(ring);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.15, 7.5, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 3.75;
  group.add(beam);

  return { group, ring };
}

export function createExtractionHelicopter(): HelicopterRig {
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x162234,
    roughness: 0.28,
    metalness: 0.68,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.28,
    metalness: 0.72,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.62,
    transparent: true,
    opacity: 0.72,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.42,
    metalness: 0.85,
  });

  // Main fuselage (+Z nose forward)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.85, 5.2), bodyMat);
  hull.position.set(0, 1.75, 0.2);
  hull.castShadow = true;
  group.add(hull);

  // Sloped nose & panoramic cockpit glass
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.58, 2.35, 4), bodyMat);
  nose.rotation.y = Math.PI / 4;
  nose.rotation.x = Math.PI / 2;
  nose.scale.set(1.02, 0.9, 0.72);
  nose.position.set(0, 1.48, 3.8);
  group.add(nose);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.98, 2.05), glassMat);
  canopy.position.set(0, 1.98, 2.45);
  canopy.rotation.x = 0.26;
  group.add(canopy);

  // Gold tactical accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.22, 5.0), goldMat);
  stripe.position.set(0, 1.55, 0.2);
  group.add(stripe);

  // Upper twin-turbine cowling
  const cowling = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.62, 2.8), metalMat);
  cowling.position.set(0, 2.95, 0.05);
  group.add(cowling);

  // Side landing skids
  for (const sx of [-1.28, 1.28]) {
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.2, 8), metalMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(sx, 0.14, 0.25);
    group.add(skid);
    for (const sz of [-1.05, 1.45]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6), metalMat);
      strut.position.set(sx * 0.85, 0.56, sz);
      strut.rotation.z = sx > 0 ? 0.32 : -0.32;
      group.add(strut);
    }
  }

  // Tapered tail boom & vertical fin
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 5.8), bodyMat);
  boom.position.set(0, 2.15, -4.9);
  group.add(boom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.85, 1.15), goldMat);
  tailFin.position.set(0, 2.65, -7.65);
  tailFin.rotation.x = -0.25;
  group.add(tailFin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 0.62), bodyMat);
  hStab.position.set(0, 2.12, -5.85);
  group.add(hStab);

  // Spinning 4-blade main rotor + translucent blur disc
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.45, 0.15);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.32, 10), metalMat);
  mainRotor.add(hub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 5.4), metalMat);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.position.set(
      Math.sin((i * Math.PI) / 2) * 2.7,
      0.06,
      Math.cos((i * Math.PI) / 2) * 2.7
    );
    mainRotor.add(blade);
  }
  const blurDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5.35, 12),
    new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  blurDisc.rotation.x = -Math.PI / 2;
  blurDisc.position.y = 0.08;
  mainRotor.add(blurDisc);
  group.add(mainRotor);

  // Spinning vertical tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.28, 2.85, -7.8);
  const tBlade1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.75, 0.16), metalMat);
  const tBlade2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.75), metalMat);
  tailRotor.add(tBlade1, tBlade2);
  group.add(tailRotor);

  // Glowing aviation beacon & downward searchlight cone
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff3333,
    emissive: new THREE.Color(0xff2222),
    emissiveIntensity: 3.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), beaconMat);
  beacon.position.set(0, 3.62, -7.85);
  group.add(beacon);

  const navL = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  navL.position.set(-1.26, 1.65, 1.2);
  const navR = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  navR.position.set(1.26, 1.65, 1.2);
  group.add(navL, navR);

  const coneGeo = new THREE.ConeGeometry(4.8, 24, 14, 1, true);
  coneGeo.translate(0, -12, 0);
  coneGeo.rotateX(0.32);
  const searchlightCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  searchlightCone.position.set(0, 0.85, 3.5);
  group.add(searchlightCone);

  return { group, mainRotor, tailRotor, searchlightCone, beaconMat };
}

export function createHelipadTower(
  width: number,
  depth: number,
  height: number,
  title: string,
  subtitle: string,
  accentHex = '#facc15',
  padOffsetX = 0,
  padOffsetZ = 0,
  withCoverCrates = false
): THREE.Group {
  const group = new THREE.Group();

  const facadeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.25,
    metalness: 0.65,
  });
  const glassBandMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.22,
    roughness: 0.12,
    metalness: 0.8,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });

  const core = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), facadeMat);
  core.position.y = height * 0.5;
  core.receiveShadow = true;
  group.add(core);

  // Horizontal illuminated glass skyscraper strips
  const floors = Math.max(2, Math.floor(height / 3.4));
  for (let f = 1; f < floors; f++) {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.18, 0.65, depth + 0.18),
      glassBandMat
    );
    band.position.y = f * 3.4;
    group.add(band);
  }

  // Rooftop slab & low safety parapet edge
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, 0.6, depth + 1.2), concreteMat);
  slab.position.y = height - 0.1;
  slab.receiveShadow = true;
  group.add(slab);

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 0.28,
  });
  const pH = 0.72;
  const rN = new THREE.Mesh(new THREE.BoxGeometry(width + 1.1, pH, 0.35), railMat);
  rN.position.set(0, height + pH * 0.5, -depth * 0.5 - 0.4);
  const rS = rN.clone();
  rS.position.z = depth * 0.5 + 0.4;
  const rE = new THREE.Mesh(new THREE.BoxGeometry(0.35, pH, depth + 1.1), railMat);
  rE.position.set(width * 0.5 + 0.4, height + pH * 0.5, 0);
  const rW = rE.clone();
  rW.position.x = -width * 0.5 - 0.4;
  group.add(rN, rS, rE, rW);

  // Painted glowing 'H' Helipad circle
  const padTex = createHelipadTexture(accentHex, 'H');
  const padSize = Math.min(width, depth) * 0.62;
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(padSize, padSize),
    new THREE.MeshStandardMaterial({
      map: padTex,
      emissiveMap: padTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.38,
      roughness: 0.65,
    })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(padOffsetX, height + 0.24, padOffsetZ);
  group.add(pad);

  // Corner blinking aviation strobes
  const strobeMat = new THREE.MeshBasicMaterial({ color: accentHex });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), strobeMat);
      lamp.position.set(sx * (width * 0.5 + 0.2), height + 1.0, sz * (depth * 0.5 + 0.2));
      group.add(lamp);
    }
  }

  // Rooftop stealth cover crates / HVAC units
  if (withCoverCrates) {
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65, metalness: 0.4 });
    for (const [cx, cz, cw, cd] of [
      [-6.5, 5.5, 3.2, 1.8],
      [6.2, 4.2, 2.8, 2.0],
      [-5.5, -2.5, 2.6, 2.2],
      [6.5, -4.5, 3.0, 1.8],
    ] as const) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.55, cd), crateMat);
      box.position.set(cx, height + 0.95, cz);
      group.add(box);
    }
  }

  // Prominent glowing skyscraper crown signboard
  const signTex = createBannerSignTexture(title, subtitle, '#0b1322', accentHex);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  for (const s of [-1, 1]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(18, width * 0.8), 3.6), signMat);
    sign.position.set(0, height - 2.6, s * (depth * 0.5 + 0.25));
    if (s < 0) sign.rotation.y = Math.PI;
    group.add(sign);
  }

  return group;
}

export function createRaceGate(isDrift: boolean, isFinish: boolean): {
  group: THREE.Group;
  barMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const color = isFinish ? 0x22c55e : isDrift ? 0xf59e0b : 0x38bdf8;
  const barMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });

  const pillarW = 0.65;
  const halfSpan = isFinish ? 7.8 : 6.8;
  const h = isFinish ? 8.4 : 7.0;

  for (const sx of [-halfSpan, halfSpan]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(pillarW, h, pillarW), barMat);
    p.position.set(sx, h * 0.5, 0);
    group.add(p);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(halfSpan * 2 + pillarW, 0.9, 0.7), barMat);
  top.position.set(0, h, 0);
  group.add(top);

  const label = isFinish ? 'FINISH LINE' : isDrift ? 'DRIFT ZONE' : 'CHECKPOINT';
  const sub = isFinish ? 'CHASHARA GRAND FINALE' : isDrift ? '+NITRO RECHARGE' : 'STREET CHAMPIONSHIP';
  const hexStr = isFinish ? '#4ade80' : isDrift ? '#fbbf24' : '#38bdf8';
  const tex = createBannerSignTexture(label, sub, '#0b101b', hexStr);
  const bMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
  const banner = new THREE.Group();
  const bFrame = new THREE.Mesh(
    new THREE.BoxGeometry(halfSpan * 1.4 + 0.16, 2.34, 0.16),
    new THREE.MeshLambertMaterial({ color: 0x0b101b })
  );
  banner.add(bFrame);
  const bFront = new THREE.Mesh(new THREE.PlaneGeometry(halfSpan * 1.4, 2.2), bMat);
  bFront.position.z = 0.09;
  banner.add(bFront);
  const bBack = new THREE.Mesh(new THREE.PlaneGeometry(halfSpan * 1.4, 2.2), bMat);
  bBack.position.z = -0.09;
  bBack.rotation.y = Math.PI;
  banner.add(bBack);
  banner.position.set(0, h + 1.45, 0);
  group.add(banner);

  // Glowing ground strip
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(halfSpan * 2, 2.2),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.14;
  group.add(ground);

  return { group, barMat };
}

export function createNitroPad(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 7.2),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  base.rotation.x = -Math.PI / 2;
  base.position.y = 0.12;
  g.add(base);

  const core = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 5.4),
    new THREE.MeshBasicMaterial({
      color: 0xe0f7ff,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  core.rotation.x = -Math.PI / 2;
  core.position.y = 0.15;
  g.add(core);
  return g;
}

export function createSkyRing(colorHex = 0xfbbf24): THREE.Group {
  const g = new THREE.Group();
  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(9.5, 0.55, 6, 12),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
    })
  );
  const inner = new THREE.Mesh(
    new THREE.RingGeometry(7.2, 9.2, 12),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  g.add(torus, inner);
  return g;
}

export function createMissionBeacon(colorHex = 0xf59e0b, radius = 4.2, height = 28): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius, 12),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.18;
  g.add(ring);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.7, radius * 0.9, height, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  shaft.position.y = height * 0.5;
  g.add(shaft);
  return g;
}
