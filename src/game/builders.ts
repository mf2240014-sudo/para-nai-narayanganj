import * as THREE from 'three';
import type { ProceduralTextureLibrary, SignboardSpec } from './textures';

export interface PlayerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  teaCup: THREE.Group;
  lootBag: THREE.Group;
  sunglasses: THREE.Group;
  shadow: THREE.Mesh;
  outfitMats: {
    top: THREE.MeshStandardMaterial;
    collar: THREE.MeshStandardMaterial;
    pants: THREE.MeshStandardMaterial;
    shoe: THREE.MeshStandardMaterial;
  };
}

export interface BuildingMaterials {
  brickMats: THREE.MeshStandardMaterial[];
  plasterMats: THREE.MeshStandardMaterial[];
  windowMats: THREE.MeshStandardMaterial[];
  darkWindowMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  tankBlackMat: THREE.MeshStandardMaterial;
  tankBlueMat: THREE.MeshStandardMaterial;
  shutterMats: THREE.MeshStandardMaterial[];
}

export interface SharedVisualRefs {
  nightEmissiveWindows: THREE.MeshStandardMaterial[];
  lampBulbMats: THREE.MeshStandardMaterial[];
  lampGlowSprites: THREE.Sprite[];
  lampPointLights: THREE.PointLight[];
  tongBulbMat: THREE.MeshStandardMaterial;
  tongPointLight?: THREE.PointLight;
  tongSignMat: THREE.MeshStandardMaterial;
  shopSignMats: THREE.MeshStandardMaterial[];
  mamaKeeper: THREE.Group;
  steamOrigin: THREE.Vector3;
  palmCrowns: THREE.Group[];
  laundryLines: THREE.Mesh[];
  poleWireAnchors: Array<{ x: number; y: number; z: number; id: string }>;
}

export function createContactShadow(
  shadowTex: THREE.Texture,
  width: number,
  depth: number,
  opacity = 0.5
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}

export interface TreeVisualMats {
  mangoMats: THREE.MeshStandardMaterial[];
  banyanMats: THREE.MeshStandardMaterial[];
  flameMats: THREE.MeshStandardMaterial[];
  palmBarkMat: THREE.MeshStandardMaterial;
  palmFrondMat: THREE.MeshStandardMaterial;
}

// Reusable sculpted geometries for smooth foliage tufts, ribbed water tanks & satellite dishes
let _foliageGeoCache: THREE.BufferGeometry | null = null;
function getOrganicFoliageGeo(): THREE.BufferGeometry {
  if (_foliageGeoCache) return _foliageGeoCache;
  const geo = new THREE.SphereGeometry(1, 12, 9);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump =
      1 +
      0.16 * Math.sin(x * 4.3 + y * 3.1) * Math.cos(z * 4.1) +
      0.09 * Math.cos(x * 7.2 - z * 5.8 + y * 2.4);
    pos.setXYZ(i, x * bump, y * bump, z * bump);
  }
  geo.computeVertexNormals();
  _foliageGeoCache = geo;
  return geo;
}

let _ribbedTankGeoCache: THREE.BufferGeometry | null = null;
function getRibbedWaterTankGeo(): THREE.BufferGeometry {
  if (_ribbedTankGeoCache) return _ribbedTankGeoCache;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.64, 0.14),
    new THREE.Vector2(0.60, 0.24),
    new THREE.Vector2(0.65, 0.36),
    new THREE.Vector2(0.65, 0.48),
    new THREE.Vector2(0.60, 0.58),
    new THREE.Vector2(0.65, 0.70),
    new THREE.Vector2(0.65, 0.84),
    new THREE.Vector2(0.60, 0.94),
    new THREE.Vector2(0.63, 1.06),
    new THREE.Vector2(0.56, 1.20),
    new THREE.Vector2(0.32, 1.26),
    new THREE.Vector2(0.32, 1.38),
    new THREE.Vector2(0.0, 1.39),
  ];
  _ribbedTankGeoCache = new THREE.LatheGeometry(pts, 14);
  _ribbedTankGeoCache.computeVertexNormals();
  return _ribbedTankGeoCache;
}

let _dishBowlGeoCache: THREE.BufferGeometry | null = null;
function getSatelliteDishGeo(): THREE.BufferGeometry {
  if (_dishBowlGeoCache) return _dishBowlGeoCache;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.03),
    new THREE.Vector2(0.38, 0.11),
    new THREE.Vector2(0.56, 0.24),
    new THREE.Vector2(0.62, 0.29),
  ];
  _dishBowlGeoCache = new THREE.LatheGeometry(pts, 14);
  _dishBowlGeoCache.computeVertexNormals();
  return _dishBowlGeoCache;
}

let _palmFrondGeoCache: THREE.BufferGeometry | null = null;
function getCurvedPalmFrondGeo(): THREE.BufferGeometry {
  if (_palmFrondGeoCache) return _palmFrondGeoCache;
  // Curved arching frond blade along +Z (width 1.45, length 3.9)
  const geo = new THREE.PlaneGeometry(1.48, 3.85, 2, 7);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, 1.92);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const t = Math.max(0, Math.min(1, z / 3.85));
    // Natural graceful upward arc near stem, drooping down toward tip + slight V-fold cross-section
    const archY = Math.sin(t * Math.PI * 0.78) * 0.68 - Math.pow(t, 2.2) * 1.48;
    const vFold = -Math.abs(x) * (0.18 + t * 0.14);
    pos.setY(i, archY + vFold);
  }
  geo.computeVertexNormals();
  _palmFrondGeoCache = geo;
  return geo;
}

export function createPlayerCharacter(
  shadowTex: THREE.Texture,
  fabricBump?: THREE.Texture,
  texLib?: ProceduralTextureLibrary
): PlayerRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  void fabricBump;

  // True 7.5-head realistic South Asian adult male proportions (~1.80m tall, head = 0.24m -> 7.50:1!)
  // Ground 0.0 -> Ankle 0.08 -> Knee 0.49 -> Hip 0.90 -> Waist 1.09 -> Chest 1.34 -> Shoulder 1.47 -> Chin 1.56 -> Crown 1.80
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xb17954,
    roughness: 0.78,
    metalness: 0.0,
  });
  const faceTex = texLib ? texLib.createSouthAsianFaceTexture('#b17954', 'stubble', false) : undefined;
  const faceMat = new THREE.MeshStandardMaterial({
    color: faceTex ? 0xffffff : 0xb17954,
    map: faceTex,
    roughness: 0.78,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x151210,
    roughness: 0.85,
    metalness: 0.02,
  });
  const jacketTex = texLib ? texLib.createClothingTexture('jacket', '#ffffff', '#e2c07a') : undefined;
  const denimTex = texLib ? texLib.createClothingTexture('denim', '#ffffff', '#c99449') : undefined;
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0x252b34, // Recolorable via Mall Clothing Boutique!
    map: jacketTex,
    roughness: 0.78,
    metalness: 0.04,
  });
  const shirtTrimMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.72,
    metalness: 0.04,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x31372c, // Tapered cargo trousers / denim with woven twill texture
    map: denimTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xe2ddd5,
    roughness: 0.62,
    metalness: 0.04,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xd0c8b8,
    roughness: 0.88,
    metalness: 0.0,
  });
  const bagMat = new THREE.MeshStandardMaterial({
    color: 0x4d301d,
    roughness: 0.72,
    metalness: 0.04,
  });

  // Sculpted athletic torso (broad chest/pecs/lats tapering smoothly into waist & pelvis)
  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.175, 0.0),
    new THREE.Vector2(0.168, 0.11),
    new THREE.Vector2(0.155, 0.22),
    new THREE.Vector2(0.172, 0.34),
    new THREE.Vector2(0.214, 0.48),
    new THREE.Vector2(0.218, 0.54),
    new THREE.Vector2(0.165, 0.60),
    new THREE.Vector2(0.088, 0.62),
  ], 14);
  const chest = new THREE.Mesh(torsoGeo, shirtMat);
  chest.scale.set(1.08, 1.0, 0.64);
  chest.position.y = 0.895;
  body.add(chest);

  // Subtle pectoral relief & rounded trapezius/deltoid shoulder bridge (~0.47m adult span)
  const shoulderBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.285, 5, 10), shirtMat);
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.scale.set(1.0, 1.0, 0.76);
  shoulderBridge.position.set(0, 1.445, -0.004);
  body.add(shoulderBridge);

  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.18, 0.022), shirtMat);
    lapel.position.set(side * 0.052, 1.38, 0.125);
    lapel.rotation.z = side * -0.18;
    lapel.rotation.y = side * 0.22;
    body.add(lapel);
  }

  // Leather belt with metallic buckle
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.184, 0.044, 12),
    new THREE.MeshStandardMaterial({ color: 0x1c1713, roughness: 0.62 })
  );
  belt.scale.set(1.07, 1.0, 0.65);
  belt.position.y = 0.905;
  body.add(belt);
  const buckle = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.048, 0.024),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.7 })
  );
  buckle.position.set(0, 0.905, 0.118);
  body.add(buckle);

  // Tailored stand-up jacket collar & inner tee/zip placket
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.094, 0.062, 12), shirtMat);
  collar.position.y = 1.506;
  body.add(collar);

  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.50, 0.026), shirtTrimMat);
  placket.position.set(0, 1.21, 0.126);
  body.add(placket);

  // Subtle crossbody street sling bag
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 5, 12), bagMat);
  strap.scale.set(0.92, 1.35, 0.54);
  strap.position.set(0, 1.2, 0);
  strap.rotation.y = Math.PI / 2;
  strap.rotation.x = 0.52;
  body.add(strap);

  const slingPack = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.13, 4, 8), bagMat);
  slingPack.scale.set(1.12, 1.0, 0.5);
  slingPack.position.set(-0.06, 1.12, -0.145);
  slingPack.rotation.z = 0.16;
  body.add(slingPack);

  // Stolen Swarnapatti Loot Duffel Bag (toggled visible when carrying loot!)
  const lootBag = new THREE.Group();
  lootBag.position.set(0, 1.22, -0.2);
  const duffel = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.14, 0.24, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x18191e, roughness: 0.78 })
  );
  duffel.rotation.z = Math.PI / 2;
  duffel.scale.set(0.95, 1.0, 0.78);
  const goldZip = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  goldZip.position.set(0, 0.125, -0.02);
  const cashStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.06, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  cashStack.position.set(0.08, 0.15, -0.01);
  cashStack.rotation.z = -0.24;
  lootBag.add(duffel, goldZip, cashStack);
  lootBag.visible = false;
  body.add(lootBag);

  // Realistic 7.5-head adult head (height ~0.24m: chin 1.56 -> crown 1.80)
  const head = new THREE.Group();
  head.position.set(0, 1.52, 0);
  body.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.1, 8), skinMat);
  neck.position.y = 0.035;
  head.add(neck);

  // Ovoid realistic skull mapped with South Asian face canvas texture (no oversized cartoon head!)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.108, 12, 10), faceMat);
  cranium.scale.set(0.86, 1.11, 0.94);
  cranium.position.y = 0.162;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), skinMat);
  jaw.scale.set(0.84, 0.84, 0.88);
  jaw.position.set(0, 0.102, 0.016);
  head.add(jaw);

  // Natural layered dark swept hair (authentic South Asian adult cut)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.89, 1.06, 1.02);
  hairCap.position.set(0, 0.184, -0.01);
  hairCap.rotation.x = -0.18;
  head.add(hairCap);

  const hairQuiff = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.09, 3, 8), hairMat);
  hairQuiff.rotation.z = Math.PI / 2 - 0.14;
  hairQuiff.scale.set(1.0, 1.0, 0.72);
  hairQuiff.position.set(0.01, 0.27, 0.045);
  head.add(hairQuiff);

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.098, 8, 6), hairMat);
  hairBack.scale.set(0.86, 0.86, 0.54);
  hairBack.position.set(0, 0.15, -0.06);
  head.add(hairBack);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), skinMat);
    ear.scale.set(0.5, 1.25, 0.82);
    ear.position.set(side * 0.094, 0.155, -0.004);
    head.add(ear);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.042, 6), skinMat);
  nose.rotation.x = 0.26;
  nose.position.set(0, 0.15, 0.103);
  head.add(nose);

  // Sculpted 3D Aviator / Wayfarer Sunglasses (toggled from Mall Clothing Boutique!)
  const sunglasses = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.65 });
  frameMat.userData.keepGlossy = true;
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.12, metalness: 0.85 });
  lensMat.userData.keepGlossy = true;
  for (const side of [-1, 1]) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.028, 0.012), lensMat);
    lens.position.set(side * 0.032, 0.175, 0.099);
    lens.rotation.y = side * -0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.009, 0.095), frameMat);
    arm.position.set(side * 0.058, 0.178, 0.055);
    arm.rotation.y = side * -0.22;
    sunglasses.add(lens, arm);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.012), frameMat);
  bridge.position.set(0, 0.179, 0.102);
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.007, 0.012), frameMat);
  topBar.position.set(0, 0.189, 0.099);
  sunglasses.add(bridge, topBar);
  sunglasses.visible = false;
  head.add(sunglasses);

  // Sculpted LatheGeometry articulated 2-segment adult arms (deltoid -> biceps -> elbow -> forearm -> hand + thumb)
  const bicepGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.043, -0.15),
    new THREE.Vector2(0.052, -0.02),
    new THREE.Vector2(0.058, 0.07),
    new THREE.Vector2(0.052, 0.15),
  ], 10);
  const forearmGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.028, -0.135),
    new THREE.Vector2(0.034, -0.02),
    new THREE.Vector2(0.043, 0.08),
    new THREE.Vector2(0.039, 0.135),
  ], 10);

  const buildArm = (side: -1 | 1): { upper: THREE.Group; lower: THREE.Group } => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.236, 1.435, 0);
    body.add(upper);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.064, 9, 7), shirtMat);
    shoulderCap.scale.set(1.0, 1.08, 0.94);
    upper.add(shoulderCap);

    const sleeve = new THREE.Mesh(bicepGeo, shirtMat);
    sleeve.position.y = -0.15;
    upper.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.011, 5, 10), shirtTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.295;
    upper.add(cuff);

    const lower = new THREE.Group();
    lower.position.set(0, -0.3, 0);
    upper.add(lower);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), skinMat);
    lower.add(elbow);

    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.135;
    lower.add(forearm);

    if (side === -1) {
      const watch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034, 0.034, 0.018, 9),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.6 })
      );
      watch.position.y = -0.24;
      lower.add(watch);
    }

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.076, 0.026), skinMat);
    hand.position.set(0, -0.295, 0.004);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.024, 2, 5), skinMat);
    thumb.position.set(-side * 0.022, -0.282, 0.016);
    thumb.rotation.z = side * 0.48;
    lower.add(hand, thumb);

    return { upper, lower };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);

  // Collectible Chaa cup held briefly after visiting Mamar Tong Dokan
  const teaCup = new THREE.Group();
  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.026, 0.072, 8),
    new THREE.MeshStandardMaterial({ color: 0xeee6d6, roughness: 0.35 })
  );
  const teaFill = new THREE.Mesh(
    new THREE.CylinderGeometry(0.029, 0.029, 0.01, 8),
    new THREE.MeshStandardMaterial({ color: 0xb86a2f, roughness: 0.2 })
  );
  teaFill.position.y = 0.033;
  teaCup.add(cupBody, teaFill);
  teaCup.position.set(0, -0.3, 0.055);
  teaCup.visible = false;
  rightA.lower.add(teaCup);

  // Sculpted LatheGeometry adult legs & multi-part 3D sneakers (heel counter, toe cap, tread sole, lace strip)
  const thighGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.058, -0.215),
    new THREE.Vector2(0.070, -0.07),
    new THREE.Vector2(0.084, 0.09),
    new THREE.Vector2(0.080, 0.215),
  ], 10);
  const calfGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.042, -0.20),
    new THREE.Vector2(0.052, -0.07),
    new THREE.Vector2(0.064, 0.07),
    new THREE.Vector2(0.057, 0.20),
  ], 10);
  const laceMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

  const buildLeg = (side: -1 | 1): { thigh: THREE.Group; shin: THREE.Group } => {
    const thigh = new THREE.Group();
    thigh.position.set(side * 0.098, 0.9, 0);
    body.add(thigh);

    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 9, 7), pantsMat);
    thigh.add(hip);

    const upperLeg = new THREE.Mesh(thighGeo, pantsMat);
    upperLeg.position.y = -0.215;
    thigh.add(upperLeg);

    const shin = new THREE.Group();
    shin.position.set(0, -0.43, 0);
    thigh.add(shin);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.059, 8, 6), pantsMat);
    shin.add(knee);

    const lowerLeg = new THREE.Mesh(calfGeo, pantsMat);
    lowerLeg.position.y = -0.2;
    shin.add(lowerLeg);

    // Multi-part 3D sneaker
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.068, 0.115), shoeMat);
    heel.position.set(0, -0.408, -0.005);
    const toeBox = new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.095, 3, 8), shoeMat);
    toeBox.rotation.x = Math.PI / 2;
    toeBox.scale.set(1.06, 1.0, 0.64);
    toeBox.position.set(0, -0.422, 0.085);
    const laces = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.085), laceMat);
    laces.position.set(0, -0.39, 0.062);
    laces.rotation.x = 0.24;
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.049, 0.165, 2, 7), soleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.07, 1.0, 0.34);
    sole.position.set(0, -0.45, 0.055);
    shin.add(heel, toeBox, laces, sole);

    return { thigh, shin };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);

  const shadow = createContactShadow(shadowTex, 1.08, 1.08, 0.62);
  root.add(shadow);

  return {
    root,
    body,
    head,
    leftArm: leftA.upper,
    rightArm: rightA.upper,
    leftForearm: leftA.lower,
    rightForearm: rightA.lower,
    leftLeg: leftL.thigh,
    rightLeg: rightL.thigh,
    leftShin: leftL.shin,
    rightShin: rightL.shin,
    teaCup,
    lootBag,
    sunglasses,
    shadow,
    outfitMats: {
      top: shirtMat,
      collar: shirtTrimMat,
      pants: pantsMat,
      shoe: shoeMat,
    },
  };
}

