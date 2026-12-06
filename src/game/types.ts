import type * as THREE from 'three';

export type LightingMode = 'sunset' | 'night';

export type WeatherMode = 'clear' | 'rain';

export type WantedForce = 'none' | 'police' | 'rab' | 'bgb';

export type UpazilaId = 'sadar' | 'bandar' | 'sonargaon' | 'rupganj' | 'araihazar';

export type GraphicsQuality = 'smooth' | 'standard' | 'ultra';

export interface GraphicsPresetConfig {
  id: GraphicsQuality;
  label: string;
  shortLabel: string;
  pixelRatio: number;
  viewDistance: number;
  maxNpcs: number;
  fogDensityDay: number;
  fogDensityNight: number;
  cameraFar: number;
  rainFactor: number;
  showFireflies: boolean;
  cullScale: number;
  note: string;
}

export const GRAPHICS_ORDER: GraphicsQuality[] = ['smooth', 'standard', 'ultra'];

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  smooth: {
    id: 'smooth',
    label: 'Smooth',
    shortLabel: 'Smooth',
    pixelRatio: 0.75,
    viewDistance: 90,
    maxNpcs: 4,
    fogDensityDay: 0.0086,
    fogDensityNight: 0.0098,
    cameraFar: 165,
    rainFactor: 0.28,
    showFireflies: false,
    cullScale: 0.56,
    note: '0.75× res · 90m view · Max 4 NPCs · Zero-lag mobile 60 FPS',
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    shortLabel: 'Standard',
    pixelRatio: 1.0,
    viewDistance: 130,
    maxNpcs: 8,
    fogDensityDay: 0.0058,
    fogDensityNight: 0.0068,
    cameraFar: 245,
    rainFactor: 0.56,
    showFireflies: false,
    cullScale: 0.82,
    note: '1.0× res · 130m view · Max 8 NPCs · Balanced clarity & FPS',
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    shortLabel: 'Ultra',
    pixelRatio: 1.5,
    viewDistance: 200,
    maxNpcs: 99,
    fogDensityDay: 0.0036,
    fogDensityNight: 0.0044,
    cameraFar: 480,
    rainFactor: 1.0,
    showFireflies: true,
    cullScale: 1.25,
    note: '1.5× res · 200m view · Full NPCs & FX for PC',
  },
};

export type DriveMode =
  | 'foot'
  | 'rickshaw'
  | 'cng'
  | 'motorbike'
  | 'car'
  | 'suv'
  | 'supercar'
  | 'armored_boat'
  | 'helicopter';

export type BikeStyleId = 'r15' | 'ninja' | 'duke';

export interface GpsWaypoint {
  x: number;
  z: number;
  label: string;
  bn?: string;
  color?: string;
}

export interface PropertyDef {
  id: string;
  name: string;
  bn: string;
  zone: string;
  upazila: UpazilaId;
  description: string;
  price: number;
  incomePerMin: number;
  x: number;
  z: number;
  spawnX: number;
  spawnZ: number;
  accentColor: string;
}

export const PROPERTY_CATALOG: PropertyDef[] = [
  {
    id: 'prop_rooftop_cafe',
    name: 'Chashara Rooftop Cafe',
    bn: 'চাষাঢ়া রুফটপ ক্যাফে',
    zone: 'Chashara · Sadar',
    upazila: 'sadar',
    description: 'Open-air evening adda lounge overlooking Chashara Roundabout with steady college crowd.',
    price: 4000,
    incomePerMin: 240,
    x: 34,
    z: -14,
    spawnX: 28,
    spawnZ: -10,
    accentColor: '#f59e0b',
  },
  {
    id: 'prop_cargo',
    name: 'Shitalakshya Cargo',
    bn: 'শীতলক্ষ্যা কার্গো ঘাট',
    zone: '5 No. Ghat · Riverfront',
    upazila: 'sadar',
    description: 'River freight warehouse & lighterage dock handling cement and grain barges across the river.',
    price: 9000,
    incomePerMin: 560,
    x: 376,
    z: 28,
    spawnX: 368,
    spawnZ: 28,
    accentColor: '#38bdf8',
  },
  {
    id: 'prop_garments',
    name: 'Fatullah Garments',
    bn: 'ফতুল্লা গার্মেন্টস ফ্যাক্টরি',
    zone: 'Panchabati BSCIC · Fatullah',
    upazila: 'sadar',
    description: 'Export-grade knitwear floor operating 24/7 shipments along the Dhaka–Narayanganj highway.',
    price: 16000,
    incomePerMin: 1050,
    x: -234,
    z: 229.5,
    spawnX: -220,
    spawnZ: 220,
    accentColor: '#10b981',
  },
  {
    id: 'prop_duplex',
    name: 'Jolshiri Luxury Duplex',
    bn: 'জলসিঁড়ি লাক্সারি ডুপ্লেক্স',
    zone: 'Jolshiri Abashon · Rupganj',
    upazila: 'rupganj',
    description: 'Gated penthouse safehouse with rooftop lounge & private expressway access in Rupganj.',
    price: 28000,
    incomePerMin: 1900,
    x: 38.5,
    z: -770,
    spawnX: 28,
    spawnZ: -770,
    accentColor: '#a78bfa',
  },
];

