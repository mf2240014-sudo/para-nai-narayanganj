import * as THREE from 'three';
import type { ProceduralTextureLibrary, SignboardSpec } from './textures';
import type { ManagedPointLight } from './types';

export interface LandmarkBuildContext {
  texLib: ProceduralTextureLibrary;
  shadowTex: THREE.Texture;
  glowTex: THREE.Texture;
  bdFlagTex: THREE.Texture;
  signMats: THREE.MeshStandardMaterial[];
  emissiveAccentMats: THREE.MeshStandardMaterial[];
  floodlightSprites: THREE.Sprite[];
  managedLights: ManagedPointLight[];
  animatedFlags: THREE.Mesh[];
  bobbingBoats: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  barkMat: THREE.MeshStandardMaterial;
  brickMat: THREE.MeshStandardMaterial;
  heritageBrickMat: THREE.MeshStandardMaterial;
  concreteMat: THREE.MeshStandardMaterial;
  marbleMat: THREE.MeshStandardMaterial;
  sandstoneMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  tinMat: THREE.MeshStandardMaterial;
  grassMat: THREE.MeshStandardMaterial;
}

/**
 * Elevated bilingual glowing signboard (readable both day and night across all 5 upazilas).
 */
export function createGlowingSignpost(
  spec: SignboardSpec,
  ctx: LandmarkBuildContext,
  width = 5.4,
  height = 1.65,
  poleHeight = 3.2
): THREE.Group {
  const g = new THREE.Group();
  const sTex = ctx.texLib.createSignboardTexture(spec);
  const faceMat = new THREE.MeshStandardMaterial({
    map: sTex,
    roughness: 0.3,
    metalness: 0.08,
    emissive: new THREE.Color(spec.accent || '#ffd24c'),
    emissiveMap: sTex,
    emissiveIntensity: 0.48,
  });
  ctx.signMats.push(faceMat);

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.45,
    metalness: 0.72,
  });

  // Twin steel posts
  for (const sx of [-width * 0.36, width * 0.36]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.11, poleHeight + height * 0.4, 8),
      frameMat
    );
    post.position.set(sx, (poleHeight + height * 0.4) / 2, 0);
    post.castShadow = true;
    g.add(post);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 0.45), ctx.concreteMat);
    plinth.position.set(sx, 0.125, 0);
    g.add(plinth);
  }

  // Double-sided glowing board so visible from both approaches!
  const board = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.18), [
    frameMat,
    frameMat,
    frameMat,
    frameMat,
    faceMat,
    faceMat,
  ]);
  board.position.y = poleHeight + height / 2;
  board.castShadow = true;
  g.add(board);

  // Top subtle accent light bar
  const barMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: new THREE.Color(spec.accent || '#ffcf66'),
    emissiveIntensity: 1.8,
  });
  ctx.emissiveAccentMats.push(barMat);
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.08, 0.26), barMat);
  topBar.position.y = poleHeight + height + 0.06;
  g.add(topBar);

  return g;
}

/**
 * Arched girder/cable-stayed river bridge across the Shitalakshya River.
 * Spans along X from -halfLen to +halfLen; peak deck height = deckY.
 */
export function createShitalakshyaBridge(
  spanLen: number,
  width: number,
  deckY: number,
  rampLen: number,
  ctx: LandmarkBuildContext,
  labelSpec: SignboardSpec
): THREE.Group {
  const g = new THREE.Group();
  const flatLen = spanLen - rampLen * 2;
  const roadTex = ctx.texLib.createHighwayTexture(1, 6, 2);
  roadTex.rotation = Math.PI / 2;
  roadTex.center.set(0.5, 0.5);
  const deckRoadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.84, metalness: 0.05 });
  const steelRedMat = new THREE.MeshStandardMaterial({ color: 0xb82e2e, roughness: 0.36, metalness: 0.58 });
  const steelWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.35, metalness: 0.45 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.85 });

  // Central flat elevated deck
  const centerDeck = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.6, width), [
    ctx.concreteMat,
    ctx.concreteMat,
    deckRoadMat,
    ctx.concreteMat,
    ctx.concreteMat,
    ctx.concreteMat,
  ]);
  centerDeck.position.set(0, deckY - 0.3, 0);
  centerDeck.receiveShadow = true;
  centerDeck.castShadow = true;
  g.add(centerDeck);

  // Side guardrails along flat deck
  for (const sz of [-width / 2 + 0.2, width / 2 - 0.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.95, 0.32), steelWhiteMat);
    rail.position.set(0, deckY + 0.45, sz);
    g.add(rail);
  }

  // Sloped West & East approach ramps
  const rampHyp = Math.hypot(rampLen, deckY);
  const rampAngle = Math.atan2(deckY, rampLen);
  for (const side of [-1, 1]) {
    const rx = side * (flatLen / 2 + rampLen / 2);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(rampHyp, 0.6, width), [
      ctx.concreteMat,
      ctx.concreteMat,
      deckRoadMat,
      ctx.concreteMat,
      ctx.concreteMat,
      ctx.concreteMat,
    ]);
    ramp.position.set(rx, deckY / 2 - 0.3, 0);
    ramp.rotation.z = -side * rampAngle;
    ramp.receiveShadow = true;
    g.add(ramp);

    for (const sz of [-width / 2 + 0.2, width / 2 - 0.2]) {
      const rRail = new THREE.Mesh(new THREE.BoxGeometry(rampHyp, 0.9, 0.3), steelWhiteMat);
      rRail.position.set(rx, deckY / 2 + 0.42, sz);
      rRail.rotation.z = -side * rampAngle;
      g.add(rRail);
    }

    // Approach embankment concrete piers
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, deckY + 3.0, width - 0.8), ctx.concreteMat);
    pier.position.set(side * (flatLen / 2 - 1), (deckY - 3.0) / 2, 0);
    pier.castShadow = true;
    g.add(pier);
  }

  // Twin sweeping twin-steel river arches + vertical hanger cables
  const archR = flatLen * 0.46;
  const archCurve = new THREE.TorusGeometry(archR, 0.36, 8, 28, Math.PI);
  for (const sz of [-width / 2 + 0.35, width / 2 - 0.35]) {
    const arch = new THREE.Mesh(archCurve, steelRedMat);
    arch.scale.set(1, 0.56, 1);
    arch.position.set(0, deckY + 0.1, sz);
    arch.castShadow = true;
    g.add(arch);

    // Hanger cables
    for (let i = -5; i <= 5; i++) {
      const hx = (i / 6) * archR;
      const ratio = Math.max(0, 1 - (hx / archR) ** 2);
      const h = Math.sqrt(ratio) * archR * 0.56;
      if (h < 1.2) continue;
      const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, h, 5), cableMat);
      cab.position.set(hx, deckY + h / 2, sz);
      g.add(cab);
    }
  }

  // Overhead arch cross-bracing struts
  for (const frac of [-0.45, 0, 0.45]) {
    const hx = frac * archR;
    const h = Math.sqrt(1 - frac * frac) * archR * 0.56;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, width - 0.5), steelWhiteMat);
    strut.position.set(hx, deckY + h, 0);
    g.add(strut);
  }

  // Warm bridge lamp glow sprites along span
  for (let lx = -flatLen * 0.4; lx <= flatLen * 0.4; lx += 10) {
    for (const sz of [-width / 2 + 0.35, width / 2 - 0.35]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 5), ctx.ironMat);
      post.position.set(lx, deckY + 1.8, sz);
      g.add(post);
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: ctx.glowTex,
          color: 0xffc66e,
          transparent: true,
          opacity: 0.18,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sp.scale.set(3.4, 3.4, 1);
      sp.position.set(lx, deckY + 3.6, sz);
      g.add(sp);
      ctx.floodlightSprites.push(sp);
    }
  }

  // Arch gantry signboard on west & east entries
  const signTex = ctx.texLib.createSignboardTexture(labelSpec);
  const sMat = new THREE.MeshStandardMaterial({
    map: signTex,
    roughness: 0.32,
    emissive: new THREE.Color('#ffd24c'),
    emissiveMap: signTex,
    emissiveIntensity: 0.5,
  });
  ctx.signMats.push(sMat);
  const archSign = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.85, 7.6), [
    sMat,
    sMat,
    steelWhiteMat,
    steelWhiteMat,
    steelWhiteMat,
    steelWhiteMat,
  ]);
  archSign.position.set(0, deckY + archR * 0.56 - 0.2, 0);
  g.add(archSign);

  return g;
}