export function createMamarTongDokan(
  texLib: ProceduralTextureLibrary,
  shadowTex: THREE.Texture
): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  pointLight?: THREE.PointLight;
  signMat: THREE.MeshStandardMaterial;
  mama: THREE.Group;
  localSteamPos: THREE.Vector3;
} {
  const group = new THREE.Group();

  const woodTealMat = new THREE.MeshStandardMaterial({ color: 0x1b524e, roughness: 0.9, metalness: 0.02 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x452f20, roughness: 0.92, metalness: 0.02 });
  const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0x265d6a, roughness: 0.85, metalness: 0.03 });
  const tinMat = new THREE.MeshStandardMaterial({
    map: texLib.createCorrugatedTinTexture(),
    bumpMap: texLib.createTinBumpTexture(),
    bumpScale: 0.06,
    roughness: 0.54,
    metalness: 0.52,
  });
  const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.52, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.26, metalness: 0.86 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc2c8cc, roughness: 0.25, metalness: 0.85 });
  const glassJarMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4f4,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.62,
  });

  // Ground contact shadow
  group.add(createContactShadow(shadowTex, 6.2, 4.8, 0.45));

  // Raised wooden deck base
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 2.7), woodDarkMat);
  deck.position.set(0, 0.06, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // Back & side wooden walls (front +Z is open serving counter)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.45, 0.14), woodTealMat);
  backWall.position.set(0, 1.32, -1.25);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  group.add(backWall);

  for (const side of [-1, 1]) {
    const sideLower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 2.55), woodTealMat);
    sideLower.position.set(side * 2.1, 0.64, 0);
    sideLower.castShadow = true;
    sideLower.receiveShadow = true;
    group.add(sideLower);

    // Corner vertical timber posts
    const postFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 0.14), woodDarkMat);
    postFront.position.set(side * 2.08, 1.44, 1.22);
    postFront.castShadow = true;
    group.add(postFront);

    const postBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), woodDarkMat);
    postBack.position.set(side * 2.08, 1.32, -1.22);
    postBack.castShadow = true;
    group.add(postBack);
  }

  // Front lower counter wall (classic teal/red wooden tong panel)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.96, 0.14), woodTealMat);
  frontWall.position.set(0, 0.6, 1.18);
  frontWall.castShadow = true;
  frontWall.receiveShadow = true;
  group.add(frontWall);

  const frontStripe = new THREE.Mesh(
    new THREE.BoxGeometry(4.22, 0.14, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xc93a2b, roughness: 0.72 })
  );
  frontStripe.position.set(0, 0.56, 1.18);
  group.add(frontStripe);

  // Serving countertop
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.08, 0.66), counterTopMat);
  counter.position.set(0, 1.1, 1.06);
  counter.castShadow = true;
  counter.receiveShadow = true;
  group.add(counter);

  // Back wall wooden display shelves
  for (const sy of [1.45, 1.92]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.34), woodDarkMat);
    shelf.position.set(0, sy, -1.04);
    group.add(shelf);

    // Colorful biscuit/tea tins & jars on shelves
    const jarColors = [0xd64045, 0xf4a261, 0x2a9d8f, 0xe9c46a, 0x457b9d, 0xe76f51];
    for (let j = 0; j < 6; j++) {
      const jc = jarColors[(j + Math.round(sy * 3)) % jarColors.length];
      const tin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: jc, roughness: 0.42, metalness: 0.25 })
      );
      tin.position.set(-1.45 + j * 0.58, sy + 0.15, -1.04);
      group.add(tin);
    }
  }

  // Sloped corrugated tin roof extending over the front for rain/sun shade
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.09, 3.85), tinMat);
  roof.position.set(0, 2.78, 0.25);
  roof.rotation.x = -0.14;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Bamboo awning support props
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.9, 6), woodDarkMat);
    strut.position.set(side * 2.08, 2.48, 1.56);
    strut.rotation.x = 0.65;
    group.add(strut);
  }

  // Iconic bilingual signboard "মামার টং দোকান · MAMAR TONG DOKAN"
  const signTex = texLib.createSignboardTexture({
    bn: 'মামার টং দোকান',
    en: 'MAMAR TONG DOKAN',
    sub: 'SPECIAL DUDH CHAA · RONG CHAA · BISCUIT',
    bg: '#103b66',
    border: '#d93829',
    text: '#ffffff',
    accent: '#ffd24c',
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.35,
    metalness: 0.1,
    emissive: new THREE.Color(0xffb648),
    emissiveMap: signTex,
    emissiveIntensity: 0.28,
  });
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.15, 0.14), woodDarkMat);
  signFrame.position.set(0, 3.35, 1.55);
  signFrame.castShadow = true;
  group.add(signFrame);

  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 1.04), signMat);
  signFace.position.set(0, 3.35, 1.63);
  group.add(signFace);

  // Stove burner + boiling brass/aluminum kettle (right side of counter)
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.7, metalness: 0.6 }));
  stove.position.set(1.22, 1.22, 0.96);
  group.add(stove);

  const flame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.04, 10),
    new THREE.MeshBasicMaterial({ color: 0xff8c2b })
  );
  flame.position.set(1.22, 1.31, 0.96);
  group.add(flame);

  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.26, 14), brassMat);
  kettle.position.set(1.22, 1.46, 0.96);
  kettle.castShadow = true;
  group.add(kettle);

  const kettleLid = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6), steelMat);
  kettleLid.scale.set(1, 0.4, 1);
  kettleLid.position.set(1.22, 1.6, 0.96);
  group.add(kettleLid);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.04, 0.18, 8), brassMat);
  spout.position.set(1.04, 1.5, 1.02);
  spout.rotation.z = 0.78;
  group.add(spout);

  // Clear glass biscuit/chanachur jars on counter
  for (let i = 0; i < 3; i++) {
    const jx = -1.42 + i * 0.42;
    const content = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.2, 10),
      new THREE.MeshStandardMaterial({ color: i === 0 ? 0xd49a4c : i === 1 ? 0xb85e2a : 0xdec487, roughness: 0.9 })
    );
    content.position.set(jx, 1.25, 0.98);
    group.add(content);
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.3, 12), glassJarMat);
    jar.position.set(jx, 1.29, 0.98);
    group.add(jar);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10),
      new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4 })
    );
    cap.position.set(jx, 1.46, 0.98);
    group.add(cap);
  }

  // Tray of steaming glass tea cups
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.36), steelMat);
  tray.position.set(0.12, 1.155, 1.08);
  group.add(tray);

  for (let c = 0; c < 4; c++) {
    const cx = -0.09 + c * 0.14;
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.028, 0.085, 8),
      new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0xd89652 : 0x8f391e, roughness: 0.18, metalness: 0.05 })
    );
    cup.position.set(cx, 1.21, 1.08 + (c % 2 === 0 ? -0.04 : 0.04));
    group.add(cup);
  }

  // Hanging colorful chips/snack packets & banana bunch under front eaves!
  const packColors = [0xe63946, 0xffbe0b, 0x2ec4b6, 0xfb5607, 0x3a86ff, 0x8ac926];
  for (let col = 0; col < 3; col++) {
    const px = -1.78 + col * 0.25;
    for (let row = 0; row < 3; row++) {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.21, 0.045),
        new THREE.MeshStandardMaterial({
          color: packColors[(col * 3 + row) % packColors.length],
          roughness: 0.28,
          metalness: 0.35,
        })
      );
      pack.position.set(px, 2.38 - row * 0.24, 1.24);
      pack.rotation.y = (row % 2 === 0 ? 1 : -1) * 0.08;
      group.add(pack);
    }
  }

  // Warm glowing hanging tungsten bulbs (3 bulbs across eaves)
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: new THREE.Color(0xffb838),
    emissiveIntensity: 3.2,
    roughness: 0.15,
  });
  for (const bx of [-1.25, 0, 1.25]) {
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.38, 4),
      new THREE.MeshBasicMaterial({ color: 0x1a1a1a })
    );
    cord.position.set(bx, 2.52, 1.38);
    group.add(cord);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.09, 10, 1, true), steelMat);
    shade.position.set(bx, 2.34, 1.38);
    group.add(shade);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), bulbMat);
    bulb.position.set(bx, 2.28, 1.38);
    group.add(bulb);
  }

  // Baked warm tungsten ground halo pool (zero real-time PointLight overhead!)
  const tongGlowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshBasicMaterial({
      map: texLib.createSoftGlowTexture('#ffb44c'),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  tongGlowDisc.rotation.x = -Math.PI / 2;
  tongGlowDisc.position.set(0, 0.035, 1.45);
  group.add(tongGlowDisc);
  const pointLight: THREE.PointLight | undefined = undefined;

  // Two classic painted wooden adda benches in front/side
  const buildBench = (w: number): THREE.Group => {
    const b = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.42), woodBenchMat);
    plank.position.y = 0.44;
    plank.castShadow = true;
    plank.receiveShadow = true;
    b.add(plank);
    for (const lx of [-w * 0.4, w * 0.4]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.36), woodDarkMat);
      leg.position.set(lx, 0.22, 0);
      leg.castShadow = true;
      b.add(leg);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.05, 0.06), woodDarkMat);
    bar.position.y = 0.16;
    b.add(bar);
    return b;
  };

  const benchFront = buildBench(2.1);
  benchFront.position.set(-0.9, 0, 2.35);
  group.add(benchFront);

  const benchSide = buildBench(1.75);
  benchSide.position.set(2.55, 0, 1.65);
  benchSide.rotation.y = -Math.PI / 2.2;
  group.add(benchSide);

  // Two red/yellow plastic stools (mora/tool)
  for (const [sx, sz, scol] of [
    [1.15, 2.32, 0xd63638],
    [1.75, 2.15, 0xe8a829],
  ] as const) {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.4, 8),
      new THREE.MeshStandardMaterial({ color: scol, roughness: 0.45, metalness: 0.05 })
    );
    stool.position.set(sx, 0.2, sz);
    stool.castShadow = true;
    group.add(stool);
  }

  // Mama (friendly tea stall keeper behind counter with smooth proportions)
  const mama = new THREE.Group();
  mama.position.set(0.32, 0.12, 0.15);
  const mSkin = new THREE.MeshStandardMaterial({ color: 0x9c6544, roughness: 0.75 });
  const mShirt = new THREE.MeshStandardMaterial({ color: 0xd9d1c0, roughness: 0.9 });
  const mGamcha = new THREE.MeshStandardMaterial({ color: 0xa32624, roughness: 0.92 });
  const mTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.54, 12), mShirt);
  mTorso.scale.set(1.06, 1, 0.68);
  mTorso.position.y = 1.12;
  mama.add(mTorso);
  const mShoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 5, 10), mShirt);
  mShoulders.rotation.z = Math.PI / 2;
  mShoulders.position.y = 1.34;
  mama.add(mShoulders);
  // Iconic red gamcha draped over Mama's shoulder
  const gamcha = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.42, 4, 8), mGamcha);
  gamcha.scale.set(1.0, 1.0, 2.3);
  gamcha.position.set(-0.14, 1.18, 0);
  mama.add(gamcha);
  const mNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.09, 10), mSkin);
  mNeck.position.y = 1.43;
  mama.add(mNeck);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mSkin);
  mHead.scale.set(0.94, 1.12, 0.98);
  mHead.position.y = 1.56;
  mama.add(mHead);
  const mHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.126, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.88 })
  );
  mHair.position.set(0, 1.58, -0.01);
  mama.add(mHair);
  const mMoustache = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.012, 0.075, 3, 6),
    new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.9 })
  );
  mMoustache.rotation.z = Math.PI / 2;
  mMoustache.position.set(0, 1.505, 0.11);
  mama.add(mMoustache);
  const mArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 4, 8), mSkin);
  mArm.position.set(0.25, 1.18, 0.17);
  mArm.rotation.x = -0.82;
  mama.add(mArm);
  group.add(mama);

  return {
    group,
    bulbMat,
    pointLight,
    signMat,
    mama,
    localSteamPos: new THREE.Vector3(1.18, 1.68, 0.98),
  };
}