export interface OutfitDef {
  id: string;
  name: string;
  bn: string;
  style: string;
  price: number;
  topHex: string;
  collarHex: string;
  pantsHex: string;
  shoeHex: string;
  accentHex: string;
  hasSunglasses?: boolean;
}

export const OUTFIT_CATALOG: OutfitDef[] = [
  {
    id: 'street_jacket',
    name: 'Chashara Street Jacket',
    bn: 'স্ট্রিট জ্যাকেট',
    style: 'Charcoal bomber & olive cargos',
    price: 0,
    topHex: '#252b34',
    collarHex: '#b45309',
    pantsHex: '#31372c',
    shoeHex: '#e2ddd5',
    accentHex: '#d97706',
  },
  {
    id: 'heritage_kurta',
    name: 'Shonar Panjabi',
    bn: 'সোনার পাঞ্জাবি',
    style: 'Terracotta cotton kurta & indigo jeans',
    price: 350,
    topHex: '#9e4730',
    collarHex: '#c88c4b',
    pantsHex: '#253142',
    shoeHex: '#4a3525',
    accentHex: '#d9a441',
  },
  {
    id: 'monsoon_denim',
    name: 'Riverfront Denim',
    bn: 'ডেনিম ক্যাজুয়াল',
    style: 'Faded indigo jacket & khaki chinos',
    price: 600,
    topHex: '#2e4a6b',
    collarHex: '#d8d2c7',
    pantsHex: '#7d6e58',
    shoeHex: '#e5e7eb',
    accentHex: '#60a5fa',
  },
  {
    id: 'bikel_hoodie',
    name: 'Bikel Emerald Hoodie',
    bn: 'এমেরাল্ড হুডি',
    style: 'Deep green fleece & dark joggers',
    price: 850,
    topHex: '#1b513e',
    collarHex: '#e2d8c5',
    pantsHex: '#1f2329',
    shoeHex: '#f5f5f4',
    accentHex: '#34d399',
  },
  {
    id: 'tactical_night',
    name: 'Night Ops Tactical',
    bn: 'ট্যাকটিক্যাল ব্ল্যাক',
    style: 'Matte obsidian utility vest & boots',
    price: 1500,
    topHex: '#15181d',
    collarHex: '#3f4754',
    pantsHex: '#181a1f',
    shoeHex: '#121316',
    accentHex: '#94a3b8',
  },
  {
    id: 'syndicate_blazer',
    name: 'River Baron Blazer',
    bn: 'এক্সিকিউটিভ ব্লেজার',
    style: 'Burgundy tailored suit & loafers',
    price: 2400,
    topHex: '#5e1f29',
    collarHex: '#f4ede1',
    pantsHex: '#1c1d22',
    shoeHex: '#2b1b14',
    accentHex: '#facc15',
    hasSunglasses: true,
  },
  {
    id: 'almas_leather',
    name: 'Almas Moto Leather',
    bn: 'লেদার জ্যাকেট ও জিন্স',
    style: 'Espresso leather jacket, raw denim & shades',
    price: 1150,
    topHex: '#3b2419',
    collarHex: '#e7e5e4',
    pantsHex: '#1f2d3d',
    shoeHex: '#1c1917',
    accentHex: '#f59e0b',
    hasSunglasses: true,
  },
  {
    id: 'eid_royal_panjabi',
    name: 'Royal White Panjabi',
    bn: 'রয়েল সাদা পাঞ্জাবি',
    style: 'Crisp ivory cotton panjabi & slate jeans',
    price: 750,
    topHex: '#ece8df',
    collarHex: '#b48a3c',
    pantsHex: '#1e293b',
    shoeHex: '#57361f',
    accentHex: '#eab308',
    hasSunglasses: false,
  },
  {
    id: 'shimanto_aviator',
    name: 'Shimanto Navy Bomber',
    bn: 'নেভি বম্বার ও সানগ্লাস',
    style: 'Midnight navy bomber, washed jeans & aviators',
    price: 1350,
    topHex: '#172a46',
    collarHex: '#fbbf24',
    pantsHex: '#334155',
    shoeHex: '#f1f5f9',
    accentHex: '#38bdf8',
    hasSunglasses: true,
  },
];