/**
 * 1. Chashara Roundabout (Central Hub Monument at 0, 0)
 */
export function createChasharaRoundabout(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const kerbMat = new THREE.MeshStandardMaterial({
    map: ctx.texLib.createKerbTexture(18),
    roughness: 0.78,
  });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.5, 0.42, 28), kerbMat);
  outer.position.y = 0.21;
  outer.receiveShadow = true;
  g.add(outer);

  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.08, 28), ctx.grassMat);
  lawn.position.y = 0.44;
  lawn.receiveShadow = true;
  g.add(lawn);

  // Ornamental fountain basin & glowing column (Bijoy Stambha style!)
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.2, 0.65, 20), ctx.marbleMat);
  pool.position.y = 0.76;
  pool.castShadow = true;
  g.add(pool);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(3.55, 3.55, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: 0x2b4238, roughness: 0.14, metalness: 0.32 })
  );
  water.position.y = 1.07;
  g.add(water);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.0, 1.6, 12), ctx.marbleMat);
  pedestal.position.y = 1.75;
  pedestal.castShadow = true;
  g.add(pedestal);

  // Sculptural triple white liberation-victory ribs soaring skyward
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.6, 1.05), ctx.marbleMat);
    rib.position.set(Math.cos(a) * 0.68, 5.8, Math.sin(a) * 0.68);
    rib.rotation.y = -a;
    rib.castShadow = true;
    g.add(rib);
  }
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0xe63946,
    emissive: new THREE.Color(0xff4d4d),
    emissiveIntensity: 0.65,
    roughness: 0.25,
  });
  ctx.emissiveAccentMats.push(crownMat);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), crownMat);
  orb.position.y = 9.8;
  g.add(orb);

  // Marigold ring around lawn
  const marigold = new THREE.MeshStandardMaterial({ color: 0xffa617, roughness: 0.72 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2d6a32, roughness: 0.85 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), i % 2 === 0 ? marigold : bushMat);
    fl.position.set(Math.cos(a) * 6.2, 0.72, Math.sin(a) * 6.2);
    g.add(fl);
  }

  return g;
}

/**
 * 2. Central Shaheed Minar (Authentic 5-pillar open frame + crimson rising sun)
 */
export function createShaheedMinar(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = ctx.marbleMat;
  const barMat = new THREE.MeshStandardMaterial({ color: 0x242629, roughness: 0.5, metalness: 0.6 });

  // Stepped marble platform
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(19, 0.45, 13), ctx.concreteMat);
  step1.position.y = 0.225;
  step1.receiveShadow = true;
  g.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 10.5), whiteMat);
  step2.position.y = 0.675;
  step2.receiveShadow = true;
  g.add(step2);

  // Vivid crimson sun disc behind pillars
  const sunMat = new THREE.MeshStandardMaterial({
    color: 0xd61f2c,
    emissive: new THREE.Color(0xc41825),
    emissiveIntensity: 0.42,
    roughness: 0.45,
  });
  ctx.emissiveAccentMats.push(sunMat);
  const sun = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.24, 28), sunMat);
  sun.rotation.x = Math.PI / 2;
  sun.position.set(0, 5.1, -2.5);
  g.add(sun);

  const buildOpenFrame = (w: number, h: number, bentTop: boolean): THREE.Group => {
    const fg = new THREE.Group();
    const postT = 0.28;
    // Left, center, right slender columns
    for (const px of [-w / 2, 0, w / 2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(postT, h, 0.34), whiteMat);
      col.position.set(px, h / 2, 0);
      col.castShadow = true;
      fg.add(col);
    }
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + postT, 0.32, 0.36), whiteMat);
    top.position.y = h;
    fg.add(top);

    // Inner dark iron lattice rods
    for (let bx = -w * 0.35; bx <= w * 0.35; bx += w * 0.175) {
      if (Math.abs(bx) < 0.08) continue;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, h - 0.3, 4), barMat);
      rod.position.set(bx, h / 2, 0);
      fg.add(rod);
    }
    if (bentTop) {
      const head = new THREE.Group();
      head.position.set(0, h, 0);
      head.rotation.x = 0.48; // Graceful forward bow symbolizing the mother!
      for (const px of [-w / 2, 0, w / 2]) {
        const bc = new THREE.Mesh(new THREE.BoxGeometry(postT, 2.8, 0.34), whiteMat);
        bc.position.set(px, 1.4, 0);
        bc.castShadow = true;
        head.add(bc);
      }
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + postT, 0.32, 0.36), whiteMat);
      cap.position.y = 2.8;
      head.add(cap);
      fg.add(head);
    }
    return fg;
  };

  // Central tall bent double pillar
  const centerP = buildOpenFrame(3.2, 7.6, true);
  centerP.position.set(0, 0.9, -0.8);
  g.add(centerP);

  // Flanking medium & outer paired pillars
  for (const s of [-1, 1]) {
    const mid = buildOpenFrame(2.1, 6.2, false);
    mid.position.set(s * 3.1, 0.9, -0.2);
    mid.rotation.y = -s * 0.14;
    g.add(mid);

    const out = buildOpenFrame(1.8, 4.9, false);
    out.position.set(s * 5.6, 0.9, 0.7);
    out.rotation.y = -s * 0.28;
    g.add(out);
  }

  return g;
}

