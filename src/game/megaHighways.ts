import * as THREE from 'three';
import type { ProceduralTextureLibrary } from './textures';
import type { BoxCollider, MinimapRect, UpazilaId, ZoneCluster } from './types';
import {
  BRAHMAPUTRA_MAX_X,
  BRAHMAPUTRA_MIN_X,
  BRAHMAPUTRA_START_Z,
  BRIDGE_KANCHAN_Z,
  BRIDGE_KANCHPUR_Z,
  BRIDGE_THIRD_SHITALAKSHYA_Z,
  BURIGANGA_COVE,
  HWY_ADAMJEE_Z,
  HWY_BANDAR_NS_X,
  HWY_BHULTA_ZINDA_X,
  HWY_BSCIC_Z,
  HWY_FATULLAH_Z,
  HWY_JALKURI_Z,
  HWY_JOLSHIRI_Z,
  HWY_LINK_ROAD_Z,
  HWY_N1_KANCHPUR_Z,
  HWY_NAWAB_SALIMULLAH_X,
  HWY_NITAIGANJ_Z,
  HWY_NORTH_EW_Z,
  HWY_OLD_DHAKA_X,
  HWY_SONARGAON_NS_X,
  MEGHNA_MIN_X,
  ROADSIDE_MARKETS,
  SHITALAKSHYA_MAX_X,
  SHITALAKSHYA_MIN_X,
  TOLL_PLAZAS,
} from './worldScale';

export interface MegaHighwayBuildContext {
  scene: THREE.Scene;
  texLib: ProceduralTextureLibrary;
  shadowTex: THREE.Texture;
  concreteMat: THREE.Material;
  ironMat: THREE.Material;
  colliders: BoxCollider[];
  minimapRoads: MinimapRect[];
  minimapParks: MinimapRect[];
  minimapBuildings: MinimapRect[];
  makeCluster: (
    id: string,
    upazila: UpazilaId,
    cx: number,
    cz: number,
    macroR: number,
    detailR: number
  ) => ZoneCluster;
}

/**
 * Checks whether a point falls inside or too close to any real river channel
 * (Shitalakshya, Old Brahmaputra, Meghna, or Buriganga Pagla Cove) so trees
 * and fields never spawn in water.
 */
function isNearWater(x: number, z: number, pad = 10): boolean {
  if (x > SHITALAKSHYA_MIN_X - pad && x < SHITALAKSHYA_MAX_X + pad) return true;
  if (x > MEGHNA_MIN_X - pad) return true;
  if (z > BRAHMAPUTRA_START_Z - pad && x > BRAHMAPUTRA_MIN_X - pad && x < BRAHMAPUTRA_MAX_X + pad) return true;
  if (
    x >= BURIGANGA_COVE.minX - pad &&
    x <= BURIGANGA_COVE.maxX + pad &&
    z >= BURIGANGA_COVE.minZ - pad &&
    z <= BURIGANGA_COVE.maxZ + pad
  ) {
    return true;
  }
  return false;
}

/**
 * Builds the authentic Google Maps Narayanganj road network (6-lane Link Road,
 * Rupganj Expressway, Dhaka–Chattogram Hwy N1, 4-lane Bangabandhu Road,
 * Old Dhaka–Narayanganj Rd, Nawab Salimullah & Shaesta Khan Rd, 300ft Kanchan Hwy,
 * 3rd Shitalakshya Bridge Rd, Langalband–Panam Rd, Tanbazar & A.C. Dhar Rd),
 * GPU-instanced Jersey center dividers, dual-arm streetlamps, 3 Toll Plazas,
 * 5 roadside markets, green directional gantries, lush paddy/mustard fields,
 * eastern freight rail spur, and 420+ instanced trees & palms.
 *
 * Strictly Free Fire mobile-optimized: MeshLambertMaterial / MeshBasicMaterial only,
 * zero real-time shadows, zero PointLights, heavy THREE.InstancedMesh batching.
 */