export interface FoodMenuItem {
  id: string;
  name: string;
  bn: string;
  description: string;
  price: number;
  healthRestore: number;
  staminaRestore: number;
  boostSeconds: number;
}

export const FOOD_MENU_CATALOG: FoodMenuItem[] = [
  {
    id: 'kacchi_biriyani',
    name: 'Basmati Kacchi Biriyani',
    bn: 'বাসমতি কাচ্চি বিরিয়ানি',
    description: 'Slow-cooked mutton kacchi with borhani · Full 100% restore',
    price: 380,
    healthRestore: 100,
    staminaRestore: 100,
    boostSeconds: 20,
  },
  {
    id: 'beef_tehari',
    name: 'Old Dhaka Beef Tehari',
    bn: 'বিফ তেহারি ও সালাদ',
    description: 'Mustard-oil aromatic tehari · Full 100% restore',
    price: 240,
    healthRestore: 100,
    staminaRestore: 100,
    boostSeconds: 15,
  },
  {
    id: 'grill_naan',
    name: 'Tandoori Grill & Butter Naan',
    bn: 'গ্রিল চিকেন ও নান রুটি',
    description: 'Charcoal quarter grill with garlic butter naan',
    price: 290,
    healthRestore: 100,
    staminaRestore: 100,
    boostSeconds: 18,
  },
  {
    id: 'cold_coffee',
    name: 'Skyline Iced Cold Coffee',
    bn: 'কোল্ড কফি ও ব্রাউনি',
    description: 'Chilled espresso shake · Full health & sprint boost',
    price: 180,
    healthRestore: 100,
    staminaRestore: 100,
    boostSeconds: 25,
  },
  {
    id: 'special_malai_chaa',
    name: 'Rooftop Special Malai Chaa',
    bn: 'স্পেশাল মালাই চা',
    description: 'Thick saffron malai tea · Quick 100% refresh',
    price: 90,
    healthRestore: 100,
    staminaRestore: 100,
    boostSeconds: 12,
  },
];

export interface ShowroomVehicleDef {
  mode: Exclude<DriveMode, 'foot'>;
  name: string;
  bn: string;
  category: string;
  topSpeedLabel: string;
  price: number;
  spawnNote: string;
  colorHex: string;
}