/**
 * 3. Govt. Tolaram College (Grand red-brick & cream academic hall + Bangladesh flag)
 */
export function createTolaramCollege(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xeee5d3, roughness: 0.78 });
  const roofTrim = new THREE.MeshStandardMaterial({ color: 0x8f3428, roughness: 0.75 });

  // Main long academic wing
  const body = new THREE.Mesh(new THREE.BoxGeometry(28, 10.5, 11), ctx.brickMat);
  body.position.y = 5.25;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Central projecting portico with classical triangular pediment
  const portico = new THREE.Mesh(new THREE.BoxGeometry(8.5, 11.4, 3.2), creamMat);
  portico.position.set(0, 5.7, 6.4);
  portico.castShadow = true;
  g.add(portico);

  const ped = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.8, 4), roofTrim);
  ped.rotation.y = Math.PI / 4;
  ped.scale.set(1.08, 1, 0.45);
  ped.position.set(0, 12.6, 6.4);
  g.add(ped);

  // Clock disc on gable
  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.18, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xffe4a1, emissiveIntensity: 0.35 })
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 9.6, 8.05);
  g.add(clockFace);

  // Colonnaded veranda pillars across both wings
  for (let x = -12.5; x <= 12.5; x += 2.5) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 10.2, 8), creamMat);
    col.position.set(x, 5.1, 6.0);
    g.add(col);
  }
  const balcony = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.5, 1.8), creamMat);
  balcony.position.set(0, 5.2, 6.0);
  g.add(balcony);

  // Rooftop cornice
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(28.8, 0.7, 11.8), creamMat);
  cornice.position.y = 10.8;
  g.add(cornice);

  // Courtyard Flagpole flying the waving Bangladesh Flag!
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 11.5, 8), ctx.ironMat);
  mast.position.set(0, 5.75, 14.2);
  g.add(mast);
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.6, 8), ctx.marbleMat);
  fBase.position.set(0, 0.3, 14.2);
  g.add(fBase);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.56, 4, 1),
    new THREE.MeshStandardMaterial({ map: ctx.bdFlagTex, side: THREE.DoubleSide, roughness: 0.75 })
  );
  flag.position.set(1.32, 10.6, 14.2);
  g.add(flag);
  ctx.animatedFlags.push(flag);

  return g;
}

/**
 * 4. Chashara Railway Station + Classic Bangladesh Railway Train & Tracks
 */
export function createRailwayStation(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const stationWall = new THREE.MeshStandardMaterial({ color: 0xe3b95c, roughness: 0.82 });
  const trimRed = new THREE.MeshStandardMaterial({ color: 0x992b24, roughness: 0.78 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x5c636a, roughness: 0.35, metalness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4d3726, roughness: 0.92 });

  // Station hall building
  const hall = new THREE.Mesh(new THREE.BoxGeometry(20, 5.4, 7.2), stationWall);
  hall.position.set(0, 2.7, -5.2);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);
  const roofBand = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.7, 7.8), trimRed);
  roofBand.position.set(0, 5.6, -5.2);
  g.add(roofBand);

  // Raised concrete platform & corrugated shed canopy
  const platform = new THREE.Mesh(new THREE.BoxGeometry(34, 0.72, 6.2), ctx.concreteMat);
  platform.position.set(0, 0.36, 0.2);
  platform.receiveShadow = true;
  g.add(platform);

  const shed = new THREE.Mesh(new THREE.BoxGeometry(26, 0.16, 5.6), ctx.tinMat);
  shed.position.set(0, 4.4, 0.2);
  shed.rotation.x = 0.08;
  shed.castShadow = true;
  g.add(shed);
  for (let px = -11; px <= 11; px += 5.5) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.8, 6), ctx.ironMat);
    col.position.set(px, 2.6, 0.2);
    g.add(col);
  }

  // Railway tracks + wooden sleepers running across station
  const trackLen = 64;
  for (const rz of [4.2, 5.7]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(trackLen, 0.14, 0.12), railMat);
    rail.position.set(0, 0.14, rz);
    g.add(rail);
  }
  for (let tx = -30; tx <= 30; tx += 1.6) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 2.2), woodMat);
    sleeper.position.set(tx, 0.06, 4.95);
    g.add(sleeper);
  }

  // Classic Green-Yellow-Red Bangladesh Railway Locomotive + Passenger Coach!
  const trainGreen = new THREE.MeshStandardMaterial({ color: 0x0d6b41, roughness: 0.38, metalness: 0.35 });
  const trainYellow = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.4, metalness: 0.2 });
  const trainRed = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.38, metalness: 0.25 });
  const winDark = new THREE.MeshStandardMaterial({
    color: 0x1d2d3a,
    emissive: 0xffc66e,
    emissiveIntensity: 0.35,
    roughness: 0.18,
  });
  ctx.emissiveAccentMats.push(winDark);

  const loco = new THREE.Group();
  loco.position.set(8.5, 0.22, 4.95);
  const lBody = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.9, 2.55), trainGreen);
  lBody.position.y = 1.95;
  lBody.castShadow = true;
  loco.add(lBody);
  const lStripe = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.48, 2.6), trainYellow);
  lStripe.position.y = 1.6;
  loco.add(lStripe);
  const lNose = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 2.58), trainRed);
  lNose.position.set(5.2, 1.45, 0);
  loco.add(lNose);
  const lLight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.16, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff5c0 })
  );
  lLight.rotation.z = Math.PI / 2;
  lLight.position.set(5.76, 2.55, 0);
  loco.add(lLight);
  g.add(loco);

  const coach = new THREE.Group();
  coach.position.set(-4.5, 0.22, 4.95);
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(13.8, 2.8, 2.52), trainRed);
  cBody.position.y = 1.92;
  cBody.castShadow = true;
  coach.add(cBody);
  const cStripe = new THREE.Mesh(new THREE.BoxGeometry(13.86, 0.9, 2.56), trainGreen);
  cStripe.position.y = 2.0;
  coach.add(cStripe);
  for (let wx = -5.4; wx <= 5.4; wx += 1.8) {
    const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 2.6), winDark);
    wPane.position.set(wx, 2.15, 0);
    coach.add(wPane);
  }
  g.add(coach);

  // Railway signal pole
  const sigPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 6), ctx.ironMat);
  sigPole.position.set(16.5, 3.1, 2.8);
  g.add(sigPole);
  const sigLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  sigLight.position.set(16.5, 5.7, 2.95);
  g.add(sigLight);

  return g;
}

