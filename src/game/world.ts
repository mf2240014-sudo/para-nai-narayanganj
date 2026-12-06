import * as THREE from 'three';
import {
  createBanyanTree,
  createBuilding,
  createCheckpointVisual,
  createCNG,
  createCountryBoat,
  createFerryBarge,
  createHighwayCar,
  createMamarTongDokan,
  createPropertyMarker,
  createRickshaw,
  createSpeedboat,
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
  createFiveNoGhatPort,
  createGlowingSignpost,
  createHighwayGantry,
  createKhanpurHospital,
  createMughalFort,
  createPanamNagar,
  createPropertyBuilding,
  createRailwayStation,
  createRiverGhat,
  createSabdiFlowerVillage,
  createScenicHill,
  createShaheedMinar,
  createSheikhRussellPark,
  createShitalakshyaBridge,
  createStyleShop,
  createTajMahalAndPyramid,
  createTolaramCollege,
  createZamindarPalace,
  createZindaPark,
  type LandmarkBuildContext,
} from './landmarks';
import { buildMegaHighwaysAndScenery } from './megaHighways';
import {
  buildAllEnterableInteriors,
  ENTERABLE_INTERIOR_LANDMARKS,
} from './enterableInteriors';
import { buildNarayanganjAuthenticPois } from './narayanganjPois';
import {
  buildInstancedHawkerStallsAndCrowd,
  buildNarayanganjRailwayCorridor,
  buildSwarnapattiAndKalirBazar,
  type StreetLifeContext,
} from './streetLife';
import {
  BRAHMAPUTRA_CENTER_X,
  BRAHMAPUTRA_MAX_X,
  BRAHMAPUTRA_MIN_X,
  BRAHMAPUTRA_START_Z,
  BRIDGE_KANCHAN_Z,
  BRIDGE_KANCHPUR_Z,
  BRIDGE_THIRD_SHITALAKSHYA_Z,
  BURIGANGA_COVE,
  getMegaUpazilaAt,
  getZoneShift,
  HWY_BANDAR_NS_X,
  HWY_NAWAB_SALIMULLAH_X,
  HWY_NORTH_EW_Z,
  HWY_OLD_DHAKA_X,
  HWY_SONARGAON_NS_X,
  MAYADIP_ISLAND,
  MEGA_WORLD_BOUNDS,
  MEGHNA_MAX_X,
  MEGHNA_MIN_X,
  SHITALAKSHYA_CENTER_X,
  SHITALAKSHYA_MAX_X,
  SHITALAKSHYA_MIN_X,
} from './worldScale';
import type { ProceduralTextureLibrary } from './textures';
import type {
  BoxCollider,
  BridgeSpan,
  CheckpointData,
  ElevatorDef,
  EscalatorDef,
  FerryAgent,
  GarageDef,
  LandmarkDef,
  LegalVenueDef,
  LootableStore,
  MallBoutiqueDef,
  ManagedPointLight,
  MinimapRect,
  RailCrossingGate,
  RestaurantCounterDef,
  RiverChannel,
  ShelterAwning,
  ShowroomStandDef,
  UpazilaId,
  VehicleAgent,
  WalkableRamp,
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
    kind: 'education',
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
    kind: 'transport',
  },
  {
    id: 'rail_gate_2',
    upazila: 'sadar',
    name: '2 No. Rail Gate',
    bn: '২ নং রেল গেট',
    subtitle: 'Bangabandhu Road Level Crossing',
    x: 0,
    z: 33,
    spawnX: 0,
    spawnZ: 24,
    spawnYaw: 0,
    taka: 45,
    chaa: 15,
    kind: 'rail',
  },
  {
    id: 'rail_gate_1',
    upazila: 'sadar',
    name: '1 No. Rail Gate',
    bn: '১ নং রেল গেট',
    subtitle: 'Terminal Road Level Crossing',
    x: 42,
    z: 33,
    spawnX: 42,
    spawnZ: 24,
    spawnYaw: 0,
    taka: 45,
    chaa: 15,
    kind: 'rail',
  },
  {
    id: 'swarnapatti_bazar',
    upazila: 'sadar',
    name: 'Narayanganj Swarnapatti',
    bn: 'নারায়ণগঞ্জ স্বর্ণপট্টি',
    subtitle: 'A.C. Dhar Road · Gold Shops & Loot',
    x: -22,
    z: 59,
    spawnX: -12,
    spawnZ: 59,
    spawnYaw: -Math.PI / 2,
    taka: 90,
    chaa: 25,
    kind: 'jewelry',
  },
  {
    id: 'kalir_bazar',
    upazila: 'sadar',
    name: 'Kalir Bazar',
    bn: 'কালীর বাজার',
    subtitle: 'Historic Market & Sidewalk Stalls',
    x: -41,
    z: 59,
    spawnX: -36,
    spawnZ: 59,
    spawnYaw: -Math.PI / 2,
    taka: 70,
    chaa: 20,
    kind: 'jewelry',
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
    kind: 'education',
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
    kind: 'market',
  },
  // Administrative, Judicial & Security Landmarks + Repair Garages
  {
    id: 'dc_office',
    upazila: 'sadar',
    name: 'Narayanganj DC Office',
    bn: 'জেলা প্রশাসকের কার্যালয় (ডিসি অফিস)',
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
    kind: 'security',
  },
  {
    id: 'jalkuri_bgb',
    upazila: 'sadar',
    name: 'Jalkuri BGB Camp',
    bn: 'জালকুড়ি বিজিবি ক্যাম্প',
    subtitle: 'Link Road Checkpoint · Border Guard HQ',
    x: 22,
    z: -114,
    spawnX: 12,
    spawnZ: -114,
    spawnYaw: Math.PI / 2,
    taka: 110,
    chaa: 25,
    kind: 'security',
  },
  {
    id: 'rab11_camp',
    upazila: 'sadar',
    name: 'RAB-11 Battalion HQ',
    bn: 'র‍্যাব-১১ ব্যাটালিয়ন সদরদপ্তর',
    subtitle: 'Siddhirganj / Adamjee Tactical HQ',
    x: -16,
    z: 186,
    spawnX: -9,
    spawnZ: 186,
    spawnYaw: -Math.PI / 2,
    taka: 110,
    chaa: 25,
    kind: 'security',
  },
  {
    id: 'sp_office',
    upazila: 'sadar',
    name: 'Narayanganj SP Office',
    bn: 'পুলিশ সুপারের কার্যালয়',
    subtitle: 'Link Road · District Police HQ',
    x: -112,
    z: -74,
    spawnX: -104,
    spawnZ: -69,
    spawnYaw: Math.PI,
    taka: 95,
    chaa: 20,
    kind: 'security',
  },
  {
    id: 'siddhirganj_thana',
    upazila: 'sadar',
    name: 'Siddhirganj Thana',
    bn: 'সিদ্ধিরগঞ্জ থানা',
    subtitle: 'Industrial Belt Police Station',
    x: -18,
    z: 214,
    spawnX: -8,
    spawnZ: 214,
    spawnYaw: -Math.PI / 2,
    taka: 90,
    chaa: 20,
    kind: 'security',
  },
  {
    id: 'mohila_college',
    upazila: 'sadar',
    name: 'Govt. Mohila College',
    bn: 'নারায়ণগঞ্জ সরকারি মহিলা কলেজ',
    subtitle: 'Chashara Historic Women Campus',
    x: -102,
    z: -14,
    spawnX: -96,
    spawnZ: -4,
    spawnYaw: Math.PI,
    taka: 75,
    chaa: 15,
    kind: 'education',
  },
  {
    id: 'khanpur_hospital',
    upazila: 'sadar',
    name: 'Khanpur 300-Bed Hospital',
    bn: 'খানপুর ৩০০ শয্যা হাসপাতাল',
    subtitle: 'Emergency Care · Full Health Refill',
    x: 58,
    z: -13,
    spawnX: 58,
    spawnZ: -6,
    spawnYaw: Math.PI,
    taka: 70,
    chaa: 15,
    kind: 'hospital',
  },
  {
    id: 'jollarpar_park',
    upazila: 'sadar',
    name: 'Jollarpar Lake Park',
    bn: 'জল্লারপাড় লেক পার্ক',
    subtitle: 'Scenic Urban Lake & Walkway',
    x: -56,
    z: 84,
    spawnX: -42,
    spawnZ: 84,
    spawnYaw: -Math.PI / 2,
    taka: 70,
    chaa: 20,
  },
  {
    id: 'panchabati_bscic',
    upazila: 'sadar',
    name: 'Panchabati BSCIC',
    bn: 'পঞ্চবটি বিসিক শিল্পনগরী',
    subtitle: 'Fatullah Industrial Estate',
    x: -76,
    z: 162,
    spawnX: -62,
    spawnZ: 162,
    spawnYaw: -Math.PI / 2,
    taka: 85,
    chaa: 15,
    kind: 'market',
  },
  {
    id: 'nitaiganj_bazar',
    upazila: 'sadar',
    name: 'Nitaiganj Bazar',
    bn: 'নিতাইগঞ্জ পাইকারি বাজার',
    subtitle: 'Historic Grain & Spice Wholesale Hub',
    x: 42,
    z: 102,
    spawnX: 30,
    spawnZ: 102,
    spawnYaw: Math.PI / 2,
    taka: 80,
    chaa: 20,
    kind: 'market',
  },
  {
    id: 'five_no_ghat',
    upazila: 'sadar',
    name: '5 No. Ghat River Port',
    bn: '৫ নং ঘাট নদীবন্দর',
    subtitle: 'Central Launch Terminal · Shitalakshya',
    x: 68,
    z: 42,
    spawnX: 58,
    spawnZ: 42,
    spawnYaw: Math.PI / 2,
    taka: 95,
    chaa: 25,
    kind: 'port',
  },
  {
    id: 'chashara_style_shop',
    upazila: 'sadar',
    name: 'Chashara Style Shop',
    bn: 'চাষাঢ়া স্টাইল শপ',
    subtitle: 'Outfits · Jackets · Showroom Access',
    x: -22,
    z: 12,
    spawnX: -22,
    spawnZ: 6,
    spawnYaw: 0,
    taka: 35,
    chaa: 10,
    kind: 'shop',
  },
  // Purchasable Properties & Businesses (Passive Income ৳)
  {
    id: 'lm_prop_rooftop_cafe',
    upazila: 'sadar',
    name: 'Chashara Rooftop Cafe',
    bn: 'চাষাঢ়া রুফটপ ক্যাফে',
    subtitle: 'Property · ৳4,000 · +৳240/min',
    x: 34,
    z: -14,
    spawnX: 28,
    spawnZ: -8,
    spawnYaw: Math.PI,
    taka: 0,
    chaa: 0,
    kind: 'property',
    propertyId: 'prop_rooftop_cafe',
  },
  {
    id: 'lm_prop_cargo',
    upazila: 'sadar',
    name: 'Shitalakshya Cargo',
    bn: 'শীতলক্ষ্যা কার্গো ঘাট',
    subtitle: 'Property · ৳9,000 · +৳560/min',
    x: 64,
    z: 28,
    spawnX: 54,
    spawnZ: 28,
    spawnYaw: Math.PI / 2,
    taka: 0,
    chaa: 0,
    kind: 'property',
    propertyId: 'prop_cargo',
  },
  {
    id: 'lm_prop_garments',
    upazila: 'sadar',
    name: 'Fatullah Garments',
    bn: 'ফতুল্লা গার্মেন্টস ফ্যাক্টরি',
    subtitle: 'Property · ৳16,000 · +৳1,050/min',
    x: -54,
    z: 166,
    spawnX: -40,
    spawnZ: 166,
    spawnYaw: -Math.PI / 2,
    taka: 0,
    chaa: 0,
    kind: 'property',
    propertyId: 'prop_garments',
  },
  {
    id: 'lm_prop_duplex',
    upazila: 'rupganj',
    name: 'Jolshiri Luxury Duplex',
    bn: 'জলসিঁড়ি লাক্সারি ডুপ্লেক্স',
    subtitle: 'Safehouse · ৳28,000 · +৳1,900/min',
    x: 42,
    z: -150,
    spawnX: 26,
    spawnZ: -150,
    spawnYaw: Math.PI / 2,
    taka: 0,
    chaa: 0,
    kind: 'property',
    propertyId: 'prop_duplex',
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
    name: 'Kanchpur Bridge (N1)',
    bn: 'কাঁচপুর সেতু (এন১)',
    subtitle: '6-Lane Dhaka–Chattogram Highway Bridge',
    x: 103,
    z: 0,
    spawnX: 66,
    spawnZ: 0,
    spawnYaw: Math.PI / 2,
    taka: 75,
    chaa: 20,
    kind: 'transport',
  },
  {
    id: 'bandar_ghat',
    upazila: 'bandar',
    name: 'Bandar Ferry Ghat',
    bn: 'বন্দর ফেরি ঘাট',
    subtitle: 'Shitalakshya Live Ferry Terminal',
    x: 138,
    z: 68,
    spawnX: 144,
    spawnZ: 68,
    spawnYaw: -Math.PI / 2,
    taka: 70,
    chaa: 25,
    kind: 'transport',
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
    kind: 'market',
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
    kind: 'transport',
  },
];

