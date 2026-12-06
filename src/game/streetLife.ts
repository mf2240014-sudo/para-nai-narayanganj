import * as THREE from 'three';
import type { ProceduralTextureLibrary } from './textures';
import type {
  BoxCollider,
  LootableStore,
  MinimapRect,
  RailCrossingGate,
  ShelterAwning,
  WalkableSurface,
} from './types';

export interface StreetLifeContext {
  scene: THREE.Scene;
  macroGroup: THREE.Group;
  detailGroup: THREE.Group;
  texLib: ProceduralTextureLibrary;
  shadowTex: THREE.Texture;
  concreteMat: THREE.Material;
  ironMat: THREE.Material;
  colliders: BoxCollider[];
  walkables: WalkableSurface[];
  minimapBuildings: MinimapRect[];
  minimapRoads: MinimapRect[];
  shelterAwnings: ShelterAwning[];
}

/**
 * 1. Extended Narayanganj Railway Corridor
 * Runs east-west along z = 32.95 from west of Chashara Railway Station (-126)
 * through 2 No. Rail Gate (x = 0, Bangabandhu Road) to 1 No. Rail Gate (x = 42, River Port Road)
 * and terminates near 5 No. Ghat (+60). Uses ONE GPU InstancedMesh for all wooden sleepers!
 */
export function buildNarayanganjRailwayCorridor(ctx: StreetLifeContext): RailCrossingGate[] {
  const { scene, texLib, concreteMat, ironMat, minimapRoads } = ctx;
  const trackZ = 32.95;
  const xMin = -126;
  const xMax = 60;
  const trackLen = xMax - xMin;
  const centerX = (xMin + xMax) * 0.5;

  // Crushed grey-brown stone ballast bed
  const ballast = new THREE.Mesh(
    new THREE.BoxGeometry(trackLen, 0.08, 3.4),
    new THREE.MeshLambertMaterial({ color: 0x57524c })
  );
  ballast.position.set(centerX, 0.04, trackZ);
  scene.add(ballast);
  minimapRoads.push({ x: centerX, z: trackZ, w: trackLen, d: 3.2, color: '#6b655c' });

  // Twin continuous steel rails (excluding slight flush seam over roads? Keep slight 0.06m elevation so cars glide smoothly!)
  const railMat = new THREE.MeshLambertMaterial({ color: 0x737b84 });
  for (const dz of [-0.75, 0.75]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(trackLen, 0.09, 0.11), railMat);
    rail.position.set(centerX, 0.11, trackZ + dz);
    scene.add(rail);
  }

  // GPU-Instanced wooden/concrete sleepers (1 draw call for ~100 sleepers!)
  const step = 1.85;
  const count = Math.floor(trackLen / step);
  const sleeperGeo = new THREE.BoxGeometry(0.24, 0.06, 2.25);
  const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x4b3828 });
  const sleeperInst = new THREE.InstancedMesh(sleeperGeo, sleeperMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const sx = xMin + 0.9 + i * step;
    dummy.position.set(sx, 0.075, trackZ);
    dummy.updateMatrix();
    sleeperInst.setMatrixAt(i, dummy.matrix);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  sleeperInst.computeBoundingSphere();
  scene.add(sleeperInst);

  // Build animated Level-Crossing Rail Gates at 2 No. Rail Gate (x=0) & 1 No. Rail Gate (x=42)
  const gates: RailCrossingGate[] = [];
  const gateSpecs: Array<{
    id: string;
    name: string;
    bn: string;
    en: string;
    sub: string;
    x: number;
    roadHalfW: number;
  }> = [
    {
      id: 'rail_gate_2',
      name: '2 No. Rail Gate',
      bn: '২ নং রেল গেট',
      en: '2 NO. RAIL GATE',
      sub: 'BANGABANDHU ROAD CROSSING',
      x: 0,
      roadHalfW: 7.2,
    },
    {
      id: 'rail_gate_1',
      name: '1 No. Rail Gate',
      bn: '১ নং রেল গেট',
      en: '1 NO. RAIL GATE',
      sub: 'TERMINAL · KALIR BAZAR CROSSING',
      x: 42,
      roadHalfW: 5.4,
    },
  ];

  const redMat = new THREE.MeshLambertMaterial({ color: 0xc92a2a });
  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf1f3f5 });
  const cabinWall = new THREE.MeshLambertMaterial({ color: 0xe6d3a7 });
  const cabinRoof = new THREE.MeshLambertMaterial({ color: 0x7f1d1d });
  const hazardMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  for (const gs of gateSpecs) {
    const g = new THREE.Group();
    g.position.set(gs.x, 0, trackZ);

    // Concrete road-rail flush crossing apron
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(gs.roadHalfW * 2.05, 0.09, 4.2),
      concreteMat
    );
    pad.position.y = 0.05;
    g.add(pad);

    // Yellow hazard stop lines on north & south road approaches
    for (const sz of [-2.85, 2.85]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(gs.roadHalfW * 1.9, 0.36), hazardMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(0, 0.065, sz);
      g.add(strip);
    }

    const buildBarrierArm = (sideZ: number, armDirX: number): THREE.Object3D => {
      const pivotX = -armDirX * (gs.roadHalfW + 0.55);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.45, 0.42), redMat);
      post.position.set(pivotX, 0.72, sideZ);
      g.add(post);

      const pivot = new THREE.Group();
      pivot.position.set(pivotX, 1.15, sideZ);
      const span = gs.roadHalfW * 1.85;
      const segs = 6;
      const segLen = span / segs;
      for (let k = 0; k < segs; k++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(segLen, 0.14, 0.1),
          k % 2 === 0 ? redMat : whiteMat
        );
        seg.position.set(armDirX * (k * segLen + segLen * 0.5), 0, 0);
        pivot.add(seg);
      }
      // Counterweight block
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.24), ironMat);
      cw.position.set(-armDirX * 0.45, 0, 0);
      pivot.add(cw);
      // Start raised open!
      pivot.rotation.z = armDirX > 0 ? 1.25 : -1.25;
      g.add(pivot);
      return pivot;
    };

    const northArm = buildBarrierArm(-2.6, 1);
    const southArm = buildBarrierArm(2.6, -1);

    // Alternating flashing red crossing signal beacons
    const lightAMat = new THREE.MeshBasicMaterial({ color: 0x3f1010 });
    const lightBMat = new THREE.MeshBasicMaterial({ color: 0x3f1010 });
    for (const sz of [-3.2, 3.2]) {
      const sx = sz < 0 ? -(gs.roadHalfW + 1.1) : gs.roadHalfW + 1.1;
      const sigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), ironMat);
      sigPost.position.set(sx, 2.1, sz);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.46, 0.16), ironMat);
      board.position.set(sx, 3.65, sz);
      const lampA = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), lightAMat);
      lampA.position.set(sx - 0.24, 3.65, sz + (sz < 0 ? -0.1 : 0.1));
      const lampB = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), lightBMat);
      lampB.position.set(sx + 0.24, 3.65, sz + (sz < 0 ? -0.1 : 0.1));
      g.add(sigPost, board, lampA, lampB);
    }

    // Gateman box cabin on the east side
    const cabinX = gs.roadHalfW + 2.3;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.5, 2.1), cabinWall);
    cabin.position.set(cabinX, 1.25, -2.9);
    const cRoof = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 2.45), cabinRoof);
    cRoof.position.set(cabinX, 2.64, -2.9);
    const cWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x1e293b })
    );
    cWin.position.set(cabinX - 1.06, 1.65, -2.9);
    cWin.rotation.y = Math.PI / 2;
    g.add(cabin, cRoof, cWin);

    // Overhead iconic Bengali/English Rail Gate gantry sign
    const gantryW = gs.roadHalfW * 2 + 2.4;
    for (const gx of [-gantryW * 0.5, gantryW * 0.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.2, 6), ironMat);
      col.position.set(gx, 3.1, -4.1);
      g.add(col);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(gantryW + 0.4, 0.26, 0.26), ironMat);
    beam.position.set(0, 6.1, -4.1);
    g.add(beam);
    const signTex = texLib.createSignboardTexture({
      bn: gs.bn,
      en: gs.en,
      sub: gs.sub,
      bg: '#1c1917',
      border: '#facc15',
      text: '#ffffff',
      accent: '#fde047',
    });
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.FrontSide });
    const signFrame = new THREE.Mesh(
      new THREE.BoxGeometry(7.32, 1.62, 0.16),
      new THREE.MeshLambertMaterial({ color: 0x1c1917 })
    );
    signFrame.position.set(0, 5.45, -4.1);
    g.add(signFrame);
    const signFront = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.5), signMat);
    signFront.position.set(0, 5.45, -4.1 + 0.09);
    g.add(signFront);
    const signBack = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.5), signMat);
    signBack.position.set(0, 5.45, -4.1 - 0.09);
    signBack.rotation.y = Math.PI;
    g.add(signBack);

    scene.add(g);
    gates.push({
      id: gs.id,
      name: gs.name,
      x: gs.x,
      z: trackZ,
      northArm,
      southArm,
      lightAMat,
      lightBMat,
      closeAmount: 0,
    });
  }

  return gates;
}