/**
 * 5. Sheikh Russell Park (Ornamental lake, arched red footbridge & benches)
 */
export function createSheikhRussellPark(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(40, 0.18, 36), ctx.grassMat);
  lawn.position.y = 0.09;
  lawn.receiveShadow = true;
  g.add(lawn);

  // Shimmering park lake
  const lake = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x283a2d, roughness: 0.14, metalness: 0.32 })
  );
  lake.scale.set(1.25, 1, 0.78);
  lake.position.y = 0.19;
  g.add(lake);

  // Brick rim around pond
  const rim = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.38, 6, 28), ctx.brickMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.25, 0.78, 1);
  rim.position.y = 0.32;
  g.add(rim);

  // Iconic arched crimson pedestrian footbridge over the lake
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xb5322e, roughness: 0.55 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 19.5), bridgeMat);
  deck.position.y = 1.25;
  deck.castShadow = true;
  g.add(deck);
  for (const sx of [-1.45, 1.45]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 19.5), bridgeMat);
    rail.position.set(sx, 1.75, 0);
    g.add(rail);
  }

  return g;
}

/**
 * 6. Mughal River Fort (used for both Hajiganj Fort & Sonakanda Fort with circular cannon bastion!)
 */
export function createMughalFort(
  ctx: LandmarkBuildContext,
  hasCircularBastion: boolean
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = ctx.heritageBrickMat;
  const wallH = 5.4;
  const size = 26;

  // Perimeter thick Mughal ramparts (north wall has arched entrance gap)
  const wSouth = new THREE.Mesh(new THREE.BoxGeometry(size, wallH, 1.6), wallMat);
  wSouth.position.set(0, wallH / 2, size / 2);
  wSouth.castShadow = true;
  wSouth.receiveShadow = true;
  const wEast = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, size), wallMat);
  wEast.position.set(size / 2, wallH / 2, 0);
  wEast.castShadow = true;
  const wWest = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH, size), wallMat);
  wWest.position.set(-size / 2, wallH / 2, 0);
  wWest.castShadow = true;
  g.add(wSouth, wEast, wWest);

  // Front split walls + monumental arched Mughal gateway
  for (const s of [-1, 1]) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(9.6, wallH, 1.6), wallMat);
    seg.position.set(s * 8.2, wallH / 2, -size / 2);
    seg.castShadow = true;
    g.add(seg);
  }
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.4, 2.2), wallMat);
  gateTop.position.set(0, wallH + 0.6, -size / 2);
  gateTop.castShadow = true;
  g.add(gateTop);
  for (const s of [-1, 1]) {
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 9.2, 8), wallMat);
    turret.position.set(s * 3.8, 4.6, -size / 2);
    g.add(turret);
  }

  // Crenellated merlons along wall tops
  for (let p = -size / 2 + 1; p <= size / 2 - 1; p += 2.6) {
    for (const [mx, mz] of [
      [p, size / 2],
      [size / 2, p],
      [-size / 2, p],
    ] as const) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.2), wallMat);
      m.position.set(mx, wallH + 0.45, mz);
      g.add(m);
    }
  }

  // Corner octagonal watchtower bastions
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.9, wallH + 1.4, 8), wallMat);
      b.position.set(sx * (size / 2), (wallH + 1.4) / 2, sz * (size / 2));
      b.castShadow = true;
      g.add(b);
    }
  }

  // Courtyard green lawn
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(size - 2, size - 2), ctx.grassMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = 0.08;
  yard.receiveShadow = true;
  g.add(yard);

  // Iconic raised artillery cannon bastion (Sonakanda's signature huge western drum, or Hajiganj's corner platform)
  if (hasCircularBastion) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 5.8, 20), wallMat);
    drum.position.set(-size / 2 - 4.2, 2.9, 0);
    drum.castShadow = true;
    drum.receiveShadow = true;
    g.add(drum);
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.6, 10), ctx.ironMat);
    cannon.rotation.z = Math.PI / 2 - 0.12;
    cannon.position.set(-size / 2 - 6.8, 6.2, 0);
    g.add(cannon);
  } else {
    // Hajiganj tall central-east raised square watch bastion
    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.4, 7.8, 6.4), wallMat);
    tower.position.set(6.5, 3.9, 5.5);
    tower.castShadow = true;
    g.add(tower);
  }

  return g;
}

/**
 * 7. Fatullah Cricket Stadium (Khan Shaheb Osman Ali Stadium + 4 towering floodlights!)
 */