export function createRickshaw(
  texLib: ProceduralTextureLibrary,
  shadowTex: THREE.Texture,
  paletteIndex: number,
  withPuller: boolean
): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  pullerLegs?: [THREE.Object3D, THREE.Object3D];
  accentHex: string;
} {
  const accentHexes = ['#e02c5b', '#0ead69', '#2b6cb0', '#b83280'];
  const accentHex = accentHexes[paletteIndex % accentHexes.length];
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const frameMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.55 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dee2, roughness: 0.18, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.9, metalness: 0.04 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.48, metalness: 0.05 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcf40, roughness: 0.32, metalness: 0.65 });
  const artTex = texLib.createRickshawArtTexture(paletteIndex);
  const artMat = new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.45, metalness: 0.1 });

  group.add(createContactShadow(shadowTex, 1.8, 3.0, 0.52));

  // Build spoked rickshaw wheel
  const buildWheel = (radius: number): THREE.Group => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.036, 6, 12), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    w.add(tire);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.035, 0.015, 5, 12), chromeMat);
    rim.rotation.y = Math.PI / 2;
    w.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 8), chromeMat);
    hub.rotation.z = Math.PI / 2;
    w.add(hub);
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, radius * 1.9, 4), chromeMat);
      spoke.rotation.x = (s * Math.PI) / 4;
      w.add(spoke);
    }
    return w;
  };

  // Rear left & right large wheels (-Z)
  for (const sx of [-0.62, 0.62]) {
    const rw = buildWheel(0.46);
    rw.position.set(sx, 0.46, -0.52);
    group.add(rw);
    wheels.push(rw);
  }
  // Front cycle wheel (+Z)
  const fw = buildWheel(0.42);
  fw.position.set(0, 0.42, 1.05);
  group.add(fw);
  wheels.push(fw);

  // Rear axle & passenger wooden floorboard
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.28, 8), chromeMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.46, -0.52);
  group.add(axle);

  const floorboard = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.92), frameMat);
  floorboard.position.set(0, 0.56, -0.35);
  floorboard.castShadow = true;
  group.add(floorboard);

  // Passenger body tub & cushioned seat
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.34, 0.58), frameMat);
  seatBase.position.set(0, 0.76, -0.66);
  seatBase.castShadow = true;
  group.add(seatBase);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 0.52), seatMat);
  cushion.position.set(0, 0.98, -0.64);
  group.add(cushion);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.54, 0.12), seatMat);
  backrest.position.set(0, 1.28, -0.88);
  backrest.rotation.x = -0.14;
  backrest.castShadow = true;
  group.add(backrest);

  // Iconic painted folk rickshaw-art rear backplate!
  const backArt = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.58), artMat);
  backArt.position.set(0, 0.88, -0.965);
  backArt.rotation.y = Math.PI;
  group.add(backArt);

  // Side armrests
  for (const sx of [-0.51, 0.51]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.72), artMat);
    arm.position.set(sx, 1.06, -0.56);
    group.add(arm);
  }

  // Signature arched foldable rickshaw hood (Chhad) with vibrant art & golden fringe!
  const hoodGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.08, 12, 1, false, 0, Math.PI * 0.85);
  const hood = new THREE.Mesh(hoodGeo, artMat);
  hood.rotation.z = Math.PI / 2;
  hood.rotation.x = -0.4;
  hood.position.set(0, 1.48, -0.56);
  hood.castShadow = true;
  group.add(hood);

  const hoodFringe = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.06), goldMat);
  hoodFringe.position.set(0, 1.97, -0.14);
  group.add(hoodFringe);

  // Hood chrome side braces
  for (const sx of [-0.54, 0.54]) {
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.82, 6), chromeMat);
    brace.position.set(sx, 1.54, -0.32);
    brace.rotation.x = 0.42;
    group.add(brace);
  }

  // Front bicycle spine, fork, saddle, handlebars & brass bell
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.15, 8), frameMat);
  spine.rotation.x = Math.PI / 2 - 0.12;
  spine.position.set(0, 0.68, 0.45);
  group.add(spine);

  const headTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 8), frameMat);
  headTube.position.set(0, 0.84, 0.96);
  headTube.rotation.x = -0.22;
  group.add(headTube);

  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), chromeMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 1.24, 0.86);
  group.add(handleBar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), goldMat);
  bell.position.set(0.18, 1.27, 0.86);
  group.add(bell);

  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), chromeMat);
  seatPost.position.set(0, 0.92, 0.36);
  group.add(seatPost);

  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.28), tireMat);
  saddle.position.set(0, 1.14, 0.34);
  group.add(saddle);

  let pullerLegs: [THREE.Object3D, THREE.Object3D] | undefined;
  if (withPuller) {
    const pSkin = new THREE.MeshStandardMaterial({ color: 0x945d3c, roughness: 0.76 });
    const pShirt = new THREE.MeshStandardMaterial({
      color: paletteIndex % 2 === 0 ? 0xcfc6b6 : 0x3b6075,
      roughness: 0.9,
    });
    const pLungi = new THREE.MeshStandardMaterial({
      color: paletteIndex % 2 === 0 ? 0x233b45 : 0x5c323c,
      roughness: 0.92,
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.16, 0.46, 10), pShirt);
    torso.scale.set(1.04, 1, 0.66);
    torso.position.set(0, 1.42, 0.44);
    torso.rotation.x = 0.28;
    torso.castShadow = true;
    group.add(torso);

    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 8), pSkin);
    pHead.scale.set(0.92, 1.1, 0.98);
    pHead.position.set(0, 1.76, 0.54);
    pHead.castShadow = true;
    group.add(pHead);

    // Classic knotted gamcha headband
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.022, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xa62624, roughness: 0.88 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.81, 0.54);
    group.add(band);

    for (const sx of [-0.2, 0.2]) {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.36, 4, 8), pSkin);
      arm.position.set(sx, 1.38, 0.68);
      arm.rotation.x = -0.95;
      group.add(arm);
    }

    const legL = new THREE.Group();
    legL.position.set(-0.105, 1.14, 0.36);
    const lmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.42, 4, 8), pLungi);
    lmL.position.y = -0.25;
    legL.add(lmL);
    group.add(legL);

    const legR = new THREE.Group();
    legR.position.set(0.105, 1.14, 0.36);
    const lmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.42, 4, 8), pLungi);
    lmR.position.y = -0.25;
    legR.add(lmR);
    group.add(legR);

    pullerLegs = [legL, legR];
  }

  return { group, wheels, pullerLegs, accentHex };
}

export function createCNG(
  texLib: ProceduralTextureLibrary,
  shadowTex: THREE.Texture,
  plateCode: string
): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  // Iconic Dhaka emerald-green CNG body
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x0f7a4a, roughness: 0.32, metalness: 0.35 });
  const trimYellowMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.42, metalness: 0.18 });
  const roofCanvasMat = new THREE.MeshStandardMaterial({ color: 0x1e2422, roughness: 0.86, metalness: 0.02 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.92, metalness: 0.04 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xbac4c8, roughness: 0.3, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec4d4,
    roughness: 0.1,
    metalness: 0.25,
    transparent: true,
    opacity: 0.52,
  });
  const grilleMat = new THREE.MeshStandardMaterial({
    map: texLib.createCngGrilleTexture(),
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.45,
    metalness: 0.65,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    map: texLib.createLicensePlateTexture(plateCode),
    roughness: 0.4,
    metalness: 0.2,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: new THREE.Color(0xffe194),
    emissiveIntensity: 0.6,
    roughness: 0.15,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: new THREE.Color(0xff2e2e),
    emissiveIntensity: 0.4,
    roughness: 0.25,
  });

  group.add(createContactShadow(shadowTex, 2.0, 3.25, 0.58));

  const buildTire = (): THREE.Group => {
    const t = new THREE.Group();
    const rubber = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14), tireMat);
    rubber.rotation.z = Math.PI / 2;
    rubber.castShadow = true;
    t.add(rubber);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.175, 10), hubMat);
    hub.rotation.z = Math.PI / 2;
    t.add(hub);
    return t;
  };

  // Front single wheel (+Z)
  const fw = buildTire();
  fw.position.set(0, 0.28, 1.02);
  group.add(fw);
  wheels.push(fw);

  // Rear twin wheels (-Z)
  for (const sx of [-0.62, 0.62]) {
    const rw = buildTire();
    rw.position.set(sx, 0.28, -0.82);
    group.add(rw);
    wheels.push(rw);
  }

  // Floor chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 2.38), greenMat);
  chassis.position.set(0, 0.36, 0.02);
  chassis.castShadow = true;
  group.add(chassis);

  // Rounded front cowl / nose (+Z)
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.66, 0.62), greenMat);
  nose.position.set(0, 0.72, 1.02);
  nose.castShadow = true;
  group.add(nose);

  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.44), greenMat);
  frontFender.position.set(0, 0.5, 1.15);
  group.add(frontFender);

  const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 2.42), trimYellowMat);
  yellowBand.position.set(0, 0.58, 0.02);
  group.add(yellowBand);

  // Rear engine bay & solid cabin back
  const rearLower = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.76, 0.78), greenMat);
  rearLower.position.set(0, 0.78, -0.86);
  rearLower.castShadow = true;
  group.add(rearLower);

  const rearUpper = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.74, 0.14), greenMat);
  rearUpper.position.set(0, 1.48, -1.16);
  rearUpper.castShadow = true;
  group.add(rearUpper);

  // Windshield frame & clear glass pane
  const wsFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.08), greenMat);
  wsFrame.position.set(0, 1.38, 0.94);
  wsFrame.rotation.x = -0.18;
  group.add(wsFrame);

  const wsGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.52), glassMat);
  wsGlass.position.set(0, 1.39, 0.99);
  wsGlass.rotation.x = -0.18;
  group.add(wsGlass);

  // Corner roof pillars
  for (const sx of [-0.63, 0.63]) {
    const midPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.06, 0.08), greenMat);
    midPillar.position.set(sx, 1.32, 0.2);
    group.add(midPillar);

    // Classic Dhaka green security mesh grille doors!
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.88), grilleMat);
    grille.position.set(sx + (sx > 0 ? 0.02 : -0.02), 1.12, -0.32);
    grille.rotation.y = Math.PI / 2;
    group.add(grille);

    // Side lower panels
    const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.95), greenMat);
    sideSkirt.position.set(sx, 0.62, -0.2);
    group.add(sideSkirt);
  }

  // Interior passenger & driver seats
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x26282a, roughness: 0.78 });
  const passSeat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.36, 0.44), interiorMat);
  passSeat.position.set(0, 0.78, -0.78);
  group.add(passSeat);
  const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.36), interiorMat);
  driverSeat.position.set(0, 0.78, 0.42);
  group.add(driverSeat);

  // Driver smooth silhouette
  const dBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.16, 0.44, 10),
    new THREE.MeshStandardMaterial({ color: 0x324b56, roughness: 0.88 })
  );
  dBody.scale.set(1.06, 1, 0.65);
  dBody.position.set(0, 1.18, 0.46);
  group.add(dBody);
  const dHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x9b6444, roughness: 0.74 })
  );
  dHead.scale.set(0.92, 1.1, 0.96);
  dHead.position.set(0, 1.51, 0.48);
  group.add(dHead);

  // Curved black canvas top roof
  const roofMain = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.16, 2.2), roofCanvasMat);
  roofMain.position.set(0, 1.84, -0.14);
  roofMain.castShadow = true;
  group.add(roofMain);
  const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.09, 2.02), roofCanvasMat);
  roofCrown.position.set(0, 1.94, -0.14);
  group.add(roofCrown);

  // Green front round headlight & subtle night beam cone
  const hlRim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), hubMat);
  hlRim.rotation.x = Math.PI / 2;
  hlRim.position.set(0, 0.82, 1.33);
  group.add(hlRim);
  const hlLens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 12), headlightMat);
  hlLens.rotation.x = Math.PI / 2;
  hlLens.position.set(0, 0.82, 1.34);
  group.add(hlLens);

  const coneGeo = new THREE.ConeGeometry(1.15, 5.4, 12, 1, true);
  coneGeo.translate(0, -2.7, 0);
  coneGeo.rotateX(-Math.PI / 2 + 0.12);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe49e,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const headlightCone = new THREE.Mesh(coneGeo, coneMat);
  headlightCone.position.set(0, 0.82, 1.38);
  group.add(headlightCone);

  // Rear red tail-lights & Dhaka Metro license plate
  for (const sx of [-0.48, 0.48]) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.06), taillightMat);
    tl.position.set(sx, 0.72, -1.26);
    group.add(tl);
  }
  const plateRear = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.19), plateMat);
  plateRear.position.set(0, 0.7, -1.265);
  plateRear.rotation.y = Math.PI;
  group.add(plateRear);

  const plateFront = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.16), plateMat);
  plateFront.position.set(0, 0.62, 1.335);
  group.add(plateFront);

  // Front chrome bumper bar
  const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.24, 6), hubMat);
  bumper.rotation.z = Math.PI / 2;
  bumper.position.set(0, 0.46, 1.38);
  group.add(bumper);

  return { group, wheels, headlightMat, headlightCone, taillightMat };
}