export const VEHICLE_SHOWROOM_CATALOG: ShowroomVehicleDef[] = [
  {
    mode: 'rickshaw',
    name: 'Heritage Bangla Rickshaw',
    bn: 'বাংলা রিকশা',
    category: 'Neighborhood',
    topSpeedLabel: '34 km/h',
    price: 0,
    spawnNote: 'Spawns right beside you',
    colorHex: '#be185d',
  },
  {
    mode: 'cng',
    name: 'Green CNG Auto',
    bn: 'সিএনজি অটোরিকশা',
    category: 'City Commuter',
    topSpeedLabel: '72 km/h',
    price: 0,
    spawnNote: 'Agile through Chashara alleys',
    colorHex: '#0d7a4f',
  },
  {
    mode: 'car',
    name: 'Dhaka Touring Sedan',
    bn: 'ট্যুরিং সেডান',
    category: 'Street',
    topSpeedLabel: '128 km/h',
    price: 0,
    spawnNote: 'Repaintable at Repair Garages',
    colorHex: '#d63638',
  },
  {
    mode: 'motorbike',
    name: 'Padma R15 Sports Bike',
    bn: 'স্পোর্টস মোটরবাইক',
    category: 'Superbike',
    topSpeedLabel: '164 km/h',
    price: 1800,
    spawnNote: 'R15 · Ninja · Duke trims at Showroom',
    colorHex: '#e11d48',
  },
  {
    mode: 'suv',
    name: 'Land Cruiser Prado V8',
    bn: 'লাক্সারি এসইউভি',
    category: 'Luxury SUV',
    topSpeedLabel: '176 km/h',
    price: 4200,
    spawnNote: 'Executive armor & high clearance',
    colorHex: '#e8ecee',
  },
  {
    mode: 'supercar',
    name: 'Narayanganj GT Apex',
    bn: 'জিটি সুপারকার',
    category: 'Supercar',
    topSpeedLabel: '235 km/h',
    price: 6500,
    spawnNote: 'Built for Rupganj 4-lane runs',
    colorHex: '#f59e0b',
  },
  {
    mode: 'armored_boat',
    name: 'Shitalakshya Speedboat',
    bn: 'রিভার স্পিডবোট',
    category: 'Marine',
    topSpeedLabel: '96 km/h',
    price: 8500,
    spawnNote: 'Launches straight onto Shitalakshya',
    colorHex: '#0284c7',
  },
  {
    mode: 'helicopter',
    name: 'Jolshiri Sky Heli',
    bn: 'হেলিকপ্টার',
    category: 'Aircraft',
    topSpeedLabel: '190 km/h',
    price: 22000,
    spawnNote: 'Space/Shift to climb, C/Ctrl descend',
    colorHex: '#475569',
  },
];

export type MissionId =
  | 'panam_heist'
  | 'shitalakshya_rescue'
  | 'street_championship'
  | 'adamjee_convoy'
  | 'jolshiri_extraction';

export type MissionMusicStyle = 'none' | 'stealth' | 'action' | 'race' | 'sky';

export interface MissionDef {
  id: MissionId;
  code: string;
  title: string;
  bn: string;
  zone: string;
  upazila: UpazilaId;
  category: string;
  briefing: string;
  rewardTaka: number;
  rewardRespect: number;
  accentColor: string;
  stages: string[];
  forceNight?: boolean;
  startX: number;
  startZ: number;
}

export interface MissionMinimapBlip {
  x: number;
  z: number;
  kind: 'objective' | 'enemy' | 'ally' | 'guard' | 'racer' | 'gate' | 'nitro' | 'vehicle';
  color: string;
  yaw?: number;
  radius?: number;
  isPrimary?: boolean;
}

export interface MissionBannerState {
  kind: 'intro' | 'complete' | 'failed';
  missionId: MissionId;
  code: string;
  title: string;
  bn: string;
  zone: string;
  subtitle: string;
  rewardTaka?: number;
  rewardRespect?: number;
  bonusText?: string;
}

export interface ActiveMissionHud {
  id: MissionId;
  title: string;
  zone: string;
  objective: string;
  subObjective: string;
  phaseIndex: number;
  totalPhases: number;
  distanceToTarget: number;
  timerLeft?: number;
  healthLabel?: string;
  healthPct?: number;
  stealthAlertPct?: number;
  nitroPct?: number;
  racePos?: number;
  raceTotal?: number;
  raceGate?: number;
  raceGateTotal?: number;
  enemiesLeft?: number;
  enemiesTotal?: number;
  altitudeM?: number;
  actionHint?: string;
}

export interface UpazilaMeta {
  id: UpazilaId;
  name: string;
  bn: string;
  tagline: string;
  color: string;
  centerX: number;
  centerZ: number;
}