export function createFatullahStadium(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const standGreen = new THREE.MeshStandardMaterial({ color: 0x0c6e46, roughness: 0.72 });
  const standRed = new THREE.MeshStandardMaterial({ color: 0xc92c2c, roughness: 0.68 });
  const roofWhite = new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.55 });

  // Lush circular cricket outfield
  const turf = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 28, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: 0x3b8a3e, roughness: 0.9 })
  );
  turf.position.y = 0.07;
  turf.receiveShadow = true;
  g.add(turf);

  // Central brown pitch + stumps
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 13.5),
    new THREE.MeshStandardMaterial({ color: 0xc2a573, roughness: 0.94 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.17;
  g.add(pitch);

  // White boundary rope ring
  const rope = new THREE.Mesh(
    new THREE.RingGeometry(23.5, 24.1, 36),
    new THREE.MeshBasicMaterial({ color: 0xf8f9fa, side: THREE.DoubleSide })
  );
  rope.rotation.x = -Math.PI / 2;
  rope.position.y = 0.16;
  g.add(rope);

  // Tiered stadium gallery ring segments (open entrance on East side facing highway!)
  const segCount = 14;
  for (let i = 0; i < segCount; i++) {
    if (i === 0 || i === segCount - 1) continue; // Grand entrance gap
    const a = (i / segCount) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.y = a;

    const lower = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 13.2), i % 2 === 0 ? standGreen : standRed);
    lower.position.set(29.5, 1.7, 0);
    lower.castShadow = true;
    holder.add(lower);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 14.5), ctx.concreteMat);
    upper.position.set(32.5, 4.6, 0);
    upper.castShadow = true;
    holder.add(upper);

    if (i >= 4 && i <= 10) {
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.38, 14.8), roofWhite);
      canopy.position.set(31.2, 8.8, 0);
      canopy.rotation.z = -0.14;
      holder.add(canopy);
    }
    g.add(holder);
  }

  // 4 Towering Floodlight Pylons (blaze bright at night!)
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfff1c4),
    emissiveIntensity: 1.5,
  });
  ctx.emissiveAccentMats.push(headGlow);

  for (let f = 0; f < 4; f++) {
    const a = f * (Math.PI / 2) + Math.PI / 4;
    const fx = Math.cos(a) * 35.5;
    const fz = Math.sin(a) * 35.5;
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 25, 8), ctx.ironMat);
    pylon.position.set(fx, 12.5, fz);
    pylon.castShadow = true;
    g.add(pylon);

    const bank = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 0.6), headGlow);
    bank.position.set(fx, 24.8, fz);
    bank.lookAt(0, 4, 0);
    g.add(bank);

    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: ctx.glowTex,
        color: 0xfff0b8,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sp.scale.set(16, 16, 1);
    sp.position.set(fx, 24.8, fz);
    g.add(sp);
    ctx.floodlightSprites.push(sp);
  }

  return g;
}

/**
 * 8. Adamjee EPZ Industrial Zone (Gateway arch, factory halls, silos, shipping containers)
 */
export function createAdamjeeEPZ(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const hallBlue = new THREE.MeshStandardMaterial({ color: 0x3b5978, roughness: 0.55, metalness: 0.35 });
  const hallLight = new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.68, metalness: 0.2 });
  const siloMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b1, roughness: 0.35, metalness: 0.72 });

  // Twin industrial garment factory halls with sloped tin roofs
  for (const [hx, hz, hw, hd] of [
    [-12, 8, 22, 14],
    [16, 10, 20, 16],
  ] as const) {
    const hall = new THREE.Mesh(new THREE.BoxGeometry(hw, 7.6, hd), hallLight);
    hall.position.set(hx, 3.8, hz);
    hall.castShadow = true;
    hall.receiveShadow = true;
    g.add(hall);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.15, 1.4, hd + 0.15), hallBlue);
    stripe.position.set(hx, 6.2, hz);
    g.add(stripe);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.8, 0.5, hd + 0.8), ctx.tinMat);
    roof.position.set(hx, 7.85, hz);
    g.add(roof);
  }

  // Tall twin industrial chimneys & storage silos
  for (let s = 0; s < 3; s++) {
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 10.5, 14), siloMat);
    silo.position.set(22, 5.25, -4 - s * 4.8);
    silo.castShadow = true;
    g.add(silo);
  }
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 20, 10), ctx.brickMat);
  chimney.position.set(-20, 10, 14);
  chimney.castShadow = true;
  g.add(chimney);

  // Stacked colorful export shipping containers
  const cColors = [0xc93a2b, 0x1e5c8a, 0x1a7a4c, 0xd98a1f];
  for (let i = 0; i < 6; i++) {
    const cm = new THREE.MeshStandardMaterial({ color: cColors[i % cColors.length], roughness: 0.52, metalness: 0.4 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.5, 2.4), cm);
    const row = i % 3;
    const tier = Math.floor(i / 3);
    box.position.set(-14 + row * 7.2, 1.25 + tier * 2.55, -8.5);
    box.castShadow = true;
    g.add(box);
  }

  return g;
}

/**
 * 9. Sabdi Flower Village (InstancedMesh vibrant marigold/rose/jasmine patchwork fields + cottages!)
 */