export interface BuildingOptions {
  width: number;
  depth: number;
  floors: number;
  isBrick: boolean;
  styleIndex: number;
  hasShops?: boolean;
  shopFrontSide?: 'front' | 'back' | 'left' | 'right';
  signSpec?: SignboardSpec;
  hasBalconies?: boolean;
  hasLaundry?: boolean;
}

export function createBuilding(
  opts: BuildingOptions,
  mats: BuildingMaterials,
  texLib: ProceduralTextureLibrary,
  refs: SharedVisualRefs,
  seed: number
): THREE.Group {
  const g = new THREE.Group();
  const floorH = 3.15;
  const totalH = opts.floors * floorH;
  const { width: w, depth: d } = opts;

  const wallMat = opts.isBrick
    ? mats.brickMats[opts.styleIndex % mats.brickMats.length]
    : mats.plasterMats[opts.styleIndex % mats.plasterMats.length];

  // Primary structural core
  const core = new THREE.Mesh(new THREE.BoxGeometry(w, totalH, d), wallMat);
  core.position.y = totalH / 2;
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  // Subtle horizontal concrete plinth & floor cornice bands
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.45, d + 0.16), mats.concreteMat);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  g.add(plinth);

  for (let f = 1; f <= opts.floors; f++) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.14, d + 0.18), mats.concreteMat);
    band.position.y = f * floorH;
    g.add(band);
  }

  // Rooftop parapet wall with concrete coping lip (classic Bangladeshi chhad)
  const parapetH = 0.96;
  const pt = 0.24;
  const pFront = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, parapetH, pt), wallMat);
  pFront.position.set(0, totalH + parapetH / 2, d / 2 - pt / 2);
  pFront.castShadow = true;
  pFront.receiveShadow = true;
  const pBack = pFront.clone();
  pBack.position.z = -d / 2 + pt / 2;
  const pLeft = new THREE.Mesh(new THREE.BoxGeometry(pt, parapetH, d - pt), wallMat);
  pLeft.position.set(-w / 2 + pt / 2, totalH + parapetH / 2, 0);
  pLeft.castShadow = true;
  pLeft.receiveShadow = true;
  const pRight = pLeft.clone();
  pRight.position.x = w / 2 - pt / 2;
  g.add(pFront, pBack, pLeft, pRight);

  // Weathered concrete coping cap along top of parapet
  const capFront = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, 0.11, pt + 0.12), mats.concreteMat);
  capFront.position.set(0, totalH + parapetH + 0.04, d / 2 - pt / 2);
  const capBack = capFront.clone();
  capBack.position.z = -d / 2 + pt / 2;
  const capLeft = new THREE.Mesh(new THREE.BoxGeometry(pt + 0.12, 0.11, d + 0.12), mats.concreteMat);
  capLeft.position.set(-w / 2 + pt / 2, totalH + parapetH + 0.04, 0);
  const capRight = capLeft.clone();
  capRight.position.x = w / 2 - pt / 2;
  g.add(capFront, capBack, capLeft, capRight);

  // Rooftop cement floor slab
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.09, d - 0.1), mats.concreteMat);
  roofSlab.position.y = totalH + 0.045;
  roofSlab.receiveShadow = true;
  g.add(roofSlab);

  // Rooftop stair room (Chilerkotha) & iconic ribbed black plastic water tanks (Gazi style!)
  const stairW = Math.min(3.0, w * 0.34);
  const stairD = Math.min(2.7, d * 0.34);
  const stairRoom = new THREE.Mesh(new THREE.BoxGeometry(stairW, 2.25, stairD), wallMat);
  const sOffX = (seed % 2 === 0 ? 1 : -1) * (w * 0.22);
  const sOffZ = (seed % 3 === 0 ? 1 : -1) * (d * 0.18);
  stairRoom.position.set(sOffX, totalH + 1.12, sOffZ);
  stairRoom.castShadow = true;
  stairRoom.receiveShadow = true;
  g.add(stairRoom);

  const stairCap = new THREE.Mesh(new THREE.BoxGeometry(stairW + 0.36, 0.18, stairD + 0.36), mats.concreteMat);
  stairCap.position.set(sOffX, totalH + 2.28, sOffZ);
  stairCap.castShadow = true;
  g.add(stairCap);

  // Concrete pillar stand + realistic ribbed black (occasionally faded blue) plastic water tank(s)
  const tankGeo = getRibbedWaterTankGeo();
  const primaryTankMat = seed % 5 === 0 ? mats.tankBlueMat : mats.tankBlackMat;
  const tankStand = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 1.38), mats.concreteMat);
  tankStand.position.set(sOffX, totalH + 2.48, sOffZ);
  g.add(tankStand);

  const tank = new THREE.Mesh(tankGeo, primaryTankMat);
  tank.position.set(sOffX, totalH + 2.6, sOffZ);
  tank.castShadow = true;
  tank.receiveShadow = true;
  g.add(tank);

  // PVC plumbing outlet pipe dropping from water tank into chhad
  const pvcMat = mats.concreteMat;
  const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.55, 6), pvcMat);
  pipeV.position.set(sOffX + 0.72, totalH + 1.48, sOffZ + 0.22);
  const pipeH = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 6), pvcMat);
  pipeH.rotation.z = Math.PI / 2;
  pipeH.position.set(sOffX + 0.56, totalH + 2.75, sOffZ + 0.22);
  g.add(pipeV, pipeH);

  // Second black plastic reserve tank on wider rooftops
  if (w >= 8.5) {
    const tank2 = new THREE.Mesh(tankGeo, mats.tankBlackMat);
    tank2.scale.setScalar(0.84);
    tank2.position.set(-sOffX * 0.72, totalH + 0.3, sOffZ * 0.65);
    tank2.castShadow = true;
    g.add(tank2);
    const stand2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 1.15), mats.concreteMat);
    stand2.position.set(-sOffX * 0.72, totalH + 0.15, sOffZ * 0.65);
    g.add(stand2);
  }

  // Authentic DTH parabolic satellite dish (Akash / cable dish angled toward southern sky!)
  const dishX = -sOffX * 0.85;
  const dishZ = -sOffZ * 0.7;
  const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.25, 6), mats.ironMat);
  dishBase.position.set(dishX, totalH + 0.68, dishZ);
  g.add(dishBase);

  const dishPivot = new THREE.Group();
  dishPivot.position.set(dishX, totalH + 1.28, dishZ);
  dishPivot.rotation.set(0.68, (seed % 4) * 0.35 + 0.4, 0);
  const dishMat = new THREE.MeshStandardMaterial({
    color: seed % 2 === 0 ? 0xbec2c6 : 0x8f949a,
    roughness: 0.44,
    metalness: 0.42,
    side: THREE.DoubleSide,
  });
  const dishBowl = new THREE.Mesh(getSatelliteDishGeo(), dishMat);
  dishBowl.castShadow = true;
  dishPivot.add(dishBowl);
  const lnbArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.58, 5), mats.ironMat);
  lnbArm.position.set(0, 0.3, 0.14);
  lnbArm.rotation.x = -0.35;
  dishPivot.add(lnbArm);
  const lnbHead = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.09, 6), mats.tankBlackMat);
  lnbHead.position.set(0, 0.56, 0.06);
  dishPivot.add(lnbHead);
  g.add(dishPivot);

  // TV antenna mast or authentic exposed rusted corner rebar rods awaiting next floor!
  if (opts.floors >= 3) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 2.4, 6), mats.ironMat);
    mast.position.set(sOffX * 0.5, totalH + 3.4, -sOffZ * 0.4);
    g.add(mast);
    for (const cy of [4.1, 4.45]) {
      const cross = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.025, 0.025), mats.ironMat);
      cross.position.set(sOffX * 0.5, totalH + cy, -sOffZ * 0.4);
      g.add(cross);
    }
  } else if (seed % 2 === 1) {
    // Classic protruding rooftop column rebar stubs (unfinished future floor look!)
    for (const [rx, rz] of [
      [-w / 2 + 0.2, -d / 2 + 0.2],
      [w / 2 - 0.2, -d / 2 + 0.2],
      [-w / 2 + 0.2, d / 2 - 0.2],
      [w / 2 - 0.2, d / 2 - 0.2],
    ] as const) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 4), mats.ironMat);
      rod.position.set(rx, totalH + parapetH + 0.38, rz);
      g.add(rod);
    }
  }

  // Windows with sunshades (chajja) on all 4 facades
  const winW = 1.18;
  const winH = 1.28;
  const chajjaGeo = new THREE.BoxGeometry(winW + 0.24, 0.11, 0.34);
  const winGeo = new THREE.PlaneGeometry(winW, winH);

  const populateFace = (
    faceW: number,
    outDist: number,
    rotY: number,
    isShopFace: boolean,
    faceTag: number
  ) => {
    const cols = Math.max(2, Math.floor((faceW - 1.2) / 2.75));
    const spacing = (faceW - 1.4) / cols;

    for (let f = 0; f < opts.floors; f++) {
      if (f === 0 && isShopFace) continue;
      const wy = f * floorH + 1.65;

      for (let c = 0; c < cols; c++) {
        const localX = -((cols - 1) * spacing) / 2 + c * spacing;
        const hash = Math.abs(seed * 31 + f * 17 + c * 13 + faceTag * 7);
        const isLit = hash % 5 !== 0 && hash % 7 !== 1;
        const wMat = isLit ? mats.windowMats[hash % mats.windowMats.length] : mats.darkWindowMat;

        const holder = new THREE.Group();
        holder.rotation.y = rotY;

        const pane = new THREE.Mesh(winGeo, wMat);
        pane.position.set(localX, wy, outDist + 0.03);
        holder.add(pane);

        const chajja = new THREE.Mesh(chajjaGeo, mats.concreteMat);
        chajja.position.set(localX, wy + winH / 2 + 0.08, outDist + 0.16);
        holder.add(chajja);

        // Authentic grilled Bangladeshi balcony (baranda) with concrete lower rail & iron security cage!
        if (opts.hasBalconies !== false && f >= 1 && c === Math.floor(cols / 2) && faceTag % 2 === 0 && faceW >= 6.5) {
          const bw = Math.min(3.2, spacing * 1.18);
          const bDepth = 0.94;
          const bSlab = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.08, 0.15, bDepth), mats.concreteMat);
          bSlab.position.set(localX, f * floorH + 0.075, outDist + bDepth * 0.5);
          bSlab.castShadow = true;
          bSlab.receiveShadow = true;
          holder.add(bSlab);

          // Upper sunshade slab over balcony
          const bRoof = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.11, bDepth), mats.concreteMat);
          bRoof.position.set(localX, f * floorH + floorH - 0.12, outDist + bDepth * 0.5);
          holder.add(bRoof);

          // Solid lower concrete parapet + coping cap
          const railFront = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.52, 0.1), mats.concreteMat);
          railFront.position.set(localX, f * floorH + 0.39, outDist + bDepth - 0.05);
          railFront.castShadow = true;
          holder.add(railFront);
          const railCap = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.06, 0.07, 0.16), mats.concreteMat);
          railCap.position.set(localX, f * floorH + 0.68, outDist + bDepth - 0.05);
          holder.add(railCap);

          // Side low concrete cheeks
          for (const side of [-1, 1]) {
            const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, bDepth - 0.08), mats.concreteMat);
            cheek.position.set(localX + side * (bw * 0.5 - 0.05), f * floorH + 0.39, outDist + bDepth * 0.48);
            holder.add(cheek);
            const sidePost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, floorH - 0.85, 4), mats.ironMat);
            sidePost.position.set(localX + side * (bw * 0.5 - 0.04), f * floorH + 1.85, outDist + bDepth - 0.06);
            holder.add(sidePost);
          }

          // Top + mid horizontal MS iron grill rails
          const fullCage = hash % 3 !== 0; // Most Dhaka/Narayanganj flats have full-height security grills!
          const grillTopY = fullCage ? f * floorH + floorH - 0.2 : f * floorH + 1.12;
          const grillH = grillTopY - (f * floorH + 0.7);
          const grillMidY = (grillTopY + f * floorH + 0.7) * 0.5;

          const railTop = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.05, 0.05), mats.ironMat);
          railTop.position.set(localX, grillTopY, outDist + bDepth - 0.06);
          holder.add(railTop);
          if (fullCage) {
            for (const hy of [f * floorH + 1.25, f * floorH + 1.95, f * floorH + 2.55]) {
              const hBar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.025, 0.025), mats.ironMat);
              hBar.position.set(localX, hy, outDist + bDepth - 0.06);
              holder.add(hBar);
            }
          }

          for (let bar = -3; bar <= 3; bar++) {
            const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, grillH, 4), mats.ironMat);
            picket.position.set(localX + bar * (bw * 0.145), grillMidY, outDist + bDepth - 0.06);
            holder.add(picket);
          }

          // Weathered terracotta plant pot on balcony
          const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.1, 0.24, 8),
            new THREE.MeshStandardMaterial({ color: 0x8f4229, roughness: 0.9 })
          );
          pot.position.set(localX - bw * 0.3, f * floorH + 0.27, outDist + 0.62);
          holder.add(pot);
          const bush = new THREE.Mesh(
            getOrganicFoliageGeo(),
            new THREE.MeshStandardMaterial({ color: 0x2b4d26, roughness: 0.9 })
          );
          bush.scale.setScalar(0.22);
          bush.position.set(localX - bw * 0.3, f * floorH + 0.49, outDist + 0.62);
          holder.add(bush);

          // Muted authentic hanging laundry cloth drying on select balconies
          if (opts.hasLaundry && f === 1) {
            const clothCols = [0x9e3236, 0xb87a3d, 0x2d6e66, 0xc7ad56];
            const cloth = new THREE.Mesh(
              new THREE.PlaneGeometry(0.46, 0.56),
              new THREE.MeshStandardMaterial({
                color: clothCols[hash % clothCols.length],
                side: THREE.DoubleSide,
                roughness: 0.94,
              })
            );
            cloth.position.set(localX + bw * 0.18, f * floorH + 0.88, outDist + bDepth + 0.02);
            holder.add(cloth);
            refs.laundryLines.push(cloth);
          }
        } else if (f >= 1 && hash % 7 === 0) {
          // Wall-mounted outdoor AC compressor unit (authentic urban Narayanganj detail!)
          const acBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.72, 0.48, 0.3),
            new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.65, metalness: 0.25 })
          );
          acBox.position.set(localX + 0.88, wy - 0.35, outDist + 0.18);
          acBox.castShadow = true;
          const acFan = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 0.03, 10),
            mats.ironMat
          );
          acFan.rotation.x = Math.PI / 2;
          acFan.position.set(localX + 0.78, wy - 0.35, outDist + 0.34);
          holder.add(acBox, acFan);
        }

        g.add(holder);
      }
    }

    // Ground floor shutters + signboard
    if (isShopFace) {
      const holder = new THREE.Group();
      holder.rotation.y = rotY;
      const shopCount = Math.max(2, Math.floor((faceW - 1) / 3.1));
      const sw = (faceW - 1.2) / shopCount - 0.35;
      for (let s = 0; s < shopCount; s++) {
        const sx = -((shopCount - 1) * (sw + 0.35)) / 2 + s * (sw + 0.35);
        const shutter = new THREE.Mesh(
          new THREE.PlaneGeometry(sw, 2.35),
          mats.shutterMats[(seed + s) % mats.shutterMats.length]
        );
        shutter.position.set(sx, 1.32, outDist + 0.04);
        holder.add(shutter);
      }
      if (opts.signSpec) {
        const sTex = texLib.createSignboardTexture(opts.signSpec);
        const sMat = new THREE.MeshStandardMaterial({
          map: sTex,
          roughness: 0.38,
          emissive: new THREE.Color(0xffd28a),
          emissiveMap: sTex,
          emissiveIntensity: 0.16,
        });
        refs.shopSignMats.push(sMat);
        const signW = Math.min(faceW - 1.0, 5.2);
        const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, 1.05, 0.16), [
          mats.ironMat,
          mats.ironMat,
          mats.ironMat,
          mats.ironMat,
          sMat,
          mats.ironMat,
        ]);
        sign.position.set(0, 3.05, outDist + 0.12);
        holder.add(sign);
      }
      g.add(holder);
    }
  };

  const sf = opts.hasShops ? opts.shopFrontSide ?? 'front' : null;
  populateFace(w, d / 2, 0, sf === 'front', 0);
  populateFace(w, d / 2, Math.PI, sf === 'back', 2);
  populateFace(d, w / 2, Math.PI / 2, sf === 'right', 1);
  populateFace(d, w / 2, -Math.PI / 2, sf === 'left', 3);

  return g;
}