export const UPAZILA_LIST: UpazilaMeta[] = [
  {
    id: 'sadar',
    name: 'Sadar & Fatullah',
    bn: 'সদর ও ফতুল্লা',
    tagline: 'Central Hub, Chashara & Stadium',
    color: '#f59e0b',
    centerX: -12,
    centerZ: 55,
  },
  {
    id: 'bandar',
    name: 'Bandar',
    bn: 'বন্দর',
    tagline: 'Shitalakshya Bank, Fort & Flowers',
    color: '#ec4899',
    centerX: 152,
    centerZ: 120,
  },
  {
    id: 'sonargaon',
    name: 'Sonargaon',
    bn: 'সোনারগাঁও',
    tagline: 'Panam Nagar, Taj Mahal & Mayadip',
    color: '#ef4444',
    centerX: 256,
    centerZ: 82,
  },
  {
    id: 'rupganj',
    name: 'Rupganj',
    bn: 'রূপগঞ্জ',
    tagline: 'Expressway, Zamindar Bari & Zinda Park',
    color: '#3b82f6',
    centerX: -4,
    centerZ: -206,
  },
  {
    id: 'araihazar',
    name: 'Araihazar',
    bn: 'আড়াইহাজার',
    tagline: 'Green Fields, Manor & Bishnandi Ghat',
    color: '#10b981',
    centerX: 224,
    centerZ: -178,
  },
];

export interface LandmarkDef {
  id: string;
  upazila: UpazilaId;
  name: string;
  bn: string;
  subtitle: string;
  x: number;
  z: number;
  spawnX: number;
  spawnZ: number;
  spawnY?: number;
  spawnYaw: number;
  taka: number;
  chaa: number;
  kind?:
    | 'spot'
    | 'chaa'
    | 'civic'
    | 'security'
    | 'garage'
    | 'property'
    | 'shop'
    | 'hospital'
    | 'port'
    | 'jewelry'
    | 'rail'
    | 'transport'
    | 'education'
    | 'market'
    | 'mall'
    | 'showroom'
    | 'hotel';
  propertyId?: string;
}

export interface LootableStore {
  id: string;
  name: string;
  bn: string;
  street: string;
  kind: 'jewelry' | 'market';
  counterX: number;
  counterZ: number;
  entryX: number;
  entryZ: number;
  facingYaw: number;
  minLoot: number;
  maxLoot: number;
  wantedStars: 3 | 4;
  cooldown: number;
  shopkeeperLeftArm: THREE.Object3D;
  shopkeeperRightArm: THREE.Object3D;
  shopkeeperHead: THREE.Object3D;
  alarmBeaconMat: THREE.MeshBasicMaterial;
  markerRing: THREE.Mesh;
  surrenderTimer: number;
  alarmTimer: number;
}

export interface RailCrossingGate {
  id: string;
  name: string;
  x: number;
  z: number;
  northArm: THREE.Object3D;
  southArm: THREE.Object3D;
  lightAMat: THREE.MeshBasicMaterial;
  lightBMat: THREE.MeshBasicMaterial;
  closeAmount: number;
}

export interface ActiveLootHud {
  storeId: string;
  storeName: string;
  storeBn: string;
  progressPct: number; // 0..100 over 6 seconds
  secondsLeft: number;
  estimatedLoot: number;
}

export interface GarageDef {
  id: 'garage_chashara' | 'garage_fatullah';
  name: string;
  bn: string;
  zone: string;
  x: number;
  z: number;
  padRadius: number;
}

export interface LegalVenueDef {
  id: 'court_bail' | 'thana_bail';
  name: string;
  bn: string;
  subtitle: string;
  x: number;
  z: number;
  discountPct: number;
  bonusRespect: number;
}

export interface PaintSwatch {
  id: string;
  name: string;
  hex: string;
  num: number;
  cost: number;
}

export const VEHICLE_PAINT_SWATCHES: PaintSwatch[] = [
  { id: 'crimson', name: 'Dhaka Crimson', hex: '#d63638', num: 0xd63638, cost: 200 },
  { id: 'obsidian', name: 'Midnight Obsidian', hex: '#1c2026', num: 0x1c2026, cost: 250 },
  { id: 'emerald', name: 'Padma Emerald', hex: '#0d7a4f', num: 0x0d7a4f, cost: 200 },
  { id: 'sapphire', name: 'Jamuna Sapphire', hex: '#1d4ed8', num: 0x1d4ed8, cost: 220 },
  { id: 'gold', name: 'Sonar Gold', hex: '#d99a1e', num: 0xd99a1e, cost: 280 },
  { id: 'magenta', name: 'Rickshaw Magenta', hex: '#be185d', num: 0xbe185d, cost: 220 },
  { id: 'slate', name: 'Tactical Slate', hex: '#475569', num: 0x475569, cost: 200 },
  { id: 'pearl', name: 'Pearl White', hex: '#e8e6e1', num: 0xe8e6e1, cost: 240 },
];