export function createSabdiFlowerVillage(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const plotGeo = new THREE.PlaneGeometry(14, 11);
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x3b592c, roughness: 0.96 });

  const plotConfigs: Array<{ x: number; z: number; hex: number }> = [
    { x: -16, z: -12, hex: 0xffa800 }, // Marigold gold (Gada phul)
    { x: 0, z: -12, hex: 0xe63946 }, // Crimson rose
    { x: 16, z: -12, hex: 0xf8f9fa }, // White jasmine / kathgolap
    { x: -16, z: 4, hex: 0xc77dff }, // Purple cosmos
    { x: 0, z: 4, hex: 0xffc300 }, // Sunburst marigold
    { x: 16, z: 4, hex: 0xff4d6d }, // Pink dahlia
  ];

  // Single InstancedMesh for 420 colorful flower tufts across all 6 plots!
  const tuftGeo = new THREE.DodecahedronGeometry(0.46, 0);
  const tuftMat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.0, flatShading: true });
  const perPlot = 70;
  const inst = new THREE.InstancedMesh(tuftGeo, tuftMat, plotConfigs.length * perPlot);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let idx = 0;

  for (const p of plotConfigs) {
    const bed = new THREE.Mesh(plotGeo, soilMat);
    bed.rotation.x = -Math.PI / 2;
    bed.position.set(p.x, 0.06, p.z);
    bed.receiveShadow = true;
    g.add(bed);

    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 10; c++) {
        const fx = p.x - 5.8 + c * 1.28 + ((r % 2) * 0.25 - 0.12);
        const fz = p.z - 4.2 + r * 1.38;
        const sc = 0.78 + ((idx * 37) % 10) * 0.045;
        dummy.position.set(fx, 0.34 * sc, fz);
        dummy.scale.set(sc * 1.1, sc * 0.72, sc * 1.1);
        dummy.rotation.y = idx * 0.7;
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        color.setHex(p.hex).offsetHSL(((idx % 5) - 2) * 0.012, 0, ((idx % 3) - 1) * 0.04);
        inst.setColorAt(idx, color);
        idx++;
      }
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  g.add(inst);

  // Two charming tin-roofed Bangladeshi village flower cottages
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xded2bd, roughness: 0.9 });
  for (const [cx, cz, ry] of [
    [-12, 18, 0.1],
    [11, 18, -0.15],
  ] as const) {
    const hut = new THREE.Group();
    const hBody = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.0, 4.6), wallMat);
    hBody.position.y = 1.5;
    hBody.castShadow = true;
    hut.add(hBody);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.0, 4), ctx.tinMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.85);
    roof.position.y = 3.9;
    roof.castShadow = true;
    hut.add(roof);
    hut.position.set(cx, 0, cz);
    hut.rotation.y = ry;
    g.add(hut);
  }

  return g;
}

/**
 * 10. Panam Nagar (Historic Lost City — 6 ornate terracotta-brick colonial merchant mansions lining a lane!)
 */
export function createPanamNagar(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const cobble = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 11.5),
    new THREE.MeshStandardMaterial({
      map: ctx.texLib.createFootpathTexture(14, 3),
      color: 0xb0947c,
      roughness: 0.92,
    })
  );
  cobble.rotation.x = -Math.PI / 2;
  cobble.position.y = 0.06;
  cobble.receiveShadow = true;
  g.add(cobble);

  const plasterTrim = new THREE.MeshStandardMaterial({ color: 0xc9b398, roughness: 0.88 });
  const darkArch = new THREE.MeshStandardMaterial({
    color: 0x211915,
    emissive: 0xffa94d,
    emissiveIntensity: 0.25,
    roughness: 0.8,
  });
  ctx.emissiveAccentMats.push(darkArch);

  const buildMansion = (w: number, h: number, d: number, tint: number): THREE.Group => {
    const m = new THREE.Group();
    const wMat = new THREE.MeshStandardMaterial({
      map: ctx.heritageBrickMat.map,
      color: tint,
      roughness: 0.9,
    });
    const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wMat);
    core.position.y = h / 2;
    core.castShadow = true;
    core.receiveShadow = true;
    m.add(core);

    // Ornate cornice & decorative rooftop crest pediment
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), plasterTrim);
    cornice.position.y = h;
    m.add(cornice);
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 1.3, 6), wMat);
    crest.rotation.x = Math.PI / 2;
    crest.position.set(0, h + 0.7, d / 2 - 0.2);
    m.add(crest);

    // Arched facade colonnades facing the lane (+Z)
    const cols = 4;
    for (let c = 0; c < cols; c++) {
      const lx = -w * 0.36 + (c / (cols - 1)) * w * 0.72;
      const pilaster = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, h, 8), plasterTrim);
      pilaster.position.set(lx, h / 2, d / 2 + 0.14);
      m.add(pilaster);
      if (c < cols - 1) {
        const ax = lx + (w * 0.72) / (cols - 1) / 2;
        const door = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.18), darkArch);
        door.position.set(ax, 1.4, d / 2 + 0.04);
        m.add(door);
        if (h > 6.5) {
          const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.0, 0.18), darkArch);
          upWin.position.set(ax, 5.2, d / 2 + 0.04);
          m.add(upWin);
        }
      }
    }
    return m;
  };

  const tints = [0xd4a48a, 0xb87b65, 0xc79276];
  for (let i = 0; i < 3; i++) {
    const mx = -17 + i * 17;
    const northM = buildMansion(13.2, i === 1 ? 8.6 : 7.2, 8.8, tints[i % 3]);
    northM.position.set(mx, 0, -10.8);
    g.add(northM);

    const southM = buildMansion(13.0, i === 0 ? 8.4 : 7.0, 8.6, tints[(i + 1) % 3]);
    southM.position.set(mx, 0, 10.8);
    southM.rotation.y = Math.PI;
    g.add(southM);
  }

  return g;
}

/**
 * 11. Banglar Taj Mahal & Golden Pyramid (Sonargaon signature twin attraction!)
 */