export function createMangoTree(
  barkMat: THREE.MeshStandardMaterial,
  shadowTex: THREE.Texture,
  scale = 1,
  isKrishnachura = false,
  treeMats?: TreeVisualMats
): THREE.Group {
  const g = new THREE.Group();
  g.add(createContactShadow(shadowTex, 6.4 * scale, 6.4 * scale, 0.46));

  // Flared root collar & slightly tapered organic bark trunk
  const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.38 * scale, 0.58 * scale, 0.7 * scale, 9), barkMat);
  rootFlare.position.y = 0.35 * scale;
  rootFlare.receiveShadow = true;
  g.add(rootFlare);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.4 * scale, 2.9 * scale, 10), barkMat);
  trunk.position.y = 1.65 * scale;
  trunk.rotation.z = 0.04;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  // Diverging main limbs + secondary forked branches
  const branchAngles = [0.2, 1.8, 3.4, 5.0];
  for (let i = 0; i < 4; i++) {
    const a = branchAngles[i];
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * scale, 0.19 * scale, 2.2 * scale, 7), barkMat);
    b.position.set(Math.cos(a) * 0.62 * scale, 3.2 * scale, Math.sin(a) * 0.62 * scale);
    b.rotation.z = -Math.cos(a) * 0.62;
    b.rotation.x = Math.sin(a) * 0.62;
    b.castShadow = true;
    g.add(b);
  }

  // Dense, layered South Asian textured foliage clusters (smooth organic deformed spheres, NO blocky low-poly!)
  const fallbackPalette = isKrishnachura
    ? [0x9e2414, 0xb8361a, 0xc94e1f, 0x294820]
    : [0x243f1e, 0x2d4f25, 0x385c2c, 0x1d3518];

  const clusterGeo = getOrganicFoliageGeo();
  const offsets: Array<[number, number, number, number, number]> = [
    [0, 4.95, 0, 1.68, 1.18],
    [-1.45, 4.15, 0.72, 1.35, 0.95],
    [1.5, 4.25, 0.55, 1.38, 0.96],
    [0.25, 4.3, -1.42, 1.32, 0.94],
    [-1.08, 4.65, -1.05, 1.24, 0.88],
    [1.15, 4.8, -0.68, 1.2, 0.88],
    [0.12, 3.85, 1.38, 1.25, 0.85],
    [-0.62, 5.55, 0.42, 1.12, 0.82],
    [0.72, 5.42, -0.25, 1.05, 0.78],
    [-1.65, 3.65, -0.35, 0.98, 0.72],
    [1.62, 3.68, -0.45, 0.96, 0.72],
  ];

  const matPool = treeMats ? (isKrishnachura ? treeMats.flameMats : treeMats.mangoMats) : null;

  offsets.forEach(([ox, oy, oz, rx, ry], idx) => {
    const mat = matPool
      ? matPool[idx % matPool.length]
      : new THREE.MeshStandardMaterial({
          color: fallbackPalette[idx % fallbackPalette.length],
          roughness: 0.9,
          metalness: 0.0,
        });
    const puff = new THREE.Mesh(clusterGeo, mat);
    puff.position.set(ox * scale, oy * scale, oz * scale);
    puff.scale.set(rx * scale, ry * scale, rx * scale * (idx % 2 === 0 ? 0.96 : 1.06));
    puff.rotation.set(idx * 0.45, idx * 1.15, idx * 0.25);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  });

  // Subtle green-gold mango clusters beneath outer boughs
  if (!isKrishnachura) {
    const mangoMat = new THREE.MeshStandardMaterial({ color: 0xc29828, roughness: 0.5 });
    for (let m = 0; m < 4; m++) {
      const a = m * 1.55 + 0.4;
      const mango = new THREE.Mesh(new THREE.SphereGeometry(0.095 * scale, 6, 6), mangoMat);
      mango.scale.set(0.78, 1.28, 0.78);
      mango.position.set(Math.cos(a) * 1.48 * scale, 3.32 * scale, Math.sin(a) * 1.48 * scale);
      g.add(mango);
    }
  }

  return g;
}

export function createBanyanTree(
  barkMat: THREE.MeshStandardMaterial,
  brickMat: THREE.MeshStandardMaterial,
  concreteMat: THREE.MeshStandardMaterial,
  shadowTex: THREE.Texture,
  treeMats?: TreeVisualMats
): THREE.Group {
  const g = new THREE.Group();
  g.add(createContactShadow(shadowTex, 17.5, 17.5, 0.54));

  // Aged circular brick Gachtola seating platform around the banyan trunk
  const seatBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.44, 12), brickMat);
  seatBase.position.y = 0.22;
  seatBase.castShadow = true;
  seatBase.receiveShadow = true;
  g.add(seatBase);

  const seatLip = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.38, 0.1, 12), concreteMat);
  seatLip.position.y = 0.47;
  seatLip.receiveShadow = true;
  g.add(seatLip);

  // Broad fluted gnarled central trunk + 6 twisting root buttresses
  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.42, 4.6, 12), barkMat);
  mainTrunk.position.y = 2.55;
  mainTrunk.castShadow = true;
  mainTrunk.receiveShadow = true;
  g.add(mainTrunk);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const buttress = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 3.1, 7), barkMat);
    buttress.position.set(Math.cos(a) * 1.02, 1.75, Math.sin(a) * 1.02);
    buttress.rotation.z = Math.cos(a) * 0.28;
    buttress.rotation.x = -Math.sin(a) * 0.28;
    buttress.castShadow = true;
    g.add(buttress);

    // Wide sweeping gnarly limbs
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.44, 4.8, 8), barkMat);
    limb.position.set(Math.cos(a) * 2.35, 4.65, Math.sin(a) * 2.35);
    limb.rotation.z = -Math.cos(a) * 0.92;
    limb.rotation.x = Math.sin(a) * 0.92;
    limb.castShadow = true;
    g.add(limb);

    // Authentic hanging banyan aerial roots (Jhuri) swaying down toward the earth
    const root1 = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.068, 4.5, 5), barkMat);
    root1.position.set(Math.cos(a + 0.16) * 2.45, 2.55, Math.sin(a + 0.16) * 2.45);
    g.add(root1);
    const root2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.038, 3.5, 5), barkMat);
    root2.position.set(Math.cos(a - 0.18) * 3.75, 3.35, Math.sin(a - 0.18) * 3.75);
    g.add(root2);
    const root3 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 2.4, 4), barkMat);
    root3.position.set(Math.cos(a + 0.34) * 4.55, 3.9, Math.sin(a + 0.34) * 4.55);
    g.add(root3);
  }

  // Broad dense layered umbrella foliage crown
  const fallbackGreens = [0x1c3a1d, 0x244a24, 0x2d5829, 0x162f17];
  const crownGeo = getOrganicFoliageGeo();
  const spots: Array<[number, number, number, number, number]> = [
    [0, 7.1, 0, 3.6, 2.1],
    [3.5, 5.9, 0.5, 2.9, 1.65],
    [-3.5, 6.0, -0.4, 2.95, 1.68],
    [0.5, 6.1, 3.6, 2.85, 1.62],
    [-0.5, 6.0, -3.5, 2.9, 1.64],
    [2.7, 6.5, -2.5, 2.55, 1.5],
    [-2.8, 6.4, 2.5, 2.6, 1.52],
    [2.5, 5.7, 2.6, 2.45, 1.42],
    [-2.5, 5.8, -2.6, 2.5, 1.45],
    [1.6, 7.7, 1.1, 2.2, 1.35],
    [-1.7, 7.6, -1.0, 2.25, 1.32],
    [4.8, 5.3, -1.2, 1.9, 1.18],
    [-4.7, 5.4, 1.3, 1.95, 1.18],
  ];
  spots.forEach(([x, y, z, rx, ry], i) => {
    const mat = treeMats
      ? treeMats.banyanMats[i % treeMats.banyanMats.length]
      : new THREE.MeshStandardMaterial({ color: fallbackGreens[i % fallbackGreens.length], roughness: 0.92 });
    const puff = new THREE.Mesh(crownGeo, mat);
    puff.position.set(x, y, z);
    puff.scale.set(rx, ry, rx * (i % 2 === 0 ? 1.04 : 0.94));
    puff.rotation.set(i * 0.2, i * 0.85, i * 0.15);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  });

  return g;
}