/**
 * 2. Kalir Bazar & Narayanganj Swarnapatti (A.C. Dhar Road Jewelry Street)
 * Located right off Bangabandhu Road at z = 59, x = -48..-4 (just south of 2 No. Rail Gate!).
 * Features 6 brightly lit open-front walk-in gold/cash shops with glass jewelry display cases,
 * animated 7.5-head shopkeepers who raise their hands during a robbery, and flashing alarm beacons.
 */
export function buildSwarnapattiAndKalirBazar(ctx: StreetLifeContext): LootableStore[] {
  const {
    macroGroup,
    texLib,
    shadowTex,
    concreteMat,
    ironMat,
    colliders,
    walkables,
    minimapBuildings,
    shelterAwnings,
  } = ctx;

  const stores: LootableStore[] = [];
  const goldCaseTex = texLib.createGoldDisplayTexture();
  const warmGlowTex = texLib.createSoftGlowTexture('#ffd56b');
  const footpathTex = texLib.createFootpathTexture(10, 2);
  const sidewalkMat = new THREE.MeshLambertMaterial({ map: footpathTex });
  const glassMat = new THREE.MeshLambertMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.34,
  });
  const woodCounterMat = new THREE.MeshLambertMaterial({ color: 0x3b1f14 });
  const brassMat = new THREE.MeshLambertMaterial({ color: 0xd4a437 });
  const interiorCream = new THREE.MeshLambertMaterial({ color: 0xefe5d1 });
  const carpetRed = new THREE.MeshLambertMaterial({ color: 0x6b141a });
  const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xfff4c2 });
  const goldDisplayMat = new THREE.MeshBasicMaterial({ map: goldCaseTex });

  // Sidewalks flanking both sides of A.C. Dhar Road (road runs x=-48..-3, z=59, halfW=4.2)
  for (const sz of [54.1, 63.9]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(43, 0.14, 2.3), sidewalkMat);
    sw.position.set(-26.5, 0.07, sz);
    macroGroup.add(sw);
    walkables.push({ minX: -48, maxX: -5, minZ: sz - 1.2, maxZ: sz + 1.2, height: 0.14, material: 'concrete' });
  }

  // Iconic illuminated Swarnapatti Welcome Arch at A.C. Dhar Road entrance (x = -8.5, z = 59)
  const archG = new THREE.Group();
  archG.position.set(-8.2, 0, 59);
  archG.rotation.y = Math.PI / 2;
  const archGold = new THREE.MeshLambertMaterial({ color: 0x92400e });
  for (const px of [-5.2, 5.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 6.4, 0.68), archGold);
    pillar.position.set(px, 3.2, 0);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), brassMat);
    cap.position.set(px, 6.45, 0);
    archG.add(pillar, cap);
  }
  const archTex = texLib.createSignboardTexture({
    bn: 'কালীর বাজার স্বর্ণপট্টি',
    en: 'NARAYANGANJ SWARNAPATTI',
    sub: 'A.C. DHAR ROAD · 22K GOLD & JEWELRY STREET',
    bg: '#450a0a',
    border: '#facc15',
    text: '#fef08a',
    accent: '#fde047',
  });
  const archBoard = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 1.85, 0.38),
    new THREE.MeshBasicMaterial({ map: archTex })
  );
  archBoard.position.set(0, 6.0, 0);
  archG.add(archBoard);
  macroGroup.add(archG);

  // Shared 7.5-head shopkeeper helper (realistic proportions + animated surrender arms!)
  const skHeadGeo = new THREE.SphereGeometry(0.105, 8, 7);
  const skTorsoGeo = new THREE.CylinderGeometry(0.185, 0.155, 0.52, 8);
  const skArmGeo = new THREE.CylinderGeometry(0.04, 0.03, 0.5, 6);
  const skHandGeo = new THREE.SphereGeometry(0.03, 5, 5);
  const skShadowGeo = new THREE.PlaneGeometry(0.9, 0.9);
  skShadowGeo.rotateX(-Math.PI / 2);

  const buildShopkeeper = (shirtHex: number, skinHex: string, beard: 'stubble' | 'trimmed' | 'mustache') => {
    const kg = new THREE.Group();
    const shMat = new THREE.MeshLambertMaterial({ color: shirtHex });
    const skMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(skinHex) });
    const fTex = texLib.createSouthAsianFaceTexture(skinHex, beard, false);
    const faceMat = new THREE.MeshLambertMaterial({ map: fTex, color: 0xffffff });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x181412 });

    const blob = new THREE.Mesh(
      skShadowGeo,
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.45, depthWrite: false })
    );
    blob.position.y = 0.02;
    kg.add(blob);

    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.14, 0.88, 8),
      new THREE.MeshLambertMaterial({ color: 0x1e242c })
    );
    legs.position.y = 0.44;
    const torso = new THREE.Mesh(skTorsoGeo, shMat);
    torso.position.y = 1.15;
    torso.scale.set(1.06, 1, 0.65);

    const head = new THREE.Group();
    head.position.set(0, 1.46, 0);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.1, 6), skMat);
    neck.position.y = 0.03;
    const skull = new THREE.Mesh(skHeadGeo, faceMat);
    skull.scale.set(0.86, 1.1, 0.94);
    skull.position.y = 0.16;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hair.position.set(0, 0.18, -0.01);
    head.add(neck, skull, hair);

    const makeArm = (side: -1 | 1) => {
      const p = new THREE.Group();
      p.position.set(side * 0.215, 1.38, 0);
      const a = new THREE.Mesh(skArmGeo, shMat);
      a.position.y = -0.24;
      const h = new THREE.Mesh(skHandGeo, skMat);
      h.position.y = -0.5;
      p.add(a, h);
      return p;
    };
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);
    kg.add(legs, torso, head, leftArm, rightArm);
    return { group: kg, leftArm, rightArm, head };
  };

  interface ShopSpec {
    id: string;
    name: string;
    bn: string;
    street: string;
    kind: 'jewelry' | 'market';
    x: number;
    z: number;
    rotY: number; // 0 = faces +Z (south), Math.PI = faces -Z (north)
    wallHex: number;
    signBg: string;
    borderHex: string;
    shirtHex: number;
    skinHex: string;
    beard: 'stubble' | 'trimmed' | 'mustache';
    minLoot: number;
    maxLoot: number;
    wantedStars: 3 | 4;
  }

  const specs: ShopSpec[] = [
    // North row facing South onto A.C. Dhar Road (z = 49.4)
    {
      id: 'raja_gold_house',
      name: 'Raja Gold House',
      bn: 'রাজা গোল্ড হাউস',
      street: 'A.C. Dhar Road · Swarnapatti',
      kind: 'jewelry',
      x: -16,
      z: 49.4,
      rotY: 0,
      wallHex: 0x6b1d24,
      signBg: '#4c0519',
      borderHex: '#facc15',
      shirtHex: 0xe5dec9,
      skinHex: '#b8845e',
      beard: 'mustache',
      minLoot: 140000,
      maxLoot: 200000,
      wantedStars: 4,
    },
    {
      id: 'sonar_bangla_jewelers',
      name: 'Sonar Bangla Jewelers',
      bn: 'সোনার বাংলা জুয়েলার্স',
      street: 'A.C. Dhar Road · Swarnapatti',
      kind: 'jewelry',
      x: -28.5,
      z: 49.4,
      rotY: 0,
      wallHex: 0x164e3f,
      signBg: '#064e3b',
      borderHex: '#fde047',
      shirtHex: 0xd9a441,
      skinHex: '#a6734e',
      beard: 'trimmed',
      minLoot: 120000,
      maxLoot: 185000,
      wantedStars: 4,
    },
    {
      id: 'kalir_bazar_watch_mart',
      name: 'Kalir Bazar Watch & Cash',
      bn: 'কালীর বাজার ওয়াচ মার্ট',
      street: 'Kalir Bazar Main Lane',
      kind: 'market',
      x: -41,
      z: 49.4,
      rotY: 0,
      wallHex: 0x243b55,
      signBg: '#172554',
      borderHex: '#93c5fd',
      shirtHex: 0x3b6088,
      skinHex: '#c69670',
      beard: 'stubble',
      minLoot: 50000,
      maxLoot: 90000,
      wantedStars: 3,
    },
    // South row facing North onto A.C. Dhar Road (z = 68.6)
    {
      id: 'padma_diamond_gold',
      name: 'Padma Diamond & Gold',
      bn: 'পদ্মা ডায়মন্ড অ্যান্ড গোল্ড',
      street: 'A.C. Dhar Road · Swarnapatti',
      kind: 'jewelry',
      x: -16,
      z: 68.6,
      rotY: Math.PI,
      wallHex: 0x4a1d3a,
      signBg: '#3b0764',
      borderHex: '#facc15',
      shirtHex: 0xf1ece1,
      skinHex: '#966442',
      beard: 'trimmed',
      minLoot: 125000,
      maxLoot: 190000,
      wantedStars: 4,
    },
    {
      id: 'shitalakshya_alankar',
      name: 'Shitalakshya Alankar',
      bn: 'শীতলক্ষ্যা অলংকার',
      street: 'A.C. Dhar Road · Swarnapatti',
      kind: 'jewelry',
      x: -28.5,
      z: 68.6,
      rotY: Math.PI,
      wallHex: 0x7c2d12,
      signBg: '#431407',
      borderHex: '#fbbf24',
      shirtHex: 0x9e3236,
      skinHex: '#af7c57',
      beard: 'mustache',
      minLoot: 90000,
      maxLoot: 150000,
      wantedStars: 3,
    },
    {
      id: 'kalir_bazar_silk',
      name: 'Kalir Bazar Silk House',
      bn: 'কালীর বাজার সিল্ক হাউস',
      street: 'Kalir Bazar Main Lane',
      kind: 'market',
      x: -41,
      z: 68.6,
      rotY: Math.PI,
      wallHex: 0x2c4a3e,
      signBg: '#14532d',
      borderHex: '#fde047',
      shirtHex: 0x2b6e58,
      skinHex: '#b8845e',
      beard: 'stubble',
      minLoot: 55000,
      maxLoot: 95000,
      wantedStars: 3,
    },
  ];

  const storeW = 10.6;
  const storeD = 6.8;
  const groundH = 4.1;
  const upperH = 6.8;

  for (const sp of specs) {
    const g = new THREE.Group();
    g.position.set(sp.x, 0, sp.z);
    g.rotation.y = sp.rotY;

    const extMat = new THREE.MeshLambertMaterial({ color: sp.wallHex });

    // Ground floor walk-in interior carpet + ceiling + back/side walls (front is OPEN glass bay!)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(storeW, 0.16, storeD),
      sp.kind === 'jewelry' ? carpetRed : concreteMat
    );
    floor.position.y = 0.08;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(storeW, groundH, 0.45), interiorCream);
    backWall.position.set(0, groundH * 0.5, -storeD * 0.5 + 0.22);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, groundH, storeD), extMat);
    leftWall.position.set(-storeW * 0.5 + 0.22, groundH * 0.5, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, groundH, storeD), extMat);
    rightWall.position.set(storeW * 0.5 - 0.22, groundH * 0.5, 0);
    g.add(floor, backWall, leftWall, rightWall);

    // Brightly lit upper 2-story Bangladeshi commercial market floor above the shop
    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(storeW, upperH, storeD),
      new THREE.MeshLambertMaterial({ map: texLib.createPlasterTexture('#d8cbb6', sp.x * 13 + sp.z) })
    );
    upper.position.y = groundH + upperH * 0.5;
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(storeW + 0.35, 0.55, storeD + 0.35), concreteMat);
    parapet.position.y = groundH + upperH + 0.27;
    g.add(upper, parapet);

    // Upper balcony grille & warm window strips
    for (const wx of [-3.2, 0, 3.2]) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.4, 0.12),
        new THREE.MeshBasicMaterial({ color: 0xffe4a1 })
      );
      win.position.set(wx, groundH + 2.4, storeD * 0.5 + 0.04);
      const win2 = win.clone();
      win2.position.y = groundH + 5.1;
      g.add(win, win2);
    }

    // Flanking storefront glass display windows (leaving wide 4.2m central walk-in doorway!)
    for (const sx of [-3.5, 3.5]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.9, 3.1, 0.14), brassMat);
      frame.position.set(sx, 1.75, storeD * 0.5 - 0.15);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.5, 0.18), glassMat);
      pane.position.set(sx, 1.85, storeD * 0.5 - 0.15);
      g.add(frame, pane);
    }

    // Overhead LED jewelry ceiling tubes (zero PointLight cost — pure crisp luminance!)
    const ledA = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.08, 0.32), ledStripMat);
    ledA.position.set(0, groundH - 0.12, 0.4);
    const ledB = ledA.clone();
    ledB.position.z = -1.2;
    g.add(ledA, ledB);

    // Warm golden showroom spill pool on sidewalk & interior floor
    const glowPool = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 9.5),
      new THREE.MeshBasicMaterial({
        map: warmGlowTex,
        transparent: true,
        opacity: sp.kind === 'jewelry' ? 0.34 : 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glowPool.rotation.x = -Math.PI / 2;
    glowPool.position.set(0, 0.18, 2.2);
    g.add(glowPool);

    // Brightly lit glass jewelry / cash showcase counter inside!
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.85, 0.92), woodCounterMat);
    counterBase.position.set(0, 0.58, -0.45);
    const counterGlass = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.42, 0.88), glassMat);
    counterGlass.position.set(0, 1.21, -0.45);
    const counterTrim = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.07, 0.94), brassMat);
    counterTrim.position.set(0, 1.44, -0.45);
    g.add(counterBase, counterGlass, counterTrim);

    // Shimmering gold velvet display showcase facing entrance + back-wall jewelry display panels
    const frontDisp = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 0.38), goldDisplayMat);
    frontDisp.position.set(0, 1.2, 0.02);
    g.add(frontDisp);

    for (const bx of [-2.8, 0, 2.8]) {
      const wallCase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.5, 0.24), brassMat);
      wallCase.position.set(bx, 2.2, -storeD * 0.5 + 0.58);
      const art = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.28), goldDisplayMat);
      art.position.set(bx, 2.2, -storeD * 0.5 + 0.72);
      g.add(wallCase, art);
    }

    // Steel safe box tucked behind counter corner
    const safe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.82), ironMat);
    safe.position.set(-3.7, 0.78, -2.2);
    g.add(safe);

    // Glowing fascia awning & iconic Bengali/English jewelry signboard
    const signTex = texLib.createSignboardTexture({
      bn: sp.bn,
      en: sp.name.toUpperCase(),
      sub: sp.kind === 'jewelry' ? '22K HALLMARK GOLD · SWARNAPATTI' : 'KALIR BAZAR · NARAYANGANJ',
      bg: sp.signBg,
      border: sp.borderHex,
      text: '#ffffff',
      accent: sp.borderHex,
    });
    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(storeW - 0.1, 1.45, 0.35),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    fascia.position.set(0, groundH + 0.05, storeD * 0.5 + 0.22);
    g.add(fascia);

    // Security alarm strobe dome above entrance (flashes red during robbery!)
    const alarmBeaconMat = new THREE.MeshBasicMaterial({ color: 0x3a0f12 });
    const alarmDome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 6), alarmBeaconMat);
    alarmDome.position.set(0, groundH - 0.45, storeD * 0.5 + 0.28);
    g.add(alarmDome);

    // Animated 7.5-head Shopkeeper standing behind counter facing customer!
    const sk = buildShopkeeper(sp.shirtHex, sp.skinHex, sp.beard);
    sk.group.position.set(0, 0.16, -1.65);
    g.add(sk.group);

    // Subtle glowing gold/amber LOOT interaction ring right at front counter step
    const markerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.28, 12),
      new THREE.MeshBasicMaterial({
        color: sp.kind === 'jewelry' ? 0xfacc15 : 0xf97316,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    markerRing.rotation.x = -Math.PI / 2;
    markerRing.position.set(0, 0.19, 1.55);
    g.add(markerRing);

    macroGroup.add(g);

    // Collide only the BACK half (behind counter) & side walls so player can literally walk INSIDE the shop up to the counter!
    const dirZ = sp.rotY === 0 ? 1 : -1;
    const backMinZ = sp.rotY === 0 ? sp.z - storeD * 0.5 : sp.z - 0.2;
    const backMaxZ = sp.rotY === 0 ? sp.z + 0.2 : sp.z + storeD * 0.5;
    colliders.push({
      minX: sp.x - storeW * 0.5,
      maxX: sp.x + storeW * 0.5,
      minZ: backMinZ,
      maxZ: backMaxZ,
      maxY: groundH + upperH,
      kind: 'building',
    });
    // Left & right narrow side-wall pillars
    colliders.push({
      minX: sp.x - storeW * 0.5,
      maxX: sp.x - storeW * 0.5 + 0.9,
      minZ: sp.z - storeD * 0.5,
      maxZ: sp.z + storeD * 0.5,
      maxY: groundH + upperH,
      kind: 'wall',
    });
    colliders.push({
      minX: sp.x + storeW * 0.5 - 0.9,
      maxX: sp.x + storeW * 0.5,
      minZ: sp.z - storeD * 0.5,
      maxZ: sp.z + storeD * 0.5,
      maxY: groundH + upperH,
      kind: 'wall',
    });
    walkables.push({
      minX: sp.x - storeW * 0.48,
      maxX: sp.x + storeW * 0.48,
      minZ: sp.z - storeD * 0.48,
      maxZ: sp.z + storeD * 0.48,
      height: 0.16,
      material: 'concrete',
    });
    minimapBuildings.push({
      x: sp.x,
      z: sp.z,
      w: storeW,
      d: storeD,
      color: sp.kind === 'jewelry' ? '#eab308' : '#d97706',
    });
    shelterAwnings.push({
      x: sp.x,
      z: sp.z + dirZ * 3.4,
      radius: 4.5,
      label: `${sp.name} Canopy`,
    });

    stores.push({
      id: sp.id,
      name: sp.name,
      bn: sp.bn,
      street: sp.street,
      kind: sp.kind,
      counterX: sp.x,
      counterZ: sp.z + dirZ * 1.55,
      entryX: sp.x,
      entryZ: sp.z + dirZ * 4.4,
      facingYaw: sp.rotY === 0 ? Math.PI : 0,
      minLoot: sp.minLoot,
      maxLoot: sp.maxLoot,
      wantedStars: sp.wantedStars,
      cooldown: 0,
      shopkeeperLeftArm: sk.leftArm,
      shopkeeperRightArm: sk.rightArm,
      shopkeeperHead: sk.head,
      alarmBeaconMat,
      markerRing,
      surrenderTimer: 0,
      alarmTimer: 0,
    });
  }

  return stores;
}