export function createTajMahalAndPyramid(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const marble = ctx.marbleMat;
  const iwanDark = new THREE.MeshStandardMaterial({ color: 0x3b3835, roughness: 0.75 });
  const goldFinial = new THREE.MeshStandardMaterial({ color: 0xe6b83c, roughness: 0.22, metalness: 0.88 });

  // --- Banglar Taj Mahal (Left / West side) ---
  const taj = new THREE.Group();
  taj.position.set(-14, 0, 0);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 22), marble);
  plinth.position.y = 0.75;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  taj.add(plinth);

  const mainCube = new THREE.Mesh(new THREE.BoxGeometry(12.6, 8.6, 12.6), marble);
  mainCube.position.y = 5.8;
  mainCube.castShadow = true;
  taj.add(mainCube);

  // Recessed central iwans on all 4 facades
  for (let r = 0; r < 4; r++) {
    const ig = new THREE.Group();
    ig.rotation.y = (r * Math.PI) / 2;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.2, 0.35), iwanDark);
    arch.position.set(0, 4.9, 6.32);
    ig.add(arch);
    taj.add(ig);
  }

  // Grand central onion dome on drum + golden finial spire
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 2.6, 20), marble);
  drum.position.y = 11.2;
  taj.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.1, 20, 14), marble);
  dome.scale.set(1, 1.18, 1);
  dome.position.y = 14.1;
  dome.castShadow = true;
  taj.add(dome);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 2.8, 8), goldFinial);
  spire.position.y = 19.6;
  taj.add(spire);

  // 4 smaller rooftop chhatris
  for (const sx of [-4.2, 4.2]) {
    for (const sz of [-4.2, 4.2]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), marble);
      ch.position.set(sx, 11.2, sz);
      taj.add(ch);
    }
  }

  // 4 iconic slender corner minarets
  for (const sx of [-9.4, 9.4]) {
    for (const sz of [-9.4, 9.4]) {
      const min = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 13.5, 10), marble);
      min.position.set(sx, 8.2, sz);
      min.castShadow = true;
      taj.add(min);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 6), marble);
      cap.position.set(sx, 15.2, sz);
      taj.add(cap);
    }
  }

  // Reflecting pool in front
  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.22, 13),
    new THREE.MeshStandardMaterial({ color: 0x2e4a42, roughness: 0.12, metalness: 0.34 })
  );
  pool.position.set(0, 0.14, 17.5);
  taj.add(pool);
  g.add(taj);

  // --- Banglar Pyramid (Right / East side) ---
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(14.5, 15.8, 4), ctx.sandstoneMat);
  pyr.rotation.y = Math.PI / 4;
  pyr.position.set(15.5, 7.9, 1);
  pyr.castShadow = true;
  pyr.receiveShadow = true;
  g.add(pyr);

  const pyrGate = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.2, 2.2), ctx.sandstoneMat);
  pyrGate.position.set(15.5, 2.1, 10.6);
  g.add(pyrGate);

  return g;
}

/**
 * 12. Zamindar Bari Palace (used for Sonargaon Folk Art Museum, Murapara Zamindar Bari & Satgram Zamindar Bari)
 */
export function createZamindarPalace(
  ctx: LandmarkBuildContext,
  palette: 'cream' | 'ochre' | 'terracotta',
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  const baseHex = palette === 'cream' ? '#dcd1bc' : palette === 'ochre' ? '#c9a66b' : '#b87f66';
  const accentHex = palette === 'cream' ? 0x7f3626 : palette === 'ochre' ? 0xe4dac6 : 0xddd1bc;
  const mainMat = new THREE.MeshStandardMaterial({
    map: ctx.texLib.createPlasterTexture(baseHex, palette === 'cream' ? 901 : palette === 'ochre' ? 917 : 929),
    roughness: 0.86,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.76 });
  const archMat = new THREE.MeshStandardMaterial({
    color: 0x241d1a,
    emissive: 0xffba5c,
    emissiveIntensity: 0.28,
    roughness: 0.5,
  });
  ctx.emissiveAccentMats.push(archMat);

  // Wide colonial two-story palace wings
  const wing = new THREE.Mesh(new THREE.BoxGeometry(32, 9.2, 10.5), mainMat);
  wing.position.y = 4.6;
  wing.castShadow = true;
  wing.receiveShadow = true;
  g.add(wing);

  // Grand double-height central portico pavilion
  const center = new THREE.Mesh(new THREE.BoxGeometry(10.5, 11.4, 12.8), mainMat);
  center.position.set(0, 5.7, 0.8);
  center.castShadow = true;
  g.add(center);

  // Decorative rooftop parapet cornice + classical dome/crest
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(32.8, 0.65, 11.4), trimMat);
  cornice.position.y = 9.45;
  g.add(cornice);
  const crest = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), trimMat);
  crest.scale.set(1.2, 0.65, 1.0);
  crest.position.set(0, 12.1, 0.8);
  g.add(crest);

  // Rhythmic Corinthian-style veranda columns & lit arch windows
  for (let x = -14; x <= 14; x += 3.5) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 9.2, 8), trimMat);
    col.position.set(x, 4.6, 5.65 + (Math.abs(x) < 5 ? 1.45 : 0));
    g.add(col);
    if (x < 14) {
      const wx = x + 1.75;
      const zOff = Math.abs(wx) < 5 ? 7.15 : 5.3;
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.7, 0.16), archMat);
      w1.position.set(wx, 1.8, zOff);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.16), archMat);
      w2.position.set(wx, 6.2, zOff);
      g.add(w1, w2);
    }
  }

  // Front heritage pond (Dighi) with brick ghat edge
  const dighi = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.16, 8.5),
    new THREE.MeshStandardMaterial({ color: 0x24382c, roughness: 0.14, metalness: 0.32 })
  );
  dighi.position.set(0, 0.1, 14.5);
  g.add(dighi);

  g.scale.setScalar(scale);
  return g;
}

/**
 * 13. Bhulta Gausia Wholesale Textile Market (Bustling colorful awning stalls + multi-story hub!)
 */
export function createBhultaGausiaMarket(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const marketMat = new THREE.MeshStandardMaterial({
    map: ctx.texLib.createPlasterTexture('#cfc1a8', 941),
    roughness: 0.86,
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x234463, roughness: 0.68 });

  const block = new THREE.Mesh(new THREE.BoxGeometry(30, 12.5, 14), marketMat);
  block.position.y = 6.25;
  block.castShadow = true;
  block.receiveShadow = true;
  g.add(block);

  for (const fy of [4.2, 8.4, 12.5]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(30.6, 0.65, 14.6), accentMat);
    band.position.y = fy;
    g.add(band);
  }

  // Row of vibrant Jamdani/Saree awning market stalls along front
  const stallColors = [0xa8322c, 0xc26c22, 0x22687e, 0x2d7a6e, 0x7d2929, 0xb89a56];
  for (let i = 0; i < 6; i++) {
    const sx = -12 + i * 4.8;
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.14, 3.2),
      new THREE.MeshStandardMaterial({ color: stallColors[i], roughness: 0.78 })
    );
    awning.position.set(sx, 3.15, 8.6);
    awning.rotation.x = 0.25;
    awning.castShadow = true;
    g.add(awning);

    const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.4), ctx.concreteMat);
    counter.position.set(sx, 0.5, 8.5);
    g.add(counter);

    // Colorful fabric rolls on counter
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 1.6, 8),
      new THREE.MeshStandardMaterial({ color: stallColors[(i + 2) % stallColors.length], roughness: 0.7 })
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.set(sx, 1.24, 8.5);
    g.add(roll);
  }

  return g;
}