export interface ActiveCaseRecord {
  id: string;
  caseNumber: string;
  charge: string;
  chargeBn: string;
  starsAtArrest: number;
  forceName: string;
  bailFee: number;
}

export interface WantedSnapshot {
  stars: number; // 0..5
  heat: number; // 0..100
  force: WantedForce;
  forceLabel: string;
  evading: boolean;
  evadeProgress: number; // 0..100
  bustedProgress: number; // 0..100
  inAlleyCover: boolean;
  searchCenterX: number;
  searchCenterZ: number;
  searchRadius: number;
  unitCount: number;
  roadblockCount: number;
}

export interface BustedBannerState {
  caseNumber: string;
  charge: string;
  chargeBn: string;
  forceName: string;
  stars: number;
  bailFee: number;
  releasedAt: string;
  confiscatedLoot?: number;
}

export interface ShelterAwning {
  x: number;
  z: number;
  radius: number;
  label: string;
}

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY?: number;
  maxY: number;
  kind: 'building' | 'prop' | 'stall' | 'wall' | 'tree' | 'vehicle';
}

export interface WalkableSurface {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  material: 'concrete' | 'grass' | 'wood' | 'sand';
}

export interface WalkableRamp {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axis: 'x' | 'z';
  /** Surface Y at minX (if axis='x') or minZ (if axis='z') */
  yStart: number;
  /** Surface Y at maxX (if axis='x') or maxZ (if axis='z') */
  yEnd: number;
  material?: 'concrete' | 'wood';
}

export interface EscalatorDef {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axis: 'x' | 'z';
  yStart: number;
  yEnd: number;
  /** +1 travels from min -> max; -1 travels from max -> min */
  dir: 1 | -1;
  speed: number;
  steps: THREE.Mesh[];
  phase: number;
  stepCount: number;
}

export interface ElevatorFloorSpec {
  label: string;
  bn: string;
  shortCode: string;
  y: number;
}

export interface ElevatorDef {
  id: string;
  buildingName: string;
  bn: string;
  /** World center of the lift cabin */
  x: number;
  z: number;
  /** World point just outside the lift doors where player calls / exits */
  exitX: number;
  exitZ: number;
  exitYaw: number;
  floors: ElevatorFloorSpec[];
  currentFloorIdx: number;
  targetFloorIdx: number;
  cabinY: number;
  cabinGroup: THREE.Group;
  cabinLeftDoor: THREE.Mesh;
  cabinRightDoor: THREE.Mesh;
  doorAxis: 'x' | 'z';
  doorTravel: number;
  doorOpenT: number;
  state: 'idle' | 'opening' | 'open' | 'closing' | 'moving';
  openTimer: number;
  floorDoors: Array<{ left: THREE.Mesh; right: THREE.Mesh }>;
}

export interface ShowroomStandDef {
  id: string;
  showroomName: string;
  mode: Exclude<DriveMode, 'foot'>;
  bikeStyle?: BikeStyleId;
  name: string;
  bn: string;
  category: string;
  topSpeedLabel: string;
  price: number;
  colorHex: string;
  /** Stand center inside showroom */
  x: number;
  z: number;
  y: number;
  /** Outdoor delivery spawn right in front of the showroom */
  spawnX: number;
  spawnZ: number;
  spawnYaw: number;
  turntable: THREE.Group;
}

export interface RestaurantCounterDef {
  id: string;
  venueName: string;
  bn: string;
  floorLabel: string;
  x: number;
  y: number;
  z: number;
}

export interface MallBoutiqueDef {
  id: string;
  mallName: string;
  shopName: string;
  bn: string;
  x: number;
  y: number;
  z: number;
}

export interface BridgeSpan {
  id: string;
  zCenter: number;
  halfWidth: number;
  xStart: number;
  xEnd: number;
  deckY: number;
  rampLen: number;
}

export interface RiverChannel {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  waterY: number;
}

export interface ZoneCluster {
  id: string;
  upazila: UpazilaId;
  centerX: number;
  centerZ: number;
  macroGroup: THREE.Group;
  detailGroup: THREE.Group;
  macroRadius: number;
  detailRadius: number;
  alwaysVisible?: boolean;
}