/**
 * 3. GPU-Instanced Footpath Hawker Stalls + Raised Bangabandhu Road Sidewalks
 *    + GPU-Instanced Background Standing Crowd (keeps 60 FPS even on Smooth mobile!)
 */
export function buildInstancedHawkerStallsAndCrowd(ctx: StreetLifeContext): void {
  const { scene, texLib, shadowTex, walkables, shelterAwnings } = ctx;

  // Continuous raised sidewalks along Bangabandhu Road (x = ±8.8, z = 14..108)
  const swMat = new THREE.MeshLambertMaterial({ map: texLib.createFootpathTexture(2, 24) });
  const kerbMat = new THREE.MeshLambertMaterial({ map: texLib.createKerbTexture(28) });
  for (const side of [-1, 1]) {
    // North of railway crossing (z = 12..29)
    const swN = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.15, 16.5), swMat);
    swN.position.set(side * 8.6, 0.075, 20.8);
    scene.add(swN);
    walkables.push({
      minX: side * 8.6 - 1.9,
      maxX: side * 8.6 + 1.9,
      minZ: 12.5,
      maxZ: 29,
      height: 0.15,
      material: 'concrete',
    });

    // South of railway crossing along Bangabandhu Road -> Kalir Bazar -> Fatullah (z = 36.5..106)
    if (side === 1) {
      const swS = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.15, 68), swMat);
      swS.position.set(8.7, 0.075, 70.8);
      const kS = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.17, 68), kerbMat);
      kS.position.set(6.72, 0.085, 70.8);
      scene.add(swS, kS);
      walkables.push({ minX: 6.7, maxX: 10.7, minZ: 36.8, maxZ: 104.8, height: 0.15, material: 'concrete' });
    } else {
      // Split around Station road (z=42) & Swarnapatti entrance (z=59)
      for (const [cz, len] of [
        [50.2, 7.6],
        [74.0, 18.0],
        [97.0, 16.0],
      ] as const) {
        const swSeg = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.15, len), swMat);
        swSeg.position.set(-8.7, 0.075, cz);
        scene.add(swSeg);
        walkables.push({
          minX: -10.7,
          maxX: -6.7,
          minZ: cz - len * 0.5,
          maxZ: cz + len * 0.5,
          height: 0.15,
          material: 'concrete',
        });
      }
    }
  }

  // Rail Gate connector sidewalk (x = 8..40 along z = 36.6)
  const railSw = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.14, 3.0),
    new THREE.MeshLambertMaterial({ map: texLib.createFootpathTexture(8, 1) })
  );
  railSw.position.set(24, 0.07, 36.6);
  scene.add(railSw);
  walkables.push({ minX: 9, maxX: 39, minZ: 35.1, maxZ: 38.1, height: 0.14, material: 'concrete' });

  // Collect ~42 authentic Bangladeshi footpath hawker stalls (tarps, umbrellas, clothing, shoes, fruits, tea)
  interface StallSpec {
    x: number;
    z: number;
    y: number;
    rotY: number;
    kind: 'tarp' | 'umbrella' | 'fruit' | 'rack';
    colorHex: number;
    goodsHex: number;
  }

  const tarpColors = [0x1d4ed8, 0xc2410c, 0x047857, 0xb91c1c, 0xca8a04, 0x0369a1, 0x6d28d9];
  const goodsColors = [0xf59e0b, 0x22c55e, 0xdc2626, 0x3b82f6, 0xeab308, 0xec4899, 0x8b5cf6, 0xd97706];
  const stalls: StallSpec[] = [];
  let si = 0;
  const pushStall = (x: number, z: number, rotY: number, kind?: StallSpec['kind'], y = 0.15) => {
    const kinds: StallSpec['kind'][] = ['tarp', 'fruit', 'umbrella', 'rack'];
    stalls.push({
      x,
      z,
      y,
      rotY,
      kind: kind ?? kinds[si % kinds.length],
      colorHex: tarpColors[si % tarpColors.length],
      goodsHex: goodsColors[(si * 3) % goodsColors.length],
    });
    if (si % 3 === 0) {
      shelterAwnings.push({ x, z, radius: 2.6, label: 'Hawker Tarpaulin' });
    }
    si++;
  };

  // Bangabandhu Road East footpath (Chashara -> 2 No. Rail Gate -> Kalir Bazar -> Nitaiganj)
  for (const z of [21.5, 25.8, 40.5, 44.8, 49.2, 53.6, 58.2, 62.6, 74.5, 79.0, 83.4, 87.8, 94.5, 99.0]) {
    pushStall(10.1, z, -Math.PI / 2);
  }
  // Bangabandhu Road West footpath
  for (const z of [17.5, 21.8, 26.2, 48.8, 52.4, 67.2, 71.5, 75.8, 80.2, 92.5, 96.8, 101.2]) {
    pushStall(-10.1, z, Math.PI / 2);
  }
  // 2 No. Rail Gate -> 1 No. Rail Gate bustling vendor line (z = 37.5)
  for (const x of [14.5, 19.2, 23.8, 28.4, 33.0, 37.4]) {
    pushStall(x, 37.6, Math.PI);
  }
  // Chashara Station approach footpath (z = 36.8, west of 2 No. Rail Gate)
  for (const x of [-15.5, -21.0, -26.5, -32.0, -38.5]) {
    pushStall(x, 36.8, Math.PI, undefined, 0.04);
  }
  // Kalir Bazar & Swarnapatti sidewalk tea/fruit/flower mini-stalls (tucked cleanly between shops!)
  for (const [x, z, r] of [
    [-22.2, 53.5, 0],
    [-34.8, 53.5, 0],
    [-22.2, 64.5, Math.PI],
    [-34.8, 64.5, Math.PI],
    [29.5, 11.2, Math.PI],
    [47.5, 24.0, -Math.PI / 2],
  ] as const) {
    pushStall(x, z, r, r === 0 ? 'umbrella' : 'fruit', 0.14);
  }

  // Flush ALL hawker stalls via 7 GPU THREE.InstancedMesh draw calls!
  const tarpMat = new THREE.MeshLambertMaterial({
    map: texLib.createTarpaulinTexture(),
    side: THREE.DoubleSide,
  });
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b472a });
  const bambooMat = new THREE.MeshLambertMaterial({ color: 0x8a6d43 });
  const goodsMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });

  const n = stalls.length;
  const tableGeo = new THREE.BoxGeometry(2.35, 0.78, 1.08);
  const poleGeo = new THREE.CylinderGeometry(0.03, 0.034, 2.25, 5);
  const awningGeo = new THREE.BoxGeometry(2.85, 0.06, 1.75);
  const goodsGeo = new THREE.BoxGeometry(0.62, 0.34, 0.78);
  const shGeo = new THREE.PlaneGeometry(3.4, 2.2);
  shGeo.rotateX(-Math.PI / 2);

  const tableInst = new THREE.InstancedMesh(tableGeo, woodMat, n);
  const poleInst = new THREE.InstancedMesh(poleGeo, bambooMat, n * 4);
  const goodsInst = new THREE.InstancedMesh(goodsGeo, goodsMat, n * 3);
  const shInst = new THREE.InstancedMesh(shGeo, shadowMat, n);

  const tarpStalls = stalls.filter((s) => s.kind !== 'umbrella');
  const umbStalls = stalls.filter((s) => s.kind === 'umbrella');
  const awningInst = new THREE.InstancedMesh(awningGeo, tarpMat, Math.max(1, tarpStalls.length));
  const umbGeo = new THREE.ConeGeometry(1.38, 0.42, 8);
  const umbInst = new THREE.InstancedMesh(umbGeo, tarpMat, Math.max(1, umbStalls.length));

  const rackStalls = stalls.filter((s) => s.kind === 'rack');
  const rackBarGeo = new THREE.BoxGeometry(2.2, 0.52, 0.24);
  const rackInst = new THREE.InstancedMesh(rackBarGeo, goodsMat, Math.max(1, rackStalls.length));

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let pIdx = 0;
  let gIdx = 0;
  let tIdx = 0;
  let uIdx = 0;
  let rIdx = 0;

  for (let i = 0; i < n; i++) {
    const s = stalls[i];
    const cos = Math.cos(s.rotY);
    const sin = Math.sin(s.rotY);
    const toWorld = (lx: number, ly: number, lz: number) => ({
      x: s.x + lx * cos + lz * sin,
      y: s.y + ly,
      z: s.z - lx * sin + lz * cos,
    });

    // Display table / cart base
    dummy.position.set(s.x, s.y + 0.39, s.z);
    dummy.rotation.set(0, s.rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tableInst.setMatrixAt(i, dummy.matrix);

    // Blob shadow
    dummy.position.set(s.x, s.y + 0.02, s.z);
    dummy.updateMatrix();
    shInst.setMatrixAt(i, dummy.matrix);

    // 4 bamboo corner poles (for tarp/fruit/rack; centered 1 pole + tiny stubs for umbrella)
    for (const lx of [-1.1, 1.1]) {
      for (const lz of [-0.48, 0.48]) {
        const pw = s.kind === 'umbrella' ? toWorld(0, 1.25, 0) : toWorld(lx, 1.12, lz);
        dummy.position.set(pw.x, pw.y, pw.z);
        dummy.rotation.set(0, s.rotY, 0);
        dummy.scale.set(1, s.kind === 'umbrella' ? 1.12 : lz > 0 ? 0.96 : 1.06, 1);
        dummy.updateMatrix();
        poleInst.setMatrixAt(pIdx++, dummy.matrix);
      }
    }

    // 3 colorful merchandise stacks / fruit crates / shoe displays on counter
    for (let m = 0; m < 3; m++) {
      const mw = toWorld(-0.74 + m * 0.74, 0.94, 0);
      dummy.position.set(mw.x, mw.y, mw.z);
      dummy.rotation.set(0, s.rotY + (m - 1) * 0.08, 0);
      dummy.scale.set(1, 0.8 + ((i + m) % 3) * 0.28, 1);
      dummy.updateMatrix();
      goodsInst.setMatrixAt(gIdx, dummy.matrix);
      col.setHex(goodsColors[(i + m * 2) % goodsColors.length]);
      goodsInst.setColorAt(gIdx, col);
      gIdx++;
    }

    if (s.kind === 'umbrella') {
      dummy.position.set(s.x, s.y + 2.48, s.z);
      dummy.rotation.set(0.08, s.rotY, 0.05);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      umbInst.setMatrixAt(uIdx, dummy.matrix);
      col.setHex(s.colorHex);
      umbInst.setColorAt(uIdx, col);
      uIdx++;
    } else {
      dummy.position.set(s.x, s.y + 2.26, s.z);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(0.14, s.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dummy.rotation.order = 'XYZ';
      awningInst.setMatrixAt(tIdx, dummy.matrix);
      col.setHex(s.colorHex);
      awningInst.setColorAt(tIdx, col);
      tIdx++;
    }

    if (s.kind === 'rack') {
      const rw = toWorld(0, 1.72, -0.35);
      dummy.position.set(rw.x, rw.y, rw.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rackInst.setMatrixAt(rIdx, dummy.matrix);
      col.setHex(s.goodsHex);
      rackInst.setColorAt(rIdx, col);
      rIdx++;
    }
  }

  for (const inst of [tableInst, poleInst, goodsInst, shInst, awningInst, umbInst, rackInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);
  }

  // 4. GPU-Instanced Background Standing Crowd (48 realistic 7.5-head-proportioned figures in 4 draw calls!)
  // Keeps Shaheed Minar, Bangabandhu Road, Rail Gates & Kalir Bazar looking authentically crowded even on Smooth mode!
  const crowdSpots: Array<[number, number, number, number]> = [
    // Shaheed Minar evening adda crowd around fuchka/chotpoti carts & steps
    [-38.8, -16.8, 0.08, 0.8], [-39.6, -18.2, 0.08, 1.4], [-34.6, -15.4, 0.08, -0.6],
    [-20.4, -15.5, 0.08, 2.2], [-18.9, -17.2, 0.08, -1.5], [-16.6, -21.2, 0.08, -2.4],
    [-25.4, -22.8, 0.42, 0.2], [-32.4, -22.8, 0.42, -0.3], [-30.8, -17.2, 0.08, 2.9],
    [-27.1, -17.4, 0.08, -2.8],
    // Chashara & Mamar Tong bustling corner
    [25.2, 14.5, 0.16, -1.8], [26.4, 15.2, 0.16, 1.2], [14.2, 20.8, 0.16, 0.5],
    [13.0, 21.4, 0.16, -2.1], [29.4, 13.4, 0.16, 0.1], [31.2, 13.8, 0.16, -1.4],
    // Bangabandhu Road footpath shoppers
    [8.9, 21.5, 0.15, 1.4], [8.8, 25.9, 0.15, 1.6], [8.9, 41.0, 0.15, 1.5],
    [8.8, 49.4, 0.15, 1.4], [8.9, 58.0, 0.15, 1.7], [8.8, 74.8, 0.15, 1.3],
    [8.9, 83.2, 0.15, 1.6], [-8.8, 17.6, 0.15, -1.5], [-8.9, 26.0, 0.15, -1.4],
    [-8.8, 49.0, 0.15, -1.6], [-8.9, 71.4, 0.15, -1.3], [-8.8, 79.8, 0.15, -1.5],
    // 2 No. & 1 No. Rail Gate waiting commuters
    [15.0, 36.2, 0.14, 0.2], [19.4, 36.0, 0.14, -0.3], [24.2, 36.1, 0.14, 0.4],
    [28.6, 36.2, 0.14, -0.2], [33.2, 36.1, 0.14, 0.1], [-15.8, 35.6, 0.04, 0.3],
    [-21.2, 35.5, 0.04, -0.2], [-26.8, 35.6, 0.04, 0.1],
    // Chashara Railway Station platform commuters
    [-60.5, 27.6, 0.72, 0.0], [-64.2, 27.8, 0.72, 0.4], [-71.5, 27.7, 0.72, -0.2],
    [-75.2, 27.5, 0.72, 0.3],
    // Kalir Bazar & Swarnapatti gold-market shoppers
    [-14.2, 53.8, 0.14, 3.0], [-18.4, 53.6, 0.14, 2.8], [-27.2, 53.8, 0.14, -2.9],
    [-31.4, 53.7, 0.14, 3.1], [-39.6, 53.8, 0.14, 2.9], [-15.5, 64.1, 0.14, 0.2],
    [-29.2, 64.2, 0.14, -0.1], [-40.4, 64.1, 0.14, 0.3],
  ];

  const shirtPalette = [
    0x963236, 0x2b496b, 0x225645, 0xa86f2a, 0x543c6b, 0x8a3452,
    0xd8d1c3, 0x4c5e2e, 0x8a4226, 0x1e4e47, 0x6b2f5c, 0x436280,
  ];
  const pantPalette = [0x1e242c, 0x29323d, 0x1e334d, 0x3b2f24, 0x1c4a6b, 0x7a2328, 0x333338];
  const skinPalette = [0xb8845e, 0xa6734e, 0xc69670, 0x966442, 0xaf7c57];

  const cN = crowdSpots.length;
  // Exact 7.5-head ratio silhouettes: legs 0.88m, torso 0.56m, head 0.23m (total ~1.72m)
  const cLegGeo = new THREE.CylinderGeometry(0.14, 0.125, 0.86, 6);
  const cTorsoGeo = new THREE.CylinderGeometry(0.185, 0.145, 0.56, 7);
  const cHeadGeo = new THREE.SphereGeometry(0.104, 6, 5);
  const cShGeo = new THREE.PlaneGeometry(0.84, 0.84);
  cShGeo.rotateX(-Math.PI / 2);

  const cLegInst = new THREE.InstancedMesh(cLegGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), cN);
  const cTorsoInst = new THREE.InstancedMesh(cTorsoGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), cN);
  const cHeadInst = new THREE.InstancedMesh(cHeadGeo, new THREE.MeshLambertMaterial({ color: 0xffffff }), cN);
  const cShInst = new THREE.InstancedMesh(cShGeo, shadowMat, cN);

  for (let i = 0; i < cN; i++) {
    const [cx, cz, cy, yaw] = crowdSpots[i];
    const hs = 0.92 + ((i * 37) % 15) * 0.01;
    const bs = 0.9 + ((i * 19) % 12) * 0.016;

    dummy.position.set(cx, cy + 0.43 * hs, cz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(bs, hs, bs * 0.72);
    dummy.updateMatrix();
    cLegInst.setMatrixAt(i, dummy.matrix);
    col.setHex(pantPalette[(i * 3) % pantPalette.length]);
    cLegInst.setColorAt(i, col);

    dummy.position.set(cx, cy + 1.14 * hs, cz);
    dummy.scale.set(bs * 1.04, hs, bs * 0.64);
    dummy.updateMatrix();
    cTorsoInst.setMatrixAt(i, dummy.matrix);
    col.setHex(shirtPalette[(i * 5) % shirtPalette.length]);
    cTorsoInst.setColorAt(i, col);

    dummy.position.set(cx, cy + 1.59 * hs, cz);
    dummy.scale.set(0.86 * bs, 1.1 * hs, 0.94 * bs);
    dummy.updateMatrix();
    cHeadInst.setMatrixAt(i, dummy.matrix);
    col.setHex(skinPalette[i % skinPalette.length]);
    cHeadInst.setColorAt(i, col);

    dummy.position.set(cx, cy + 0.025, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    cShInst.setMatrixAt(i, dummy.matrix);
  }

  for (const inst of [cLegInst, cTorsoInst, cHeadInst, cShInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    scene.add(inst);
  }
}