// Rigidly translate outer Upazila landmark hubs into authentic Google Maps 5.0 km² district space
for (const lm of DISTRICT_LANDMARKS) {
  const [dx, dz] = getZoneShift(lm.x, lm.z);
  lm.x += dx;
  lm.z += dz;
  lm.spawnX += dx;
  lm.spawnZ += dz;
  if (lm.id === 'shitalakshya_bridge') {
    lm.x = SHITALAKSHYA_CENTER_X;
    lm.z = BRIDGE_KANCHPUR_Z;
    lm.spawnX = 365;
    lm.spawnZ = BRIDGE_KANCHPUR_Z;
  }
}

// Append 20 additional real-world Narayanganj POIs already authored in exact mega-world coordinates
DISTRICT_LANDMARKS.push(
  {
    id: 'bijoy_stambha',
    upazila: 'sadar',
    name: 'Bijoy Stambha',
    bn: 'বিজয় স্তম্ভ',
    subtitle: 'Chashara Liberation War Monument',
    x: -13,
    z: 13,
    spawnX: -9,
    spawnZ: 18,
    spawnYaw: -Math.PI * 0.75,
    taka: 55,
    chaa: 20,
    kind: 'spot',
  },
  {
    id: 'tanbazar_market',
    upazila: 'sadar',
    name: 'Tanbazar Yarn Market',
    bn: 'টানবাজার সুতার বাজার',
    subtitle: 'Historic National Yarn Trading Hub',
    x: 44,
    z: 86,
    spawnX: 28,
    spawnZ: 86,
    spawnYaw: Math.PI / 2,
    taka: 80,
    chaa: 20,
    kind: 'market',
  },
  {
    id: 'victoria_hospital',
    upazila: 'sadar',
    name: 'Victoria General Hospital',
    bn: 'ভিক্টোরিয়া জেনারেল হাসপাতাল',
    subtitle: 'Bangabandhu Road · 100-Bed Emergency Care',
    x: -38,
    z: 128,
    spawnX: -14,
    spawnZ: 128,
    spawnYaw: -Math.PI / 2,
    taka: 65,
    chaa: 15,
    kind: 'hospital',
  },
  {
    id: 'nagar_bhaban',
    upazila: 'sadar',
    name: 'City Corporation (Nagar Bhaban)',
    bn: 'নারায়ণগঞ্জ সিটি কর্পোরেশন',
    subtitle: 'Bangabandhu Road · NCC Municipal HQ',
    x: 38,
    z: 152,
    spawnX: 14,
    spawnZ: 152,
    spawnYaw: Math.PI / 2,
    taka: 90,
    chaa: 20,
    kind: 'civic',
  },
  {
    id: 'narayanganj_high_school',
    upazila: 'sadar',
    name: 'Narayanganj High School',
    bn: 'নারায়ণগঞ্জ হাই স্কুল এন্ড কলেজ',
    subtitle: 'Bangabandhu Road · Est. 1885 Campus',
    x: -34,
    z: 192,
    spawnX: -14,
    spawnZ: 192,
    spawnYaw: -Math.PI / 2,
    taka: 60,
    chaa: 15,
    kind: 'education',
  },
  {
    id: 'morgan_girls_school',
    upazila: 'sadar',
    name: 'Morgan Girls School',
    bn: 'মর্গ্যান গার্লস স্কুল এন্ড কলেজ',
    subtitle: 'Bangabandhu Road · Historic Campus',
    x: 36,
    z: 206,
    spawnX: 14,
    spawnZ: 206,
    spawnYaw: Math.PI / 2,
    taka: 60,
    chaa: 15,
    kind: 'education',
  },
  {
    id: 'mondolpara_fire_service',
    upazila: 'sadar',
    name: 'Mondolpara Fire Service',
    bn: 'মণ্ডলপাড়া ফায়ার সার্ভিস',
    subtitle: 'Civil Defence & Emergency Rescue Station',
    x: -38,
    z: 250,
    spawnX: -14,
    spawnZ: 250,
    spawnYaw: -Math.PI / 2,
    taka: 75,
    chaa: 20,
    kind: 'hospital',
  },
  {
    id: 'sadar_model_thana',
    upazila: 'sadar',
    name: 'Sadar Model Thana',
    bn: 'সদর মডেল থানা',
    subtitle: 'Mondolpara · Central Police Station',
    x: 38,
    z: 254,
    spawnX: 14,
    spawnZ: 254,
    spawnYaw: Math.PI / 2,
    taka: 85,
    chaa: 20,
    kind: 'security',
  },
  {
    id: 'central_bus_terminal',
    upazila: 'sadar',
    name: 'Central Bus Terminal',
    bn: 'কেন্দ্রীয় বাস টার্মিনাল',
    subtitle: 'River Port Rd · Dhaka & Intercity Coaches',
    x: 235,
    z: 92,
    spawnX: 235,
    spawnZ: 74,
    spawnYaw: 0,
    taka: 70,
    chaa: 20,
    kind: 'transport',
  },
  {
    id: 'osmani_stadium',
    upazila: 'sadar',
    name: 'Osmani Municipal Stadium',
    bn: 'ওসমানী পৌর স্টেডিয়াম',
    subtitle: 'Link Road · Football & Athletics Arena',
    x: 58,
    z: -152,
    spawnX: 22,
    spawnZ: -152,
    spawnYaw: Math.PI / 2,
    taka: 85,
    chaa: 25,
    kind: 'education',
  },
  {
    id: 'zila_parishad',
    upazila: 'sadar',
    name: 'Narayanganj Zila Parishad',
    bn: 'নারায়ণগঞ্জ জেলা পরিষদ',
    subtitle: 'Link Road · District Council Office',
    x: -42,
    z: -210,
    spawnX: -18,
    spawnZ: -210,
    spawnYaw: -Math.PI / 2,
    taka: 85,
    chaa: 20,
    kind: 'civic',
  },
  {
    id: 'signboard_interchange',
    upazila: 'sadar',
    name: 'Signboard Interchange',
    bn: 'সাইনবোর্ড মোড়',
    subtitle: 'Link Rd × Dhaka–Chattogram Hwy (N1)',
    x: 0,
    z: BRIDGE_KANCHPUR_Z,
    spawnX: -24,
    spawnZ: BRIDGE_KANCHPUR_Z + 18,
    spawnYaw: Math.PI * 0.25,
    taka: 70,
    chaa: 20,
    kind: 'transport',
  },
  {
    id: 'kanchpur_stand',
    upazila: 'bandar',
    name: 'Kanchpur Bus Stand',
    bn: 'কাঁচপুর বাস স্ট্যান্ড',
    subtitle: 'East Bridge Approach · N1 Highway Hub',
    x: 570,
    z: BRIDGE_KANCHPUR_Z,
    spawnX: 556,
    spawnZ: BRIDGE_KANCHPUR_Z + 16,
    spawnYaw: 0,
    taka: 70,
    chaa: 20,
    kind: 'transport',
  },
  {
    id: 'bibi_mariam_tomb',
    upazila: 'sadar',
    name: "Bibi Mariam's Tomb",
    bn: 'বিবি মরিয়মের মাজার ও মসজিদ',
    subtitle: 'Hajiganj · 17th-Century Mughal Mausoleum',
    x: 242,
    z: -148,
    spawnX: 266,
    spawnZ: -135,
    spawnYaw: -Math.PI / 2,
    taka: 95,
    chaa: 25,
    kind: 'spot',
  },
  {
    id: 'kadam_rasul_dargah',
    upazila: 'bandar',
    name: 'Kadam Rasul Dargah',
    bn: 'কদম রসুল দরগাহ',
    subtitle: 'Bandar East Bank · Historic Shrine',
    x: 576,
    z: -55,
    spawnX: 550,
    spawnZ: -55,
    spawnYaw: Math.PI / 2,
    taka: 95,
    chaa: 30,
    kind: 'spot',
  },
  {
    id: 'bandar_thana',
    upazila: 'bandar',
    name: 'Bandar Model Thana',
    bn: 'বন্দর মডেল থানা',
    subtitle: 'East Shitalakshya Police Station',
    x: 574,
    z: 175,
    spawnX: 550,
    spawnZ: 175,
    spawnYaw: Math.PI / 2,
    taka: 85,
    chaa: 20,
    kind: 'security',
  },
  {
    id: 'mary_anderson',
    upazila: 'sadar',
    name: 'Mary Anderson Floating Restaurant',
    bn: 'মেরি অ্যান্ডারসন ভাসমান রেস্তোরাঁ',
    subtitle: 'Pagla · Buriganga Vintage Paddle Steamer',
    x: -432,
    z: -395,
    spawnX: -394,
    spawnZ: -395,
    spawnYaw: -Math.PI / 2,
    taka: 120,
    chaa: 40,
    kind: 'spot',
  },
  {
    id: 'langalband_ghat',
    upazila: 'sonargaon',
    name: 'Langalband Ghat',
    bn: 'লাঙ্গলবন্দ স্নানঘাট',
    subtitle: 'Old Brahmaputra Sacred Pilgrimage Ghat',
    x: 838,
    z: 24,
    spawnX: 838,
    spawnZ: 8,
    spawnYaw: 0,
    taka: 100,
    chaa: 30,
    kind: 'spot',
  },
  {
    id: 'kanchan_bridge_lm',
    upazila: 'rupganj',
    name: 'Kanchan Bridge (300ft Hwy)',
    bn: 'কাঞ্চন সেতু (৩০০ ফিট)',
    subtitle: '4-Lane Rupganj ↔ Araihazar River Bridge',
    x: SHITALAKSHYA_CENTER_X,
    z: BRIDGE_KANCHAN_Z,
    spawnX: 365,
    spawnZ: BRIDGE_KANCHAN_Z,
    spawnYaw: Math.PI / 2,
    taka: 80,
    chaa: 20,
    kind: 'transport',
  },
  {
    id: 'third_shitalakshya_bridge_lm',
    upazila: 'bandar',
    name: '3rd Shitalakshya Bridge',
    bn: '৩য় শীতলক্ষ্যা (নাসিম ওসমান) সেতু',
    subtitle: '4-Lane Southern Crossing to Bandar & Sabdi',
    x: SHITALAKSHYA_CENTER_X,
    z: BRIDGE_THIRD_SHITALAKSHYA_Z,
    spawnX: 365,
    spawnZ: BRIDGE_THIRD_SHITALAKSHYA_Z,
    spawnYaw: Math.PI / 2,
    taka: 85,
    chaa: 20,
    kind: 'transport',
  },
  ...ENTERABLE_INTERIOR_LANDMARKS
);