export interface ManagedPointLight {
  light: THREE.PointLight;
  worldX: number;
  worldZ: number;
  dayIntensity: number;
  nightIntensity: number;
}

export interface MinimapRect {
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
}

export interface CheckpointData {
  id: string;
  upazila: UpazilaId;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  baseY: number;
  taka: number;
  chaa: number;
  kind: 'spot' | 'chaa';
  collected: boolean;
  cooldown: number;
  maxCooldown: number;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  beamMesh: THREE.Mesh;
  iconGroup: THREE.Group;
}

export interface VehicleAgent {
  kind: 'rickshaw' | 'cng' | 'car';
  group: THREE.Group;
  wheels: THREE.Object3D[];
  pullerLegs?: [THREE.Object3D, THREE.Object3D];
  headlightMat?: THREE.MeshStandardMaterial;
  headlightCone?: THREE.Mesh;
  taillightMat?: THREE.MeshStandardMaterial;
  waypoints: Array<{ x: number; z: number }>;
  segmentIndex: number;
  segmentT: number;
  baseSpeed: number;
  currentSpeed: number;
  hornCooldown: number;
  radius: number;
  color: string;
}

export interface FerryAgent {
  id: string;
  kind: 'ferry' | 'speedboat';
  label: string;
  group: THREE.Group;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  y: number;
  deckOffsetY: number;
  halfW: number;
  halfD: number;
  speed: number;
  t: number;
  dir: 1 | -1;
  waitTimer: number;
  waitDuration: number;
  lastX: number;
  lastZ: number;
  lanternMat?: THREE.MeshStandardMaterial;
}

export interface InteractPrompt {
  action:
    | 'tong'
    | 'ferry_shitalakshya'
    | 'speedboat_mayadip'
    | 'ferry_bishnandi'
    | 'mission_interact'
    | 'garage_chashara'
    | 'garage_fatullah'
    | 'court_bail'
    | 'thana_bail'
    | 'property_desk'
    | 'style_shop'
    | 'hospital_heal'
    | 'loot_store'
    | 'bank_loot'
    | 'showroom_stand'
    | 'elevator_call'
    | 'restaurant_order';
  label: string;
  shortLabel?: string;
  disabled?: boolean;
  metaId?: string;
}

export interface HudToast {
  id: number;
  title: string;
  detail: string;
  accent: 'gold' | 'amber' | 'emerald' | 'sky' | 'crimson';
}

export interface HudSnapshot {
  taka: number;
  respect: number;
  chaaPoints: number;
  spotsFound: number;
  totalSpots: number;
  wave: number;
  chaaBoostLeft: number;
  lightingMode: LightingMode;
  weather: WeatherMode;
  audioEnabled: boolean;
  driveMode: DriveMode;
  speedKmh: number;
  altitudeM: number;
  vehicleHealth: number;
  vehiclePaintHex: string;
  vehicleSmokeState: 'none' | 'white' | 'dark';
  currentUpazila: UpazilaId;
  currentUpazilaName: string;
  nearestLabel: string;
  nearestDistance: number;
  interactPrompt: InteractPrompt | null;
  isRidingBoat: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  collectedIds: string[];
  completedMissions: MissionId[];
  activeMission: ActiveMissionHud | null;
  missionBanner: MissionBannerState | null;
  wanted: WantedSnapshot;
  activeCases: ActiveCaseRecord[];
  totalBailFee: number;
  bustedBanner: BustedBannerState | null;
  playerHealth: number;
  playerStamina: number;
  gameClock: string;
  graphicsQuality: GraphicsQuality;
  ownedProperties: string[];
  pendingIncome: number;
  incomePerMin: number;
  ownedVehicles: Array<Exclude<DriveMode, 'foot'>>;
  activeOutfitId: string;
  sunglassesEquipped: boolean;
  gpsWaypoint: GpsWaypoint | null;
  gpsDistance: number | null;
  inMainMenu: boolean;
  hasSavedGame: boolean;
  activeChunks: number;
  totalChunks: number;
  webglLost: boolean;
  activeLoot: ActiveLootHud | null;
  carriedLootTaka: number;
  carriedLootFrom: string | null;
  safehouseLabel: string;
}