export function buildMegaHighwaysAndScenery(ctx: MegaHighwayBuildContext): void {
  const {
    scene,
    texLib,
    shadowTex,
    concreteMat,
    ironMat,
    colliders,
    minimapRoads,
    minimapParks,
    minimapBuildings,
    makeCluster,
  } = ctx;

  // -------------------------------------------------------------------------
  // 1. VAST GREEN PADDY FIELDS & GOLDEN MUSTARD PATCHES (Avoiding All Rivers!)
  // -------------------------------------------------------------------------
  const paddySpecs: Array<[number, number, number, number, number]> = [
    // West Bank north-west (between Old Dhaka Rd, Link Rd & Rupganj)
    [-145, -135, 165, 140, 0x5c803b],
    [-145, -420, 175, 170, 0x4f7835],
    [-150, -760, 210, 210, 0x567f39],
    [-405, -760, 145, 220, 0x527937],
    // West Bank north-east (between Link Rd & Nawab Salimullah Rd)
    [145, -240, 175, 210, 0x62873f],
    [145, -430, 165, 120, 0x547c37],
    [185, -760, 200, 195, 0x9aa434], // Subtle golden mustard patch!
    // West Bank south (around Panchabati, Jollarpar, Nitaiganj & 3rd Bridge)
    [-145, 130, 155, 120, 0x587d39],
    [-155, 490, 210, 220, 0x4d7434],
    [185, 225, 185, 170, 0x5e823d],
    [185, 515, 220, 215, 0x64883e],
    [-190, 860, 240, 180, 0x4e7535],
    [195, 860, 230, 180, 0x537a37],
    // North-East Bank above Old Brahmaputra (z < -360: Kanchpur – Madanpur – Araihazar)
    [820, -455, 390, 115, 0x5d863c],
    [760, -760, 350, 210, 0xa8ad35], // Araihazar mustard bloom!
    [640, -1080, 220, 140, 0x517a36],
    [980, -1100, 220, 140, 0x5f853d],
    // Bandar Bank (strictly x = 510..768, z >= -360)
    [655, -195, 155, 215, 0x4b7734],
    [665, 210, 145, 215, 0x527d37],
    [665, 480, 145, 155, 0x4a7533],
    [645, 860, 170, 180, 0x5e873c],
    // Sonargaon Bank (strictly x = 818..1180, z >= -360)
    [965, -195, 195, 215, 0x4f7a35],
    [965, 220, 195, 245, 0x568038],
    [965, 515, 195, 215, 0x4b7633],
    [965, 865, 215, 180, 0x5e873c],
  ];
  const paddyTex = texLib.createGrassTexture(8, 8);
  const paddyGeo = new THREE.PlaneGeometry(1, 1);
  for (const [px, pz, pw, pd, tint] of paddySpecs) {
    const mat = new THREE.MeshLambertMaterial({ map: paddyTex, color: tint });
    const mesh = new THREE.Mesh(paddyGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(pw, pd, 1);
    mesh.position.set(px, 0.012, pz);
    scene.add(mesh);
    minimapParks.push({
      x: px,
      z: pz,
      w: pw,
      d: pd,
      color: tint === 0xa8ad35 || tint === 0x9aa434 ? '#6e7b31' : '#335c34',
    });
  }

  // -------------------------------------------------------------------------
  // 2. AUTHENTIC MULTI-LANE NARAYANGANJ ROAD & HIGHWAY NETWORK
  // -------------------------------------------------------------------------
  const texCache = new Map<string, THREE.CanvasTexture>();
  const addRoad = (
    x: number,
    z: number,
    w: number,
    d: number,
    axis: 'NS' | 'EW',
    lanes: 2 | 4 | 6,
    mapColor: string,
    y = 0.032
  ) => {
    const length = axis === 'NS' ? d : w;
    const reps = Math.max(1, Math.round(length / 22));
    const key = `${axis}_${lanes}_${reps}`;
    let hTex = texCache.get(key);
    if (!hTex) {
      hTex = texLib.createHighwayTexture(1, reps, lanes);
      if (axis === 'EW') {
        hTex.rotation = Math.PI / 2;
        hTex.center.set(0.5, 0.5);
      }
      texCache.set(key, hTex);
    }
    const mat = new THREE.MeshLambertMaterial({ map: hTex });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    scene.add(mesh);
    minimapRoads.push({ x, z, w, d, color: mapColor });
  };

  // --- 6-LANE NATIONAL HIGHWAYS (Google Maps Amber-Gold) ---
  // Dhaka–Narayanganj Link Road (x = 0, z = -560 .. -18)
  addRoad(0, -289, 24, 542, 'NS', 6, '#d4a72c', 0.032);
  // Rupganj 6-Lane Expressway (x = 0, z = -1010 .. -560)
  addRoad(0, -785, 24, 450, 'NS', 6, '#d4a72c', 0.032);
  // Dhaka–Chattogram National Highway N1 (z = -560)
  // West approach (-440 .. 390) to Kanchpur Bridge
  addRoad(-25, HWY_N1_KANCHPUR_Z, 830, 24, 'EW', 6, '#d4a72c', 0.033);
  // East section (510 .. 1178) from Kanchpur Bridge past Kanchpur Stand & Madanpur to Sonargaon
  addRoad(844, HWY_N1_KANCHPUR_Z, 668, 24, 'EW', 6, '#d4a72c', 0.033);

  // --- 4-LANE REGIONAL HIGHWAYS & CITY ARTERIALS (Crisp White-Grey) ---
  // Bangabandhu Road (x = 0, z = 66 .. 715 -> 3rd Shitalakshya Bridge)
  addRoad(0, 390.5, 19, 649, 'NS', 4, '#cfd5de', 0.031);
  // Inner Chashara core streets (1:1 tight proportions around Roundabout & hawker stalls)
  addRoad(0, 28, 13, 98, 'NS', 2, '#94a3b8', 0.034);
  addRoad(-18, 0, 200, 13, 'EW', 2, '#94a3b8', 0.034);

  // Old Dhaka–Narayanganj Road (x = -284, z = -560 .. 245: Panchabati -> Fatullah -> Pagla -> N1)
  addRoad(HWY_OLD_DHAKA_X, -157.5, 16, 805, 'NS', 4, '#cfd5de', 0.031);
  // Chashara <-> Fatullah Old Rd link (z = 0, x = -284 .. -112)
  addRoad(-198, 0, 174, 15, 'EW', 4, '#cfd5de', 0.032);

  // Nawab Salimullah Road (x = 290, z = -560 .. 68: Hajiganj -> Siddhirganj -> RAB-11 -> Adamjee EPZ -> N1)
  addRoad(HWY_NAWAB_SALIMULLAH_X, -246, 16, 628, 'NS', 4, '#cfd5de', 0.031);
  // Shaesta Khan Road (z = 0, x = 75 .. 298: Chashara -> Khanpur -> Nawab Salimullah Rd)
  addRoad(186.5, 0, 223, 15, 'EW', 4, '#cfd5de', 0.032);

  // 300ft / Kanchan Bridge 4-Lane Highway (z = -938)
  addRoad(0, HWY_NORTH_EW_Z, 780, 18, 'EW', 4, '#cfd5de', 0.034); // West side (-390 .. 390)
  addRoad(844, HWY_NORTH_EW_Z, 668, 18, 'EW', 4, '#cfd5de', 0.034); // East side (510 .. 1178)

  // Bandar Riverbank 4-Lane Road (x = 534, z = -560 .. 740: Kanchpur -> Bandar -> Sonakanda -> 3rd Bridge)
  addRoad(HWY_BANDAR_NS_X, 90, 14, 1300, 'NS', 4, '#cfd5de', 0.031);

  // Sonargaon–Araihazar 4-Lane Heritage Highway (x = 1100, z = -995 .. 735)
  addRoad(HWY_SONARGAON_NS_X, -130, 14, 1730, 'NS', 4, '#cfd5de', 0.031);

  // 3rd Shitalakshya Bridge Road (z = 690)
  addRoad(195, BRIDGE_THIRD_SHITALAKSHYA_Z, 390, 16, 'EW', 4, '#cfd5de', 0.033); // West bank (0 .. 390)
  addRoad(639, BRIDGE_THIRD_SHITALAKSHYA_Z, 258, 15, 'EW', 4, '#cfd5de', 0.033); // Bandar bank (510 .. 768)
  addRoad(959, BRIDGE_THIRD_SHITALAKSHYA_Z, 282, 10, 'EW', 2, '#7d715c', 0.031); // East of Old Brahmaputra (818 .. 1100)

  // Langalband–Panam Road (z = 0, east of Shitalakshya, split at Old Brahmaputra 768..818)
  addRoad(651, 0, 234, 14, 'EW', 4, '#cfd5de', 0.032); // Bandar side (534 .. 768)
  addRoad(959, 0, 282, 14, 'EW', 4, '#cfd5de', 0.032); // Sonargaon side (818 .. 1100)

  // --- CITY STREETS, HUB SPURS & RURAL CONNECTORS ---
  // Downtown Chashara & 5 No. Ghat Port corridor
  addRoad(-51, 42, 102, 9, 'EW', 2, '#6b7280', 0.035); // Station road
  addRoad(191, 42, 382, 10, 'EW', 2, '#6b7280', 0.035); // Chashara -> 1 No. Gate -> 5 No. Ghat Port
  addRoad(193, 68, 386, 10, 'EW', 2, '#6b7280', 0.035); // Central Bus Terminal & Sadar Ferry Ghat Rd
  addRoad(-25, 59, 50, 8.6, 'EW', 2, '#6b7280', 0.036); // A.C. Dhar Rd (Swarnapatti & Kalir Bazar)
  addRoad(38, 86, 76, 9, 'EW', 2, '#6b7280', 0.036); // Tanbazar Yarn Market Road
  addRoad(42, 34, 9, 68, 'NS', 2, '#6b7280', 0.036); // 1 No. Rail Gate N-S connector
  addRoad(-74, 6, 8.5, 72, 'NS', 2, '#6b7280', 0.035); // Tolaram College lane
  addRoad(-39, 8.5, 15, 7, 'NS', 2, '#6b7280', 0.036); // Chashara Repair Garage apron

  // Riverfront & Nitaiganj loop
  addRoad(182.5, HWY_NITAIGANJ_Z, 365, 10, 'EW', 2, '#6b7280', 0.035); // Nitaiganj -> Shitalakshya Port loop
  addRoad(365, 197, 10, 310, 'NS', 2, '#6b7280', 0.035); // Shitalakshya West Ghatfront Rd

  // Bangabandhu Rd & Old Dhaka Rd connectors
  addRoad(-142, HWY_BSCIC_Z, 284, 10, 'EW', 2, '#6b7280', 0.035); // Panchabati BSCIC <-> Bangabandhu Rd
  addRoad(-347, -395, 126, 9, 'EW', 2, '#6b7280', 0.035); // Pagla -> Mary Anderson Floating Restaurant Pier
  addRoad(-285, HWY_FATULLAH_Z, 130, 10, 'EW', 2, '#6b7280', 0.035); // Fatullah Stadium <-> Model Thana
  addRoad(-265, 6, 40, 9, 'EW', 2, '#6b7280', 0.035); // Fatullah Repair Garage spur
  addRoad(-39, 334, 78, 9, 'EW', 2, '#6b7280', 0.035); // Jollarpar Lake Park spur
  addRoad(-20, 128, 40, 8, 'EW', 2, '#6b7280', 0.035); // Victoria Hospital apron
  addRoad(20, 152, 40, 8, 'EW', 2, '#6b7280', 0.035); // Nagar Bhaban apron
  addRoad(0, 252, 82, 9, 'EW', 2, '#6b7280', 0.035); // Mondolpara Fire Service <-> Sadar Thana
  addRoad(235, 80, 10, 26, 'NS', 2, '#6b7280', 0.035); // Central Bus Terminal access

  // Link Road & Rupganj spurs
  addRoad(-100, HWY_LINK_ROAD_Z, 200, 12, 'EW', 2, '#6b7280', 0.035); // DC Office, Judge Court & SP Office
  addRoad(-35, -210, 70, 9, 'EW', 2, '#6b7280', 0.035); // Zila Parishad spur
  addRoad(36, -152, 72, 10, 'EW', 2, '#6b7280', 0.035); // Osmani Municipal Stadium spur
  addRoad(28, HWY_JALKURI_Z, 56, 10, 'EW', 2, '#6b7280', 0.035); // Jalkuri BGB Camp
  addRoad(28, HWY_JOLSHIRI_Z, 56, 10, 'EW', 2, '#6b7280', 0.035); // Jolshiri Luxury Duplex
  addRoad(HWY_BHULTA_ZINDA_X, -1049, 10, 222, 'NS', 2, '#6b7280', 0.035); // Bhulta -> Zinda Park

  // Nawab Salimullah Rd spurs (Hajiganj, Bibi Mariam, Siddhirganj, RAB-11, Adamjee EPZ)
  addRoad(292.5, -135, 125, 10, 'EW', 2, '#6b7280', 0.035); // Bibi Mariam's Tomb <-> Hajiganj Fort
  addRoad(292.5, HWY_ADAMJEE_Z, 115, 10, 'EW', 2, '#6b7280', 0.035); // RAB-11 HQ <-> Adamjee EPZ
  addRoad(275, -386, 36, 9, 'EW', 2, '#6b7280', 0.035); // Siddhirganj Thana spur

  // Bandar East Bank spurs
  addRoad(547, 68, 66, 9.5, 'EW', 2, '#6b7280', 0.035); // Bandar Ferry Ghat approach
  addRoad(562, -55, 56, 9, 'EW', 2, '#6b7280', 0.035); // Kadam Rasul Dargah spur
  addRoad(561, 175, 54, 9, 'EW', 2, '#6b7280', 0.035); // Bandar Model Thana spur
  addRoad(554.5, 386, 41, 9, 'EW', 2, '#6b7280', 0.035); // Sonakanda Fort spur
  addRoad(594.5, 610, 121, 9, 'EW', 2, '#6b7280', 0.035); // Sabdi Flower Village spur
  addRoad(622, 650, 8, 80, 'NS', 2, '#7d715c', 0.034); // Sabdi -> 3rd Bridge Rd loop

  // Sonargaon & Araihazar spurs
  addRoad(838, 12, 9, 26, 'NS', 2, '#7d715c', 0.034); // Langalband Ghat access
  addRoad(1126, 264, 52, 9, 'EW', 2, '#6b7280', 0.035); // Folk Art Museum
  addRoad(1129, 518, 58, 9, 'EW', 2, '#6b7280', 0.035); // Banglar Taj Mahal
  addRoad(1139, 722, 78, 10, 'EW', 2, '#6b7280', 0.035); // Baidyer Bazar Mayadip Jetty
  addRoad(1119, -900, 8, 76, 'NS', 2, '#7d715c', 0.035); // Araihazar village brick lane

  // Visual eastern freight railway spur from 1 No. Rail Gate (+60) to 5 No. Ghat Port (+368)
  const spurLen = 308;
  const spurCx = 60 + spurLen * 0.5;
  const spurBallast = new THREE.Mesh(
    new THREE.BoxGeometry(spurLen, 0.07, 3.0),
    new THREE.MeshLambertMaterial({ color: 0x57524c })
  );
  spurBallast.position.set(spurCx, 0.035, 32.95);
  scene.add(spurBallast);
  const railMat = new THREE.MeshLambertMaterial({ color: 0x737b84 });
  for (const dz of [-0.72, 0.72]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(spurLen, 0.08, 0.1), railMat);
    r.position.set(spurCx, 0.095, 32.95 + dz);
    scene.add(r);
  }
  const sleeperCount = Math.floor(spurLen / 2.6);
  const sleeperInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.24, 0.055, 2.15),
    new THREE.MeshLambertMaterial({ color: 0x4b3828 }),
    sleeperCount
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < sleeperCount; i++) {
    dummy.position.set(61 + i * 2.6, 0.068, 32.95);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    sleeperInst.setMatrixAt(i, dummy.matrix);
  }
  sleeperInst.instanceMatrix.needsUpdate = true;
  sleeperInst.computeBoundingSphere();
  scene.add(sleeperInst);

  // -------------------------------------------------------------------------
  // 3. GPU-INSTANCED CONCRETE JERSEY CENTER DIVIDERS + DUAL-ARM STREETLAMPS
  // -------------------------------------------------------------------------
  const dividerQueue: Array<{ x: number; z: number; rotY: number }> = [];
  const lampQueue: Array<{ x: number; z: number; rotY: number }> = [];

  const pushDividerSpan = (
    fixed: number,
    from: number,
    to: number,
    axis: 'NS' | 'EW',
    gaps: number[],
    gapHalf = 22
  ) => {
    const step = 12;
    let lampIdx = 0;
    for (let v = from; v <= to; v += step) {
      if (gaps.some((g) => Math.abs(v - g) < gapHalf)) continue;
      const x = axis === 'NS' ? fixed : v;
      const z = axis === 'NS' ? v : fixed;
      const rotY = axis === 'NS' ? 0 : Math.PI / 2;
      dividerQueue.push({ x, z, rotY });
      if (lampIdx % 3 === 0) {
        lampQueue.push({ x, z, rotY });
      }
      lampIdx++;
    }
  };

  // Link Road + Rupganj 6-Lane Expressway dividers
  pushDividerSpan(
    0,
    -912,
    -48,
    'NS',
    [-152, -210, HWY_LINK_ROAD_Z, HWY_JALKURI_Z, HWY_N1_KANCHPUR_Z, HWY_JOLSHIRI_Z],
    26
  );
  // Bangabandhu Road 4-Lane South dividers (to 3rd Bridge)
  pushDividerSpan(
    0,
    98,
    662,
    'NS',
    [128, 152, 198, HWY_BSCIC_Z, 252, 334, HWY_NITAIGANJ_Z],
    22
  );
  // Dhaka–Chattogram 6-Lane Highway N1 dividers (west & east of Kanchpur Bridge)
  pushDividerSpan(HWY_N1_KANCHPUR_Z, -410, 355, 'EW', [HWY_OLD_DHAKA_X, 0, 168, HWY_NAWAB_SALIMULLAH_X, 325], 28);
  pushDividerSpan(HWY_N1_KANCHPUR_Z, 560, 1072, 'EW', [574, 755], 28);
  // 300ft / Kanchan Bridge 4-Lane Highway dividers
  pushDividerSpan(BRIDGE_KANCHAN_Z, -355, 355, 'EW', [HWY_BHULTA_ZINDA_X, 0, 182, 325], 26);
  pushDividerSpan(BRIDGE_KANCHAN_Z, 565, 1070, 'EW', [805], 26);
  // 3rd Shitalakshya Bridge approach dividers
  pushDividerSpan(BRIDGE_THIRD_SHITALAKSHYA_Z, 30, 355, 'EW', [325], 26);
  pushDividerSpan(BRIDGE_THIRD_SHITALAKSHYA_Z, 562, 740, 'EW', [622], 22);
  // Old Dhaka–Narayanganj Rd (fatullah-pagla) & Nawab Salimullah Rd light dividers
  pushDividerSpan(HWY_OLD_DHAKA_X, -525, 195, 'NS', [-395, -365, HWY_FATULLAH_Z, 0, 6, 96], 24);
  pushDividerSpan(HWY_NAWAB_SALIMULLAH_X, -525, 25, 'NS', [HWY_ADAMJEE_Z, -386, -135, 0], 24);

  if (dividerQueue.length > 0) {
    const divMat = new THREE.MeshLambertMaterial({ color: 0xb6b2a8 });
    const stripeMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });
    const divBaseInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.68, 0.62, 10.6),
      divMat,
      dividerQueue.length
    );
    const divCapInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.42, 0.14, 4.2),
      stripeMat,
      dividerQueue.length
    );
    dividerQueue.forEach((d, i) => {
      dummy.position.set(d.x, 0.31, d.z);
      dummy.rotation.set(0, d.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      divBaseInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(d.x, 0.68, d.z);
      dummy.updateMatrix();
      divCapInst.setMatrixAt(i, dummy.matrix);
    });
    divBaseInst.instanceMatrix.needsUpdate = true;
    divCapInst.instanceMatrix.needsUpdate = true;
    divBaseInst.computeBoundingSphere();
    divCapInst.computeBoundingSphere();
    scene.add(divBaseInst, divCapInst);
  }

  if (lampQueue.length > 0) {
    const shaftInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.11, 0.16, 8.6, 6),
      ironMat,
      lampQueue.length
    );
    const armInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(4.4, 0.14, 0.14),
      ironMat,
      lampQueue.length
    );
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a3 });
    const bulbInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.62, 0.14, 0.34),
      bulbMat,
      lampQueue.length * 2
    );
    const poolMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      color: 0xffd27d,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const poolInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(11, 11),
      poolMat,
      lampQueue.length
    );
    lampQueue.forEach((l, i) => {
      dummy.position.set(l.x, 4.3, l.z);
      dummy.rotation.set(0, l.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      shaftInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(l.x, 8.55, l.z);
      dummy.updateMatrix();
      armInst.setMatrixAt(i, dummy.matrix);

      const cos = Math.cos(l.rotY);
      const sin = Math.sin(l.rotY);
      for (let side = 0; side < 2; side++) {
        const off = side === 0 ? -2.05 : 2.05;
        dummy.position.set(l.x + cos * off, 8.42, l.z - sin * off);
        dummy.updateMatrix();
        bulbInst.setMatrixAt(i * 2 + side, dummy.matrix);
      }

      dummy.position.set(l.x, 0.055, l.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      poolInst.setMatrixAt(i, dummy.matrix);
    });
    shaftInst.instanceMatrix.needsUpdate = true;
    armInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    poolInst.instanceMatrix.needsUpdate = true;
    shaftInst.computeBoundingSphere();
    armInst.computeBoundingSphere();
    bulbInst.computeBoundingSphere();
    poolInst.computeBoundingSphere();
    scene.add(shaftInst, armInst, bulbInst, poolInst);
  }

  // -------------------------------------------------------------------------
  // 4. THREE DRIVE-THROUGH BANGLADESHI HIGHWAY TOLL PLAZAS
  // -------------------------------------------------------------------------
  const tollRoofMat = new THREE.MeshLambertMaterial({ color: 0x114c37 });
  const tollTrimMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
  const tollBoothMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const tollGlassMat = new THREE.MeshLambertMaterial({ color: 0x1e3a5f });
  const tollLedMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

  for (const tp of TOLL_PLAZAS) {
    const upazila: UpazilaId = tp.z < -610 ? 'rupganj' : tp.x > 600 ? 'sonargaon' : 'sadar';
    const cl = makeCluster(tp.id, upazila, tp.x, tp.z, 340, 180);
    const g = new THREE.Group();
    g.position.set(tp.x, 0, tp.z);
    if (tp.axis === 'EW') g.rotation.y = Math.PI / 2;

    const spanW = tp.lanes === 6 ? 27 : 21;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(spanW + 3, 1.4, 8.2), tollRoofMat);
    roof.position.y = 6.2;
    g.add(roof);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(spanW + 3.2, 0.34, 8.4), tollTrimMat);
    fascia.position.y = 5.45;
    g.add(fascia);

    const signTex = texLib.createSignboardTexture({
      bn: tp.bn,
      en: tp.en,
      sub: 'FAST TAG · DRIVE THROUGH',
      bg: '#0f3d2e',
      border: '#fde047',
      text: '#ffffff',
      accent: '#fde047',
    });
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    for (const sz of [-4.22, 4.22]) {
      const sb = new THREE.Mesh(new THREE.PlaneGeometry(spanW * 0.72, 1.55), signMat);
      sb.position.set(0, 6.22, sz);
      if (sz < 0) sb.rotation.y = Math.PI;
      g.add(sb);
    }

    const pillarXs = [-spanW * 0.5 - 0.6, 0, spanW * 0.5 + 0.6];
    for (const px of pillarXs) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.6, 1.6), concreteMat);
      col.position.set(px, 2.8, 0);
      g.add(col);
      const booth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 3.8), tollBoothMat);
      booth.position.set(px, 1.3, 0);
      g.add(booth);
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.95, 2.5), tollGlassMat);
      win.position.set(px, 1.75, 0);
      g.add(win);
    }
    for (const lx of [-spanW * 0.28, spanW * 0.28]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.16), tollLedMat);
      led.position.set(lx, 5.15, 4.18);
      g.add(led);
      const ledB = led.clone();
      ledB.position.z = -4.18;
      g.add(ledB);
    }

    cl.macroGroup.add(g);
    minimapBuildings.push({
      x: tp.x,
      z: tp.z,
      w: tp.axis === 'EW' ? 8 : spanW,
      d: tp.axis === 'EW' ? spanW : 8,
      color: '#15803d',
    });
  }

  // -------------------------------------------------------------------------
  // 5. OVERHEAD GREEN HIGHWAY DIRECTIONAL GANTRY SIGNS
  // -------------------------------------------------------------------------
  const gantrySpecs: Array<{
    x: number;
    z: number;
    rotY: number;
    w: number;
    bn: string;
    en: string;
    sub: string;
  }> = [
    {
      x: 0,
      z: -105,
      rotY: 0,
      w: 25,
      bn: 'ঢাকা–নারায়ণগঞ্জ লিংক রোড (৬-লেন)',
      en: 'COURT · DC OFFICE · SIGNBOARD ↑',
      sub: 'OSMANI STADIUM · JALKURI BGB',
    },
    {
      x: 0,
      z: -660,
      rotY: 0,
      w: 25,
      bn: 'রূপগঞ্জ এক্সপ্রেসওয়ে · ৩০০ ফিট',
      en: 'BHULTA ← · KANCHAN BRIDGE →',
      sub: 'ZINDA PARK · MURAPARA · ARAIHAZAR',
    },
    {
      x: 110,
      z: BRIDGE_KANCHPUR_Z,
      rotY: Math.PI / 2,
      w: 25,
      bn: 'ঢাকা–চট্টগ্রাম মহাসড়ক (N1)',
      en: 'KANCHPUR BRIDGE · SONARGAON →',
      sub: 'SHIMRAIL · MADANPUR · 6-LANE N1',
    },
    {
      x: 680,
      z: BRIDGE_KANCHPUR_Z,
      rotY: Math.PI / 2,
      w: 25,
      bn: 'মদনপুর · সোনারগাঁও · পানাম নগর',
      en: 'PANAM NAGAR · TAJ MAHAL →',
      sub: 'BANDAR ← · DHAKA–CHATTOGRAM N1',
    },
    {
      x: 0,
      z: 108,
      rotY: 0,
      w: 20,
      bn: 'বঙ্গবন্ধু সড়ক · নগর ভবন · নিতাইগঞ্জ',
      en: 'VICTORIA HOSP · 3RD BRIDGE ↓',
      sub: 'MONDOLPARA · 5 NO. GHAT PORT',
    },
    {
      x: 195,
      z: BRIDGE_THIRD_SHITALAKSHYA_Z,
      rotY: Math.PI / 2,
      w: 18,
      bn: '৩য় শীতলক্ষ্যা (নাসিম ওসমান) সেতু',
      en: 'BANDAR · SABDI · SONAKANDA →',
      sub: 'TOWARDS SONARGAON',
    },
    {
      x: HWY_NAWAB_SALIMULLAH_X,
      z: -245,
      rotY: 0,
      w: 17,
      bn: 'নবাব সলিমুল্লাহ রোড · আদমজী ইপিজেড',
      en: 'SIDDHIRGANJ · RAB-11 · N1 ↑',
      sub: 'HAJIGANJ FORT ↓',
    },
    {
      x: HWY_OLD_DHAKA_X,
      z: -190,
      rotY: 0,
      w: 17,
      bn: 'পুরাতন ঢাকা–নারায়ণগঞ্জ সড়ক',
      en: 'PAGLA · MARY ANDERSON · N1 ↑',
      sub: 'FATULLAH STADIUM ↓',
    },
    {
      x: 685,
      z: BRIDGE_KANCHAN_Z,
      rotY: Math.PI / 2,
      w: 19,
      bn: 'আড়াইহাজার · বিষনন্দী ফেরিঘাট',
      en: 'SATGRAM · BISHNANDI GHAT →',
      sub: '300FT KANCHAN HIGHWAY · MEGHNA',
    },
  ];

  for (let i = 0; i < gantrySpecs.length; i++) {
    const gs = gantrySpecs[i];
    const upazila: UpazilaId =
      gs.z < -610 ? (gs.x > 450 ? 'araihazar' : 'rupganj') : gs.x > 793 ? 'sonargaon' : gs.x > 450 ? 'bandar' : 'sadar';
    const cl = makeCluster(`gantry_${i}`, upazila, gs.x, gs.z, 320, 160);
    const gg = new THREE.Group();
    gg.position.set(gs.x, 0, gs.z);
    gg.rotation.y = gs.rotY;
    const hw = gs.w * 0.5 + 0.9;
    for (const sx of [-hw, hw]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.4, 6), ironMat);
      post.position.set(sx, 3.7, 0);
      gg.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(gs.w + 2.2, 0.38, 0.38), ironMat);
    beam.position.y = 7.0;
    gg.add(beam);
    const sTex = texLib.createSignboardTexture({
      bn: gs.bn,
      en: gs.en,
      sub: gs.sub,
      bg: '#0b4f32',
      border: '#ffffff',
      text: '#ffffff',
      accent: '#fde047',
    });
    const sMat = new THREE.MeshBasicMaterial({ map: sTex });
    const board = new THREE.Mesh(new THREE.BoxGeometry(Math.min(13, gs.w * 0.56), 1.9, 0.2), [
      ironMat,
      ironMat,
      ironMat,
      ironMat,
      sMat,
      sMat,
    ]);
    board.position.y = 6.9;
    gg.add(board);
    cl.macroGroup.add(gg);
  }

  // -------------------------------------------------------------------------
  // 6. FIVE ROADSIDE LOCAL MARKETS (HAAT / BAZAR STOPS — CHUNK STREAMED!)
  // -------------------------------------------------------------------------
  const tarpTex = texLib.createTarpaulinTexture();
  const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4c31 });
  const roofColors = [0xb91c1c, 0x1d4ed8, 0x047857, 0xd97706, 0x7c2d12];
  const wallMat = new THREE.MeshLambertMaterial({ color: 0xd4c6b0 });
  const goodsColors = [0xf59e0b, 0xef4444, 0x22c55e, 0xfacc15, 0x38bdf8];

  for (const mkt of ROADSIDE_MARKETS) {
    const cl = makeCluster(mkt.id, mkt.upazila, mkt.x, mkt.z, 260, 150);
    const mg = new THREE.Group();
    mg.position.set(mkt.x, 0, mkt.z);
    mg.rotation.y = mkt.rotY;

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.18, 12),
      new THREE.MeshLambertMaterial({ color: 0x8f8576 })
    );
    pad.position.y = 0.09;
    mg.add(pad);

    for (let s = 0; s < 5; s++) {
      const sx = -10.5 + s * 5.25;
      const stall = new THREE.Group();
      stall.position.set(sx, 0.18, -1.8);
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 3.6), wallMat);
      back.position.y = 1.4;
      stall.add(back);
      const awn = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.14, 5.2),
        new THREE.MeshLambertMaterial({ map: tarpTex, color: roofColors[s % roofColors.length] })
      );
      awn.position.set(0, 2.92, 0.9);
      awn.rotation.x = 0.16;
      stall.add(awn);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.85, 0.9), woodMat);
      counter.position.set(0, 0.42, 2.15);
      stall.add(counter);
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.42, 0.68),
        new THREE.MeshLambertMaterial({ color: goodsColors[(s + 2) % goodsColors.length] })
      );
      crate.position.set(-0.9, 1.05, 2.15);
      stall.add(crate);
      const crate2 = crate.clone();
      crate2.position.x = 0.9;
      stall.add(crate2);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 5),
        new THREE.MeshBasicMaterial({ color: 0xffdf8e })
      );
      bulb.position.set(0, 2.55, 2.2);
      stall.add(bulb);
      mg.add(stall);
    }

    for (const bx of [-6.5, 6.5]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.46, 0.62), woodMat);
      bench.position.set(bx, 0.41, 3.3);
      mg.add(bench);
    }

    const bTex = texLib.createSignboardTexture({
      bn: mkt.bn,
      en: mkt.en,
      sub: 'ROADSIDE HAAT · TEA & SNACKS',
      bg: '#7c2d12',
      border: '#fde68a',
      text: '#fffbeb',
      accent: '#fde68a',
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 1.35, 0.18),
      new THREE.MeshBasicMaterial({ map: bTex })
    );
    sign.position.set(0, 4.45, 2.1);
    mg.add(sign);
    for (const px of [-3.6, 3.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 6), ironMat);
      pole.position.set(px, 2.2, 2.1);
      mg.add(pole);
    }

    cl.macroGroup.add(mg);
    const cos = Math.abs(Math.cos(mkt.rotY));
    const hw = cos > 0.5 ? 13 : 4.2;
    const hd = cos > 0.5 ? 4.2 : 13;
    colliders.push({
      minX: mkt.x - hw,
      maxX: mkt.x + hw,
      minZ: mkt.z - hd,
      maxZ: mkt.z + hd,
      maxY: 4.5,
      kind: 'building',
    });
    minimapBuildings.push({ x: mkt.x, z: mkt.z, w: hw * 2, d: hd * 2, color: '#a16207' });
  }

  // -------------------------------------------------------------------------
  // 7. 450+ GPU-INSTANCED ROADSIDE TREES & PALMS (4 DRAW CALLS TOTAL!)
  // -------------------------------------------------------------------------
  const treeCoords: Array<{ x: number; z: number; s: number; tint: number }> = [];
  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const greens = [0x2d6629, 0x38782f, 0x245622, 0x417e34, 0x2f6c30, 0x4b8736];
  const pushAvenueTrees = (
    fixed: number,
    from: number,
    to: number,
    axis: 'NS' | 'EW',
    offset: number,
    step: number,
    skips: number[]
  ) => {
    for (let v = from; v <= to; v += step) {
      if (skips.some((sk) => Math.abs(v - sk) < 34)) continue;
      for (const side of [-1, 1]) {
        const j = (rand() - 0.5) * 4.5;
        const x = axis === 'NS' ? fixed + side * (offset + rand() * 5) : v + j;
        const z = axis === 'NS' ? v + j : fixed + side * (offset + rand() * 5);
        if (isNearWater(x, z, 12)) continue;
        treeCoords.push({
          x,
          z,
          s: 0.85 + rand() * 0.6,
          tint: greens[Math.floor(rand() * greens.length)],
        });
      }
    }
  };

  // Link Road & Rupganj 6-Lane Expressway green canopy avenue
  pushAvenueTrees(0, -900, -70, 'NS', 18.5, 40, [-152, -210, HWY_LINK_ROAD_Z, HWY_JALKURI_Z, HWY_N1_KANCHPUR_Z, HWY_JOLSHIRI_Z]);
  // Bangabandhu Road 4-Lane South avenue
  pushAvenueTrees(0, 108, 650, 'NS', 17.5, 42, [128, 152, 198, HWY_BSCIC_Z, 252, 334, HWY_NITAIGANJ_Z]);
  // Dhaka–Chattogram 6-Lane Highway N1 (west & east of Kanchpur Bridge)
  pushAvenueTrees(HWY_N1_KANCHPUR_Z, -400, 355, 'EW', 19, 42, [HWY_OLD_DHAKA_X, 0, 168, HWY_NAWAB_SALIMULLAH_X, 325]);
  pushAvenueTrees(HWY_N1_KANCHPUR_Z, 565, 1065, 'EW', 19, 42, [574, 755]);
  // 300ft / Kanchan Bridge 4-Lane Highway
  pushAvenueTrees(BRIDGE_KANCHAN_Z, -340, 355, 'EW', 16.5, 44, [HWY_BHULTA_ZINDA_X, 0, 182, 325]);
  pushAvenueTrees(BRIDGE_KANCHAN_Z, 565, 1060, 'EW', 16.5, 44, [805]);
  // Old Dhaka–Narayanganj Rd (Fatullah – Pagla)
  pushAvenueTrees(HWY_OLD_DHAKA_X, -515, 190, 'NS', 15.5, 46, [-395, -365, HWY_FATULLAH_Z, 0, 6, 96]);
  // Nawab Salimullah Rd (Hajiganj – Siddhirganj – Adamjee)
  pushAvenueTrees(HWY_NAWAB_SALIMULLAH_X, -515, 25, 'NS', 15.5, 46, [HWY_ADAMJEE_Z, -386, -135, 0]);
  // Shaesta Khan Rd & Chashara–Fatullah link
  pushAvenueTrees(0, -245, -130, 'EW', 14.5, 38, []);
  pushAvenueTrees(0, 105, 255, 'EW', 14.5, 38, []);
  // Bandar Riverbank Avenue
  pushAvenueTrees(HWY_BANDAR_NS_X, -510, 650, 'NS', 14.5, 48, [-55, 0, 68, 175, 386, 610]);
  // Langalband–Panam Rd (both sides of Old Brahmaputra)
  pushAvenueTrees(0, 570, 745, 'EW', 13.5, 42, []);
  pushAvenueTrees(0, 860, 1060, 'EW', 13.5, 42, []);
  // 3rd Shitalakshya Bridge Rd
  pushAvenueTrees(BRIDGE_THIRD_SHITALAKSHYA_Z, 42, 345, 'EW', 14.5, 44, [325]);
  pushAvenueTrees(BRIDGE_THIRD_SHITALAKSHYA_Z, 570, 1055, 'EW', 13.5, 48, [622, 793]);
  // Sonargaon Heritage Highway
  pushAvenueTrees(HWY_SONARGAON_NS_X, -860, 675, 'NS', 14.5, 50, [HWY_N1_KANCHPUR_Z, 0, 264, 518]);
  // Zinda Park forest road
  pushAvenueTrees(HWY_BHULTA_ZINDA_X, -1120, -970, 'NS', 11.5, 28, []);

  // Scatter scenic rural banyan/mango groves inside open paddy valleys
  for (const [gx, gz, gw, gd] of paddySpecs) {
    for (let k = 0; k < 4; k++) {
      const tx = gx + (rand() - 0.5) * gw * 0.82;
      const tz = gz + (rand() - 0.5) * gd * 0.82;
      if (isNearWater(tx, tz, 14)) continue;
      treeCoords.push({
        x: tx,
        z: tz,
        s: 1.05 + rand() * 0.65,
        tint: greens[Math.floor(rand() * greens.length)],
      });
    }
  }

  if (treeCoords.length > 0) {
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4e3927 });
    const crownMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      color: 0x0e140c,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.52, 4.2, 6),
      trunkMat,
      treeCoords.length
    );
    const crownLowInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(3.1, 0),
      crownMat,
      treeCoords.length
    );
    const crownTopInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(2.2, 0),
      crownMat,
      treeCoords.length
    );
    const tShadowInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      shadowMat,
      treeCoords.length
    );
    const col = new THREE.Color();
    treeCoords.forEach((tc, i) => {
      const s = tc.s;
      dummy.position.set(tc.x, 2.1 * s, tc.z);
      dummy.rotation.set(0, (i * 1.37) % (Math.PI * 2), 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tc.x, 4.9 * s, tc.z);
      dummy.scale.set(s * 1.12, s * 0.78, s * 1.08);
      dummy.updateMatrix();
      crownLowInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tc.x + 0.4 * s, 6.7 * s, tc.z - 0.3 * s);
      dummy.scale.set(s * 0.95, s * 0.72, s * 0.95);
      dummy.updateMatrix();
      crownTopInst.setMatrixAt(i, dummy.matrix);

      col.setHex(tc.tint);
      crownLowInst.setColorAt(i, col);
      col.offsetHSL(0, 0.03, 0.06);
      crownTopInst.setColorAt(i, col);

      dummy.position.set(tc.x, 0.038, tc.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(s, s, 1);
      dummy.updateMatrix();
      tShadowInst.setMatrixAt(i, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownLowInst.instanceMatrix.needsUpdate = true;
    crownTopInst.instanceMatrix.needsUpdate = true;
    tShadowInst.instanceMatrix.needsUpdate = true;
    if (crownLowInst.instanceColor) crownLowInst.instanceColor.needsUpdate = true;
    if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownLowInst.computeBoundingSphere();
    crownTopInst.computeBoundingSphere();
    tShadowInst.computeBoundingSphere();
    scene.add(trunkInst, crownLowInst, crownTopInst, tShadowInst);
  }
}