export function createPalmTree(
  barkMat: THREE.MeshStandardMaterial,
  height = 10.5,
  treeMats?: TreeVisualMats
): { group: THREE.Group; crown: THREE.Group } {
  const group = new THREE.Group();
  const trunkMat = treeMats ? treeMats.palmBarkMat : barkMat;
  const segs = 7;
  const segH = height / segs;
  let curX = 0;

  // Swollen fibrous root base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.42, 0.75, 9), trunkMat);
  base.position.y = 0.36;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const rBot = 0.25 - t * 0.11;
    const rTop = 0.23 - t * 0.11;
    const lean = Math.sin(t * Math.PI * 0.72) * 0.28;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.12, 8), trunkMat);
    seg.position.set(curX + lean * 0.42, i * segH + segH / 2, 0);
    seg.rotation.z = -lean * 0.52;
    seg.castShadow = true;
    seg.receiveShadow = true;
    group.add(seg);
    curX += lean * 0.62;
  }

  const crown = new THREE.Group();
  crown.position.set(curX, height, 0);
  group.add(crown);

  // Fibrous crown shaft hub
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 7), trunkMat);
  hub.scale.set(1, 1.25, 1);
  crown.add(hub);

  const frondGeo = getCurvedPalmFrondGeo();
  const frondMat = treeMats
    ? treeMats.palmFrondMat
    : new THREE.MeshStandardMaterial({
        color: 0x335d28,
        roughness: 0.8,
        side: THREE.DoubleSide,
      });

  // Two lush tiers of arching feathered coconut fronds (7 lower drooping + 5 upper rising)
  for (let f = 0; f < 7; f++) {
    const a = (f / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = a;
    frond.rotation.x = 0.18 + (f % 2) * 0.08;
    frond.castShadow = true;
    frond.receiveShadow = true;
    crown.add(frond);
  }
  for (let f = 0; f < 5; f++) {
    const a = (f / 5) * Math.PI * 2 + 0.42;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = a;
    frond.rotation.x = -0.38 + (f % 2) * 0.09;
    frond.scale.set(0.84, 0.88, 0.82);
    frond.castShadow = true;
    crown.add(frond);
  }

  // Hanging green coconut cluster (Daab!)
  const nutMat = new THREE.MeshStandardMaterial({ color: 0x4c6e24, roughness: 0.52 });
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 6), nutMat);
    nut.scale.set(0.92, 1.15, 0.92);
    nut.position.set(Math.cos(a) * 0.25, -0.26 - (n % 2) * 0.1, Math.sin(a) * 0.25);
    crown.add(nut);
  }

  return { group, crown };
}

export function createStreetPole(
  glowTex: THREE.Texture,
  addPointLight: boolean,
  hasTransformer: boolean,
  armRotY: number,
  sharedPoleMat?: THREE.MeshStandardMaterial
): {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  glowSprite: THREE.Sprite;
  pointLight?: THREE.PointLight;
  wireHeight: number;
} {
  const group = new THREE.Group();
  const poleMat =
    sharedPoleMat ??
    new THREE.MeshStandardMaterial({ color: 0x6c6860, roughness: 0.92, metalness: 0.06 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.58, metalness: 0.68 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.78, metalness: 0.08 });

  // Weathered damp concrete base collar
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.62, 8), poleMat);
  basePlinth.position.y = 0.31;
  basePlinth.receiveShadow = true;
  group.add(basePlinth);

  // Tapered prestressed concrete DPDC/DESCO-style utility pole (height 8.1m)
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.21, 8.1, 8), poleMat);
  shaft.position.y = 4.05;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // Subtle faded reflective warning band halfway down
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.2, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: 0xa88424, roughness: 0.85 })
  );
  band.position.y = 1.45;
  group.add(band);

  // Dual stacked steel cross-arms (upper HV 3-phase + lower distribution/cable bracket)
  const wireHeight = 7.35;
  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.1), ironMat);
  crossArm.position.y = wireHeight;
  crossArm.rotation.y = armRotY;
  group.add(crossArm);

  const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.07, 0.08), ironMat);
  lowerArm.position.y = wireHeight - 0.88;
  lowerArm.rotation.y = armRotY;
  group.add(lowerArm);

  // Diagonal angle-iron cross-arm braces
  for (const s of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.03), ironMat);
    brace.position.set(Math.cos(armRotY) * s * 0.42, wireHeight - 0.26, -Math.sin(armRotY) * s * 0.42);
    brace.rotation.y = armRotY;
    brace.rotation.z = s * 0.68;
    group.add(brace);
  }

  // Glazed brown ceramic pin insulators
  const insMat = new THREE.MeshStandardMaterial({ color: 0x5c3724, roughness: 0.22, metalness: 0.12 });
  for (const ox of [-0.74, 0, 0.74]) {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.16, 7), insMat);
    ins.position.set(Math.cos(armRotY) * ox, wireHeight + 0.12, -Math.sin(armRotY) * ox);
    group.add(ins);
  }

  // Iconic Narayanganj/Dhaka tangled coiled black ISP fiber/dish cable bundles halfway up!
  for (let c = 0; c < 3; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24 + c * 0.045, 0.038, 5, 12), cableMat);
    coil.position.set(
      Math.cos(armRotY + c * 0.6) * 0.18,
      5.15 + c * 0.14,
      Math.sin(armRotY + c * 0.6) * 0.12
    );
    coil.rotation.set(0.18 * (c - 1), armRotY + 0.28 + c * 0.22, 0.15 * c);
    group.add(coil);
  }

  // Pole-mounted steel electric junction box
  const jBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x5a5f63, roughness: 0.68, metalness: 0.45 })
  );
  jBox.position.set(-Math.sin(armRotY) * 0.24, 4.35, -Math.cos(armRotY) * 0.24);
  jBox.rotation.y = armRotY;
  group.add(jBox);

  if (hasTransformer) {
    const txMat = new THREE.MeshStandardMaterial({ color: 0x454f54, roughness: 0.58, metalness: 0.52 });
    const tx = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.04, 10), txMat);
    tx.position.set(Math.sin(armRotY) * 0.46, 5.65, Math.cos(armRotY) * 0.46);
    tx.castShadow = true;
    group.add(tx);
    for (const bx of [-0.14, 0.14]) {
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.24, 6), insMat);
      bush.position.set(
        Math.sin(armRotY) * 0.46 + Math.cos(armRotY) * bx,
        6.28,
        Math.cos(armRotY) * 0.46 - Math.sin(armRotY) * bx
      );
      group.add(bush);
    }
  }

  // Angled sodium/warm-LED streetlamp arm
  const lampHolder = new THREE.Group();
  lampHolder.position.y = 6.35;
  lampHolder.rotation.y = armRotY;
  group.add(lampHolder);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 1.85, 6), ironMat);
  arm.position.set(0, 0.34, 0.85);
  arm.rotation.x = Math.PI / 2 - 0.36;
  lampHolder.add(arm);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.58), ironMat);
  head.position.set(0, 0.65, 1.66);
  lampHolder.add(head);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe9b5,
    emissive: new THREE.Color(0xffa430),
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.44), bulbMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.585, 1.66);
  lampHolder.add(lens);

  const glowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffb24a,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glowSprite.scale.set(3.2, 3.2, 1);
  glowSprite.position.set(0, 0.5, 1.66);
  lampHolder.add(glowSprite);

  // Real-time PointLights disabled for locked 60 FPS mobile performance (additive halo sprite handles night glow)
  const pointLight: THREE.PointLight | undefined = undefined;
  void addPointLight;

  return { group, bulbMat, glowSprite, pointLight, wireHeight };
}

export function createCatenaryWire(
  a: THREE.Vector3,
  b: THREE.Vector3,
  sag: number,
  mat: THREE.LineBasicMaterial
): THREE.Line {
  const pts: THREE.Vector3[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = THREE.MathUtils.lerp(a.x, b.x, t);
    const z = THREE.MathUtils.lerp(a.z, b.z, t);
    const y = THREE.MathUtils.lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * sag;
    pts.push(new THREE.Vector3(x, y, z));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.Line(geo, mat);
}

/**
 * Thick 3D sagging black catenary electric / telecom cable using low-poly TubeGeometry
 * so overhead wires read vividly against the golden-hour Narayanganj skyline on all DPIs!
 */
export function createCatenaryCable(
  a: THREE.Vector3,
  b: THREE.Vector3,
  sag: number,
  radius: number,
  mat: THREE.Material
): THREE.Mesh {
  const mid = new THREE.Vector3(
    (a.x + b.x) * 0.5,
    (a.y + b.y) * 0.5 - sag * 1.45,
    (a.z + b.z) * 0.5
  );
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const geo = new THREE.TubeGeometry(curve, 9, radius, 4, false);
  return new THREE.Mesh(geo, mat);
}

export function createCheckpointVisual(kind: 'spot' | 'chaa'): {
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  beamMesh: THREE.Mesh;
  iconGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const accent = kind === 'chaa' ? 0xff9f2e : 0xf4c430;

  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.05, 12),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.06;
  group.add(ringMesh);

  const beamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.92, 2.8, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beamMesh.position.y = 1.4;
  group.add(beamMesh);

  const iconGroup = new THREE.Group();
  iconGroup.position.y = 1.35;
  group.add(iconGroup);

  if (kind === 'chaa') {
    const cupMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e4,
      emissive: new THREE.Color(0xff9f2e),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.42, 12), cupMat);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 6, 12, Math.PI), cupMat);
    handle.position.set(0.21, 0.02, 0);
    handle.rotation.z = -Math.PI / 2;
    const tea = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0xb85d19, emissive: 0x8a3d08, emissiveIntensity: 0.5 })
    );
    tea.position.y = 0.2;
    iconGroup.add(cup, handle, tea);
  } else {
    // Rotating golden Taka medallion coin
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd24c,
      emissive: new THREE.Color(0xe69500),
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.85,
    });
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 12), coinMat);
    coin.rotation.z = Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.028, 5, 10),
      new THREE.MeshStandardMaterial({ color: 0x0f7a4a, roughness: 0.3, metalness: 0.4 })
    );
    inner.rotation.y = Math.PI / 2;
    iconGroup.add(coin, inner);
  }

  return { group, ringMesh, beamMesh, iconGroup };
}

let _sedanBodyGeo: THREE.BufferGeometry | null = null;
function getSedanBodyGeo(): THREE.BufferGeometry {
  if (_sedanBodyGeo) return _sedanBodyGeo;
  // Side silhouette: shape.x -> +Z after rotateY(-PI/2)
  const s = new THREE.Shape();
  s.moveTo(-2.12, 0.28);
  s.lineTo(2.10, 0.27);
  s.lineTo(2.18, 0.48);
  s.lineTo(2.06, 0.72);
  s.lineTo(1.26, 0.86);
  s.lineTo(0.84, 0.90);
  s.lineTo(-1.38, 0.92);
  s.lineTo(-2.06, 0.86);
  s.lineTo(-2.16, 0.56);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.86);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  _sedanBodyGeo = geo;
  return geo;
}

let _sedanCabinGeo: THREE.BufferGeometry | null = null;
function getSedanCabinGeo(): THREE.BufferGeometry {
  if (_sedanCabinGeo) return _sedanCabinGeo;
  const s = new THREE.Shape();
  s.moveTo(-1.42, 0.86);
  s.lineTo(0.98, 0.86);
  s.lineTo(0.36, 1.38);
  s.lineTo(-0.74, 1.38);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.72);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  _sedanCabinGeo = geo;
  return geo;
}

function buildAlloyWheel(
  radius: number,
  width: number,
  tireMat: THREE.Material,
  alloyMat: THREE.Material,
  caliperHex = 0xdc2626
): THREE.Group {
  const wg = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 12), tireMat);
  tire.rotation.z = Math.PI / 2;
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width * 0.92, 10),
    new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.5 })
  );
  barrel.rotation.z = Math.PI / 2;
  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.62, radius * 0.075, 5, 10),
    alloyMat
  );
  rimRing.rotation.y = Math.PI / 2;
  const rimRingIn = rimRing.clone();
  rimRing.position.x = width * 0.45;
  rimRingIn.position.x = -width * 0.45;
  wg.add(tire, barrel, rimRing, rimRingIn);

  // 5 twin alloy spokes + center hub cap
  const spokeGeo = new THREE.BoxGeometry(width * 0.98, radius * 1.16, radius * 0.13);
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(spokeGeo, alloyMat);
    sp.rotation.x = (i * Math.PI) / 3;
    wg.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width * 1.04, 8), alloyMat);
  hub.rotation.z = Math.PI / 2;
  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.52, radius * 0.34, radius * 0.22),
    new THREE.MeshBasicMaterial({ color: caliperHex })
  );
  caliper.position.set(0, radius * 0.14, -radius * 0.34);
  wg.add(hub, caliper);
  return wg;
}

