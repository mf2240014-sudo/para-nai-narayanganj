import * as THREE from 'three';
import {
  createBanyanTree,
  createBuilding,
  createCatenaryCable,
  createCheckpointVisual,
  createCNG,
  createCountryBoat,
  createFerryBarge,
  createHighwayCar,
  createMamarTongDokan,
  createMangoTree,
  createPalmTree,
  createRickshaw,
  createSpeedboat,
  createStreetPole,
  type BuildingMaterials,
  type SharedVisualRefs,
  type TreeVisualMats,
} from './builders';
import {
  createBangladeshiRiverMaterial,
  type RiverWaterUniforms,
} from './waterShader';
import {
  createDcOffice,
  createFatullahThana,
  createJalkuriBgbCamp,
  createJudgeCourt,
  createRab11Camp,
  createRepairGarage,
  type AnimatedBeaconPair,
  type GarageVisualRefs,
} from './civicModels';
import {
  createAdamjeeEPZ,
  createAraihazarVillage,
  createBhultaGausiaMarket,
  createChasharaRoundabout,
  createFatullahStadium,
  createGlowingSignpost,
  createHighwayGantry,
  createMughalFort,
  createPanamNagar,
  createRailwayStation,
  createRiverGhat,
  createSabdiFlowerVillage,
  createShaheedMinar,
  createSheikhRussellPark,
  createShitalakshyaBridge,
  createTajMahalAndPyramid,
  createTolaramCollege,
  createZamindarPalace,
  createZindaPark,
  type LandmarkBuildContext,
} from './landmarks';
import type { ProceduralTextureLibrary } from './textures';
import type {
  BoxCollider,
  BridgeSpan,
  CheckpointData,
  FerryAgent,
  GarageDef,
  LandmarkDef,
  LegalVenueDef,
  ManagedPointLight,
  MinimapRect,
  RiverChannel,
  ShelterAwning,
  UpazilaId,
  VehicleAgent,
  WalkableSurface,
  ZoneCluster,
} from './types';

export const DISTRICT_LANDMARKS: LandmarkDef[] = [
  // 1. Narayanganj Sadar & Fatullah (Central Hub)
  {
    id: 'tong_main',
    upazila: 'sadar',
    name: 'Mamar Tong Dokan',
    bn: 'মামার টং দোকান',
    subtitle: 'Chashara Corner · Special Chaa',
    x: 16.2,
    z: 17.6,
    spawnX: 12.2,
    spawnZ: 21.6,
    spawnYaw: 2.38,
    taka: 25,
    chaa: 30,
    kind: 'chaa',
  },
  {
    id: 'chashara_mor',
    upazila: 'sadar',
    name: 'Chashara Roundabout',
    bn: 'চাষাঢ়া মোড়',
    subtitle: 'Central Victory Monument Hub',
    x: 0,
    z: 14.5,
    spawnX: -2,
    spawnZ: 22,
    spawnYaw: Math.PI,
    taka: 50,
    chaa: 15,
  },
  {
    id: 'shaheed_minar',
    upazila: 'sadar',
    name: 'Central Shaheed Minar',
    bn: 'কেন্দ্রীয় শহীদ মিনার',
    subtitle: 'Chashara Language Monument',
    x: -29,
    z: -19,
    spawnX: -29,
    spawnZ: -12,
    spawnYaw: Math.PI,
    taka: 75,
    chaa: 25,
  },
  {
    id: 'tolaram_college',
    upazila: 'sadar',
    name: 'Govt. Tolaram College',
    bn: 'সরকারি তোলারাম কলেজ',
    subtitle: 'Historic Campus & Flag Square',
    x: -74,
    z: -12,
    spawnX: -74,
    spawnZ: -5,
    spawnYaw: Math.PI,
    taka: 60,
    chaa: 20,
  },
  {
    id: 'chashara_station',
    upazila: 'sadar',
    name: 'Chashara Railway Station',
    bn: 'চাষাঢ়া রেলস্টেশন',
    subtitle: 'Classic Platform & Express Train',
    x: -64,
    z: 42,
    spawnX: -54,
    spawnZ: 46,
    spawnYaw: -Math.PI * 0.72,
    taka: 75,
    chaa: 20,
  },
  {
    id: 'russell_park',
    upazila: 'sadar',
    name: 'Sheikh Russell Park',
    bn: 'শেখ রাসেল পার্ক',
    subtitle: 'Lakeside Park & Red Footbridge',
    x: 40,
    z: -21,
    spawnX: 40,
    spawnZ: -12,
    spawnYaw: Math.PI,
    taka: 60,
    chaa: 20,
  },
  {
    id: 'hajiganj_fort',
    upazila: 'sadar',
    name: 'Hajiganj Fort',
    bn: 'হাজীগঞ্জ দুর্গ',
    subtitle: '17th-Century Mughal River Fort',
    x: 50,
    z: 44,
    spawnX: 50,
    spawnZ: 36,
    spawnYaw: 0,
    taka: 100,
    chaa: 30,
  },
  {
    id: 'fatullah_stadium',
    upazila: 'sadar',
    name: 'Fatullah Stadium',
    bn: 'ফতুল্লা স্টেডিয়াম',
    subtitle: 'Khan Shaheb Osman Ali Cricket Ground',
    x: -22,
    z: 128,
    spawnX: -12,
    spawnZ: 128,
    spawnYaw: -Math.PI / 2,
    taka: 100,
    chaa: 30,
  },
  {
    id: 'adamjee_epz',
    upazila: 'sadar',
    name: 'Adamjee EPZ',
    bn: 'আদমজী ইপিজেড',
    subtitle: 'Industrial Export Processing Zone',
    x: 24,
    z: 178,
    spawnX: 12,
    spawnZ: 176,
    spawnYaw: Math.PI / 2,
    taka: 80,
    chaa: 20,
  },
  // Administrative, Judicial & Security Landmarks + Repair Garages
  {
    id: 'dc_office',
    upazila: 'sadar',
    name: 'Zila Parishad & DC Office',
    bn: 'জেলা পরিষদ ও ডিসি অফিস',
    subtitle: 'Link Road · District Administration HQ',
    x: -40,
    z: -74,
    spawnX: -40,
    spawnZ: -69,
    spawnYaw: Math.PI,
    taka: 90,
    chaa: 20,
    kind: 'civic',
  },
  {
    id: 'judge_court',
    upazila: 'sadar',
    name: 'Narayanganj Judge Court',
    bn: 'নারায়ণগঞ্জ জজ কোর্ট',
    subtitle: 'Link Road · Lawyers & Case Bail Desk',
    x: -82,
    z: -74,
    spawnX: -82,
    spawnZ: -69,
    spawnYaw: Math.PI,
    taka: 100,
    chaa: 20,
    kind: 'civic',
  },
  {
    id: 'fatullah_thana',
    upazila: 'sadar',
    name: 'Fatullah Model Thana',
    bn: 'ফতুল্লা মডেল থানা',
    subtitle: 'Police Station · Patrol HQ & Bail Desk',
    x: 22,
    z: 126,
    spawnX: 12,
    spawnZ: 126,
    spawnYaw: Math.PI / 2,
    taka: 85,
    chaa: 20,
    kind: 'civic',
  },
  {
    id: 'jalkuri_bgb',
    upazila: 'rupganj',
    name: 'Jalkuri BGB Camp',
    bn: 'জালকুড়ি বিজিবি ক্যাম্প',
    subtitle: 'Highway Checkpoint · Border Guard HQ',
    x: 22,
    z: -114,
    spawnX: 12,
    spawnZ: -114,
    spawnYaw: Math.PI / 2,
    taka: 110,
    chaa: 25,
    kind: 'civic',
  },
  {
    id: 'rab11_camp',
    upazila: 'sadar',
    name: 'RAB-11 Battalion Camp',
    bn: 'র‍্যাব-১১ ব্যাটালিয়ন ক্যাম্প',
    subtitle: 'Siddhirganj / Adamjee Tactical HQ',
    x: -16,
    z: 186,
    spawnX: -9,
    spawnZ: 186,
    spawnYaw: -Math.PI / 2,
    taka: 110,
    chaa: 25,
    kind: 'civic',
  },
  {
    id: 'garage_chashara_lm',
    upazila: 'sadar',
    name: 'Chashara Repair & Paint',
    bn: 'চাষাঢ়া রিপেয়ার ও পেইন্ট গ্যারেজ',
    subtitle: 'Auto Repair · Respray · Lose Stars',
    x: -39,
    z: 7.5,
    spawnX: -39,
    spawnZ: 3.5,
    spawnYaw: 0,
    taka: 40,
    chaa: 10,
    kind: 'garage',
  },
  {
    id: 'garage_fatullah_lm',
    upazila: 'sadar',
    name: 'Fatullah Repair & Paint',
    bn: 'ফতুল্লা রিপেয়ার ও পেইন্ট গ্যারেজ',
    subtitle: 'Auto Repair · Respray · Lose Stars',
    x: 19,
    z: 154,
    spawnX: 11,
    spawnZ: 154,
    spawnYaw: Math.PI / 2,
    taka: 40,
    chaa: 10,
    kind: 'garage',
  },

  // 2. Bandar Zone (Across Shitalakshya River)
  {
    id: 'shitalakshya_bridge',
    upazila: 'bandar',
    name: 'Shitalakshya Bridge',
    bn: 'শীতলক্ষ্যা সেতু',
    subtitle: 'Arched River Crossing Highway',
    x: 103,
    z: 0,
    spawnX: 66,
    spawnZ: 0,
    spawnYaw: Math.PI / 2,
    taka: 75,
    chaa: 20,
  },
  {
    id: 'bandar_ghat',
    upazila: 'bandar',
    name: 'Bandar Ghat & Ferry',
    bn: 'বন্দর ঘাট ও ফেরি',
    subtitle: 'Shitalakshya Ferry Terminal',
    x: 138,
    z: 68,
    spawnX: 144,
    spawnZ: 68,
    spawnYaw: -Math.PI / 2,
    taka: 70,
    chaa: 25,
  },
  {
    id: 'sonakanda_fort',
    upazila: 'bandar',
    name: 'Sonakanda Fort',
    bn: 'সোনাকান্দা দুর্গ',
    subtitle: 'Mughal Fort & Cannon Bastion',
    x: 158,
    z: 108,
    spawnX: 158,
    spawnZ: 98,
    spawnYaw: 0,
    taka: 100,
    chaa: 30,
  },
  {
    id: 'sabdi_flowers',
    upazila: 'bandar',
    name: 'Sabdi Flower Village',
    bn: 'সাবদী ফুলের গ্রাম',
    subtitle: 'Marigold, Rose & Jasmine Fields',
    x: 158,
    z: 184,
    spawnX: 158,
    spawnZ: 173,
    spawnYaw: 0,
    taka: 100,
    chaa: 35,
  },

  // 3. Sonargaon Zone (East Highway)
  {
    id: 'panam_nagar',
    upazila: 'sonargaon',
    name: 'Panam Nagar',
    bn: 'পানাম নগর',
    subtitle: 'Historic Lost Merchant City',
    x: 230,
    z: -24,
    spawnX: 196,
    spawnZ: -24,
    spawnYaw: Math.PI / 2,
    taka: 120,
    chaa: 35,
  },
  {
    id: 'folk_art_museum',
    upazila: 'sonargaon',
    name: 'Folk Art Museum',
    bn: 'লোক ও কারুশিল্প জাদুঘর',
    subtitle: 'Sonargaon Boro Sardar Bari',
    x: 222,
    z: 74,
    spawnX: 222,
    spawnZ: 84,
    spawnYaw: Math.PI,
    taka: 100,
    chaa: 30,
  },
  {
    id: 'banglar_taj_mahal',
    upazila: 'sonargaon',
    name: 'Banglar Taj Mahal & Pyramid',
    bn: 'বাংলার তাজমহল ও পিরামিড',
    subtitle: 'Marble Replica & Golden Pyramid',
    x: 252,
    z: 130,
    spawnX: 252,
    spawnZ: 141,
    spawnYaw: Math.PI,
    taka: 150,
    chaa: 40,
  },
  {
    id: 'mayadip_island',
    upazila: 'sonargaon',
    name: 'Mayadip Island',
    bn: 'মায়াদ্বীপ',
    subtitle: 'Meghna River Speedboat Island',
    x: 342,
    z: 162,
    spawnX: 326,
    spawnZ: 162,
    spawnYaw: Math.PI / 2,
    taka: 200,
    chaa: 50,
  },

  // 4. Rupganj Zone (North Highway)
  {
    id: 'rupganj_highway',
    upazila: 'rupganj',
    name: 'Rupganj Expressway',
    bn: 'রূপগঞ্জ এক্সপ্রেসওয়ে',
    subtitle: '4-Lane High-Speed Highway',
    x: 0,
    z: -128,
    spawnX: 0,
    spawnZ: -102,
    spawnYaw: Math.PI,
    taka: 60,
    chaa: 15,
  },
  {
    id: 'bhulta_gausia',
    upazila: 'rupganj',
    name: 'Bhulta Gausia Market',
    bn: 'ভুলতা গাউছিয়া মার্কেট',
    subtitle: 'Famous Textile & Jamdani Hub',
    x: -46,
    z: -164,
    spawnX: -46,
    spawnZ: -152,
    spawnYaw: Math.PI,
    taka: 85,
    chaa: 25,
  },
  {
    id: 'murapara_bari',
    upazila: 'rupganj',
    name: 'Murapara Zamindar Bari',
    bn: 'মুড়াপাড়া জমিদার বাড়ি',
    subtitle: 'Grand Colonial Palace & Dighi',
    x: 42,
    z: -176,
    spawnX: 42,
    spawnZ: -165,
    spawnYaw: Math.PI,
    taka: 110,
    chaa: 30,
  },
  {
    id: 'zinda_park',
    upazila: 'rupganj',
    name: 'Zinda Park',
    bn: 'জিন্দা পার্ক',
    subtitle: 'Eco-Sanctuary & Treehouse Library',
    x: -44,
    z: -242,
    spawnX: -44,
    spawnZ: -230,
    spawnYaw: Math.PI,
    taka: 100,
    chaa: 35,
  },

  // 5. Araihazar Zone (North-East Rural & Ferry)
  {
    id: 'satgram_bari',
    upazila: 'araihazar',
    name: 'Satgram Zamindar Bari',
    bn: 'সাতগ্রাম জমিদার বাড়ি',
    subtitle: 'Heritage Rural Zamindar Manor',
    x: 196,
    z: -202,
    spawnX: 196,
    spawnZ: -190,
    spawnYaw: Math.PI,
    taka: 110,
    chaa: 30,
  },
  {
    id: 'araihazar_village',
    upazila: 'araihazar',
    name: 'Araihazar Green Fields',
    bn: 'আড়াইহাজার গ্রামীণ জনপদ',
    subtitle: 'Paddy Fields & Village Roads',
    x: 224,
    z: -136,
    spawnX: 205,
    spawnZ: -136,
    spawnYaw: Math.PI / 2,
    taka: 80,
    chaa: 25,
  },
  {
    id: 'bishnandi_ghat',
    upazila: 'araihazar',
    name: 'Bishnandi Ferry Ghat',
    bn: 'বিশনন্দী ফেরি ঘাট',
    subtitle: 'Meghna River Rural Ferry Terminal',
    x: 274,
    z: -178,
    spawnX: 266,
    spawnZ: -178,
    spawnYaw: Math.PI / 2,
    taka: 100,
    chaa: 35,
  },
];