/**
 * 14. Zinda Park Eco-Sanctuary (Whimsical terracotta treehouse library tower + wooden gazebo + pond)
 */
export function createZindaPark(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(44, 0.18, 40), ctx.grassMat);
  floor.position.y = 0.09;
  floor.receiveShadow = true;
  g.add(floor);

  // Iconic terracotta circular eco-library tower
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 9.5, 12), ctx.brickMat);
  tower.position.set(-4, 4.75, -4);
  tower.castShadow = true;
  g.add(tower);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 3.6, 12), ctx.heritageBrickMat);
  roof.position.set(-4, 11.2, -4);
  roof.castShadow = true;
  g.add(roof);

  // Tranquil woodland pond
  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 8.5, 0.1, 20),
    new THREE.MeshStandardMaterial({ color: 0x213428, roughness: 0.14, metalness: 0.3 })
  );
  pond.position.set(10, 0.2, 6);
  g.add(pond);

  // Wooden gazebo
  const gz = new THREE.Group();
  gz.position.set(-12, 0.18, 10);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.4, 8), ctx.barkMat);
  base.position.y = 0.2;
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.2, 8), ctx.tinMat);
  gRoof.position.y = 4.1;
  gz.add(base, gRoof);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 6), ctx.barkMat);
    p.position.set(Math.cos(a) * 2.8, 1.8, Math.sin(a) * 2.8);
    gz.add(p);
  }
  g.add(gz);

  return g;
}

/**
 * 15. River Ferry Ghat / Speedboat Jetty (Bandar Ghat, Hajiganj Ghat, Baidyer Bazar & Bishnandi Ghat)
 */
export function createRiverGhat(ctx: LandmarkBuildContext, facesRight: boolean): THREE.Group {
  const g = new THREE.Group();
  const dir = facesRight ? 1 : -1;
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e28, roughness: 0.88 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb83028, roughness: 0.65 });

  // Stepped concrete embankment descending toward water
  for (let i = 0; i < 4; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.34, 14), ctx.concreteMat);
    step.position.set(dir * i * 1.6, 0.05 - i * 0.28, 0);
    step.receiveShadow = true;
    g.add(step);
  }

  // Timber pontoon jetty extending cleanly to ferry boarding zone
  const pier = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 7.6), woodMat);
  pier.position.set(dir * 6.2, -0.55, 0);
  pier.castShadow = true;
  pier.receiveShadow = true;
  g.add(pier);

  // Red/white mooring bollards
  for (const sz of [-3.3, 3.3]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.4, 8), redMat);
    bol.position.set(dir * 8.6, 0.1, sz);
    g.add(bol);
  }

  // Small ticket shed on bank
  const shed = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 4.2), new THREE.MeshStandardMaterial({ color: 0x1b665c, roughness: 0.82 }));
  shed.position.set(-dir * 2.2, 1.25, -5.8);
  shed.castShadow = true;
  g.add(shed);
  const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.16, 4.8), ctx.tinMat);
  sRoof.position.set(-dir * 2.2, 2.6, -5.8);
  g.add(sRoof);

  return g;
}

/**
 * 16. Overhead Highway Gantry Sign (Rupganj high-speed expressway!)
 */
export function createHighwayGantry(spec: SignboardSpec, width: number, ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa4ad, roughness: 0.35, metalness: 0.78 });
  for (const sx of [-width / 2, width / 2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.8, 8), steel);
    leg.position.set(sx, 3.9, 0);
    g.add(leg);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.42, 0.42), steel);
  beam.position.y = 7.4;
  g.add(beam);

  const sTex = ctx.texLib.createSignboardTexture(spec);
  const sMat = new THREE.MeshStandardMaterial({
    map: sTex,
    roughness: 0.32,
    emissive: new THREE.Color('#ffe082'),
    emissiveMap: sTex,
    emissiveIntensity: 0.52,
  });
  ctx.signMats.push(sMat);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.1, 0.22), [
    steel,
    steel,
    steel,
    steel,
    sMat,
    sMat,
  ]);
  panel.position.y = 7.4;
  g.add(panel);
  return g;
}

/**
 * 17. Araihazar Rural Village Cluster (Golden paddy fields, thatched haystacks & tin cottages!)
 */
export function createAraihazarVillage(ctx: LandmarkBuildContext): THREE.Group {
  const g = new THREE.Group();
  const paddyTex = ctx.texLib.createPaddyFieldTexture(4, 4);
  const paddy = new THREE.Mesh(
    new THREE.PlaneGeometry(68, 52),
    new THREE.MeshStandardMaterial({ map: paddyTex, roughness: 0.94 })
  );
  paddy.rotation.x = -Math.PI / 2;
  paddy.position.y = 0.05;
  paddy.receiveShadow = true;
  g.add(paddy);

  const hayMat = new THREE.MeshStandardMaterial({ color: 0xc9a84f, roughness: 0.96 });
  const mudWall = new THREE.MeshStandardMaterial({ color: 0xd9cbb4, roughness: 0.92 });

  // Charming village homestead courtyard + haystacks (Khorer Gada)
  for (const [hx, hz, ry] of [
    [-16, -10, 0.05],
    [-6, -12, -0.2],
    [14, 10, 0.15],
  ] as const) {
    const h = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.1, 4.6), mudWall);
    body.position.y = 1.55;
    body.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.3, 2.1, 4), ctx.tinMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.2, 1, 0.85);
    roof.position.y = 4.0;
    h.add(body, roof);
    h.position.set(hx, 0, hz);
    h.rotation.y = ry;
    g.add(h);
  }

  for (const [sx, sz] of [
    [-21, -5],
    [-19, -2],
    [9, 14],
    [20, 6],
  ] as const) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.85, 1.5, 10), hayMat);
    base.position.set(sx, 0.75, sz);
    base.castShadow = true;
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.1, 10), hayMat);
    top.position.set(sx, 2.55, sz);
    g.add(base, top);
  }

  return g;
}