export function createHighwayCar(
  shadowTex: THREE.Texture,
  bodyColor = 0xc8372d
): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.2,
    metalness: 0.62,
  });
  paintMat.userData.keepGlossy = true;
  paintMat.userData.glossShininess = 115;

  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0x172636,
    roughness: 0.08,
    metalness: 0.72,
  });
  cabinGlassMat.userData.keepGlossy = true;
  cabinGlassMat.userData.glossShininess = 150;
  cabinGlassMat.userData.glossSpecular = 0xbfe3ff;

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x191d23, roughness: 0.55, metalness: 0.3 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.18, metalness: 0.9 });
  alloyMat.userData.keepGlossy = true;
  alloyMat.userData.glossShininess = 140;
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.92 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fcff,
    emissive: new THREE.Color(0xfff1c2),
    emissiveIntensity: 0.85,
    roughness: 0.12,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: new THREE.Color(0xff2a2a),
    emissiveIntensity: 0.7,
    roughness: 0.18,
  });

  group.add(createContactShadow(shadowTex, 2.48, 4.82, 0.62));

  // Sculpted beveled fastback sedan body (+Z forward)
  const hull = new THREE.Mesh(getSedanBodyGeo(), paintMat);
  group.add(hull);

  // Subtle hood character crease & roof panel
  const hoodLine = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 1.18), paintMat);
  hoodLine.position.set(0, 0.87, 1.38);
  hoodLine.rotation.x = 0.09;
  group.add(hoodLine);

  const cabin = new THREE.Mesh(getSedanCabinGeo(), cabinGlassMat);
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.075, 1.18), paintMat);
  roof.position.set(0, 1.40, -0.18);
  group.add(roof);

  // Side pillars & painted side mirrors
  for (const sx of [-1, 1]) {
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.08), trimMat);
    mirrorArm.position.set(sx * 0.92, 0.96, 0.68);
    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.14), paintMat);
    mirrorCap.position.set(sx * 1.0, 0.98, 0.66);
    const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.15), trimMat);
    sideSkirt.position.set(sx * 0.94, 0.28, 0);
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.11), trimMat);
    bPillar.position.set(sx * 0.78, 1.15, -0.08);
    const handleF = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), alloyMat);
    handleF.position.set(sx * 0.96, 0.78, 0.12);
    const handleR = handleF.clone();
    handleR.position.z = -0.72;
    group.add(mirrorArm, mirrorCap, sideSkirt, bPillar, handleF, handleR);
  }

  // Front chrome-framed mesh grille, lower air dam & rear diffuser + dual exhausts
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.27, 0.1), alloyMat);
  grilleFrame.position.set(0, 0.56, 2.18);
  const grilleCore = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.21, 0.12), trimMat);
  grilleCore.position.set(0, 0.56, 2.19);
  const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.26), trimMat);
  lowerLip.position.set(0, 0.28, 2.09);
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.18, 0.2), trimMat);
  diffuser.position.set(0, 0.3, -2.14);
  const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.04), new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
  plateF.position.set(0, 0.37, 2.24);
  const plateR = plateF.clone();
  plateR.position.set(0, 0.56, -2.22);
  group.add(grilleFrame, grilleCore, lowerLip, diffuser, plateF, plateR);

  for (const sx of [-0.56, 0.56]) {
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.2, 8), alloyMat);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(sx, 0.28, -2.23);
    group.add(ex);
  }

  // Subtle ducktail sport lip spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.065, 0.19), trimMat);
  spoiler.position.set(0, 0.96, -2.02);
  spoiler.rotation.x = -0.18;
  group.add(spoiler);

  // Flared wheel arches + 4 recessed multi-spoke alloy wheels with brake calipers
  for (const [wx, wz] of [
    [-0.91, 1.32],
    [0.91, 1.32],
    [-0.91, -1.28],
    [0.91, -1.28],
  ] as const) {
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.22, 10, 1, false, 0, Math.PI), trimMat);
    well.rotation.z = Math.PI / 2;
    well.rotation.x = Math.PI / 2;
    well.position.set(wx * 0.94, 0.36, wz);
    group.add(well);

    const wg = buildAlloyWheel(0.35, 0.25, tireMat, alloyMat, 0xdc2626);
    wg.position.set(wx, 0.35, wz);
    group.add(wg);
    wheels.push(wg);
  }

  // Swept angular LED headlights & wrap-around taillights
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.12), headlightMat);
    hl.position.set(sx * 0.68, 0.68, 2.13);
    hl.rotation.y = sx * 0.18;
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.12), taillightMat);
    tl.position.set(sx * 0.64, 0.76, -2.14);
    tl.rotation.y = sx * -0.14;
    group.add(tl);
  }
  const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.04, 0.06), taillightMat);
  tailStrip.position.set(0, 0.77, -2.19);
  group.add(tailStrip);

  const coneGeo = new THREE.ConeGeometry(1.85, 9.6, 12, 1, true);
  coneGeo.translate(0, -4.8, 0);
  coneGeo.rotateX(-Math.PI / 2 + 0.08);
  const headlightCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({
      color: 0xffe8a8,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  headlightCone.position.set(0, 0.66, 2.2);
  group.add(headlightCone);

  return { group, wheels, headlightMat, headlightCone, taillightMat };
}

/**
 * Executive Bangladeshi Luxury SUV (Land Cruiser / Prado V8 style) with glossy metallic paint,
 * chrome vertical-slat grille, roof rails, side steps, tinted rear privacy glass & wide alloy wheels.
 */
export function createLuxurySuv(
  shadowTex: THREE.Texture,
  bodyColor = 0xe8ecee
): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
  paintMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.18,
    metalness: 0.58,
  });
  paintMat.userData.keepGlossy = true;
  paintMat.userData.glossShininess = 120;

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x101c28,
    roughness: 0.08,
    metalness: 0.78,
  });
  glassMat.userData.keepGlossy = true;
  glassMat.userData.glossShininess = 160;
  glassMat.userData.glossSpecular = 0xcbe8ff;

  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 });
  chromeMat.userData.keepGlossy = true;
  chromeMat.userData.glossShininess = 150;

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141619, roughness: 0.92 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    emissive: new THREE.Color(0xfff4d4),
    emissiveIntensity: 0.95,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: new THREE.Color(0xff2424),
    emissiveIntensity: 0.75,
  });

  group.add(createContactShadow(shadowTex, 2.75, 5.25, 0.68));

  // Sculpted lower SUV body (high ground clearance)
  const s = new THREE.Shape();
  s.moveTo(-2.34, 0.42);
  s.lineTo(2.30, 0.42);
  s.lineTo(2.38, 0.76);
  s.lineTo(2.26, 1.12);
  s.lineTo(1.22, 1.18);
  s.lineTo(-2.28, 1.20);
  s.lineTo(-2.38, 0.88);
  s.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: 1.94,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.97);
  bodyGeo.rotateY(-Math.PI / 2);
  bodyGeo.computeVertexNormals();
  group.add(new THREE.Mesh(bodyGeo, paintMat));

  // Tall commanding glasshouse cabin
  const cs = new THREE.Shape();
  cs.moveTo(-2.14, 1.16);
  cs.lineTo(1.08, 1.16);
  cs.lineTo(0.56, 1.84);
  cs.lineTo(-1.92, 1.84);
  cs.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cs, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabGeo.translate(0, 0, -0.86);
  cabGeo.rotateY(-Math.PI / 2);
  cabGeo.computeVertexNormals();
  group.add(new THREE.Mesh(cabGeo, glassMat));

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.09, 2.52), paintMat);
  roof.position.set(0, 1.88, -0.68);
  group.add(roof);

  // Rear roof spoiler + panoramic sunroof panel
  const sunroof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 0.96), glassMat);
  sunroof.position.set(0, 1.93, -0.18);
  const rSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.1, 0.28), paintMat);
  rSpoiler.position.set(0, 1.86, -2.02);
  group.add(sunroof, rSpoiler);

  // Chrome roof rails, side running boards, B/C/D pillars & wing mirrors
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.15), chromeMat);
    rail.position.set(sx * 0.74, 1.97, -0.74);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 2.08), trimMat);
    step.position.set(sx * 1.07, 0.38, -0.02);
    const stepTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.06), chromeMat);
    stepTrim.position.set(sx * 1.18, 0.39, -0.02);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.16), paintMat);
    mirror.position.set(sx * 1.12, 1.28, 0.78);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 0.16), paintMat);
    cPillar.position.set(sx * 0.91, 1.52, -0.96);
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.12), trimMat);
    bPillar.position.set(sx * 0.91, 1.52, -0.08);
    const handle1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.18), chromeMat);
    handle1.position.set(sx * 1.08, 1.04, 0.18);
    const handle2 = handle1.clone();
    handle2.position.z = -0.78;
    group.add(rail, step, stepTrim, mirror, cPillar, bPillar, handle1, handle2);
  }

  // Iconic Prado/Land Cruiser bold chrome vertical-slat grille & skid plates
  const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.48, 0.1), trimMat);
  grilleBg.position.set(0, 0.86, 2.38);
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.54, 0.07), chromeMat);
  grilleFrame.position.set(0, 0.86, 2.36);
  group.add(grilleFrame, grilleBg);
  for (let gx = -0.46; gx <= 0.46; gx += 0.184) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.12), chromeMat);
    slat.position.set(gx, 0.86, 2.39);
    group.add(slat);
  }
  const skidF = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.18, 0.24), chromeMat);
  skidF.position.set(0, 0.4, 2.34);
  const skidR = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.2), trimMat);
  skidR.position.set(0, 0.42, -2.36);
  const tailTrim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.08), chromeMat);
  tailTrim.position.set(0, 1.04, -2.41);
  group.add(skidF, skidR, tailTrim);

  // Quad LED DRL headlamps & vertical red SUV tail lamps
  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.12), headlightMat);
    hl.position.set(sx * 0.84, 0.94, 2.35);
    const fogL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.08), headlightMat);
    fogL.position.set(sx * 0.82, 0.56, 2.38);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.1), taillightMat);
    tl.position.set(sx * 0.86, 1.0, -2.39);
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.22, 8), chromeMat);
    ex.rotation.x = Math.PI / 2;
    ex.position.set(sx * 0.64, 0.38, -2.46);
    group.add(hl, fogL, tl, ex);
  }

  // 4 tall all-terrain alloy wheels
  for (const [wx, wz] of [
    [-1.02, 1.46],
    [1.02, 1.46],
    [-1.02, -1.42],
    [1.02, -1.42],
  ] as const) {
    const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.26, 10, 1, false, 0, Math.PI), trimMat);
    flare.rotation.z = Math.PI / 2;
    flare.rotation.x = Math.PI / 2;
    flare.position.set(wx * 0.96, 0.45, wz);
    group.add(flare);

    const wg = buildAlloyWheel(0.44, 0.31, tireMat, chromeMat, 0xf59e0b);
    wg.position.set(wx, 0.44, wz);
    group.add(wg);
    wheels.push(wg);
  }

  const coneGeo = new THREE.ConeGeometry(2.1, 10.5, 12, 1, true);
  coneGeo.translate(0, -5.25, 0);
  coneGeo.rotateX(-Math.PI / 2 + 0.08);
  const headlightCone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshBasicMaterial({
      color: 0xffecc0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  headlightCone.position.set(0, 0.92, 2.42);
  group.add(headlightCone);

  return { group, wheels, headlightMat, headlightCone, taillightMat, paintMat };
}

export function createFerryBarge(
  bdFlagTex: THREE.Texture,
  label = 'BIWTC'
): { group: THREE.Group; lanternMat: THREE.MeshStandardMaterial } {
  void label;
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1c3a57, roughness: 0.62, metalness: 0.35 });
  const redStripe = new THREE.MeshStandardMaterial({ color: 0xb82d2d, roughness: 0.55 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x5c5b57, roughness: 0.88, metalness: 0.15 });
  const cabinWhite = new THREE.MeshStandardMaterial({ color: 0xf0ece3, roughness: 0.52 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.48, metalness: 0.45 });

  // Flat steel car/passenger ferry hull (oriented along X for river crossing!)
  const hull = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.35, 8.2), hullMat);
  hull.position.y = 0.22;
  hull.castShadow = true;
  hull.receiveShadow = true;
  group.add(hull);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(15.3, 0.28, 8.28), redStripe);
  stripe.position.y = 0.62;
  group.add(stripe);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.16, 7.8), deckMat);
  deck.position.y = 0.94;
  deck.receiveShadow = true;
  group.add(deck);

  // Sloped bow & stern loading ramps
  for (const side of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 6.4), hullMat);
    ramp.position.set(side * 8.4, 0.96, 0);
    ramp.rotation.z = side * 0.14;
    group.add(ramp);
  }

  // Yellow safety railings along long sides
  for (const sz of [-3.85, 3.85]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14.6, 0.12, 0.12), railMat);
    rail.position.set(0, 1.85, sz);
    group.add(rail);
  }

  // Side wheelhouse bridge cabin (leaves center deck wide open for players & cars!)
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 1.9), cabinWhite);
  bridge.position.set(0, 2.55, -2.95);
  bridge.castShadow = true;
  group.add(bridge);
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.2, 2.3), redStripe);
  bRoof.position.set(0, 4.2, -2.95);
  group.add(bRoof);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.85, 1.98),
    new THREE.MeshStandardMaterial({ color: 0x1e3545, roughness: 0.15, emissive: 0xffd27d, emissiveIntensity: 0.35 })
  );
  glass.position.set(0, 3.35, -2.95);
  group.add(glass);

  // Warm ferry lantern + Bangladesh flag
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfff5cc,
    emissive: new THREE.Color(0xffb838),
    emissiveIntensity: 2.2,
  });
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), lanternMat);
  lantern.position.set(0, 4.7, -2.95);
  group.add(lantern);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), cabinWhite);
  mast.position.set(1.6, 5.4, -2.95);
  group.add(mast);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.9),
    new THREE.MeshStandardMaterial({ map: bdFlagTex, side: THREE.DoubleSide })
  );
  flag.position.set(2.35, 6.2, -2.95);
  group.add(flag);

  return { group, lanternMat };
}