export interface WorldBuildResult {
  colliders: BoxCollider[];
  walkables: WalkableSurface[];
  bridges: BridgeSpan[];
  rivers: RiverChannel[];
  clusters: ZoneCluster[];
  managedLights: ManagedPointLight[];
  minimapBuildings: MinimapRect[];
  minimapRoads: MinimapRect[];
  minimapParks: MinimapRect[];
  tongPosition: THREE.Vector3;
  checkpoints: CheckpointData[];
  vehicles: VehicleAgent[];
  ferries: FerryAgent[];
  waterTextures: THREE.Texture[];
  riverUniforms: RiverWaterUniforms[];
  animatedFlags: THREE.Mesh[];
  bobbingBoats: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  emissiveAccentMats: THREE.MeshStandardMaterial[];
  floodlightSprites: THREE.Sprite[];
  refs: SharedVisualRefs;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  islandCenter: { x: number; z: number; radius: number };
  speedboatJettyWest: { x: number; z: number };
  speedboatJettyEast: { x: number; z: number };
  shitalakshyaGhatWest: { x: number; z: number };
  shitalakshyaGhatEast: { x: number; z: number };
  bishnandiGhat: { x: number; z: number };
  garages: GarageDef[];
  garageVisuals: GarageVisualRefs[];
  legalVenues: LegalVenueDef[];
  shelterAwnings: ShelterAwning[];
  sirenBeacons: AnimatedBeaconPair[];
}

export function getUpazilaAt(x: number, z: number): UpazilaId {
  if (x < 103) {
    return z < -82 ? 'rupganj' : 'sadar';
  }
  if (z < -72) {
    return 'araihazar';
  }
  if (x < 186 && z > 22) {
    return 'bandar';
  }
  return 'sonargaon';
}

export function getBridgeElevation(bridges: BridgeSpan[], x: number, z: number): number | null {
  for (const b of bridges) {
    if (Math.abs(z - b.zCenter) <= b.halfWidth && x >= b.xStart && x <= b.xEnd) {
      const distFromStart = x - b.xStart;
      const distFromEnd = b.xEnd - x;
      if (distFromStart < b.rampLen) {
        return (distFromStart / b.rampLen) * b.deckY + 0.04;
      }
      if (distFromEnd < b.rampLen) {
        return (distFromEnd / b.rampLen) * b.deckY + 0.04;
      }
      return b.deckY + 0.04;
    }
  }
  return null;
}

