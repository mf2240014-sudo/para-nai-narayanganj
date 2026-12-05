import type * as THREE from 'three';

export type LightingMode = 'sunset' | 'night';

export type WeatherMode = 'clear' | 'rain';

export type WantedForce = 'none' | 'police' | 'rab' | 'bgb';

export type UpazilaId = 'sadar' | 'bandar' | 'sonargaon' | 'rupganj' | 'araihazar';

export type DriveMode =
  | 'foot'
  | 'cng'
  | 'car'
  | 'supercar'
  | 'armored_boat'
  | 'helicopter';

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
  kind?: 'spot' | 'chaa' | 'civic' | 'garage';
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
    | 'thana_bail';
  label: string;
  shortLabel?: string;
  disabled?: boolean;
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
  activeChunks: number;
  totalChunks: number;
  webglLost: boolean;
}