export function createSpeedboat(): { group: THREE.Group; lanternMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const hullWhite = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.22, metalness: 0.18 });
  const stripeTeal = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.28, metalness: 0.3 });
  const seatOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x1d3b4c, roughness: 0.1, transparent: true, opacity: 0.65 });

  // Forward along +Z
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 4.6), hullWhite);
  hull.position.y = 0.28;
  hull.castShadow = true;
  group.add(hull);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.1, 4), hullWhite);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1.0, 1.0, 0.46);
  bow.position.set(0, 0.32, 3.25);
  group.add(bow);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.22, 4.55), stripeTeal);
  stripe.position.y = 0.44;
  group.add(stripe);

  const ws = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.12), glass);
  ws.position.set(0, 0.92, 1.2);
  ws.rotation.x = -0.45;
  group.add(ws);

  for (const sz of [-0.9, 0.2]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.32, 0.62), seatOrange);
    bench.position.set(0, 0.74, sz);
    group.add(bench);
  }

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 2.4), stripeTeal);
  canopy.position.set(0, 1.85, -0.4);
  group.add(canopy);
  for (const [px, pz] of [
    [-0.9, 0.6],
    [0.9, 0.6],
    [-0.9, -1.4],
    [0.9, -1.4],
  ] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 5), hullWhite);
    post.position.set(px, 1.25, pz);
    group.add(post);
  }

  // Rear outboard motor
  const motor = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.85, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.4, metalness: 0.7 })
  );
  motor.position.set(0, 0.48, -2.5);
  group.add(motor);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 2.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lanternMat);
  beacon.position.set(0, 2.02, 0.65);
  group.add(beacon);

  return { group, lanternMat };
}

export function createCountryBoat(accentHex = 0xc93a2b): THREE.Group {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.9 });
  const hood = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.78 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 5.2), wood);
  hull.position.y = 0.18;
  g.add(hull);
  for (const s of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 4), wood);
    tip.rotation.y = Math.PI / 4;
    tip.rotation.x = s * (Math.PI / 2);
    tip.scale.set(1, 1, 0.5);
    tip.position.set(0, 0.28, s * 3.2);
    g.add(tip);
  }
  const chhoi = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.2, 8, 1, false, 0, Math.PI), hood);
  chhoi.rotation.z = Math.PI / 2;
  chhoi.rotation.y = Math.PI / 2;
  chhoi.position.set(0, 0.42, 0);
  g.add(chhoi);
  return g;
}

/**
 * Sleek sculpted Sports Motorbike (Padma R15 style) with seated helmeted rider,
 * twin spinning wheels, angled forks, fairing, headlight cone & LED taillight.
 */
export function createMotorbike(
  shadowTex: THREE.Texture,
  bodyHex = 0xe11d48,
  style: 'r15' | 'ninja' | 'duke' = 'r15',
  withRider = true
): {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  headlightMat: THREE.MeshStandardMaterial;
  headlightCone: THREE.Mesh;
  taillightMat: THREE.MeshStandardMaterial;
  paintMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    roughness: 0.18,
    metalness: 0.68,
  });
  paintMat.userData.keepGlossy = true;
  paintMat.userData.glossShininess = 130;

  const frameHex = style === 'duke' ? 0xf97316 : style === 'ninja' ? 0x16a34a : 0x1b1e23;
  const frameMat = new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.4, metalness: 0.65 });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.45, metalness: 0.72 });
  const forkMat = new THREE.MeshStandardMaterial({
    color: style === 'r15' ? 0xeab308 : style === 'ninja' ? 0xd4d4d8 : 0x18181b,
    roughness: 0.2,
    metalness: 0.9,
  });
  forkMat.userData.keepGlossy = true;
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x131518, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({
    color: style === 'duke' ? 0xf97316 : style === 'ninja' ? 0x22c55e : 0x334155,
    roughness: 0.25,
    metalness: 0.8,
  });
  const discMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.22, metalness: 0.9 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x191a1d, roughness: 0.82 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 });
  chromeMat.userData.keepGlossy = true;
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.08, metalness: 0.82 });
  visorMat.userData.keepGlossy = true;
  visorMat.userData.glossShininess = 160;

  const makeWheel = (zPos: number, radius: number, thickness: number) => {
    const wg = new THREE.Group();
    wg.position.set(0, radius, zPos);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius - thickness * 0.45, thickness * 0.54, 7, 14), tireMat);
    tire.rotation.y = Math.PI / 2;
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.66, 0.024, 5, 12), rimMat);
    rimRing.rotation.y = Math.PI / 2;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.54, radius * 0.54, thickness * 0.16, 10), discMat);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = thickness * 0.36;
    wg.add(tire, rimRing, disc);
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(thickness * 0.4, radius * 1.24, 0.026), rimMat);
      sp.rotation.x = (i * Math.PI) / 3;
      wg.add(sp);
    }
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, thickness * 0.92, 8), chromeMat);
    axle.rotation.z = Math.PI / 2;
    wg.add(axle);
    group.add(wg);
    wheels.push(wg);
  };
  makeWheel(0.82, 0.34, 0.14);
  makeWheel(-0.78, 0.36, 0.21); // Wide 180mm rear superbike tire

  // Engine casing, radiator, twin-spar / trellis frame & rear swingarm + monoshock
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.68), engineMat);
  engine.position.set(0, 0.46, 0.0);
  const bellyPan = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.78), style === 'duke' ? engineMat : paintMat);
  bellyPan.position.set(0, 0.26, 0.08);
  bellyPan.rotation.x = 0.08;
  group.add(engine, bellyPan);

  for (const sx of [-0.15, 0.15]) {
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.08, 0.76), frameMat);
    spar.position.set(sx, 0.68, 0.08);
    spar.rotation.x = -0.34;
    const swing = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.62), engineMat);
    swing.position.set(sx * 0.95, 0.38, -0.46);
    group.add(spar, swing);
  }
  const shock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.32, 6),
    new THREE.MeshBasicMaterial({ color: style === 'duke' ? 0xf97316 : 0xfacc15 })
  );
  shock.position.set(0, 0.56, -0.32);
  shock.rotation.x = -0.58;
  group.add(shock);

  // Sculpted muscular superbike fuel tank
  const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.48, 6, 12), paintMat);
  tank.rotation.x = Math.PI / 2 + 0.2;
  tank.scale.set(1.12, 1.0, 0.86);
  tank.position.set(0, 0.87, 0.2);
  group.add(tank);

  // Full aero side fairings (R15 / Ninja) or sharp naked tank shrouds (Duke)
  for (const sx of [-1, 1]) {
    if (style === 'duke') {
      const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.44), paintMat);
      shroud.position.set(sx * 0.22, 0.74, 0.42);
      shroud.rotation.x = -0.45;
      shroud.rotation.y = sx * 0.2;
      group.add(shroud);
    } else {
      const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.46, 0.68), paintMat);
      fairing.position.set(sx * 0.225, 0.62, 0.38);
      fairing.rotation.x = -0.22;
      fairing.rotation.y = sx * 0.1;
      const gill = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.18, 0.2), engineMat);
      gill.position.set(sx * 0.23, 0.54, 0.22);
      group.add(fairing, gill);
    }
  }

  // Aggressive nose cowl + bubble smoked windscreen (larger on Ninja/R15)
  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(style === 'duke' ? 0.32 : 0.45, style === 'duke' ? 0.28 : 0.34, style === 'duke' ? 0.28 : 0.58),
    paintMat
  );
  nose.position.set(0, 0.80, style === 'duke' ? 0.68 : 0.60);
  nose.rotation.x = -0.42;
  group.add(nose);

  if (style !== 'duke') {
    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.04), visorMat);
    windscreen.position.set(0, 1.08, 0.68);
    windscreen.rotation.x = -0.78;
    group.add(windscreen);
  }

  // Front mudguard, inverted gold USD forks, clip-on handlebars & bar-end mirrors
  const fenderF = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 8, 1, true, -0.7, 1.4), paintMat);
  fenderF.rotation.z = Math.PI / 2;
  fenderF.position.set(0, 0.36, 0.82);
  group.add(fenderF);

  for (const sx of [-0.115, 0.115]) {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.023, 0.74, 8), forkMat);
    fork.position.set(sx, 0.67, 0.68);
    fork.rotation.x = -0.34;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 7), engineMat);
    grip.rotation.z = Math.PI / 2 + (sx > 0 ? -0.14 : 0.14);
    grip.rotation.y = sx > 0 ? -0.22 : 0.22;
    grip.position.set(sx * 2.2, 0.98, 0.48);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.04), engineMat);
    mirror.position.set(sx * 2.6, 1.12, 0.60);
    group.add(fork, grip, mirror);
  }

  // Split stepped sport saddle + sharp upturned tail section
  const riderSeat = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.44), seatMat);
  riderSeat.position.set(0, 0.77, -0.22);
  const pillionSeat = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.30), seatMat);
  pillionSeat.position.set(0, 0.90, -0.60);
  pillionSeat.rotation.x = 0.24;
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.56), paintMat);
  tail.position.set(0, 0.85, -0.64);
  tail.rotation.x = 0.30;
  const plateHolder = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.03), engineMat);
  plateHolder.position.set(0, 0.70, -0.98);
  plateHolder.rotation.x = 0.55;
  group.add(riderSeat, pillionSeat, tail, plateHolder);

  // Upswept carbon/titanium Akrapovic-style exhaust canister
  const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 7), chromeMat);
  exPipe.rotation.x = Math.PI / 2 + 0.16;
  exPipe.position.set(0.21, 0.34, -0.26);
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.48, 8), engineMat);
  muffler.rotation.x = Math.PI / 2 + 0.34;
  muffler.position.set(0.24, 0.48, -0.62);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.058, 0.08, 8), chromeMat);
  tip.rotation.x = Math.PI / 2 + 0.34;
  tip.position.set(0.24, 0.57, -0.84);
  group.add(exPipe, muffler, tip);

  if (withRider) {
    // Sculpted leaning superbike rider with aerodynamic full-face helmet
    const riderJacket = new THREE.MeshStandardMaterial({ color: 0x1d222b, roughness: 0.72 });
    const riderPants = new THREE.MeshStandardMaterial({ color: 0x252b36, roughness: 0.86 });
    const riderTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.50, 10), riderJacket);
    riderTorso.scale.set(1.06, 1.0, 0.68);
    riderTorso.position.set(0, 1.13, -0.14);
    riderTorso.rotation.x = 0.52;
    group.add(riderTorso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), paintMat);
    helmet.scale.set(0.94, 1.0, 1.16);
    helmet.position.set(0, 1.44, 0.08);
    group.add(helmet);

    const helmetVisor = new THREE.Mesh(new THREE.SphereGeometry(0.149, 10, 8, -0.75, 1.5, 1.0, 0.68), visorMat);
    helmetVisor.rotation.y = Math.PI / 2;
    helmetVisor.position.set(0, 1.44, 0.1);
    group.add(helmetVisor);

    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.036, 0.46, 8), riderJacket);
      arm.position.set(sx * 0.22, 1.10, 0.22);
      arm.rotation.x = 1.12;
      arm.rotation.z = -sx * 0.22;
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.052, 0.42, 8), riderPants);
      thigh.position.set(sx * 0.19, 0.70, -0.14);
      thigh.rotation.x = -0.58;
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.36, 8), engineMat);
      boot.position.set(sx * 0.20, 0.46, -0.26);
      boot.rotation.x = 0.42;
      group.add(arm, thigh, boot);
    }
  }

  // Twin aggressive LED headlights + tail LED bar
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xeff8ff,
    emissive: new THREE.Color(0xdbeafe),
    emissiveIntensity: 1.05,
    roughness: 0.1,
  });
  for (const sx of [-0.11, 0.11]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.06), headlightMat);
    hl.position.set(sx, 0.86, style === 'duke' ? 0.81 : 0.88);
    hl.rotation.z = sx > 0 ? 0.18 : -0.18;
    group.add(hl);
  }

  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a0,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const headlightCone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7.8, 10, 1, true), coneMat);
  headlightCone.rotation.x = -Math.PI / 2;
  headlightCone.position.set(0, 0.74, 4.65);
  group.add(headlightCone);

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xff2424),
    emissiveIntensity: 0.75,
  });
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.06), taillightMat);
  tl.position.set(0, 0.93, -0.94);
  group.add(tl);

  group.add(createContactShadow(shadowTex, 1.15, 2.38, 0.56));

  return { group, wheels, headlightMat, headlightCone, taillightMat, paintMat };
}

/**
 * GTA-style glowing rotating 3D House Icon pickup for purchasable properties
 * (Green = For Sale, Blue = Owned Safehouse/Business).
 */
export function createPropertyMarker(owned = false): {
  group: THREE.Group;
  houseIcon: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const hex = owned ? 0x3b82f6 : 0x22c55e;
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    emissive: new THREE.Color(hex),
    emissiveIntensity: 1.45,
    roughness: 0.25,
    metalness: 0.2,
  });
  const houseIcon = new THREE.Group();
  houseIcon.position.y = 1.65;
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.68), mat);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.5, 4), mat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 0.52;
  houseIcon.add(walls, roof);
  group.add(houseIcon);

  const ringMat = new THREE.MeshBasicMaterial({
    color: hex,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.5, 12), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.09;
  group.add(ring);

  return { group, houseIcon, mat, ringMat };
}

/**
 * Tall glowing 3D GPS Waypoint pillar rendered when player places a pin on the map.
 */
export function createGpsBeacon(): {
  group: THREE.Group;
  ring: THREE.Mesh;
  pillarMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const pillarMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 58, 12, 1, true), pillarMat);
  pillar.position.y = 29;
  group.add(pillar);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf0abfc,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.55, 12), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  group.add(ring);

  group.visible = false;
  return { group, ring, pillarMat };
}