export interface WorldBuildResult {
  colliders: BoxCollider[];
  walkables: WalkableSurface[];
  ramps: WalkableRamp[];
  escalators: EscalatorDef[];
  elevators: ElevatorDef[];
  showroomStands: ShowroomStandDef[];
  restaurants: RestaurantCounterDef[];
  boutiques: MallBoutiqueDef[];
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
  expressTrain: THREE.Object3D | null;
  propertyMarkers: Array<{
    propertyId: string;
    x: number;
    z: number;
    group: THREE.Group;
    houseIcon: THREE.Group;
    mat: THREE.MeshStandardMaterial;
    ringMat: THREE.MeshBasicMaterial;
  }>;
  styleShopPos: { x: number; z: number };
  hospitalPos: { x: number; z: number };
  lootableStores: LootableStore[];
  railGates: RailCrossingGate[];
  hospitalHealRing: THREE.Object3D | null;
  hospitalHealIcon: THREE.Object3D | null;
}

export function getUpazilaAt(x: number, z: number): UpazilaId {
  return getMegaUpazilaAt(x, z);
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
  const ramps: WalkableRamp[] = [];
  const escalators: EscalatorDef[] = [];
  const elevators: ElevatorDef[] = [];
  const showroomStands: ShowroomStandDef[] = [];
  const restaurants: RestaurantCounterDef[] = [];
  const boutiques: MallBoutiqueDef[] = [];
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

  const bounds = { ...MEGA_WORLD_BOUNDS };
  const islandCenter = { ...MAYADIP_ISLAND };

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
  // 1. MASSIVE LANDMASSES & WIDENED RIVERS (Shitalakshya 120m + Meghna 400m!)
  // =========================================================================
  const westLandMat = new THREE.MeshLambertMaterial({
    map: texLib.createGrassTexture(64, 140),
    color: 0x9c9e86,
  });
  const eastLandMat = new THREE.MeshLambertMaterial({
    map: texLib.createGrassTexture(42, 140),
    color: 0x8ea27a,
  });

  // West Bank (Sadar, Fatullah & Rupganj: x = -920 .. 390, z = -1720 .. 1560)
  const westW = SHITALAKSHYA_MIN_X - -920;
  const westBank = new THREE.Mesh(new THREE.BoxGeometry(westW, 2.2, 3280), westLandMat);
  westBank.position.set(-920 + westW * 0.5, -1.1, -80);
  scene.add(westBank);

  // East Bank split around Old Brahmaputra River (x = 768..818, z = -360..1580)
  // 1) North-East Bank above Brahmaputra split (Kanchpur / Madanpur / Araihazar: z = -1720 .. -360)
  const eastFullW = MEGHNA_MIN_X - SHITALAKSHYA_MAX_X;
  const northEastD = BRAHMAPUTRA_START_Z - -1720;
  const northEastBank = new THREE.Mesh(new THREE.BoxGeometry(eastFullW, 2.2, northEastD), eastLandMat);
  northEastBank.position.set(SHITALAKSHYA_MAX_X + eastFullW * 0.5, -1.1, -1720 + northEastD * 0.5);
  scene.add(northEastBank);

  // 2) Bandar Bank (x = 510 .. 768, z = -360 .. 1560)
  const southEastD = 1560 - BRAHMAPUTRA_START_Z;
  const southEastCz = BRAHMAPUTRA_START_Z + southEastD * 0.5;
  const bandarW = BRAHMAPUTRA_MIN_X - SHITALAKSHYA_MAX_X;
  const bandarBank = new THREE.Mesh(new THREE.BoxGeometry(bandarW, 2.2, southEastD), eastLandMat);
  bandarBank.position.set(SHITALAKSHYA_MAX_X + bandarW * 0.5, -1.1, southEastCz);
  scene.add(bandarBank);

  // 3) Sonargaon Bank (x = 818 .. 1180, z = -360 .. 1560)
  const sonargaonW = MEGHNA_MIN_X - BRAHMAPUTRA_MAX_X;
  const sonargaonBank = new THREE.Mesh(new THREE.BoxGeometry(sonargaonW, 2.2, southEastD), eastLandMat);
  sonargaonBank.position.set(BRAHMAPUTRA_MAX_X + sonargaonW * 0.5, -1.1, southEastCz);
  scene.add(sonargaonBank);

  // Far horizon shoreline beyond Meghna River so there's never an abrupt void
  const farEastBank = new THREE.Mesh(new THREE.BoxGeometry(620, 2.0, 3400), eastLandMat);
  farEastBank.position.set(MEGHNA_MAX_X + 310, -1.0, -80);
  scene.add(farEastBank);

  // Riverbank riprap concrete embankment walls with algae belt & dark tidal waterline
  const bankMat = new THREE.MeshLambertMaterial({
    map: texLib.createEmbankmentTexture(220, 1),
  });
  for (const bx of [SHITALAKSHYA_MIN_X, SHITALAKSHYA_MAX_X, MEGHNA_MIN_X]) {
    const emb = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 3280), bankMat);
    emb.position.set(bx, -1.02, -80);
    scene.add(emb);
  }
  // Old Brahmaputra concrete riprap embankments (z = -360 .. 1560)
  const brahmaBankMat = new THREE.MeshLambertMaterial({
    map: texLib.createEmbankmentTexture(120, 1),
  });
  for (const bx of [BRAHMAPUTRA_MIN_X, BRAHMAPUTRA_MAX_X]) {
    const emb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, southEastD), brahmaBankMat);
    emb.position.set(bx, -1.02, southEastCz);
    scene.add(emb);
  }
  const brahmaHead = new THREE.Mesh(
    new THREE.BoxGeometry(BRAHMAPUTRA_MAX_X - BRAHMAPUTRA_MIN_X + 2, 2.2, 1.8),
    brahmaBankMat
  );
  brahmaHead.position.set(BRAHMAPUTRA_CENTER_X, -1.02, BRAHMAPUTRA_START_Z);
  scene.add(brahmaHead);

  // Authentic alluvial Shitalakshya (390..510), Old Brahmaputra (768..818) & Meghna (1180..1580) GLSL water
  const initFogColor = new THREE.Color('#cc8b5e');
  const addRiver = (
    id: string,
    minX: number,
    maxX: number,
    waterY: number,
    minZ = -1740,
    maxZ = 1580
  ) => {
    const w = maxX - minX;
    const len = maxZ - minZ;
    const { material, uniforms } = createBangladeshiRiverMaterial(minX, maxX, initFogColor, 0.0028);
    riverUniforms.push(uniforms);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w + 8, len, 10, Math.max(16, Math.round(len / 52))), material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set((minX + maxX) / 2, waterY, (minZ + maxZ) / 2);
    scene.add(plane);
    rivers.push({ id, minX, maxX, minZ, maxZ, waterY });
  };
  addRiver('shitalakshya', SHITALAKSHYA_MIN_X, SHITALAKSHYA_MAX_X, -1.15);
  addRiver('brahmaputra', BRAHMAPUTRA_MIN_X, BRAHMAPUTRA_MAX_X, -1.15, BRAHMAPUTRA_START_Z, 1580);
  addRiver('meghna', MEGHNA_MIN_X, MEGHNA_MAX_X, -1.15);

  // Pagla Buriganga Western Cove basin (visual GLSL water surface for Mary Anderson Floating Restaurant)
  const coveW = BURIGANGA_COVE.maxX - BURIGANGA_COVE.minX;
  const coveD = BURIGANGA_COVE.maxZ - BURIGANGA_COVE.minZ;
  const coveCx = (BURIGANGA_COVE.minX + BURIGANGA_COVE.maxX) * 0.5;
  const coveCz = (BURIGANGA_COVE.minZ + BURIGANGA_COVE.maxZ) * 0.5;
  const coveWater = createBangladeshiRiverMaterial(BURIGANGA_COVE.minX, BURIGANGA_COVE.maxX, initFogColor, 0.0028);
  riverUniforms.push(coveWater.uniforms);
  const covePlane = new THREE.Mesh(new THREE.PlaneGeometry(coveW, coveD, 8, 8), coveWater.material);
  covePlane.rotation.x = -Math.PI / 2;
  covePlane.position.set(coveCx, 0.025, coveCz);
  scene.add(covePlane);
  const coveRimMat = new THREE.MeshLambertMaterial({ color: 0x6f685c });
  const coveEastRim = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, coveD + 2), coveRimMat);
  coveEastRim.position.set(BURIGANGA_COVE.maxX + 0.6, 0.14, coveCz);
  scene.add(coveEastRim);

  // Mayadip Island in the Meghna River!
  const beachMat = new THREE.MeshLambertMaterial({ color: 0xbba67c });
  const mayadipBeach = new THREE.Mesh(new THREE.CylinderGeometry(34, 39, 1.5, 14), beachMat);
  mayadipBeach.position.set(islandCenter.x, -0.58, islandCenter.z);
  scene.add(mayadipBeach);

  const mayadipTurf = new THREE.Mesh(new THREE.CylinderGeometry(26, 29, 0.35, 14), grassMat);
  mayadipTurf.position.set(islandCenter.x, 0.16, islandCenter.z);
  scene.add(mayadipTurf);

  // =========================================================================
  // 2. LEGACY COMPACT ROAD STUB (Replaced by buildMegaHighwaysAndScenery below)
  // =========================================================================
  const addHighway = (
    _x: number,
    _z: number,
    _w: number,
    _d: number,
    _axis: 'NS' | 'EW',
    _lanes: 2 | 4 = 2,
    _color = '#3b3e45'
  ) => {
    // Intentionally empty — full wide 4/6-lane multi-lane highway network is built in megaHighways.ts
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

  // A.C. Dhar Road (Kalir Bazar & Swarnapatti gold street) & 1 No. Rail Gate N-S connector
  addHighway(-26, 59, 48, 8.6, 'EW', 2, '#3d3935');
  addHighway(42, 21, 9, 42, 'NS', 2);

  // Chashara Roundabout Asphalt Plaza
  const plazaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(19, 19, 0.05, 12),
    new THREE.MeshLambertMaterial({
      map: texLib.createAsphaltTexture(3, 3),
    })
  );
  plazaDisc.position.set(0, 0.015, 0);
  scene.add(plazaDisc);

  // Chashara Footpath Corner for Mamar Tong Dokan (trimmed south at z=30.2 to clear railway track z=32.95)
  const tongSlab = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.16, 21.2),
    new THREE.MeshLambertMaterial({
      map: texLib.createFootpathTexture(6, 5),
    })
  );
  tongSlab.position.set(22, 0.08, 19.6);
  scene.add(tongSlab);
  const kerbMat = new THREE.MeshLambertMaterial({
    map: texLib.createKerbTexture(14),
  });
  const kerbN = new THREE.Mesh(new THREE.BoxGeometry(26.15, 0.18, 0.24), kerbMat);
  kerbN.position.set(22, 0.09, 9.02);
  const kerbW = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 21.35), kerbMat);
  kerbW.position.set(9.02, 0.09, 19.6);
  scene.add(kerbN, kerbW);
  walkables.push({ minX: 9, maxX: 35, minZ: 9, maxZ: 30.2, height: 0.16, material: 'concrete' });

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

  if (tong.pointLight) {
    managedLights.push({
      light: tong.pointLight,
      worldX: tongX,
      worldZ: tongZ,
      dayIntensity: 14,
      nightIntensity: 40,
    });
  }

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

  // GPU Instancing queues (flushed into ultra-fast THREE.InstancedMesh batches at end of build!)
  const treeQueue: Array<{ x: number; z: number; sc: number; isFlame: boolean; baseY: number; rotY: number }> = [];
  const palmQueue: Array<{ x: number; z: number; h: number; baseY: number; rotY: number }> = [];
  const poleQueue: Array<{ x: number; z: number; armRotY: number; hasTransformer: boolean }> = [];
  const cityBlockQueue: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    rotY: number;
    tintHex: number;
    addCollider?: boolean;
  }> = [];
  const cableLineVerts: number[] = [];
  void cableMat;

  // Helper to add a glowing landmark signboard (zero PointLights — crisp self-lit emissive canvas texture!)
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
    _addLight = false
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
  };

  const addTree = (_parent: THREE.Group, x: number, z: number, sc = 1, isFlame = false, baseY = 0) => {
    treeQueue.push({ x, z, sc, isFlame, baseY, rotY: x * 0.4 + z * 0.2 });
  };

  const addPalm = (_parent: THREE.Group, x: number, z: number, h = 11, baseY = 0) => {
    palmQueue.push({ x, z, h, baseY, rotY: x + z });
  };

  // Multi-strand sagging black overhead electric + ISP telecom cables merged into 1 single LineSegments draw call!
  const appendCatenaryLine = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    sag: number
  ) => {
    const steps = 6;
    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      cableLineVerts.push(
        ax + (bx - ax) * t0,
        ay + (by - ay) * t0 - Math.sin(t0 * Math.PI) * sag,
        az + (bz - az) * t0,
        ax + (bx - ax) * t1,
        ay + (by - ay) * t1 - Math.sin(t1 * Math.PI) * sag,
        az + (bz - az) * t1
      );
    }
  };

  const addCableSpan = (
    _parent: THREE.Group,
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
    const px = -dz / len;
    const pz = dx / len;
    const sagScale = Math.min(1.55, len / 22);

    const offsets = dense ? [-0.62, 0, 0.62] : [-0.48, 0.48];
    for (let i = 0; i < offsets.length; i++) {
      const o = offsets[i];
      const yTop = topY + (i === 1 ? 0.08 : 0);
      appendCatenaryLine(
        ax + px * o,
        yTop,
        az + pz * o,
        bx + px * o,
        yTop,
        bz + pz * o,
        (0.72 + (i % 2) * 0.14) * sagScale
      );
    }

    // Lower drooping black ISP/fiber-optic bundle — iconic Bangladeshi street silhouette
    appendCatenaryLine(
      ax + px * 0.14,
      5.55,
      az + pz * 0.14,
      bx + px * 0.14,
      5.55,
      bz + pz * 0.14,
      1.22 * sagScale
    );
    if (dense) {
      appendCatenaryLine(
        ax - px * 0.22,
        5.18,
        az - pz * 0.22,
        bx - px * 0.22,
        5.18,
        bz - pz * 0.22,
        1.52 * sagScale
      );
    }
  };

  // GPU-instanced concrete utility pole + merged overhead cable corridor
  const addPoleCorridor = (
    parent: THREE.Group,
    pts: ReadonlyArray<readonly [number, number]>,
    armRotY: number,
    transformerIndex = -1,
    _lightStride = 0
  ) => {
    let prevX = 0;
    let prevZ = 0;
    const wireY = 6.95;
    pts.forEach(([px, pz], idx) => {
      poleQueue.push({ x: px, z: pz, armRotY, hasTransformer: idx === transformerIndex });
      if (idx > 0) {
        addCableSpan(parent, prevX, prevZ, px, pz, wireY, false);
      }
      prevX = px;
      prevZ = pz;
    });
  };

  // =========================================================================
  // 4. FIVE REALISTIC RIVER BRIDGES (3 Shitalakshya + 2 Old Brahmaputra!)
  // =========================================================================
  const registerBridge = (
    id: string,
    xCenter: number,
    zCenter: number,
    spanLen: number,
    width: number,
    deckY: number,
    rampLen: number,
    bn: string,
    en: string,
    sub: string,
    mapColor = '#dc4545'
  ) => {
    const bMesh = createShitalakshyaBridge(spanLen, width, deckY, rampLen, lCtx, {
      bn,
      en,
      sub,
      bg: '#103b66',
      border: '#ffd24c',
      text: '#ffffff',
      accent: '#ffd24c',
    });
    bMesh.position.set(xCenter, 0, zCenter);
    scene.add(bMesh);
    bridges.push({
      id,
      zCenter,
      halfWidth: width / 2,
      xStart: xCenter - spanLen / 2,
      xEnd: xCenter + spanLen / 2,
      deckY,
      rampLen,
    });
    minimapRoads.push({ x: xCenter, z: zCenter, w: spanLen, d: width, color: mapColor });
  };

  // 3 Major Shitalakshya River Bridges (spanning x = 370..530, river 390..510)
  // Note: Central Sadar <-> Bandar at z = 68 uses live Ferry Ghat matching real Narayanganj!
  registerBridge(
    'bridge_kanchpur',
    SHITALAKSHYA_CENTER_X,
    BRIDGE_KANCHPUR_Z,
    160,
    22.0,
    6.2,
    28,
    'কাঁচপুর সেতু (৬-লেন)',
    'KANCHPUR BRIDGE (N1)',
    'DHAKA–CHATTOGRAM HIGHWAY'
  );
  registerBridge(
    'bridge_kanchan',
    SHITALAKSHYA_CENTER_X,
    BRIDGE_KANCHAN_Z,
    160,
    16.5,
    6.2,
    28,
    'কাঞ্চন সেতু (৪-লেন)',
    'KANCHAN BRIDGE (300FT)',
    'BHULTA GAUSIA ↔ ARAIHAZAR'
  );
  registerBridge(
    'bridge_third',
    SHITALAKSHYA_CENTER_X,
    BRIDGE_THIRD_SHITALAKSHYA_Z,
    160,
    16.5,
    6.2,
    28,
    '৩য় শীতলক্ষ্যা সেতু (নাসিম ওসমান)',
    '3RD SHITALAKSHYA BRIDGE',
    'SADAR ↔ BANDAR & SABDI'
  );

  // 2 Old Brahmaputra River Crossings (spanning x = 752..834, river 768..818)
  registerBridge(
    'bridge_langalband',
    BRAHMAPUTRA_CENTER_X,
    0,
    82,
    14.0,
    3.8,
    16,
    'লাঙ্গলবন্দ সেতু',
    'LANGALBAND BRIDGE',
    'OLD BRAHMAPUTRA · TO PANAM NAGAR',
    '#ea580c'
  );
  registerBridge(
    'bridge_sabdi',
    BRAHMAPUTRA_CENTER_X,
    BRIDGE_THIRD_SHITALAKSHYA_Z,
    82,
    10.0,
    3.8,
    16,
    'সাবদী–সোনারগাঁও সেতু',
    'SABDI–SONARGAON BRIDGE',
    'OLD BRAHMAPUTRA CROSSING',
    '#ea580c'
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

  // Hero Chashara Shopfront Buildings (with custom Bengali signboards!)
  const sadarBuildings: Array<[number, number, number, number, number, boolean, number, string?, string?]> = [
    [34, 24, 12, 9.5, 4, true, 0, 'ভাই ভাই স্টোর', 'VAI VAI STORE'],
    [-22, 24, 11, 9.5, 4, false, 3, 'বিক্রমপুর বেকারি', 'BIKRAMPUR BAKERY'],
    [18, 92, 12, 10, 4, false, 4, 'ঢাকা ফার্মেসি', 'NARAYANGANJ PHARMACY'],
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

  // Repeated residential & commercial mid-rise city blocks batched via GPU InstancedMesh!
  const instancedBlockSpecs: Array<[number, number, number, number, number, number, number, boolean]> = [
    // Relocated clear of Railway Corridor (z=32.95), 1 No. Rail Gate (x=42), and Swarnapatti (z=59)
    [22, 82, 11, 9.5, 15.5, 0, 0xd8cbb6, true],
    [-78, 56, 12, 10, 15.8, 0, 0xb6725a, true],
    [18, -22, 10.5, 9, 15.2, 0, 0xd8b88a, true],
    // Dense authentic Bangladeshi urban skyline blocks flanking Sadar, Fatullah, Bandar & Rupganj
    [56, 20, 11, 9, 12.8, 0, 0xb8c7bc, true],
    [46, 86, 12, 10, 14.5, 0, 0xd1b398, true],
    [32, 82, 10, 9, 11.8, 0, 0xbfa388, true],
    [-78, 108, 11, 9, 13.4, 0, 0xb6c2cc, true],
    [46, 118, 12, 9.5, 15.0, 0, 0xc99c87, true],
    [-26, 112, 11, 9.5, 12.6, 0, 0xd6cab6, true],
    [-26, 134, 12, 10, 14.2, 0, 0xb26d56, true],
    [36, 126, 11, 9, 13.0, 0, 0xc3cfc5, true],
    [24, 184, 12, 9.5, 14.0, 0, 0xcbb89d, true],
    [42, 182, 11, 9, 11.6, 0, 0xaab8c4, true],
    [168, 26, 11, 9, 11.5, 0, 0xd5c7b2, true],
    [168, 48, 12, 9.5, 12.8, 0, 0xc49a84, true],
    [168, 90, 11, 9, 11.2, 0, 0xbacbbd, true],
    [168, 132, 11, 9.5, 12.4, 0, 0xd4b98f, true],
    [186, -24, 10.5, 9, 11.0, 0, 0xb9745d, true],
    [186, -54, 11, 9, 12.2, 0, 0xd2c6b2, true],
    [-72, -160, 12, 9.5, 13.2, 0, 0xb9c4cd, true],
    [28, -206, 11, 9, 12.6, 0, 0xcfb99b, true],
  ];
  for (const [bx, bz, bw, bd, bh, brot, btint, addCol] of instancedBlockSpecs) {
    cityBlockQueue.push({ x: bx, z: bz, w: bw, d: bd, h: bh, rotY: brot, tintHex: btint, addCollider: addCol });
    if (addCol) {
      colliders.push({
        minX: bx - bw / 2,
        maxX: bx + bw / 2,
        minZ: bz - bd / 2,
        maxZ: bz + bd / 2,
        maxY: bh + 1.0,
        kind: 'building',
      });
    }
    minimapBuildings.push({ x: bx, z: bz, w: bw, d: bd, color: '#7a756c' });
  }

  // GPU-instanced concrete utility poles + merged sagging black electric & ISP cables framing Chashara Square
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
  chasharaPoles.forEach(([px, pz, rot], idx) => {
    poleQueue.push({ x: px, z: pz, armRotY: rot, hasTransformer: idx === 1 });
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
      chasharaPoles[a][0],
      chasharaPoles[a][1],
      chasharaPoles[b][0],
      chasharaPoles[b][1],
      6.95,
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
  colliders.push({ minX: -37.5, maxX: -20.5, minZ: -36.0, maxZ: -25.5, maxY: 8, kind: 'building' });
  minimapBuildings.push({ x: -29, z: -30, w: 18, d: 12, color: '#e5e0d5' });
  placeSign(
    clShaheed.macroGroup,
    -29,
    -13.2,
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

  // --- Chashara Railway Station (-68, 30) with Live Passing Express Train ---
  const clStation = makeCluster('sadar_station', 'sadar', -68, 30, 390, 220);
  const station = createRailwayStation(lCtx);
  station.position.set(-68, 0, 28);
  clStation.macroGroup.add(station);
  const expressTrain = station.getObjectByName('express_train') ?? null;
  if (expressTrain) {
    // Reparent directly to scene so the train stays visible crossing 2 No. & 1 No. Rail Gates!
    station.remove(expressTrain);
    expressTrain.position.set(-68, 0.22, 32.95);
    scene.add(expressTrain);
  }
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

  // --- Narayanganj Railway Corridor, 2 No. & 1 No. Rail Gates, Swarnapatti, Kalir Bazar & Hawker Stalls ---
  const clSwarnapatti = makeCluster('sadar_swarnapatti', 'sadar', -26, 59, 380, 220);
  const slCtx: StreetLifeContext = {
    scene,
    macroGroup: clSwarnapatti.macroGroup,
    detailGroup: clSwarnapatti.detailGroup,
    texLib,
    shadowTex,
    concreteMat,
    ironMat,
    colliders,
    walkables,
    minimapBuildings,
    minimapRoads,
    shelterAwnings,
  };
  const railGates = buildNarayanganjRailwayCorridor(slCtx);
  const lootableStores = buildSwarnapattiAndKalirBazar(slCtx);
  buildInstancedHawkerStallsAndCrowd(slCtx);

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

  // West Ferry Ghat on Shitalakshya Bank (dedicated cluster so it shifts to x=386, z=68 facing Bandar Ghat!)
  const clSadarFerry = makeCluster('sadar_ferry_west', 'sadar', 74, 68, 400, 220);
  const westGhat = createRiverGhat(lCtx, true);
  westGhat.position.set(74, 0, 68);
  clSadarFerry.macroGroup.add(westGhat);
  walkables.push({ minX: 70, maxX: 84, minZ: 62, maxZ: 74, height: -0.25, material: 'wood' });
  placeSign(
    clSadarFerry.macroGroup,
    70,
    60,
    -Math.PI / 2,
    'সদর / ৫ নং ফেরি ঘাট',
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
  const garageGlowTex = texLib.createSoftGlowTexture('#22d3ee');
  const garageGlowMat = new THREE.MeshBasicMaterial({
    map: garageGlowTex,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const gChasharaGlow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), garageGlowMat);
  gChasharaGlow.rotation.x = -Math.PI / 2;
  gChasharaGlow.position.set(-39, 0.04, 14.5);
  clChashara.macroGroup.add(gChasharaGlow);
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
  const gFatullahGlow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), garageGlowMat);
  gFatullahGlow.rotation.x = -Math.PI / 2;
  gFatullahGlow.position.set(25, 0.04, 154);
  clThana.macroGroup.add(gFatullahGlow);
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
    26,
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
    26,
    lCtx
  );
  gantry2.position.set(0, 0, -162);
  clExpress.macroGroup.add(gantry2);

  // Expressway median curb & palm trees for thrilling high-speed driving sense of velocity!
  for (let hz = -68; hz >= -285; hz -= 26) {
    if (Math.abs(hz + 178) < 16) continue;
    addPalm(clExpress.detailGroup, -17.5, hz, 10.5);
    addPalm(clExpress.detailGroup, 17.5, hz, 10.5);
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
  // 9C. EXPANDED NARAYANGANJ CHRONICLES LANDMARKS, PROPERTIES & SCENIC HILLS
  // =========================================================================
  const propertyMarkers: WorldBuildResult['propertyMarkers'] = [];

  // Connecting side spurs for new landmarks (keeps roads clean & drivable)
  addHighway(52, 35, 42, 8, 'EW', 2); // To 5 No. Ghat & Cargo
  addHighway(-34, 84, 68, 8, 'EW', 2); // To Jollarpar Lake Park
  addHighway(-42, 166, 84, 8, 'EW', 2); // To Panchabati BSCIC & Fatullah Garments
  addHighway(22, 102, 44, 8, 'EW', 2); // To Nitaiganj Bazar
  addHighway(22, -150, 44, 8, 'EW', 2); // To Jolshiri Luxury Duplex
  addHighway(-104, -70, 28, 9, 'EW', 2, '#424752'); // Link Road ext. to SP Office
  addHighway(-12, 214, 24, 8, 'EW', 2); // To Siddhirganj Thana

  // --- Khanpur 300-Bed Hospital (58, -19) ---
  const clHospital = makeCluster('sadar_khanpur_hosp', 'sadar', 58, -19, 380, 210);
  const hosp = createKhanpurHospital(lCtx);
  hosp.position.set(58, 0, -19);
  clHospital.macroGroup.add(hosp);
  const hospitalHealRing = hosp.getObjectByName('hospital_heal_ring') ?? null;
  const hospitalHealIcon = hosp.getObjectByName('hospital_heal_icon') ?? null;
  colliders.push({ minX: 46, maxX: 70, minZ: -24.5, maxZ: -13.5, maxY: 14, kind: 'building' });
  minimapBuildings.push({ x: 58, z: -19, w: 24, d: 11, color: '#cbd5e1' });
  placeSign(
    clHospital.macroGroup,
    58,
    -9.8,
    0,
    'খানপুর ৩০০ শয্যা হাসপাতাল',
    'KHANPUR 300-BED HOSPITAL',
    'EMERGENCY · HEALTH REFILL',
    '#7f1d1d',
    '#fecaca'
  );
  shelterAwnings.push({ x: 58, z: -12.2, radius: 6, label: 'Khanpur Hospital Portico' });

  // --- 5 No. Ghat Central River Port Terminal (68, 42) ---
  const clFiveGhat = makeCluster('sadar_five_ghat', 'sadar', 68, 42, 420, 240);
  const fivePort = createFiveNoGhatPort(lCtx);
  fivePort.position.set(69, 0, 42);
  clFiveGhat.macroGroup.add(fivePort);
  colliders.push({ minX: 61, maxX: 70, minZ: 34, maxZ: 50, maxY: 6, kind: 'building' });
  minimapBuildings.push({ x: 68, z: 42, w: 12, d: 20, color: '#3b82f6' });
  placeSign(
    clFiveGhat.macroGroup,
    59,
    42,
    -Math.PI / 2,
    '৫ নং ঘাট নদীবন্দর',
    '5 NO. GHAT RIVER PORT',
    'CENTRAL LAUNCH TERMINAL',
    '#0c4a6e',
    '#7dd3fc',
    true
  );

  // --- Govt. Mohila College (-108, -24) ---
  const clMohila = makeCluster('sadar_mohila', 'sadar', -108, -24, 380, 210);
  const mohila = createZamindarPalace(lCtx, 'cream', 0.68);
  mohila.position.set(-108, 0, -24);
  clMohila.macroGroup.add(mohila);
  colliders.push({ minX: -120, maxX: -96, minZ: -30, maxZ: -18, maxY: 9, kind: 'building' });
  minimapBuildings.push({ x: -108, z: -24, w: 22, d: 10, color: '#d4c8b4' });
  placeSign(
    clMohila.macroGroup,
    -102,
    -10,
    0,
    'সরকারি মহিলা কলেজ',
    'GOVT. MOHILA COLLEGE',
    'CHASHARA · NARAYANGANJ',
    '#581c87',
    '#e9d5ff'
  );
  addTree(clMohila.detailGroup, -122, -16, 1.1, false);

  // --- Jollarpar Lake Park (-62, 84) ---
  const clJollarpar = makeCluster('sadar_jollarpar', 'sadar', -62, 84, 380, 210);
  const jPark = createSheikhRussellPark(lCtx);
  jPark.scale.set(0.86, 1, 0.84);
  jPark.position.set(-62, 0, 84);
  clJollarpar.macroGroup.add(jPark);
  minimapParks.push({ x: -62, z: 84, w: 34, d: 30, color: '#2f6a3f' });
  placeSign(
    clJollarpar.macroGroup,
    -44,
    84,
    Math.PI / 2,
    'জল্লারপাড় লেক পার্ক',
    'JOLLARPAR LAKE PARK',
    'WALKWAY & URBAN LAKE',
    '#064e3b',
    '#6ee7b7'
  );
  addTree(clJollarpar.detailGroup, -78, 72, 1.15, true, 0.18);
  addPalm(clJollarpar.detailGroup, -48, 96, 10.5, 0.18);

  // --- Panchabati BSCIC Industrial Estate (-88, 160) ---
  const clBscic = makeCluster('sadar_bscic', 'sadar', -88, 160, 420, 220);
  const bscic = createAdamjeeEPZ(lCtx);
  bscic.scale.set(0.75, 0.85, 0.78);
  bscic.position.set(-90, 0, 160);
  clBscic.macroGroup.add(bscic);
  colliders.push({ minX: -108, maxX: -72, minZ: 148, maxZ: 172, maxY: 12, kind: 'building' });
  minimapBuildings.push({ x: -90, z: 160, w: 32, d: 20, color: '#64748b' });
  placeSign(
    clBscic.macroGroup,
    -70,
    154,
    Math.PI / 2,
    'পঞ্চবটি বিসিক',
    'PANCHABATI BSCIC',
    'INDUSTRIAL EXPORT ZONE',
    '#1e293b',
    '#94a3b8'
  );

  // --- Nitaiganj Wholesale Bazar (48, 102) ---
  const clNitaiganj = makeCluster('sadar_nitaiganj', 'sadar', 48, 102, 390, 210);
  const nitai = createBhultaGausiaMarket(lCtx);
  nitai.scale.set(0.78, 0.85, 0.82);
  nitai.rotation.y = -Math.PI / 2;
  nitai.position.set(50, 0, 102);
  clNitaiganj.macroGroup.add(nitai);
  colliders.push({ minX: 42, maxX: 58, minZ: 88, maxZ: 116, maxY: 11, kind: 'building' });
  minimapBuildings.push({ x: 50, z: 102, w: 14, d: 24, color: '#b45309' });
  placeSign(
    clNitaiganj.macroGroup,
    38,
    102,
    -Math.PI / 2,
    'নিতাইগঞ্জ বাজার',
    'NITAIGANJ WHOLESALE',
    'HISTORIC TRADE HUB',
    '#78350f',
    '#fde68a'
  );

  // --- SP Office (Link Road West, -116, -92) ---
  const clSpOffice = makeCluster('sadar_sp_office', 'sadar', -116, -92, 400, 210);
  const spVis = createDcOffice(lCtx);
  spVis.scale.set(0.76, 0.86, 0.8);
  spVis.position.set(-116, 0, -90);
  clSpOffice.macroGroup.add(spVis);
  colliders.push({ minX: -128, maxX: -104, minZ: -98, maxZ: -82, maxY: 11, kind: 'building' });
  minimapBuildings.push({ x: -116, z: -90, w: 22, d: 12, color: '#1e3a8a' });
  placeSign(
    clSpOffice.macroGroup,
    -114,
    -76,
    0,
    'পুলিশ সুপারের কার্যালয়',
    'NARAYANGANJ SP OFFICE',
    'DISTRICT POLICE HEADQUARTERS',
    '#172554',
    '#93c5fd'
  );

  // --- Siddhirganj Thana (-28, 214) ---
  const clSiddhirganj = makeCluster('sadar_siddhirganj_thana', 'sadar', -28, 214, 400, 210);
  const sThana = createFatullahThana(lCtx, sirenBeacons);
  sThana.scale.setScalar(0.84);
  sThana.rotation.y = Math.PI / 2;
  sThana.position.set(-30, 0, 214);
  clSiddhirganj.macroGroup.add(sThana);
  colliders.push({ minX: -39, maxX: -21, minZ: 206, maxZ: 222, maxY: 8, kind: 'building' });
  minimapBuildings.push({ x: -30, z: 214, w: 16, d: 14, color: '#1d4ed8' });
  placeSign(
    clSiddhirganj.macroGroup,
    -18,
    208,
    Math.PI / 2,
    'সিদ্ধিরগঞ্জ থানা',
    'SIDDHIRGANJ THANA',
    'POLICE STATION · PATROL UNIT',
    '#1e3a8a',
    '#bfdbfe'
  );

  // --- Chashara Style Shop / Fashion Boutique (-22, 16) ---
  const styleShop = createStyleShop(lCtx);
  styleShop.position.set(-22, 0, 14.5);
  styleShop.rotation.y = Math.PI;
  clChashara.macroGroup.add(styleShop);
  colliders.push({ minX: -27.8, maxX: -16.2, minZ: 10.4, maxZ: 18.6, maxY: 7, kind: 'building' });
  minimapBuildings.push({ x: -22, z: 14.5, w: 11.5, d: 8.2, color: '#be185d' });
  placeSign(
    clChashara.macroGroup,
    -22,
    8.2,
    Math.PI,
    'চাষাঢ়া স্টাইল শপ',
    'STYLE SHOP & WARDROBE',
    'OUTFITS & SHOWROOM',
    '#831843',
    '#fbcfe8'
  );
  shelterAwnings.push({ x: -22, z: 9.2, radius: 5, label: 'Style Shop Awning' });

  // --- 4 Purchasable Property / Safehouse Buildings + Glowing Floating House Markers ---
  const propPlacements: Array<{
    id: string;
    variant: 'cafe' | 'cargo' | 'garments' | 'duplex';
    bx: number;
    bz: number;
    mx: number;
    mz: number;
    bn: string;
    en: string;
    sub: string;
    cluster: ZoneCluster;
    w: number;
    d: number;
  }> = [
    {
      id: 'prop_rooftop_cafe',
      variant: 'cafe',
      bx: 34,
      bz: -20,
      mx: 34,
      mz: -13.2,
      bn: 'চাষাঢ়া রুফটপ ক্যাফে',
      en: 'CHASHARA ROOFTOP CAFE',
      sub: '৳4,000 · +৳240/MIN',
      cluster: clChashara,
      w: 11,
      d: 9,
    },
    {
      id: 'prop_cargo',
      variant: 'cargo',
      bx: 64,
      bz: 21,
      mx: 64,
      mz: 28,
      bn: 'শীতলক্ষ্যা কার্গো',
      en: 'SHITALAKSHYA CARGO',
      sub: '৳9,000 · +৳560/MIN',
      cluster: clFiveGhat,
      w: 15,
      d: 10,
    },
    {
      id: 'prop_garments',
      variant: 'garments',
      bx: -54,
      bz: 178,
      mx: -54,
      mz: 169.5,
      bn: 'ফতুল্লা গার্মেন্টস',
      en: 'FATULLAH GARMENTS',
      sub: '৳16,000 · +৳1,050/MIN',
      cluster: clBscic,
      w: 22,
      d: 12,
    },
    {
      id: 'prop_duplex',
      variant: 'duplex',
      bx: 48,
      bz: -150,
      mx: 38.5,
      mz: -150,
      bn: 'জলসিঁড়ি লাক্সারি ডুপ্লেক্স',
      en: 'JOLSHIRI LUXURY DUPLEX',
      sub: '৳28,000 · +৳1,900/MIN',
      cluster: clExpress,
      w: 15,
      d: 11,
    },
  ];

  for (const pp of propPlacements) {
    const pb = createPropertyBuilding(lCtx, pp.variant);
    pb.position.set(pp.bx, 0, pp.bz);
    pp.cluster.macroGroup.add(pb);
    colliders.push({
      minX: pp.bx - pp.w / 2,
      maxX: pp.bx + pp.w / 2,
      minZ: pp.bz - pp.d / 2,
      maxZ: pp.bz + pp.d / 2,
      maxY: 12,
      kind: 'building',
    });
    minimapBuildings.push({ x: pp.bx, z: pp.bz, w: pp.w, d: pp.d, color: '#15803d' });
    placeSign(pp.cluster.macroGroup, pp.mx, pp.mz - 2.2, 0, pp.bn, pp.en, pp.sub, '#14532d', '#86efac');
    const pm = createPropertyMarker(false);
    pm.group.position.set(pp.mx, 0, pp.mz);
    scene.add(pm.group);
    propertyMarkers.push({ propertyId: pp.id, x: pp.mx, z: pp.mz, ...pm });
  }

  // --- Natural Undulating Grassy Perimeter Hills (expanded to massive 2.1km x 2.36km horizon!) ---
  const hillMatWest = new THREE.MeshLambertMaterial({
    map: texLib.createGrassTexture(8, 8),
    color: 0x899474,
  });
  const hillMatEast = new THREE.MeshLambertMaterial({
    map: texLib.createGrassTexture(8, 8),
    color: 0x7b9368,
  });
  const hillSpecs: Array<[number, number, number, number, number, boolean]> = [
    [-640, -680, 145, 34, 190, true],
    [-630, 60, 130, 28, 175, true],
    [-620, 740, 145, 32, 185, true],
    [-360, -1380, 190, 42, 140, true],
    [120, -1400, 180, 38, 135, true],
    [840, -1390, 210, 44, 150, false],
    [1720, -640, 160, 48, 240, false],
    [1740, 120, 175, 44, 260, false],
    [1720, 820, 165, 42, 240, false],
    [-120, 1240, 190, 36, 130, true],
    [820, 1220, 210, 38, 140, false],
  ];
  hillSpecs.forEach(([hx, hz, rx, hh, rz, isWest], idx) => {
    const hill = createScenicHill(isWest ? hillMatWest : hillMatEast, rx, hh, rz, idx * 1.9 + 0.7);
    hill.position.set(hx, -0.35, hz);
    scene.add(hill);
  });

  // =========================================================================
  // 9B. RIGID HUB-OFFSET EXPANSION PASS (~4.2x LINEAR / ~17x AREA!)
  // Shifts every outer ZoneCluster, collider, walkable, awning, garage, legal venue,
  // property marker, and instanced queue item by its exact hub offset (dx, dz).
  // =========================================================================
  for (const cl of clusters) {
    const [dx, dz] = getZoneShift(cl.centerX, cl.centerZ);
    if (dx === 0 && dz === 0) continue;
    cl.centerX += dx;
    cl.centerZ += dz;
    cl.macroGroup.position.x += dx;
    cl.macroGroup.position.z += dz;
    cl.detailGroup.position.x += dx;
    cl.detailGroup.position.z += dz;
  }
  for (const c of colliders) {
    const [dx, dz] = getZoneShift((c.minX + c.maxX) * 0.5, (c.minZ + c.maxZ) * 0.5);
    c.minX += dx;
    c.maxX += dx;
    c.minZ += dz;
    c.maxZ += dz;
  }
  for (const w of walkables) {
    const [dx, dz] = getZoneShift((w.minX + w.maxX) * 0.5, (w.minZ + w.maxZ) * 0.5);
    w.minX += dx;
    w.maxX += dx;
    w.minZ += dz;
    w.maxZ += dz;
  }
  for (const b of minimapBuildings) {
    const [dx, dz] = getZoneShift(b.x, b.z);
    b.x += dx;
    b.z += dz;
  }
  for (const p of minimapParks) {
    const [dx, dz] = getZoneShift(p.x, p.z);
    p.x += dx;
    p.z += dz;
  }
  // Register Mayadip Island park AFTER the shift loop so it isn't double-shifted
  minimapParks.push({ x: islandCenter.x, z: islandCenter.z, w: 62, d: 62, color: '#458046' });

  for (const a of shelterAwnings) {
    const [dx, dz] = getZoneShift(a.x, a.z);
    a.x += dx;
    a.z += dz;
  }
  for (const g of garages) {
    const [dx, dz] = getZoneShift(g.x, g.z);
    g.x += dx;
    g.z += dz;
  }
  for (const v of legalVenues) {
    const [dx, dz] = getZoneShift(v.x, v.z);
    v.x += dx;
    v.z += dz;
  }
  for (const pm of propertyMarkers) {
    const [dx, dz] = getZoneShift(pm.x, pm.z);
    pm.x += dx;
    pm.z += dz;
    pm.group.position.set(pm.x, 0, pm.z);
  }
  for (const t of treeQueue) {
    const [dx, dz] = getZoneShift(t.x, t.z);
    t.x += dx;
    t.z += dz;
  }
  for (const p of palmQueue) {
    const [dx, dz] = getZoneShift(p.x, p.z);
    p.x += dx;
    p.z += dz;
  }
  for (const pl of poleQueue) {
    const [dx, dz] = getZoneShift(pl.x, pl.z);
    pl.x += dx;
    pl.z += dz;
  }
  for (const cb of cityBlockQueue) {
    const [dx, dz] = getZoneShift(cb.x, cb.z);
    cb.x += dx;
    cb.z += dz;
  }
  for (let i = 0; i + 5 < cableLineVerts.length; i += 6) {
    const mx = (cableLineVerts[i] + cableLineVerts[i + 3]) * 0.5;
    const mz = (cableLineVerts[i + 2] + cableLineVerts[i + 5]) * 0.5;
    const [dx, dz] = getZoneShift(mx, mz);
    cableLineVerts[i] += dx;
    cableLineVerts[i + 2] += dz;
    cableLineVerts[i + 3] += dx;
    cableLineVerts[i + 5] += dz;
  }

  // Build massive 4-lane & 6-lane highways, Jersey dividers, dual-arm streetlamps,
  // 3 drive-through toll plazas, 7 green directional gantries, 5 roadside markets,
  // lush paddy/mustard fields, freight rail spur & 420+ instanced roadside trees!
  buildMegaHighwaysAndScenery({
    scene,
    texLib,
    shadowTex,
    concreteMat,
    ironMat,
    colliders,
    minimapRoads,
    minimapParks,
    minimapBuildings,
    makeCluster: (id, upazila, cx, cz, macroR, detailR) =>
      makeCluster(id, upazila, cx, cz, macroR, detailR, false),
  });

  // Build 18 authentic Google Maps Narayanganj 3D landmarks (chunk-streamed, Free Fire optimized)
  buildNarayanganjAuthenticPois({
    texLib,
    concreteMat,
    brickMat: brickMats[0],
    marbleMat,
    ironMat,
    colliders,
    minimapBuildings,
    minimapParks,
    makeCluster: (id, upazila, cx, cz, macroR, detailR) =>
      makeCluster(id, upazila, cx, cz, macroR, detailR, false),
  });

  // =========================================================================
  // 10. FUNCTIONAL RIVER FERRIES & MAYADIP SPEEDBOAT (Mega-River Channels!)
  // =========================================================================
  // Shitalakshya Ferry (Hajiganj Ghat x=404 <-> Bandar Ghat x=496 at z=68)
  const sFerryVis = createFerryBarge(bdFlagTex, 'SHITALAKSHYA');
  sFerryVis.group.position.set(406, -1.12, 68);
  scene.add(sFerryVis.group);
  ferries.push({
    id: 'ferry_shitalakshya',
    kind: 'ferry',
    label: 'Shitalakshya Ferry',
    group: sFerryVis.group,
    ax: 404,
    az: 68,
    bx: 496,
    bz: 68,
    y: -1.12,
    deckOffsetY: 1.05,
    halfW: 7.4,
    halfD: 3.9,
    speed: 9.2,
    t: 0.08,
    dir: 1,
    waitTimer: 2.5,
    waitDuration: 4.5,
    lastX: 406,
    lastZ: 68,
    lanternMat: sFerryVis.lanternMat,
  });

  // Bishnandi Meghna River Ferry (scenic operating ferry at z=-938)
  const bFerryVis = createFerryBarge(bdFlagTex, 'BISHNANDI');
  bFerryVis.group.position.set(1198, -1.12, HWY_NORTH_EW_Z);
  scene.add(bFerryVis.group);
  ferries.push({
    id: 'ferry_bishnandi',
    kind: 'ferry',
    label: 'Bishnandi Meghna Ferry',
    group: bFerryVis.group,
    ax: 1196,
    az: HWY_NORTH_EW_Z,
    bx: 1340,
    bz: HWY_NORTH_EW_Z,
    y: -1.12,
    deckOffsetY: 1.05,
    halfW: 7.4,
    halfD: 3.9,
    speed: 10.5,
    t: 0.02,
    dir: 1,
    waitTimer: 4.0,
    waitDuration: 5.0,
    lastX: 1198,
    lastZ: HWY_NORTH_EW_Z,
    lanternMat: bFerryVis.lanternMat,
  });

  // Mayadip Island Speedboat (shuttles smoothly between Baidyer Bazar Jetty & Mayadip Island!)
  const sbVis = createSpeedboat();
  sbVis.group.position.set(1188, -1.06, 722);
  sbVis.group.rotation.y = Math.PI / 2;
  scene.add(sbVis.group);
  ferries.push({
    id: 'speedboat_mayadip',
    kind: 'speedboat',
    label: 'Mayadip Speedboat',
    group: sbVis.group,
    ax: 1188,
    az: 722,
    bx: 1204,
    bz: 722,
    y: -1.06,
    deckOffsetY: 0.9,
    halfW: 2.2,
    halfD: 1.8,
    speed: 11.5,
    t: 0,
    dir: 1,
    waitTimer: 3.0,
    waitDuration: 3.5,
    lastX: 1188,
    lastZ: 722,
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

  // Rupganj 6-Lane Expressway high-speed cars (Chashara -> Bhulta Interchange)!
  const expressLoop = [
    { x: 6.2, z: -48 },
    { x: 6.2, z: HWY_NORTH_EW_Z + 12 },
    { x: -6.2, z: HWY_NORTH_EW_Z + 12 },
    { x: -6.2, z: -48 },
  ];
  addTraffic('car', expressLoop, 0, 0.15, 25, 0x2563eb);
  addTraffic('car', expressLoop, 0, 0.6, 27, 0xf8fafc);
  addTraffic('car', expressLoop, 2, 0.35, 26, 0xe5e7eb);
  addTraffic('cng', expressLoop, 2, 0.78, 14, 'THA 14-8821');

  // Bangabandhu Road 4-Lane South Highway (Chashara -> Nagar Bhaban -> Nitaiganj -> 3rd Bridge)!
  const southLoop = [
    { x: 5.0, z: 88 },
    { x: 5.0, z: BRIDGE_THIRD_SHITALAKSHYA_Z - 14 },
    { x: -5.0, z: BRIDGE_THIRD_SHITALAKSHYA_Z - 14 },
    { x: -5.0, z: 88 },
  ];
  addTraffic('car', southLoop, 0, 0.2, 22, 0xd97706);
  addTraffic('cng', southLoop, 0, 0.65, 13, 'THA 13-7740');
  addTraffic('car', southLoop, 2, 0.4, 24, 0x3b82f6);

  // Dhaka–Chattogram 6-Lane Highway N1 crossing Kanchpur Bridge (z = -560)!
  const n1Loop = [
    { x: -380, z: BRIDGE_KANCHPUR_Z + 5.8 },
    { x: HWY_SONARGAON_NS_X - 10, z: BRIDGE_KANCHPUR_Z + 5.8 },
    { x: HWY_SONARGAON_NS_X - 10, z: BRIDGE_KANCHPUR_Z - 5.8 },
    { x: -380, z: BRIDGE_KANCHPUR_Z - 5.8 },
  ];
  addTraffic('car', n1Loop, 0, 0.18, 26, 0x10b981);
  addTraffic('car', n1Loop, 0, 0.62, 28, 0xef4444);
  addTraffic('car', n1Loop, 2, 0.38, 25, 0xf59e0b);
  addTraffic('cng', n1Loop, 2, 0.8, 14, 'THA 15-3029');

  // Old Dhaka–Narayanganj Road (Panchabati -> Fatullah -> Pagla)
  addTraffic(
    'cng',
    [
      { x: HWY_OLD_DHAKA_X - 3.5, z: 210 },
      { x: HWY_OLD_DHAKA_X - 3.5, z: BRIDGE_KANCHPUR_Z + 22 },
      { x: HWY_OLD_DHAKA_X + 3.5, z: BRIDGE_KANCHPUR_Z + 22 },
      { x: HWY_OLD_DHAKA_X + 3.5, z: 210 },
    ],
    0,
    0.45,
    13,
    'THA 17-2204'
  );

  // Nawab Salimullah Road (Hajiganj -> Siddhirganj -> Adamjee EPZ)
  addTraffic(
    'car',
    [
      { x: HWY_NAWAB_SALIMULLAH_X + 3.6, z: 20 },
      { x: HWY_NAWAB_SALIMULLAH_X + 3.6, z: BRIDGE_KANCHPUR_Z + 22 },
      { x: HWY_NAWAB_SALIMULLAH_X - 3.6, z: BRIDGE_KANCHPUR_Z + 22 },
      { x: HWY_NAWAB_SALIMULLAH_X - 3.6, z: 20 },
    ],
    0,
    0.3,
    21,
    0x64748b
  );

  // Bandar Riverbank Avenue traffic (Kanchpur Stand <-> 3rd Shitalakshya Bridge)
  addTraffic(
    'cng',
    [
      { x: HWY_BANDAR_NS_X - 3.2, z: BRIDGE_KANCHPUR_Z + 30 },
      { x: HWY_BANDAR_NS_X - 3.2, z: BRIDGE_THIRD_SHITALAKSHYA_Z - 16 },
      { x: HWY_BANDAR_NS_X + 3.2, z: BRIDGE_THIRD_SHITALAKSHYA_Z - 16 },
      { x: HWY_BANDAR_NS_X + 3.2, z: BRIDGE_KANCHPUR_Z + 30 },
    ],
    0,
    0.55,
    12,
    'THA 16-5120'
  );

  // =========================================================================
  // 12. INTERACTIVE CHECKPOINTS FOR ALL DISTRICT LANDMARKS!
  // =========================================================================
  for (const lm of DISTRICT_LANDMARKS) {
    if (lm.kind === 'property') continue; // Properties use glowing 3D House pickup icons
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

  // =========================================================================
  // 13. FLUSH GPU INSTANCED MESHES (Trees, Palms, Electric Poles, Cables & City Blocks)
  // Collapses hundreds of repeated draw calls down to ~15 ultra-fast GPU batches!
  // =========================================================================
  const instDummy = new THREE.Object3D();
  const instColor = new THREE.Color();
  const blobShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const unitShadowGeo = new THREE.PlaneGeometry(1, 1);
  unitShadowGeo.rotateX(-Math.PI / 2);

  // 13A. Instanced Mango & Krishnachura Trees (low-poly smooth-shaded foliage + ground blob shadows)
  if (treeQueue.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 3.1, 7);
    trunkGeo.computeVertexNormals();
    const canopyGeo = new THREE.IcosahedronGeometry(1.95, 1);
    canopyGeo.computeVertexNormals();

    const mangoList = treeQueue.filter((t) => !t.isFlame);
    const flameList = treeQueue.filter((t) => t.isFlame);

    const trunkInst = new THREE.InstancedMesh(trunkGeo, barkMat, treeQueue.length);
    const shadowInst = new THREE.InstancedMesh(unitShadowGeo, blobShadowMat, treeQueue.length);

    treeQueue.forEach((t, i) => {
      instDummy.position.set(t.x, t.baseY + 1.5 * t.sc, t.z);
      instDummy.rotation.set(0, t.rotY, 0);
      instDummy.scale.set(t.sc, t.sc, t.sc);
      instDummy.updateMatrix();
      trunkInst.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(t.x, t.baseY + 0.03, t.z);
      instDummy.rotation.set(0, 0, 0);
      const sr = 6.2 * t.sc;
      instDummy.scale.set(sr, 1, sr);
      instDummy.updateMatrix();
      shadowInst.setMatrixAt(i, instDummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    shadowInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    shadowInst.computeBoundingSphere();
    scene.add(trunkInst, shadowInst);

    const emitCanopyBatch = (
      list: typeof treeQueue,
      mat: THREE.Material,
      tints: number[]
    ) => {
      if (list.length === 0) return;
      // 3 overlapping organic puffs per tree = rich South Asian crown in 1 draw call!
      const inst = new THREE.InstancedMesh(canopyGeo, mat, list.length * 3);
      let k = 0;
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        const cos = Math.cos(t.rotY);
        const sin = Math.sin(t.rotY);
        // Main wide lower crown
        instDummy.position.set(t.x, t.baseY + 3.85 * t.sc, t.z);
        instDummy.rotation.set(0.08, t.rotY, -0.05);
        instDummy.scale.set(1.22 * t.sc, 0.86 * t.sc, 1.16 * t.sc);
        instDummy.updateMatrix();
        inst.setMatrixAt(k, instDummy.matrix);
        instColor.setHex(tints[i % tints.length]);
        inst.setColorAt(k, instColor);
        k++;
        // Side lobe
        instDummy.position.set(t.x + cos * 1.15 * t.sc, t.baseY + 4.35 * t.sc, t.z + sin * 1.15 * t.sc);
        instDummy.rotation.set(-0.12, t.rotY + 1.4, 0.1);
        instDummy.scale.set(0.86 * t.sc, 0.68 * t.sc, 0.84 * t.sc);
        instDummy.updateMatrix();
        inst.setMatrixAt(k, instDummy.matrix);
        instColor.setHex(tints[(i + 1) % tints.length]);
        inst.setColorAt(k, instColor);
        k++;
        // Upper sunlit cap
        instDummy.position.set(t.x - cos * 0.55 * t.sc, t.baseY + 5.15 * t.sc, t.z - sin * 0.55 * t.sc);
        instDummy.rotation.set(0.15, t.rotY + 2.6, 0.08);
        instDummy.scale.set(0.82 * t.sc, 0.66 * t.sc, 0.78 * t.sc);
        instDummy.updateMatrix();
        inst.setMatrixAt(k, instDummy.matrix);
        instColor.setHex(tints[(i + 2) % tints.length]);
        inst.setColorAt(k, instColor);
        k++;
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      scene.add(inst);
    };

    emitCanopyBatch(
      mangoList,
      new THREE.MeshLambertMaterial({ map: mangoLeafTex, color: 0xffffff }),
      [0xdde5d3, 0xffffff, 0xc3cfb8]
    );
    emitCanopyBatch(
      flameList,
      new THREE.MeshLambertMaterial({ map: flameLeafTex, color: 0xffffff }),
      [0xfff0e0, 0xf2d9c6, 0xe8cfb8]
    );
  }

  // 13B. Instanced Coconut Palm Trees (trunks + 6 arched alpha-cutout pinnate fronds each + blob shadows)
  if (palmQueue.length > 0) {
    const pTrunkGeo = new THREE.CylinderGeometry(0.14, 0.34, 1.0, 6);
    pTrunkGeo.translate(0, 0.5, 0);
    pTrunkGeo.computeVertexNormals();

    // Gently arched pinnate frond plane (pivot at palm hub base)
    const frondGeo = new THREE.PlaneGeometry(1.55, 3.6, 1, 3);
    const fPos = frondGeo.attributes.position as THREE.BufferAttribute;
    for (let vi = 0; vi < fPos.count; vi++) {
      const y = fPos.getY(vi) + 1.8; // shift 0..3.6 from base to tip
      const u = y / 3.6;
      const archZ = u * u * 1.45;
      fPos.setY(vi, y);
      fPos.setZ(vi, archZ);
    }
    frondGeo.computeVertexNormals();

    const pTrunkInst = new THREE.InstancedMesh(pTrunkGeo, treeMats.palmBarkMat, palmQueue.length);
    const pShadowInst = new THREE.InstancedMesh(unitShadowGeo, blobShadowMat, palmQueue.length);
    const frondsPerPalm = 6;
    const pFrondInst = new THREE.InstancedMesh(
      frondGeo,
      treeMats.palmFrondMat,
      palmQueue.length * frondsPerPalm
    );

    let fk = 0;
    palmQueue.forEach((p, i) => {
      const lean = 0.08;
      instDummy.position.set(p.x, p.baseY, p.z);
      instDummy.rotation.set(lean * Math.cos(p.rotY), p.rotY, lean * Math.sin(p.rotY));
      instDummy.scale.set(1, p.h, 1);
      instDummy.updateMatrix();
      pTrunkInst.setMatrixAt(i, instDummy.matrix);

      // Approximate trunk top under slight lean
      const topX = p.x - Math.sin(lean * Math.sin(p.rotY)) * p.h * 0.72;
      const topY = p.baseY + p.h * 0.96;
      const topZ = p.z + Math.sin(lean * Math.cos(p.rotY)) * p.h * 0.72;
      for (let f = 0; f < frondsPerPalm; f++) {
        const ang = p.rotY + (f / frondsPerPalm) * Math.PI * 2;
        const droop = f % 2 === 0 ? 1.08 : 1.32;
        instDummy.position.set(topX, topY, topZ);
        instDummy.rotation.order = 'YXZ';
        instDummy.rotation.set(droop, ang, 0);
        const fScale = 0.88 + (f % 3) * 0.08;
        instDummy.scale.set(fScale, fScale, fScale);
        instDummy.updateMatrix();
        pFrondInst.setMatrixAt(fk++, instDummy.matrix);
      }
      instDummy.rotation.order = 'XYZ';

      instDummy.position.set(p.x, p.baseY + 0.03, p.z);
      instDummy.rotation.set(0, 0, 0);
      instDummy.scale.set(4.8, 1, 4.8);
      instDummy.updateMatrix();
      pShadowInst.setMatrixAt(i, instDummy.matrix);
    });
    pTrunkInst.instanceMatrix.needsUpdate = true;
    pFrondInst.instanceMatrix.needsUpdate = true;
    pShadowInst.instanceMatrix.needsUpdate = true;
    pTrunkInst.computeBoundingSphere();
    pFrondInst.computeBoundingSphere();
    pShadowInst.computeBoundingSphere();
    scene.add(pTrunkInst, pFrondInst, pShadowInst);
  }

  // 13C. Instanced Concrete Utility Poles, Streetlamps, Night Glow Halos & 1 Merged Overhead Cable Mesh
  if (poleQueue.length > 0) {
    const shaftGeo = new THREE.CylinderGeometry(0.11, 0.21, 8.1, 6);
    shaftGeo.computeVertexNormals();
    const crossGeo = new THREE.BoxGeometry(1.55, 0.11, 0.11);
    const armGeo = new THREE.BoxGeometry(0.08, 0.08, 1.8);
    const bulbGeo = new THREE.BoxGeometry(0.42, 0.12, 0.26);
    const txGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.0, 8);
    txGeo.computeVertexNormals();

    const sharedBulbMat = new THREE.MeshStandardMaterial({
      color: 0xffe4ad,
      emissive: new THREE.Color(0xffb44c),
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    refs.lampBulbMats.push(sharedBulbMat);

    const lampPoolMat = new THREE.MeshBasicMaterial({
      map: lampGlowTex,
      color: 0xffb24a,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const poleShaftInst = new THREE.InstancedMesh(shaftGeo, poleConcreteMat, poleQueue.length);
    const poleCrossInst = new THREE.InstancedMesh(crossGeo, ironMat, poleQueue.length);
    const poleArmInst = new THREE.InstancedMesh(armGeo, ironMat, poleQueue.length);
    const poleBulbInst = new THREE.InstancedMesh(bulbGeo, sharedBulbMat, poleQueue.length);
    const poleGlowInst = new THREE.InstancedMesh(unitShadowGeo, lampPoolMat, poleQueue.length);
    const poleShadowInst = new THREE.InstancedMesh(unitShadowGeo, blobShadowMat, poleQueue.length);

    const txPoles = poleQueue.filter((p) => p.hasTransformer);
    const txInst =
      txPoles.length > 0
        ? new THREE.InstancedMesh(
            txGeo,
            new THREE.MeshLambertMaterial({ color: 0x454d55 }),
            txPoles.length
          )
        : null;
    let txIdx = 0;

    poleQueue.forEach((p, i) => {
      const cos = Math.cos(p.armRotY);
      const sin = Math.sin(p.armRotY);

      instDummy.position.set(p.x, 4.05, p.z);
      instDummy.rotation.set(0, p.armRotY, 0);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      poleShaftInst.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(p.x, 6.95, p.z);
      instDummy.updateMatrix();
      poleCrossInst.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(p.x + sin * 0.86, 7.65, p.z + cos * 0.86);
      instDummy.rotation.set(-0.22, p.armRotY, 0);
      instDummy.updateMatrix();
      poleArmInst.setMatrixAt(i, instDummy.matrix);

      const bx = p.x + sin * 1.66;
      const bz = p.z + cos * 1.66;
      instDummy.position.set(bx, 7.78, bz);
      instDummy.rotation.set(0, p.armRotY, 0);
      instDummy.updateMatrix();
      poleBulbInst.setMatrixAt(i, instDummy.matrix);

      // Soft warm ground light pool under every streetlamp (replaces dynamic PointLights!)
      instDummy.position.set(bx, 0.04, bz);
      instDummy.rotation.set(0, 0, 0);
      instDummy.scale.set(6.4, 1, 6.4);
      instDummy.updateMatrix();
      poleGlowInst.setMatrixAt(i, instDummy.matrix);

      instDummy.position.set(p.x, 0.025, p.z);
      instDummy.scale.set(1.5, 1, 1.5);
      instDummy.updateMatrix();
      poleShadowInst.setMatrixAt(i, instDummy.matrix);

      if (p.hasTransformer && txInst) {
        instDummy.position.set(p.x - sin * 0.45, 5.65, p.z - cos * 0.45);
        instDummy.rotation.set(0, p.armRotY, 0);
        instDummy.scale.set(1, 1, 1);
        instDummy.updateMatrix();
        txInst.setMatrixAt(txIdx++, instDummy.matrix);
      }
    });

    poleShaftInst.instanceMatrix.needsUpdate = true;
    poleCrossInst.instanceMatrix.needsUpdate = true;
    poleArmInst.instanceMatrix.needsUpdate = true;
    poleBulbInst.instanceMatrix.needsUpdate = true;
    poleGlowInst.instanceMatrix.needsUpdate = true;
    poleShadowInst.instanceMatrix.needsUpdate = true;
    poleShaftInst.computeBoundingSphere();
    poleCrossInst.computeBoundingSphere();
    poleArmInst.computeBoundingSphere();
    poleBulbInst.computeBoundingSphere();
    poleGlowInst.computeBoundingSphere();
    poleShadowInst.computeBoundingSphere();
    scene.add(poleShaftInst, poleCrossInst, poleArmInst, poleBulbInst, poleGlowInst, poleShadowInst);
    if (txInst) {
      txInst.instanceMatrix.needsUpdate = true;
      txInst.computeBoundingSphere();
      scene.add(txInst);
    }
  }

  if (cableLineVerts.length > 0) {
    const cableGeo = new THREE.BufferGeometry();
    cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cableLineVerts, 3));
    cableGeo.computeBoundingSphere();
    const cableLines = new THREE.LineSegments(
      cableGeo,
      new THREE.LineBasicMaterial({ color: 0x15181c })
    );
    scene.add(cableLines);
  }

  // 13D. Instanced Repeated Neighborhood City Blocks (4 draw calls for 27 Bangladeshi apartment buildings!)
  if (cityBlockQueue.length > 0) {
    const facadeTex = texLib.createCityBlockFacadeTexture();
    const blockFacadeMat = new THREE.MeshStandardMaterial({
      map: facadeTex.map,
      emissive: new THREE.Color(0xffc36d),
      emissiveMap: facadeTex.emissiveMap,
      emissiveIntensity: 0.08,
      roughness: 0.88,
      metalness: 0.02,
    });
    // Register in nightEmissiveWindows so ALL instanced city blocks glow warm at night together!
    refs.nightEmissiveWindows.push(blockFacadeMat);

    const blockBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const parapetGeo = new THREE.BoxGeometry(1.04, 0.65, 1.04);
    const tankGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.35, 8);
    tankGeo.computeVertexNormals();

    const blockWallInst = new THREE.InstancedMesh(blockBoxGeo, blockFacadeMat, cityBlockQueue.length);
    const blockParapetInst = new THREE.InstancedMesh(parapetGeo, concreteMat, cityBlockQueue.length);
    const blockTankInst = new THREE.InstancedMesh(tankGeo, tankBlackMat, cityBlockQueue.length);
    const blockShadowInst = new THREE.InstancedMesh(unitShadowGeo, blobShadowMat, cityBlockQueue.length);

    cityBlockQueue.forEach((b, i) => {
      instDummy.position.set(b.x, b.h * 0.5, b.z);
      instDummy.rotation.set(0, b.rotY, 0);
      instDummy.scale.set(b.w, b.h, b.d);
      instDummy.updateMatrix();
      blockWallInst.setMatrixAt(i, instDummy.matrix);
      instColor.setHex(b.tintHex);
      blockWallInst.setColorAt(i, instColor);

      instDummy.position.set(b.x, b.h + 0.32, b.z);
      instDummy.scale.set(b.w, 1, b.d);
      instDummy.updateMatrix();
      blockParapetInst.setMatrixAt(i, instDummy.matrix);

      // Authentic rooftop black plastic water tank (Gazi/RFL style!)
      instDummy.position.set(b.x + b.w * 0.24, b.h + 1.25, b.z - b.d * 0.22);
      instDummy.scale.set(1, 1, 1);
      instDummy.updateMatrix();
      blockTankInst.setMatrixAt(i, instDummy.matrix);

      // Baked ground contact AO skirt underneath each block
      instDummy.position.set(b.x, 0.025, b.z);
      instDummy.scale.set(b.w * 1.32, 1, b.d * 1.32);
      instDummy.updateMatrix();
      blockShadowInst.setMatrixAt(i, instDummy.matrix);
    });

    blockWallInst.instanceMatrix.needsUpdate = true;
    if (blockWallInst.instanceColor) blockWallInst.instanceColor.needsUpdate = true;
    blockParapetInst.instanceMatrix.needsUpdate = true;
    blockTankInst.instanceMatrix.needsUpdate = true;
    blockShadowInst.instanceMatrix.needsUpdate = true;
    blockWallInst.computeBoundingSphere();
    blockParapetInst.computeBoundingSphere();
    blockTankInst.computeBoundingSphere();
    blockShadowInst.computeBoundingSphere();
    scene.add(blockWallInst, blockParapetInst, blockTankInst, blockShadowInst);
  }

  // 14. Enterable Shopping Malls, Glass Luxury Showrooms & Multi-Story Rooftop Hotels
  buildAllEnterableInteriors({
    texLib,
    shadowTex,
    colliders,
    walkables,
    ramps,
    escalators,
    elevators,
    showroomStands,
    restaurants,
    boutiques,
    minimapBuildings,
    makeCluster,
  });

  return {
    colliders,
    walkables,
    ramps,
    escalators,
    elevators,
    showroomStands,
    restaurants,
    boutiques,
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
    speedboatJettyWest: { x: 1177, z: 722 },
    speedboatJettyEast: { x: 1212, z: 722 },
    shitalakshyaGhatWest: { x: 386, z: 68 },
    shitalakshyaGhatEast: { x: 514, z: 68 },
    bishnandiGhat: { x: 1175, z: HWY_NORTH_EW_Z },
    garages,
    garageVisuals,
    legalVenues,
    shelterAwnings,
    sirenBeacons,
    expressTrain,
    propertyMarkers,
    styleShopPos: { x: -22, z: 10 },
    hospitalPos: { x: 58, z: -10.8 },
    lootableStores,
    railGates,
    hospitalHealRing,
    hospitalHealIcon,
  };
}