export function buildNarayanganjDistrict(
  scene: THREE.Scene,
  texLib: ProceduralTextureLibrary,
  shadowTex: THREE.Texture
): WorldBuildResult {
  const colliders: BoxCollider[] = [];
  const walkables: WalkableSurface[] = [];
  const bridges: BridgeSpan[] = [];
  const rivers: RiverChannel[] = [];
  const clusters: ZoneCluster[] = [];
  const managedLights: ManagedPointLight[] = [];
  const minimapBuildings: MinimapRect[] = [];
  const minimapRoads: MinimapRect[] = [];
  const minimapParks: MinimapRect[] = [];
  const checkpoints: CheckpointData[] = [];
  const vehicles: VehicleAgent[] = [];
  const ferries: FerryAgent[] = [];
  const waterTextures: THREE.Texture[] = [];
  const riverUniforms: RiverWaterUniforms[] = [];
  const animatedFlags: THREE.Mesh[] = [];
  const bobbingBoats: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  const emissiveAccentMats: THREE.MeshStandardMaterial[] = [];
  const floodlightSprites: THREE.Sprite[] = [];
  const garages: GarageDef[] = [];
  const garageVisuals: GarageVisualRefs[] = [];
  const legalVenues: LegalVenueDef[] = [];
  const shelterAwnings: ShelterAwning[] = [];
  const sirenBeacons: AnimatedBeaconPair[] = [];

  const bounds = { minX: -145, maxX: 378, minZ: -315, maxZ: 245 };
  const islandCenter = { x: 342, z: 162, radius: 31 };

  // Shared PBR material palette with linear bump maps (keeps GPU draw-state switches lean across mobile & PC!)
  const brickBumpTex = texLib.createBrickBumpTexture(2, 2);
  const heritageBrickBumpTex = texLib.createBrickBumpTexture(3, 2);
  const concreteBumpTex = texLib.createConcreteBumpTexture(2, 2);

  const brickMats = ['#9c4733', '#823828', '#ab563b'].map(
    (hex, i) =>
      new THREE.MeshStandardMaterial({
        map: texLib.createBrickTexture(hex, 410 + i * 31, 2, 2),
        bumpMap: brickBumpTex,
        bumpScale: 0.045,
        roughness: 0.91,
        metalness: 0.02,
      })
  );
  const heritageBrickMat = new THREE.MeshStandardMaterial({
    map: texLib.createBrickTexture('#803a28', 777, 3, 2),
    bumpMap: heritageBrickBumpTex,
    bumpScale: 0.05,
    roughness: 0.93,
    metalness: 0.02,
  });
  const plasterMats = ['#d4c6ae', '#d4b483', '#a8bfb1', '#c79b89', '#a6b6c4', '#dad0bc'].map(
    (hex, i) =>
      new THREE.MeshStandardMaterial({
        map: texLib.createPlasterTexture(hex, 510 + i * 29),
        bumpMap: concreteBumpTex,
        bumpScale: 0.018,
        roughness: 0.88,
        metalness: 0.02,
      })
  );
  const windowMats = [0, 1, 2].map((i) => {
    const wTex = texLib.createWindowTexture(800 + i * 47);
    return new THREE.MeshStandardMaterial({
      map: wTex.map,
      emissive: new THREE.Color(0xffc36d),
      emissiveMap: wTex.emissiveMap,
      emissiveIntensity: 0.08,
      roughness: 0.24,
      metalness: 0.34,
    });
  });
  const darkWinTex = texLib.createWindowTexture(999);
  const darkWindowMat = new THREE.MeshStandardMaterial({
    map: darkWinTex.map,
    roughness: 0.24,
    metalness: 0.36,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    map: texLib.createConcreteTexture(2, 2, 533),
    bumpMap: concreteBumpTex,
    bumpScale: 0.026,
    color: 0xc2bbb0,
    roughness: 0.9,
    metalness: 0.03,
  });
  const poleConcreteMat = new THREE.MeshStandardMaterial({
    map: texLib.createConcreteTexture(1, 3, 619),
    bumpMap: texLib.createConcreteBumpTexture(1, 3),
    bumpScale: 0.028,
    color: 0xbcb5aa,
    roughness: 0.91,
    metalness: 0.03,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0x111316,
    roughness: 0.72,
    metalness: 0.1,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.54, metalness: 0.68 });
  const tankBlackMat = new THREE.MeshStandardMaterial({ color: 0x181b1f, roughness: 0.44, metalness: 0.14 });
  const tankBlueMat = new THREE.MeshStandardMaterial({ color: 0x205278, roughness: 0.46, metalness: 0.12 });
  const shutterMats = ['#234e6b', '#225c47', '#6c2c2c', '#454d58'].map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        map: texLib.createShutterTexture(hex),
        roughness: 0.62,
        metalness: 0.44,
      })
  );
  const barkMat = new THREE.MeshStandardMaterial({
    map: texLib.createBarkTexture(),
    bumpMap: texLib.createBarkBumpTexture(),
    bumpScale: 0.048,
    roughness: 0.94,
  });
  const mangoLeafTex = texLib.createLeafCanopyTexture('mango');
  const banyanLeafTex = texLib.createLeafCanopyTexture('banyan');
  const flameLeafTex = texLib.createLeafCanopyTexture('krishnachura');
  const treeMats: TreeVisualMats = {
    mangoMats: [0xd9e0cf, 0xffffff, 0xbcc7b2].map(
      (tint) =>
        new THREE.MeshStandardMaterial({
          map: mangoLeafTex,
          color: tint,
          roughness: 0.88,
          metalness: 0.01,
        })
    ),
    banyanMats: [0xcfd8c4, 0xf2f4ec, 0xb2bfa6].map(
      (tint) =>
        new THREE.MeshStandardMaterial({
          map: banyanLeafTex,
          color: tint,
          roughness: 0.9,
          metalness: 0.01,
        })
    ),
    flameMats: [0xfff0e0, 0xf2d9c6, 0xd8cbb8].map(
      (tint) =>
        new THREE.MeshStandardMaterial({
          map: flameLeafTex,
          color: tint,
          roughness: 0.86,
          metalness: 0.01,
        })
    ),
    palmBarkMat: new THREE.MeshStandardMaterial({
      map: texLib.createPalmBarkTexture(),
      bumpMap: texLib.createBarkBumpTexture(),
      bumpScale: 0.04,
      roughness: 0.94,
    }),
    palmFrondMat: new THREE.MeshStandardMaterial({
      map: texLib.createPalmFrondTexture(),
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.02,
    }),
  };
  const marbleMat = new THREE.MeshStandardMaterial({
    map: texLib.createMarbleTexture(2, 2),
    roughness: 0.34,
    metalness: 0.07,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: texLib.createSandstoneTexture(4, 4),
    bumpMap: concreteBumpTex,
    bumpScale: 0.022,
    roughness: 0.89,
    metalness: 0.02,
  });
  const tinMat = new THREE.MeshStandardMaterial({
    map: texLib.createCorrugatedTinTexture(),
    bumpMap: texLib.createTinBumpTexture(),
    bumpScale: 0.042,
    roughness: 0.58,
    metalness: 0.48,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    map: texLib.createGrassTexture(8, 8),
    color: 0xc8cbb6,
    roughness: 0.96,
  });
  const lampGlowTex = texLib.createSoftGlowTexture('#ffba52');
  const bdFlagTex = texLib.createBdFlagTexture();

  const bMats: BuildingMaterials = {
    brickMats,
    plasterMats,
    windowMats,
    darkWindowMat,
    concreteMat,
    ironMat,
    tankBlackMat,
    tankBlueMat,
    shutterMats,
  };

  // Helper to create a distance-culled ZoneCluster
  const makeCluster = (
    id: string,
    upazila: UpazilaId,
    cx: number,
    cz: number,
    macroRadius = 390,
    detailRadius = 235,
    alwaysVisible = false
  ): ZoneCluster => {
    const macroGroup = new THREE.Group();
    const detailGroup = new THREE.Group();
    scene.add(macroGroup, detailGroup);
    const cluster: ZoneCluster = {
      id,
      upazila,
      centerX: cx,
      centerZ: cz,
      macroGroup,
      detailGroup,
      macroRadius,
      detailRadius,
      alwaysVisible,
    };
    clusters.push(cluster);
    return cluster;
  };

  // =========================================================================
  // 1. BASE LANDMASSES & SHIMMERING RIVERS (Shitalakshya + Meghna!)
  // =========================================================================
  const westLandMat = new THREE.MeshStandardMaterial({
    map: texLib.createGrassTexture(26, 48),
    color: 0x9c9e86,
    roughness: 0.97,
  });
  const eastLandMat = new THREE.MeshStandardMaterial({
    map: texLib.createGrassTexture(24, 48),
    color: 0x8ea27a,
    roughness: 0.97,
  });

  // West Bank (Sadar, Fatullah & Rupganj: x = -280 .. 78)
  const westBank = new THREE.Mesh(new THREE.BoxGeometry(358, 2.2, 860), westLandMat);
  westBank.position.set(-101, -1.1, -30);
  westBank.receiveShadow = true;
  scene.add(westBank);

  // East Bank (Bandar, Sonargaon & Araihazar: x = 128 .. 285)
  const eastBank = new THREE.Mesh(new THREE.BoxGeometry(157, 2.2, 860), eastLandMat);
  eastBank.position.set(206.5, -1.1, -30);
  eastBank.receiveShadow = true;
  scene.add(eastBank);

  // Far horizon shoreline beyond Meghna River so there's never an abrupt void
  const farEastBank = new THREE.Mesh(new THREE.BoxGeometry(220, 2.0, 920), eastLandMat);
  farEastBank.position.set(530, -1.0, -30);
  scene.add(farEastBank);

  // Riverbank riprap concrete embankment walls with algae belt & dark tidal waterline
  const bankMat = new THREE.MeshStandardMaterial({
    map: texLib.createEmbankmentTexture(72, 1),
    bumpMap: concreteBumpTex,
    bumpScale: 0.04,
    roughness: 0.94,
  });
  for (const bx of [78, 128, 285]) {
    const emb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 860), bankMat);
    emb.position.set(bx, -1.02, -30);
    emb.receiveShadow = true;
    scene.add(emb);
  }

  // Authentic alluvial Shitalakshya River (x: 78..128) & Meghna River (x: 285..428) GLSL water shader
  const initFogColor = new THREE.Color('#cc8b5e');
  const addRiver = (id: string, minX: number, maxX: number, waterY: number) => {
    const w = maxX - minX;
    const { material, uniforms } = createBangladeshiRiverMaterial(minX, maxX, initFogColor, 0.0035);
    riverUniforms.push(uniforms);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w + 6, 920, 10, 48), material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set((minX + maxX) / 2, waterY, -30);
    scene.add(plane);
    rivers.push({ id, minX, maxX, minZ: -460, maxZ: 430, waterY });
  };
  addRiver('shitalakshya', 78, 128, -1.15);
  addRiver('meghna', 285, 428, -1.15);

  // Mayadip Island in the Meghna River!
  const beachMat = new THREE.MeshStandardMaterial({ color: 0xbba67c, roughness: 0.95 });
  const mayadipBeach = new THREE.Mesh(new THREE.CylinderGeometry(31, 35, 1.5, 28), beachMat);
  mayadipBeach.position.set(islandCenter.x, -0.58, islandCenter.z);
  mayadipBeach.receiveShadow = true;
  scene.add(mayadipBeach);

  const mayadipTurf = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 0.35, 24), grassMat);
  mayadipTurf.position.set(islandCenter.x, 0.16, islandCenter.z);
  mayadipTurf.receiveShadow = true;
  scene.add(mayadipTurf);
  minimapParks.push({ x: islandCenter.x, z: islandCenter.z, w: 50, d: 50, color: '#458046' });

  // =========================================================================
  // 2. CONNECTED HIGHWAY & ROAD NETWORK ACROSS ALL 5 UPAZILAS
  // =========================================================================
  const roadBumpNS = texLib.createAsphaltBumpTexture(2, 14);
  const roadBumpEW = texLib.createAsphaltBumpTexture(14, 2);
  const addHighway = (
    x: number,
    z: number,
    w: number,
    d: number,
    axis: 'NS' | 'EW',
    lanes: 2 | 4 = 2,
    color = '#3b3e45'
  ) => {
    const length = axis === 'NS' ? d : w;
    const hTex = texLib.createHighwayTexture(1, Math.max(1, Math.round(length / 18)), lanes);
    if (axis === 'EW') {
      hTex.rotation = Math.PI / 2;
      hTex.center.set(0.5, 0.5);
    }
    const mat = new THREE.MeshStandardMaterial({
      map: hTex,
      bumpMap: axis === 'NS' ? roadBumpNS : roadBumpEW,
      bumpScale: 0.028,
      roughness: 0.91,
      metalness: 0.03,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.03, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    minimapRoads.push({ x, z, w, d, color });
  };

  // N-S Main Spine: Adamjee EPZ (+215) -> Fatullah -> Chashara (0) -> Rupganj 4-Lane Expressway (-300)
  addHighway(0, 112, 13, 224, 'NS', 2); // Sadar South -> Fatullah -> Adamjee
  addHighway(0, -155, 20, 310, 'NS', 4, '#474c57'); // Wide 4-lane Rupganj Expressway!

  // E-W Main Spine: Tolaram (-105) -> Chashara (0) -> Shitalakshya Bridge (78..128) -> Sonargaon (284)
  addHighway(-14, 0, 184, 13, 'EW', 2); // West side to bridge approach
  addHighway(206, 0, 156, 13, 'EW', 2); // East side through Sonargaon

  // Sadar Local Loops & Connector Spurs
  addHighway(-48, 42, 96, 9, 'EW', 2); // To Chashara Railway Station
  addHighway(39, 68, 78, 9, 'EW', 2); // To Hajiganj Fort & Ferry Ghat
  addHighway(-28, 128, 46, 9, 'EW', 2); // To Fatullah Stadium Gate
  addHighway(14, 126, 28, 9, 'EW', 2); // To Fatullah Model Thana (Police Station)
  addHighway(12, 154, 24, 9, 'EW', 2); // To Fatullah Repair & Paint Garage
  addHighway(26, 186, 52, 9, 'EW', 2); // To Adamjee EPZ
  addHighway(-15, 186, 30, 10, 'EW', 2); // To RAB-11 Battalion Camp (Siddhirganj)
  addHighway(-49, -70, 98, 10, 'EW', 2, '#424752'); // Link Road -> DC Office & Judge Court!
  addHighway(19, -114, 26, 10, 'EW', 2); // Highway spur -> Jalkuri BGB Camp!
  addHighway(-39, 8.5, 15, 7, 'NS', 2); // Chashara Repair & Paint Garage apron

  // Bandar Riverbank Road (z: 0 -> +210 along x = 152) + Bandar Ghat spur
  addHighway(152, 108, 10, 218, 'NS', 2);
  addHighway(142, 68, 28, 9, 'EW', 2); // Bandar Ferry Ghat road

  // Sonargaon Heritage Connector (x = 205, z = -182 -> +166) + Baidyer Bazar Jetty road
  addHighway(205, -8, 10, 354, 'NS', 2);
  addHighway(245, 162, 82, 9, 'EW', 2); // To Mayadip Speedboat Jetty!
  addHighway(230, 84, 52, 8, 'EW', 2); // Folk Art Museum approach

  // Rupganj Lateral Roads (Bhulta Gausia & Murapara & Zinda Park) + North Bridge approach
  addHighway(-4, -178, 164, 12, 'EW', 2); // Connects Bhulta (-80) -> Highway (0) -> Murapara -> North Bridge (78)
  addHighway(-44, -214, 9, 76, 'NS', 2); // Up to Zinda Park

  // Araihazar Rural Highway & Bishnandi Ferry Road (x: 128..284 at z = -178)
  addHighway(206, -178, 156, 10, 'EW', 2);
  addHighway(224, -142, 8, 72, 'NS', 2, '#695b49'); // Rustic village brick lane!

  // Chashara Roundabout Asphalt Plaza
  const plazaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(19, 19, 0.05, 32),
    new THREE.MeshStandardMaterial({
      map: texLib.createAsphaltTexture(3, 3),
      bumpMap: texLib.createAsphaltBumpTexture(3, 3),
      bumpScale: 0.028,
      roughness: 0.91,
    })
  );
  plazaDisc.position.set(0, 0.015, 0);
  plazaDisc.receiveShadow = true;
  scene.add(plazaDisc);

  // Chashara Footpath Corner for Mamar Tong Dokan with weathered yellow/black kerb trim
  const tongSlab = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.16, 26),
    new THREE.MeshStandardMaterial({
      map: texLib.createFootpathTexture(6, 6),
      bumpMap: texLib.createFootpathBumpTexture(6, 6),
      bumpScale: 0.024,
      roughness: 0.91,
    })
  );
  tongSlab.position.set(22, 0.08, 22);
  tongSlab.receiveShadow = true;
  scene.add(tongSlab);
  const kerbMat = new THREE.MeshStandardMaterial({
    map: texLib.createKerbTexture(14),
    roughness: 0.88,
  });
  const kerbN = new THREE.Mesh(new THREE.BoxGeometry(26.15, 0.18, 0.24), kerbMat);
  kerbN.position.set(22, 0.09, 9.02);
  kerbN.receiveShadow = true;
  const kerbW = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 26.15), kerbMat);
  kerbW.position.set(9.02, 0.09, 22);
  kerbW.receiveShadow = true;
  scene.add(kerbN, kerbW);
  walkables.push({ minX: 9, maxX: 35, minZ: 9, maxZ: 35, height: 0.16, material: 'concrete' });

  // =========================================================================
  // 3. SHARED REFS & MAMAR TONG DOKAN (Hero starting landmark beside Chashara!)
  // =========================================================================
  const tong = createMamarTongDokan(texLib, shadowTex);
  const tongX = 19.2;
  const tongZ = 16.0;
  tong.group.position.set(tongX, 0.16, tongZ);
  tong.group.rotation.y = -0.92;
  scene.add(tong.group);
  tong.group.updateMatrixWorld(true);
  const steamOrigin = tong.localSteamPos.clone().applyMatrix4(tong.group.matrixWorld);

  colliders.push({
    minX: tongX - 2.1,
    maxX: tongX + 2.1,
    minZ: tongZ - 1.9,
    maxZ: tongZ + 1.9,
    maxY: 3.4,
    kind: 'stall',
  });
  minimapBuildings.push({ x: tongX, z: tongZ, w: 5, d: 3.4, color: '#f59e0b' });

  const refs: SharedVisualRefs = {
    nightEmissiveWindows: windowMats,
    lampBulbMats: [],
    lampGlowSprites: [],
    lampPointLights: [],
    tongBulbMat: tong.bulbMat,
    tongPointLight: tong.pointLight,
    tongSignMat: tong.signMat,
    shopSignMats: [],
    mamaKeeper: tong.mama,
    steamOrigin,
    palmCrowns: [],
    laundryLines: [],
    poleWireAnchors: [],
  };

  managedLights.push({
    light: tong.pointLight,
    worldX: tongX,
    worldZ: tongZ,
    dayIntensity: 14,
    nightIntensity: 40,
  });

  const lCtx: LandmarkBuildContext = {
    texLib,
    shadowTex,
    glowTex: lampGlowTex,
    bdFlagTex,
    signMats: refs.shopSignMats,
    emissiveAccentMats,
    floodlightSprites,
    managedLights,
    animatedFlags,
    bobbingBoats,
    barkMat,
    brickMat: brickMats[0],
    heritageBrickMat,
    concreteMat,
    marbleMat,
    sandstoneMat,
    ironMat,
    tinMat,
    grassMat,
  };

  // Helper to add a glowing landmark signboard + optional warm managed PointLight
  const placeSign = (
    parent: THREE.Group,
    x: number,
    z: number,
    rotY: number,
    bn: string,
    en: string,
    sub: string,
    bg: string,
    accent: string,
    addLight = false
  ) => {
    const sp = createGlowingSignpost(
      { bn, en, sub, bg, border: accent, text: '#ffffff', accent },
      lCtx,
      6.0,
      1.8,
      2.8
    );
    sp.position.set(x, 0, z);
    sp.rotation.y = rotY;
    parent.add(sp);
    if (addLight) {
      const pl = new THREE.PointLight(new THREE.Color(accent), 0, 26, 1.45);
      pl.position.set(x, 4.6, z);
      scene.add(pl);
      managedLights.push({ light: pl, worldX: x, worldZ: z, dayIntensity: 0, nightIntensity: 32 });
    }
  };

  const addTree = (parent: THREE.Group, x: number, z: number, sc = 1, isFlame = false, baseY = 0) => {
    const t = createMangoTree(barkMat, shadowTex, sc, isFlame, treeMats);
    t.position.set(x, baseY, z);
    t.rotation.y = x * 0.4 + z * 0.2;
    parent.add(t);
  };

  const addPalm = (parent: THREE.Group, x: number, z: number, h = 11, baseY = 0) => {
    const { group, crown } = createPalmTree(barkMat, h, treeMats);
    group.position.set(x, baseY, z);
    group.rotation.y = x + z;
    parent.add(group);
    refs.palmCrowns.push(crown);
  };

  // Multi-strand 3D sagging black overhead electric + ISP telecom cable span helper
  const addCableSpan = (
    parent: THREE.Group,
    ax: number,
    az: number,
    bx: number,
    bz: number,
    topY: number,
    dense = true
  ) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz) || 1;
    // Perpendicular horizontal vector for cross-arm insulator spacing
    const px = -dz / len;
    const pz = dx / len;
    const sagScale = Math.min(1.6, len / 22);

    // 3 upper 11kV power lines along cross-arm
    const offsets = dense ? [-0.62, 0, 0.62] : [-0.48, 0.48];
    for (let i = 0; i < offsets.length; i++) {
      const o = offsets[i];
      const a = new THREE.Vector3(ax + px * o, topY + (i === 1 ? 0.08 : 0), az + pz * o);
      const b = new THREE.Vector3(bx + px * o, topY + (i === 1 ? 0.08 : 0), bz + pz * o);
      parent.add(createCatenaryCable(a, b, (0.72 + (i % 2) * 0.14) * sagScale, 0.022, cableMat));
    }

    // Lower drooping black ISP/fiber-optic bundle(s) — iconic Bangladeshi street silhouette!
    parent.add(
      createCatenaryCable(
        new THREE.Vector3(ax + px * 0.14, 5.55, az + pz * 0.14),
        new THREE.Vector3(bx + px * 0.14, 5.55, bz + pz * 0.14),
        1.22 * sagScale,
        0.036,
        cableMat
      )
    );
    if (dense) {
      parent.add(
        createCatenaryCable(
          new THREE.Vector3(ax - px * 0.22, 5.18, az - pz * 0.22),
          new THREE.Vector3(bx - px * 0.22, 5.18, bz - pz * 0.22),
          1.52 * sagScale,
          0.028,
          cableMat
        )
      );
    }
  };

  // Authentic concrete utility pole + sagging overhead cable corridor helper (distance-culled via cluster detailGroup)
  const addPoleCorridor = (
    parent: THREE.Group,
    pts: ReadonlyArray<readonly [number, number]>,
    armRotY: number,
    transformerIndex = -1,
    lightStride = 0
  ) => {
    let prevX = 0;
    let prevZ = 0;
    let prevY = 6.95;
    pts.forEach(([px, pz], idx) => {
      const addLight = lightStride > 0 && idx % lightStride === 0;
      const p = createStreetPole(
        lampGlowTex,
        addLight,
        idx === transformerIndex,
        armRotY,
        poleConcreteMat
      );
      p.group.position.set(px, 0, pz);
      parent.add(p.group);
      refs.lampBulbMats.push(p.bulbMat);
      refs.lampGlowSprites.push(p.glowSprite);
      if (p.pointLight) {
        managedLights.push({
          light: p.pointLight,
          worldX: px,
          worldZ: pz,
          dayIntensity: 0,
          nightIntensity: 24,
        });
      }
      if (idx > 0) {
        addCableSpan(parent, prevX, prevZ, px, pz, prevY, false);
      }
      prevX = px;
      prevZ = pz;
      prevY = p.wireHeight;
    });
  };

  // =========================================================================
  // 4. TWO GRAND SHITALAKSHYA RIVER BRIDGES (Always visible macro links!)
  // =========================================================================
  const registerBridge = (
    id: string,
    zCenter: number,
    bn: string,
    en: string,
    sub: string
  ) => {
    const spanLen = 78; // Spans x = 64..142 seamlessly covering river x = 78..128!
    const width = 12.6;
    const deckY = 4.5;
    const rampLen = 19;
    const bMesh = createShitalakshyaBridge(spanLen, width, deckY, rampLen, lCtx, {
      bn,
      en,
      sub,
      bg: '#103b66',
      border: '#ffd24c',
      text: '#ffffff',
      accent: '#ffd24c',
    });
    bMesh.position.set(103, 0, zCenter);
    scene.add(bMesh);
    bridges.push({
      id,
      zCenter,
      halfWidth: width / 2,
      xStart: 103 - spanLen / 2,
      xEnd: 103 + spanLen / 2,
      deckY,
      rampLen,
    });
    minimapRoads.push({ x: 103, z: zCenter, w: spanLen, d: width, color: '#b83c3c' });
  };

  registerBridge(
    'bridge_main',
    0,
    'শীতলক্ষ্যা সেতু',
    'SHITALAKSHYA BRIDGE',
    'SADAR ↔ BANDAR · SONARGAON'
  );
  registerBridge(
    'bridge_north',
    -178,
    'কাঞ্চন / রূপগঞ্জ সেতু',
    'RUPGANJ–ARAIHAZAR BRIDGE',
    'BHULTA GAUSIA ↔ ARAIHAZAR'
  );

  // =========================================================================
  // 5. ZONE 1 — NARAYANGANJ SADAR & FATULLAH (Central Hub)
  // =========================================================================
  const clChashara = makeCluster('sadar_chashara', 'sadar', 0, 0, 420, 220, true);
  const roundabout = createChasharaRoundabout(lCtx);
  clChashara.macroGroup.add(roundabout);
  colliders.push({ minX: -8.1, maxX: 8.1, minZ: -8.1, maxZ: 8.1, maxY: 3.0, kind: 'prop' });
  placeSign(
    clChashara.macroGroup,
    0,
    8.9,
    0,
    'চাষাঢ়া গোল চত্বর',
    'CHASHARA ROUNDABOUT',
    'NARAYANGANJ CENTRAL HUB',
    '#144d39',
    '#ffd24c',
    true
  );

  // Chashara Neighborhood Apartments + Shops & Electric Wires (keeps rich Turn-1 vibe!)
  const sadarBuildings: Array<[number, number, number, number, number, boolean, number, string?, string?]> = [
    [34, 24, 12, 9.5, 4, true, 0, 'ভাই ভাই স্টোর', 'VAI VAI STORE'],
    [22, 39, 11, 9.5, 5, false, 0],
    [-22, 24, 11, 9.5, 4, false, 3, 'বিক্রমপুর বেকারি', 'BIKRAMPUR BAKERY'],
    [-24, 58, 12, 10, 5, true, 1],
    [18, 92, 12, 10, 4, false, 4, 'ঢাকা ফার্মেসি', 'NARAYANGANJ PHARMACY'],
    [18, -22, 10.5, 9, 5, false, 1],
  ];
  sadarBuildings.forEach(([x, z, w, d, f, br, st, bn, en], i) => {
    const b = createBuilding(
      {
        width: w,
        depth: d,
        floors: f,
        isBrick: br,
        styleIndex: st,
        hasBalconies: true,
        hasLaundry: i % 2 === 0,
        hasShops: Boolean(en),
        shopFrontSide: 'front',
        signSpec: en
          ? {
              bn: bn!,
              en,
              sub: 'CHASHARA · NARAYANGANJ',
              bg: '#163d5c',
              border: '#ffd24c',
              text: '#ffffff',
              accent: '#ffd24c',
            }
          : undefined,
      },
      bMats,
      texLib,
      refs,
      10 + i
    );
    b.position.set(x, 0, z);
    clChashara.macroGroup.add(b);
    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      maxY: f * 3.15 + 1,
      kind: 'building',
    });
    minimapBuildings.push({ x, z, w, d, color: br ? '#8d5342' : '#7a756c' });
  });

  // Concrete utility poles + dense sagging 3D black electric & ISP cables framing Chashara Square
  const chasharaPoles: Array<[number, number, number]> = [
    [10, 12, -Math.PI * 0.7],
    [-10, 12, Math.PI * 0.7],
    [10, -12, -Math.PI * 0.3],
    [-10, -12, Math.PI * 0.3],
    [10, 36, -Math.PI / 2],
    [-10, 36, Math.PI / 2],
    [36, 9, Math.PI],
    [-28, 9, Math.PI],
  ];
  const poleVecs: THREE.Vector3[] = [];
  chasharaPoles.forEach(([px, pz, rot], idx) => {
    const p = createStreetPole(lampGlowTex, idx < 2, idx === 1, rot, poleConcreteMat);
    p.group.position.set(px, 0, pz);
    clChashara.detailGroup.add(p.group);
    refs.lampBulbMats.push(p.bulbMat);
    refs.lampGlowSprites.push(p.glowSprite);
    if (p.pointLight) {
      managedLights.push({ light: p.pointLight, worldX: px, worldZ: pz, dayIntensity: 0, nightIntensity: 26 });
    }
    poleVecs.push(new THREE.Vector3(px, p.wireHeight, pz));
  });
  for (const [a, b] of [
    [0, 4],
    [1, 5],
    [0, 6],
    [1, 7],
    [0, 2],
    [1, 3],
  ] as const) {
    addCableSpan(
      clChashara.detailGroup,
      poleVecs[a].x,
      poleVecs[a].z,
      poleVecs[b].x,
      poleVecs[b].z,
      poleVecs[a].y,
      true
    );
  }

  // Parked Rickshaw & CNG beside Mamar Tong Dokan
  const pr1 = createRickshaw(texLib, shadowTex, 0, false);
  pr1.group.position.set(13.8, 0.16, 12.6);
  pr1.group.rotation.y = 0.45;
  clChashara.detailGroup.add(pr1.group);
  const pc1 = createCNG(texLib, shadowTex, 'THA 11-4820');
  pc1.group.position.set(24.5, 0.16, 12.0);
  pc1.group.rotation.y = -Math.PI / 2;
  clChashara.detailGroup.add(pc1.group);

  addTree(clChashara.detailGroup, 26.5, 19.5, 1.05, false, 0.16);
  addTree(clChashara.detailGroup, 13.5, 29.5, 0.95, true, 0.16);
  addPalm(clChashara.detailGroup, 31, 13, 11.2, 0.16);

  // --- Central Shaheed Minar (-29, -30) ---
  const clShaheed = makeCluster('sadar_shaheed', 'sadar', -29, -30, 380, 210);
  const minar = createShaheedMinar(lCtx);
  minar.position.set(-29, 0, -30);
  clShaheed.macroGroup.add(minar);
  colliders.push({ minX: -37.5, maxX: -20.5, minZ: -35.5, maxZ: -26.5, maxY: 8, kind: 'building' });
  minimapBuildings.push({ x: -29, z: -30, w: 18, d: 12, color: '#e5e0d5' });
  placeSign(
    clShaheed.macroGroup,
    -29,
    -15.5,
    0,
    'কেন্দ্রীয় শহীদ মিনার',
    'CENTRAL SHAHEED MINAR',
    'CHASHARA · LANGUAGE MARTYRS',
    '#7f1d1d',
    '#fef08a',
    true
  );
  addTree(clShaheed.detailGroup, -42, -32, 1.15, true);
  addTree(clShaheed.detailGroup, -16, -33, 1.05, false);

  // --- Govt. Tolaram College (-74, -30) ---
  const clTolaram = makeCluster('sadar_tolaram', 'sadar', -74, -30, 390, 220);
  const tolaram = createTolaramCollege(lCtx);
  tolaram.position.set(-74, 0, -30);
  clTolaram.macroGroup.add(tolaram);
  colliders.push({ minX: -88, maxX: -60, minZ: -36, maxZ: -24, maxY: 12, kind: 'building' });
  minimapBuildings.push({ x: -74, z: -30, w: 28, d: 12, color: '#9c4332' });
  placeSign(
    clTolaram.macroGroup,
    -74,
    -9,
    0,
    'সরকারি তোলারাম কলেজ',
    'GOVT. TOLARAM COLLEGE',
    'EST. 1937 · NARAYANGANJ',
    '#14532d',
    '#fde047'
  );
  addTree(clTolaram.detailGroup, -94, -18, 1.2, false);
  addTree(clTolaram.detailGroup, -54, -18, 1.1, false);

  // --- Chashara Railway Station (-68, 30) ---
  const clStation = makeCluster('sadar_station', 'sadar', -68, 30, 390, 220);
  const station = createRailwayStation(lCtx);
  station.position.set(-68, 0, 28);
  clStation.macroGroup.add(station);
  colliders.push({ minX: -78, maxX: -58, minZ: 19, maxZ: 27, maxY: 6, kind: 'building' });
  minimapBuildings.push({ x: -68, z: 28, w: 26, d: 10, color: '#ca8a04' });
  placeSign(
    clStation.macroGroup,
    -58,
    38,
    0,
    'চাষাঢ়া রেলওয়ে স্টেশন',
    'CHASHARA RAILWAY STATION',
    'DHAKA – NARAYANGANJ LINE',
    '#713f12',
    '#facc15'
  );

  // --- Sheikh Russell Park (40, -44) ---
  const clRussell = makeCluster('sadar_russell', 'sadar', 40, -44, 380, 220);
  const rPark = createSheikhRussellPark(lCtx);
  rPark.position.set(40, 0, -44);
  clRussell.macroGroup.add(rPark);
  minimapParks.push({ x: 40, z: -44, w: 40, d: 36, color: '#3b7340' });
  placeSign(
    clRussell.macroGroup,
    40,
    -23,
    0,
    'শেখ রাসেল পার্ক',
    'SHEIKH RUSSELL PARK',
    'DEOBHOG LAKEFRONT · SADAR',
    '#065f46',
    '#a7f3d0'
  );
  const rBanyan = createBanyanTree(barkMat, brickMats[0], concreteMat, shadowTex, treeMats);
  rBanyan.position.set(26, 0.18, -54);
  clRussell.detailGroup.add(rBanyan);
  addTree(clRussell.detailGroup, 55, -34, 1.15, true, 0.18);
  addTree(clRussell.detailGroup, 54, -55, 1.2, false, 0.18);
  addPalm(clRussell.detailGroup, 26, -32, 11.5, 0.18);

  // --- Hajiganj Fort (50, 62) + West Shitalakshya Ferry Ghat (74, 68) ---
  const clHajiganj = makeCluster('sadar_hajiganj', 'sadar', 54, 62, 400, 230);
  const hFort = createMughalFort(lCtx, false);
  hFort.position.set(46, 0, 56);
  clHajiganj.macroGroup.add(hFort);
  colliders.push({ minX: 33, maxX: 59, minZ: 68, maxZ: 70, maxY: 6, kind: 'wall' });
  minimapBuildings.push({ x: 46, z: 56, w: 26, d: 26, color: '#8f4230' });
  placeSign(
    clHajiganj.macroGroup,
    46,
    40,
    0,
    'হাজীগঞ্জ জলদুর্গ',
    'HAJIGANJ FORT',
    '17TH CENTURY MUGHAL KELLA',
    '#7c2d12',
    '#fdba74'
  );

  // West Ferry Ghat right on Shitalakshya Bank (x = 76, z = 68)
  const westGhat = createRiverGhat(lCtx, true);
  westGhat.position.set(74, 0, 68);
  clHajiganj.macroGroup.add(westGhat);
  walkables.push({ minX: 70, maxX: 84, minZ: 62, maxZ: 74, height: -0.25, material: 'wood' });
  placeSign(
    clHajiganj.macroGroup,
    70,
    60,
    -Math.PI / 2,
    'সদর / হাজীগঞ্জ ফেরি ঘাট',
    'SADAR FERRY GHAT',
    'CROSS TO BANDAR GHAT',
    '#0c4a6e',
    '#7dd3fc'
  );

  // --- Fatullah Cricket Stadium (-56, 128) ---
  const clFatullah = makeCluster('sadar_fatullah', 'sadar', -56, 128, 460, 250);
  const stadium = createFatullahStadium(lCtx);
  stadium.position.set(-56, 0, 128);
  clFatullah.macroGroup.add(stadium);
  minimapParks.push({ x: -56, z: 128, w: 58, d: 58, color: '#2e7d3a' });
  placeSign(
    clFatullah.macroGroup,
    -20,
    120,
    Math.PI / 2,
    'ফতুল্লা ক্রিকেট স্টেডিয়াম',
    'FATULLAH STADIUM',
    'KHAN SHAHEB OSMAN ALI GROUND',
    '#14532d',
    '#fde047',
    true
  );

  // --- Adamjee EPZ (42, 188) ---
  const clAdamjee = makeCluster('sadar_adamjee', 'sadar', 42, 188, 430, 240);
  const epz = createAdamjeeEPZ(lCtx);
  epz.position.set(44, 0, 192);
  clAdamjee.macroGroup.add(epz);
  colliders.push({ minX: 21, maxX: 43, minZ: 193, maxZ: 207, maxY: 8, kind: 'building' });
  colliders.push({ minX: 50, maxX: 70, minZ: 194, maxZ: 210, maxY: 8, kind: 'building' });
  minimapBuildings.push({ x: 44, z: 196, w: 46, d: 24, color: '#475569' });
  placeSign(
    clAdamjee.macroGroup,
    22,
    176,
    -Math.PI / 2,
    'আদমজী ইপিজেড',
    'ADAMJEE EPZ',
    'INDUSTRIAL EXPORT ZONE · SIDDHIRGANJ',
    '#1e3a5f',
    '#93c5fd'
  );

  // --- Link Road: Narayanganj Zila Parishad & DC Office (-40, -92) ---
  const clDcOffice = makeCluster('sadar_dc_office', 'sadar', -40, -92, 420, 230);
  const dcOffice = createDcOffice(lCtx);
  dcOffice.position.set(-40, 0, -92);
  clDcOffice.macroGroup.add(dcOffice);
  colliders.push({ minX: -55, maxX: -25, minZ: -102, maxZ: -87, maxY: 12, kind: 'building' });
  minimapBuildings.push({ x: -40, z: -96, w: 30, d: 12, color: '#0b6641' });
  placeSign(
    clDcOffice.macroGroup,
    -40,
    -76.5,
    0,
    'জেলা পরিষদ ও ডিসি অফিস',
    'ZILA PARISHAD & DC OFFICE',
    'LINK ROAD · NARAYANGANJ ADMINISTRATION',
    '#064e3b',
    '#fde047',
    true
  );
  addTree(clDcOffice.detailGroup, -57, -80, 1.15, false);
  addTree(clDcOffice.detailGroup, -22, -80, 1.1, true);
  shelterAwnings.push({ x: -40, z: -87, radius: 4.5, label: 'DC Office Portico' });

  // --- Link Road: Narayanganj Judge Court (-82, -92) ---
  const clCourt = makeCluster('sadar_judge_court', 'sadar', -82, -92, 430, 240);
  const judgeCourt = createJudgeCourt(lCtx);
  judgeCourt.position.set(-82, 0, -92);
  clCourt.macroGroup.add(judgeCourt);
  colliders.push({ minX: -96, maxX: -68, minZ: -102, maxZ: -87, maxY: 12, kind: 'building' });
  minimapBuildings.push({ x: -82, z: -95, w: 28, d: 13, color: '#9a3412' });
  placeSign(
    clCourt.macroGroup,
    -82,
    -75.5,
    0,
    'নারায়ণগঞ্জ জজ কোর্ট',
    'NARAYANGANJ JUDGE COURT',
    'BAIL & CASE CLEARANCE · LINK ROAD',
    '#451a03',
    '#facc15',
    true
  );
  addTree(clCourt.detailGroup, -99, -82, 1.15, false);
  legalVenues.push({
    id: 'court_bail',
    name: 'Narayanganj Judge Court',
    bn: 'নারায়ণগঞ্জ জজ কোর্ট',
    subtitle: '20% Lawyer Defense Bail Discount · +50 REP',
    x: -82,
    z: -78.2,
    discountPct: 20,
    bonusRespect: 50,
  });
  shelterAwnings.push({ x: -82, z: -86, radius: 5.5, label: 'Judge Court Veranda' });

  // --- Fatullah Model Thana (Police Station at 34, 126 facing West) ---
  const clThana = makeCluster('sadar_fatullah_thana', 'sadar', 34, 126, 420, 230);
  const thana = createFatullahThana(lCtx, sirenBeacons);
  thana.position.set(34, 0, 126);
  thana.rotation.y = -Math.PI / 2;
  clThana.macroGroup.add(thana);
  colliders.push({ minX: 33.5, maxX: 45, minZ: 115, maxZ: 137, maxY: 10, kind: 'building' });
  minimapBuildings.push({ x: 39, z: 126, w: 12, d: 22, color: '#1d4ed8' });
  placeSign(
    clThana.macroGroup,
    17.5,
    118.5,
    -Math.PI / 2,
    'ফতুল্লা মডেল থানা',
    'FATULLAH MODEL THANA',
    'BANGLADESH POLICE · PATROL & BAIL DESK',
    '#0f2d5c',
    '#60a5fa',
    true
  );
  legalVenues.push({
    id: 'thana_bail',
    name: 'Fatullah Model Thana',
    bn: 'ফতুল্লা মডেল থানা',
    subtitle: 'Instant Station Fine & Bail Settlement',
    x: 27.8,
    z: 126,
    discountPct: 0,
    bonusRespect: 20,
  });
  shelterAwnings.push({ x: 31.5, z: 126, radius: 3.8, label: 'Fatullah Thana Canopy' });

  // --- Jalkuri BGB Camp (Along Highway at 42, -114) ---
  const clBgb = makeCluster('rupganj_jalkuri_bgb', 'rupganj', 42, -114, 440, 240);
  const bgbCamp = createJalkuriBgbCamp(lCtx, sirenBeacons);
  bgbCamp.position.set(42, 0, -114);
  clBgb.macroGroup.add(bgbCamp);
  colliders.push({ minX: 34, maxX: 54, minZ: -125, maxZ: -114.2, maxY: 9, kind: 'building' });
  minimapBuildings.push({ x: 44, z: -119, w: 20, d: 11, color: '#4b573b' });
  placeSign(
    clBgb.macroGroup,
    21,
    -106.5,
    -Math.PI / 2,
    'জালকুড়ি বিজিবি ক্যাম্প',
    'JALKURI BGB CAMP',
    'BORDER GUARD BANGLADESH · CHECKPOINT',
    '#2f3b22',
    '#facc15',
    true
  );

  // --- RAB-11 Battalion Camp (Near Adamjee / Siddhirganj at -36, 186) ---
  const clRab = makeCluster('sadar_rab11', 'sadar', -36, 186, 440, 240);
  const rabCamp = createRab11Camp(lCtx, sirenBeacons);
  rabCamp.position.set(-36, 0, 186);
  clRab.macroGroup.add(rabCamp);
  colliders.push({ minX: -49, maxX: -27, minZ: 174.5, maxZ: 186.5, maxY: 10, kind: 'building' });
  minimapBuildings.push({ x: -38, z: 180, w: 22, d: 12, color: '#18181b' });
  placeSign(
    clRab.macroGroup,
    -15.5,
    177.5,
    Math.PI / 2,
    'র‍্যাব-১১ ব্যাটালিয়ন ক্যাম্প',
    'RAB-11 BATTALION CAMP',
    'SIDDHIRGANJ · RAPID ACTION BATTALION',
    '#0b0d10',
    '#f59e0b',
    true
  );

  // --- Glowing Repair & Paint Garages (Chashara & Fatullah) ---
  const gChashara = createRepairGarage(lCtx, 'CHASHARA REPAIR & PAINT', 'চাষাঢ়া অটো গ্যারেজ');
  gChashara.group.position.set(-39, 0, 16.5);
  gChashara.group.rotation.y = Math.PI;
  clChashara.macroGroup.add(gChashara.group);
  garageVisuals.push(gChashara);
  colliders.push({ minX: -46.2, maxX: -31.8, minZ: 21.1, maxZ: 22.3, maxY: 5, kind: 'wall' });
  minimapBuildings.push({ x: -39, z: 16.5, w: 14, d: 11, color: '#06b6d4' });
  const gChasharaLight = new THREE.PointLight(0x22d3ee, 0, 24, 1.4);
  gChasharaLight.position.set(-39, 4.2, 14.5);
  scene.add(gChasharaLight);
  managedLights.push({ light: gChasharaLight, worldX: -39, worldZ: 14.5, dayIntensity: 10, nightIntensity: 38 });
  garages.push({
    id: 'garage_chashara',
    name: 'Chashara Auto Works',
    bn: 'চাষাঢ়া অটো গ্যারেজ',
    zone: 'Chashara Main Road',
    x: -39,
    z: 15.5,
    padRadius: 7.5,
  });

  const gFatullah = createRepairGarage(lCtx, 'FATULLAH REPAIR & PAINT', 'ফতুল্লা মোটর গ্যারেজ');
  gFatullah.group.position.set(27.5, 0, 154);
  gFatullah.group.rotation.y = -Math.PI / 2;
  clThana.macroGroup.add(gFatullah.group);
  garageVisuals.push(gFatullah);
  colliders.push({ minX: 32.1, maxX: 33.4, minZ: 146.8, maxZ: 161.2, maxY: 5, kind: 'wall' });
  minimapBuildings.push({ x: 27.5, z: 154, w: 11, d: 14, color: '#06b6d4' });
  const gFatullahLight = new THREE.PointLight(0x22d3ee, 0, 24, 1.4);
  gFatullahLight.position.set(25, 4.2, 154);
  scene.add(gFatullahLight);
  managedLights.push({ light: gFatullahLight, worldX: 25, worldZ: 154, dayIntensity: 10, nightIntensity: 38 });
  garages.push({
    id: 'garage_fatullah',
    name: 'Fatullah Motor Garage',
    bn: 'ফতুল্লা মোটর গ্যারেজ',
    zone: 'Fatullah Highway',
    x: 26.5,
    z: 154,
    padRadius: 7.5,
  });

  // Register shop awnings & roof overhangs where NPCs take cover during monsoon rain!
  shelterAwnings.push(
    { x: 19.2, z: 16.0, radius: 3.4, label: 'Mamar Tong Roof' },
    { x: 34, z: 30.2, radius: 4.2, label: 'Vai Vai Store Awning' },
    { x: -22, z: 30.2, radius: 4.2, label: 'Bikrampur Bakery Awning' },
    { x: 18, z: 98.5, radius: 4.2, label: 'Narayanganj Pharmacy Awning' },
    { x: -39, z: 16.5, radius: 5.2, label: 'Chashara Garage Canopy' },
    { x: 27.5, z: 154, radius: 5.0, label: 'Fatullah Garage Canopy' },
    { x: -68, z: 28.5, radius: 6.5, label: 'Railway Platform Shed' },
    { x: -46, z: -189.4, radius: 8.5, label: 'Bhulta Gausia Stalls' },
    { x: -29, z: -26, radius: 4.5, label: 'Shaheed Minar Pavilion' },
    { x: -74, z: -23.5, radius: 5.0, label: 'Tolaram College Veranda' }
  );

  // =========================================================================
  // 6. ZONE 2 — BANDAR (Across Shitalakshya River)
  // =========================================================================
  const clBandar = makeCluster('bandar_ghat', 'bandar', 148, 68, 400, 230);
  const eastGhat = createRiverGhat(lCtx, false);
  eastGhat.position.set(132, 0, 68);
  clBandar.macroGroup.add(eastGhat);
  walkables.push({ minX: 122, maxX: 136, minZ: 62, maxZ: 74, height: -0.25, material: 'wood' });
  placeSign(
    clBandar.macroGroup,
    137,
    60,
    Math.PI / 2,
    'বন্দর ফেরি ঘাট',
    'BANDAR GHAT',
    'SHITALAKSHYA RIVER TERMINAL',
    '#0c4a6e',
    '#7dd3fc',
    true
  );

  // Bobbing traditional wooden country boats (Nouka) near Bandar & Hajiganj Ghats!
  for (const [bx, bz, rot, col, ph] of [
    [122, 54, 0.2, 0xc93a2b, 0],
    [120, 82, -0.15, 0x166534, 1.7],
    [84, 52, 0.3, 0x1d4ed8, 3.1],
    [86, 86, -0.25, 0xd97706, 4.4],
  ] as const) {
    const boat = createCountryBoat(col);
    boat.position.set(bx, -1.08, bz);
    boat.rotation.y = rot;
    scene.add(boat);
    bobbingBoats.push({ obj: boat, baseY: -1.08, phase: ph });
  }

  // Sonakanda Fort (166, 126) — signature circular western cannon bastion overlooking Shitalakshya!
  const clSonakanda = makeCluster('bandar_sonakanda', 'bandar', 164, 126, 420, 230);
  const sFort = createMughalFort(lCtx, true);
  sFort.position.set(166, 0, 126);
  clSonakanda.macroGroup.add(sFort);
  colliders.push({ minX: 153, maxX: 179, minZ: 138, maxZ: 140, maxY: 6, kind: 'wall' });
  minimapBuildings.push({ x: 166, z: 126, w: 28, d: 26, color: '#9c4532' });
  placeSign(
    clSonakanda.macroGroup,
    162,
    107,
    0,
    'সোনাকান্দা দুর্গ',
    'SONAKANDA FORT',
    'MUGHAL RIVER FORT · BANDAR',
    '#831843',
    '#fbcfe8'
  );
  addTree(clSonakanda.detailGroup, 142, 118, 1.2, false);
  addPalm(clSonakanda.detailGroup, 182, 114, 11.4);

  // Sabdi Flower Village (162, 198)
  const clSabdi = makeCluster('bandar_sabdi', 'bandar', 162, 198, 420, 250);
  const sabdi = createSabdiFlowerVillage(lCtx);
  sabdi.position.set(162, 0, 202);
  clSabdi.macroGroup.add(sabdi);
  minimapParks.push({ x: 162, z: 202, w: 48, d: 34, color: '#d946ef' });
  placeSign(
    clSabdi.macroGroup,
    158,
    182,
    0,
    'সাবদী ফুলের গ্রাম',
    'SABDI FLOWER VILLAGE',
    'MARIGOLD · ROSE · JASMINE VALLEY',
    '#9d174d',
    '#fde047',
    true
  );
  addTree(clSabdi.detailGroup, 136, 194, 1.15, true);
  addPalm(clSabdi.detailGroup, 186, 196, 12.2);
  addPalm(clSabdi.detailGroup, 140, 218, 11.0);

  // =========================================================================
  // 7. ZONE 3 — SONARGAON (East Highway + Mayadip Island!)
  // =========================================================================
  // Panam Nagar (238, -24)
  const clPanam = makeCluster('sonargaon_panam', 'sonargaon', 238, -24, 420, 240);
  const panam = createPanamNagar(lCtx);
  panam.position.set(238, 0, -24);
  clPanam.macroGroup.add(panam);
  colliders.push({ minX: 214, maxX: 262, minZ: -39, maxZ: -30.5, maxY: 9, kind: 'building' });
  colliders.push({ minX: 214, maxX: 262, minZ: -17.5, maxZ: -9, maxY: 9, kind: 'building' });
  minimapBuildings.push({ x: 238, z: -35, w: 48, d: 9, color: '#a8533b' });
  minimapBuildings.push({ x: 238, z: -13, w: 48, d: 9, color: '#a8533b' });
  placeSign(
    clPanam.macroGroup,
    208,
    -24,
    -Math.PI / 2,
    'পানাম নগর',
    'PANAM NAGAR',
    'ANCIENT CAPITAL · SONARGAON',
    '#7c2d12',
    '#fde68a',
    true
  );
  addTree(clPanam.detailGroup, 270, -24, 1.3, true);
  addPalm(clPanam.detailGroup, 268, -36, 12);

  // Sonargaon Folk Art Museum / Boro Sardar Bari (224, 54)
  const clMuseum = makeCluster('sonargaon_museum', 'sonargaon', 224, 54, 410, 230);
  const museum = createZamindarPalace(lCtx, 'cream', 1.0);
  museum.position.set(224, 0, 52);
  clMuseum.macroGroup.add(museum);
  colliders.push({ minX: 208, maxX: 240, minZ: 46, maxZ: 58, maxY: 12, kind: 'building' });
  minimapBuildings.push({ x: 224, z: 52, w: 32, d: 12, color: '#e7decb' });
  placeSign(
    clMuseum.macroGroup,
    224,
    72,
    0,
    'লোক ও কারুশিল্প জাদুঘর',
    'SONARGAON FOLK ART MUSEUM',
    'BORO SARDAR BARI · HERITAGE',
    '#7f1d1d',
    '#fed7aa'
  );
  addPalm(clMuseum.detailGroup, 206, 68, 11.4);
  addPalm(clMuseum.detailGroup, 242, 68, 11.4);

  // Banglar Taj Mahal & Golden Pyramid (248, 108)
  const clTaj = makeCluster('sonargaon_taj', 'sonargaon', 248, 108, 470, 260);
  const tajGroup = createTajMahalAndPyramid(lCtx);
  tajGroup.position.set(246, 0, 106);
  clTaj.macroGroup.add(tajGroup);
  colliders.push({ minX: 221, maxX: 243, minZ: 95, maxZ: 117, maxY: 16, kind: 'building' });
  colliders.push({ minX: 251, maxX: 272, minZ: 96, maxZ: 117, maxY: 16, kind: 'building' });
  minimapBuildings.push({ x: 232, z: 106, w: 22, d: 22, color: '#f3efe6' });
  minimapBuildings.push({ x: 261, z: 106, w: 20, d: 20, color: '#d4af6a' });
  placeSign(
    clTaj.macroGroup,
    248,
    129,
    0,
    'বাংলার তাজমহল ও পিরামিড',
    'BANGLAR TAJ MAHAL & PYRAMID',
    'PERABO · SONARGAON',
    '#1e3a8a',
    '#fef08a',
    true
  );

  // Baidyer Bazar Speedboat Jetty (282, 162) & Mayadip Island (342, 162)
  const clMayadip = makeCluster('sonargaon_mayadip', 'sonargaon', 318, 162, 460, 260);
  const sbJettyW = createRiverGhat(lCtx, true);
  sbJettyW.position.set(281, 0, 162);
  clMayadip.macroGroup.add(sbJettyW);
  walkables.push({ minX: 277, maxX: 292, minZ: 156, maxZ: 168, height: -0.25, material: 'wood' });
  placeSign(
    clMayadip.macroGroup,
    277,
    153,
    -Math.PI / 2,
    'বৈদ্যের বাজার স্পিডবোট ঘাট',
    'MAYADIP SPEEDBOAT JETTY',
    'PRESS E TO RIDE TO ISLAND',
    '#0f766e',
    '#99f6e4'
  );

  const sbJettyE = createRiverGhat(lCtx, false);
  sbJettyE.position.set(315, 0, 162);
  clMayadip.macroGroup.add(sbJettyE);
  walkables.push({ minX: 306, maxX: 320, minZ: 156, maxZ: 168, height: -0.25, material: 'wood' });

  // Mayadip island fishing huts, swaying palms & cozy evening campfire!
  placeSign(
    clMayadip.macroGroup,
    332,
    154,
    -Math.PI / 2,
    'মায়াদ্বীপ · মেঘনা নদী',
    'MAYADIP ISLAND',
    'SCENIC RIVER SANCTUARY',
    '#065f46',
    '#fde047',
    true
  );
  for (const [hx, hz, ry] of [
    [348, 152, -0.4],
    [352, 172, 0.3],
  ] as const) {
    const hut = new THREE.Group();
    const hb = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 2.7, 4.0),
      new THREE.MeshStandardMaterial({ color: 0xcbb692, roughness: 0.92 })
    );
    hb.position.y = 1.35;
    hb.castShadow = true;
    const hr = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.0, 4), tinMat);
    hr.rotation.y = Math.PI / 4;
    hr.position.y = 3.5;
    hut.add(hb, hr);
    hut.position.set(hx, 0.3, hz);
    hut.rotation.y = ry;
    clMayadip.macroGroup.add(hut);
  }
  for (let p = 0; p < 7; p++) {
    const a = (p / 7) * Math.PI * 2 + 0.3;
    addPalm(
      clMayadip.detailGroup,
      islandCenter.x + Math.cos(a) * 19,
      islandCenter.z + Math.sin(a) * 19,
      10.5 + (p % 3) * 1.4,
      0.28
    );
  }
  // Island campfire glow
  const fire = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.1, 6),
    new THREE.MeshBasicMaterial({ color: 0xff7b1c })
  );
  fire.position.set(342, 0.85, 168);
  clMayadip.detailGroup.add(fire);

  // =========================================================================
  // 8. ZONE 4 — RUPGANJ (North 4-Lane Expressway!)
  // =========================================================================
  const clExpress = makeCluster('rupganj_express', 'rupganj', 0, -145, 440, 260);
  const gantry1 = createHighwayGantry(
    {
      bn: 'রূপগঞ্জ এক্সপ্রেসওয়ে · ভুলতা গাউছিয়া',
      en: 'RUPGANJ EXPRESSWAY',
      sub: '↑ BHULTA GAUSIA · ZINDA PARK   → ARAIHAZAR',
      bg: '#0b5d3b',
      border: '#ffffff',
      text: '#ffffff',
      accent: '#fde047',
    },
    22,
    lCtx
  );
  gantry1.position.set(0, 0, -92);
  clExpress.macroGroup.add(gantry1);

  const gantry2 = createHighwayGantry(
    {
      bn: 'মুড়াপাড়া জমিদার বাড়ি · বিশনন্দী ফেরি',
      en: 'BHULTA INTERCHANGE',
      sub: '← GAUSIA MARKET   → MURAPARA · ARAIHAZAR',
      bg: '#0b5d3b',
      border: '#ffffff',
      text: '#ffffff',
      accent: '#fde047',
    },
    22,
    lCtx
  );
  gantry2.position.set(0, 0, -162);
  clExpress.macroGroup.add(gantry2);

  // Expressway median curb & palm trees for thrilling high-speed driving sense of velocity!
  for (let hz = -68; hz >= -285; hz -= 26) {
    if (Math.abs(hz + 178) < 16) continue;
    addPalm(clExpress.detailGroup, -12.5, hz, 10.5);
    addPalm(clExpress.detailGroup, 12.5, hz, 10.5);
  }

  // Bhulta Gausia Market (-46, -196)
  const clBhulta = makeCluster('rupganj_bhulta', 'rupganj', -46, -194, 420, 240);
  const bhulta = createBhultaGausiaMarket(lCtx);
  bhulta.position.set(-46, 0, -198);
  clBhulta.macroGroup.add(bhulta);
  colliders.push({ minX: -61, maxX: -31, minZ: -205, maxZ: -191, maxY: 13, kind: 'building' });
  minimapBuildings.push({ x: -46, z: -198, w: 30, d: 14, color: '#2563eb' });
  placeSign(
    clBhulta.macroGroup,
    -46,
    -185,
    0,
    'ভুলতা গাউছিয়া মার্কেট',
    'BHULTA GAUSIA MARKET',
    'WHOLESALE JAMDANI & TEXTILE HUB',
    '#1e3a8a',
    '#facc15',
    true
  );

  // Murapara Zamindar Bari (42, -206)
  const clMurapara = makeCluster('rupganj_murapara', 'rupganj', 42, -206, 440, 240);
  const murapara = createZamindarPalace(lCtx, 'ochre', 1.15);
  murapara.position.set(42, 0, -210);
  clMurapara.macroGroup.add(murapara);
  colliders.push({ minX: 23, maxX: 61, minZ: -217, maxZ: -203, maxY: 13, kind: 'building' });
  minimapBuildings.push({ x: 42, z: -210, w: 36, d: 14, color: '#d4a359' });
  placeSign(
    clMurapara.macroGroup,
    42,
    -188,
    0,
    'মুড়াপাড়া জমিদার বাড়ি',
    'MURAPARA ZAMINDAR BARI',
    'GRAND COLONIAL PALACE · RUPGANJ',
    '#78350f',
    '#fde68a',
    true
  );
  addTree(clMurapara.detailGroup, 19, -196, 1.3, true);
  addTree(clMurapara.detailGroup, 65, -196, 1.25, false);

  // Zinda Park (-44, -270)
  const clZinda = makeCluster('rupganj_zinda', 'rupganj', -44, -270, 440, 250);
  const zinda = createZindaPark(lCtx);
  zinda.position.set(-44, 0, -270);
  clZinda.macroGroup.add(zinda);
  minimapParks.push({ x: -44, z: -270, w: 44, d: 40, color: '#2b6b34' });
  placeSign(
    clZinda.macroGroup,
    -44,
    -248,
    0,
    'জিন্দা পার্ক',
    'ZINDA PARK',
    'ECO-SANCTUARY & LIBRARY · RUPGANJ',
    '#14532d',
    '#86efac'
  );
  const zBanyan = createBanyanTree(barkMat, brickMats[0], concreteMat, shadowTex, treeMats);
  zBanyan.position.set(-30, 0.18, -282);
  clZinda.detailGroup.add(zBanyan);
  for (const [tx, tz, fl] of [
    [-60, -258, false],
    [-60, -282, true],
    [-26, -258, false],
    [-48, -286, false],
  ] as const) {
    addTree(clZinda.detailGroup, tx, tz, 1.25, fl, 0.18);
  }

  // =========================================================================
  // 9. ZONE 5 — ARAIHAZAR (Rural Fields, Satgram Manor & Bishnandi Ghat!)
  // =========================================================================
  // Satgram Zamindar Bari (196, -226)
  const clSatgram = makeCluster('araihazar_satgram', 'araihazar', 196, -226, 420, 230);
  const satgram = createZamindarPalace(lCtx, 'terracotta', 0.96);
  satgram.position.set(196, 0, -228);
  clSatgram.macroGroup.add(satgram);
  colliders.push({ minX: 180, maxX: 212, minZ: -234, maxZ: -222, maxY: 11, kind: 'building' });
  minimapBuildings.push({ x: 196, z: -228, w: 30, d: 12, color: '#c48165' });
  placeSign(
    clSatgram.macroGroup,
    196,
    -207,
    0,
    'সাতগ্রাম জমিদার বাড়ি',
    'SATGRAM ZAMINDAR BARI',
    'HERITAGE MANOR · ARAIHAZAR',
    '#7c2d12',
    '#fed7aa',
    true
  );
  const sBanyan = createBanyanTree(barkMat, brickMats[1], concreteMat, shadowTex, treeMats);
  sBanyan.position.set(174, 0, -216);
  clSatgram.detailGroup.add(sBanyan);

  // Araihazar Green Paddy Fields & Rural Village (238, -134)
  const clVillage = makeCluster('araihazar_village', 'araihazar', 238, -134, 420, 250);
  const village = createAraihazarVillage(lCtx);
  village.position.set(240, 0, -134);
  clVillage.macroGroup.add(village);
  minimapParks.push({ x: 240, z: -134, w: 66, d: 50, color: '#65a30d' });
  placeSign(
    clVillage.macroGroup,
    218,
    -142,
    -Math.PI / 2,
    'আড়াইহাজার সবুজ জনপদ',
    'ARAIHAZAR VILLAGE',
    'GOLDEN PADDY FIELDS & RURAL ROADS',
    '#166534',
    '#d9f99d'
  );
  for (const [tx, tz] of [
    [224, -152],
    [256, -150],
    [262, -118],
    [222, -116],
  ] as const) {
    addTree(clVillage.detailGroup, tx, tz, 1.15, false);
  }
  addPalm(clVillage.detailGroup, 248, -142, 12);
  addPalm(clVillage.detailGroup, 232, -120, 11.4);

  // Bishnandi Ferry Ghat on Meghna River (281, -178)
  const clBishnandi = makeCluster('araihazar_bishnandi', 'araihazar', 274, -178, 420, 230);
  const bGhat = createRiverGhat(lCtx, true);
  bGhat.position.set(281, 0, -178);
  clBishnandi.macroGroup.add(bGhat);
  walkables.push({ minX: 276, maxX: 292, minZ: -184, maxZ: -172, height: -0.25, material: 'wood' });
  placeSign(
    clBishnandi.macroGroup,
    272,
    -188,
    -Math.PI / 2,
    'বিশনন্দী ফেরি ঘাট',
    'BISHNANDI FERRY GHAT',
    'MEGHNA RIVER · ARAIHAZAR',
    '#064e3b',
    '#6ee7b7',
    true
  );
  const bBoat1 = createCountryBoat(0x15803d);
  bBoat1.position.set(294, -1.08, -194);
  bBoat1.rotation.y = 0.28;
  scene.add(bBoat1);
  bobbingBoats.push({ obj: bBoat1, baseY: -1.08, phase: 2.1 });

  // =========================================================================
  // 9B. AUTHENTIC BANGLADESHI UTILITY POLE & OVERHEAD CABLE CORRIDORS
  // (Placed inside each zone's detailGroup for smooth distance-based FPS!)
  // =========================================================================
  // Chashara E-W Avenue north side (bridge approach to Tolaram College — clears south garage apron)
  addPoleCorridor(
    clChashara.detailGroup,
    [
      [18, -9.2],
      [40, -9.2],
      [60, -9.2],
    ],
    0,
    1,
    2
  );
  addPoleCorridor(
    clTolaram.detailGroup,
    [
      [-20, -9.2],
      [-44, -9.2],
      [-68, -9.2],
      [-92, -9.2],
    ],
    0,
    2,
    2
  );
  // N-S Sadar -> Fatullah -> Adamjee Highway west shoulder
  addPoleCorridor(
    clFatullah.detailGroup,
    [
      [-9.2, 58],
      [-9.2, 84],
      [-9.2, 110],
      [-9.2, 140],
      [-9.2, 168],
      [-9.2, 198],
    ],
    Math.PI / 2,
    2,
    2
  );
  // Link Road corridor toward DC Office & Judge Court
  addPoleCorridor(
    clDcOffice.detailGroup,
    [
      [-18, -62.8],
      [-42, -62.8],
      [-66, -62.8],
      [-90, -62.8],
    ],
    0,
    1,
    2
  );
  // Bandar Riverbank Road corridor along east side of Shitalakshya
  addPoleCorridor(
    clBandar.detailGroup,
    [
      [144.8, 18],
      [144.8, 46],
      [144.8, 82],
      [144.8, 112],
    ],
    Math.PI / 2,
    1,
    2
  );

  // =========================================================================
  // 10. FUNCTIONAL RIVER FERRIES & MAYADIP SPEEDBOAT!
  // =========================================================================
  // Shitalakshya Ferry (Hajiganj Ghat x=90 <-> Bandar Ghat x=116 at z=68)
  const sFerryVis = createFerryBarge(bdFlagTex, 'SHITALAKSHYA');
  sFerryVis.group.position.set(92, -1.12, 68);
  scene.add(sFerryVis.group);
  ferries.push({
    id: 'ferry_shitalakshya',
    kind: 'ferry',
    label: 'Shitalakshya Ferry',
    group: sFerryVis.group,
    ax: 90,
    az: 68,
    bx: 116,
    bz: 68,
    y: -1.12,
    deckOffsetY: 1.05,
    halfW: 7.4,
    halfD: 3.9,
    speed: 4.4,
    t: 0.08,
    dir: 1,
    waitTimer: 2.5,
    waitDuration: 4.5,
    lastX: 92,
    lastZ: 68,
    lanternMat: sFerryVis.lanternMat,
  });

  // Bishnandi Meghna River Ferry (scenic operating ferry at z=-178)
  const bFerryVis = createFerryBarge(bdFlagTex, 'BISHNANDI');
  bFerryVis.group.position.set(300, -1.12, -178);
  scene.add(bFerryVis.group);
  ferries.push({
    id: 'ferry_bishnandi',
    kind: 'ferry',
    label: 'Bishnandi Meghna Ferry',
    group: bFerryVis.group,
    ax: 298,
    az: -178,
    bx: 356,
    bz: -178,
    y: -1.12,
    deckOffsetY: 1.05,
    halfW: 7.4,
    halfD: 3.9,
    speed: 5.5,
    t: 0.02,
    dir: 1,
    waitTimer: 4.0,
    waitDuration: 5.0,
    lastX: 300,
    lastZ: -178,
    lanternMat: bFerryVis.lanternMat,
  });

  // Mayadip Island Speedboat (shuttles smoothly between Baidyer Bazar Jetty & Mayadip Island!)
  const sbVis = createSpeedboat();
  sbVis.group.position.set(293, -1.06, 162);
  sbVis.group.rotation.y = Math.PI / 2;
  scene.add(sbVis.group);
  ferries.push({
    id: 'speedboat_mayadip',
    kind: 'speedboat',
    label: 'Mayadip Speedboat',
    group: sbVis.group,
    ax: 292,
    az: 162,
    bx: 306,
    bz: 162,
    y: -1.06,
    deckOffsetY: 0.9,
    halfW: 2.2,
    halfD: 1.8,
    speed: 9.5,
    t: 0,
    dir: 1,
    waitTimer: 3.0,
    waitDuration: 3.5,
    lastX: 292,
    lastZ: 162,
    lanternMat: sbVis.lanternMat,
  });

  // =========================================================================
  // 11. LIVING DISTRICT TRAFFIC (Rickshaws, CNGs & Highway Sedans!)
  // =========================================================================
  const addTraffic = (
    kind: 'rickshaw' | 'cng' | 'car',
    waypoints: Array<{ x: number; z: number }>,
    startSeg: number,
    startT: number,
    speed: number,
    style: number | string
  ) => {
    if (kind === 'rickshaw') {
      const r = createRickshaw(texLib, shadowTex, Number(style), true);
      scene.add(r.group);
      vehicles.push({
        kind,
        group: r.group,
        wheels: r.wheels,
        pullerLegs: r.pullerLegs,
        waypoints,
        segmentIndex: startSeg,
        segmentT: startT,
        baseSpeed: speed,
        currentSpeed: speed,
        hornCooldown: 3,
        radius: 1.5,
        color: r.accentHex,
      });
    } else if (kind === 'cng') {
      const c = createCNG(texLib, shadowTex, String(style));
      scene.add(c.group);
      vehicles.push({
        kind,
        group: c.group,
        wheels: c.wheels,
        headlightMat: c.headlightMat,
        headlightCone: c.headlightCone,
        taillightMat: c.taillightMat,
        waypoints,
        segmentIndex: startSeg,
        segmentT: startT,
        baseSpeed: speed,
        currentSpeed: speed,
        hornCooldown: 4,
        radius: 1.7,
        color: '#10b981',
      });
    } else {
      const car = createHighwayCar(shadowTex, Number(style));
      scene.add(car.group);
      vehicles.push({
        kind,
        group: car.group,
        wheels: car.wheels,
        headlightMat: car.headlightMat,
        headlightCone: car.headlightCone,
        taillightMat: car.taillightMat,
        waypoints,
        segmentIndex: startSeg,
        segmentT: startT,
        baseSpeed: speed,
        currentSpeed: speed,
        hornCooldown: 4,
        radius: 2.3,
        color: '#60a5fa',
      });
    }
  };

  // Chashara Roundabout local loop (rickshaws & CNGs right around opening camera!)
  const chasharaRing = [
    { x: 13.5, z: 0 },
    { x: 10, z: 10 },
    { x: 0, z: 13.5 },
    { x: -10, z: 10 },
    { x: -13.5, z: 0 },
    { x: -10, z: -10 },
    { x: 0, z: -13.5 },
    { x: 10, z: -10 },
  ];
  addTraffic('rickshaw', chasharaRing, 0, 0.3, 3.6, 0);
  addTraffic('rickshaw', chasharaRing, 4, 0.2, 3.3, 2);
  addTraffic('cng', chasharaRing, 2, 0.5, 6.2, 'THA 12-4091');

  // Rupganj 4-Lane Expressway high-speed cars!
  const expressLoop = [
    { x: 5.2, z: -32 },
    { x: 5.2, z: -285 },
    { x: -5.2, z: -285 },
    { x: -5.2, z: -32 },
  ];
  addTraffic('car', expressLoop, 0, 0.2, 19, 0x2563eb);
  addTraffic('car', expressLoop, 2, 0.45, 22, 0xe5e7eb);
  addTraffic('cng', expressLoop, 0, 0.65, 11, 'THA 14-8821');

  // Grand District Loop crossing BOTH Shitalakshya Bridges (Sadar -> Bandar/Sonargaon -> Araihazar -> Rupganj -> Sadar!)
  const districtLoop = [
    { x: 24, z: 3.2 },
    { x: 202, z: 3.2 },
    { x: 202, z: -175 },
    { x: 4.5, z: -175 },
    { x: 4.5, z: -22 },
  ];
  addTraffic('car', districtLoop, 0, 0.35, 15, 0xf59e0b);
  addTraffic('cng', districtLoop, 1, 0.25, 10, 'THA 15-3029');
  addTraffic('car', districtLoop, 2, 0.4, 16, 0x10b981);

  // Bandar Riverbank Road rickshaw
  addTraffic(
    'rickshaw',
    [
      { x: 149.5, z: 18 },
      { x: 149.5, z: 192 },
      { x: 154.5, z: 192 },
      { x: 154.5, z: 18 },
    ],
    0,
    0.4,
    3.8,
    1
  );

  // =========================================================================
  // 12. INTERACTIVE CHECKPOINTS FOR ALL 24 DISTRICT LANDMARKS!
  // =========================================================================
  for (const lm of DISTRICT_LANDMARKS) {
    const kind = lm.kind === 'chaa' ? 'chaa' : 'spot';
    const bridgeH = getBridgeElevation(bridges, lm.x, lm.z);
    const baseY =
      bridgeH !== null ? bridgeH : lm.id === 'tong_main' ? 0.16 : lm.id === 'mayadip_island' ? 0.34 : 0.05;
    const vis = createCheckpointVisual(kind);
    vis.group.position.set(lm.x, baseY, lm.z);
    if (kind === 'spot') {
      vis.group.scale.setScalar(1.25); // Easy to spot while cruising at highway speed!
    }
    scene.add(vis.group);
    checkpoints.push({
      id: lm.id,
      upazila: lm.upazila,
      name: lm.name,
      subtitle: lm.subtitle,
      x: lm.x,
      z: lm.z,
      baseY,
      taka: lm.taka,
      chaa: lm.chaa,
      kind,
      collected: false,
      cooldown: 0,
      maxCooldown: kind === 'chaa' ? 12 : 0,
      ...vis,
    });
  }

  return {
    colliders,
    walkables,
    bridges,
    rivers,
    clusters,
    managedLights,
    minimapBuildings,
    minimapRoads,
    minimapParks,
    tongPosition: new THREE.Vector3(16.2, 0.16, 17.6),
    checkpoints,
    vehicles,
    ferries,
    waterTextures,
    riverUniforms,
    animatedFlags,
    bobbingBoats,
    emissiveAccentMats,
    floodlightSprites,
    refs,
    bounds,
    islandCenter,
    speedboatJettyWest: { x: 282, z: 162 },
    speedboatJettyEast: { x: 317, z: 162 },
    shitalakshyaGhatWest: { x: 74, z: 68 },
    shitalakshyaGhatEast: { x: 132, z: 68 },
    bishnandiGhat: { x: 280, z: -178 },
    garages,
    garageVisuals,
    legalVenues,
    shelterAwnings,
    sirenBeacons,
  };
}
