import * as THREE from 'three';
import type { StreetAudioEngine } from './audio';
import { triggerHaptic } from './audio';
import {
  createAmbushSUV,
  createArmoredBankTruck,
  createBannerSignTexture,
  createEncryptedDataCore,
  createExtractionHelicopter,
  createHelipadTower,
  createHostileBoat,
  createMissionBeacon,
  createNationalArtifact,
  createNitroPad,
  createRaceGate,
  createSkyRing,
  createStealthGuard,
  createSupercar,
  createVipYacht,
  type GuardRig,
  type HealthBarRig,
  type HelicopterRig,
  type SupercarRig,
} from './missionModels';
import type {
  ActiveMissionHud,
  BridgeSpan,
  DriveMode,
  HudToast,
  InteractPrompt,
  LightingMode,
  MissionBannerState,
  MissionDef,
  MissionId,
  MissionMinimapBlip,
  MissionMusicStyle,
} from './types';
import { getBridgeElevation } from './world';
import {
  BRIDGE_KANCHPUR_Z,
  HWY_ADAMJEE_Z,
  HWY_BSCIC_Z,
  HWY_FATULLAH_Z,
  HWY_NAWAB_SALIMULLAH_X,
  HWY_NORTH_EW_Z,
  HWY_OLD_DHAKA_X,
  SHITALAKSHYA_CENTER_X,
  SHITALAKSHYA_MAX_X,
  SHITALAKSHYA_MIN_X,
} from './worldScale';

// Rigid hub offsets matching worldScale.ts
const PANAM_DX = 895;
const JOL_DX = -240;
const JOL_DZ = -760;
const RIVER_X = SHITALAKSHYA_CENTER_X; // 450
const RIVER_CLAMP_MIN = SHITALAKSHYA_MIN_X + 10; // 400
const RIVER_CLAMP_MAX = SHITALAKSHYA_MAX_X - 10; // 500
const RIVER_GOAL_Z = 220;

export const MISSION_CATALOG: MissionDef[] = [
  {
    id: 'panam_heist',
    code: 'MISSION 01',
    title: 'Panam Nagar Artifact Recovery',
    bn: 'পানাম নগর প্রত্নতত্ত্ব উদ্ধার',
    zone: 'Sonargaon',
    upazila: 'sonargaon',
    category: 'Stealth & Getaway',
    briefing:
      'Slip past armed patrols through Panam Nagar at night, recover the stolen Pala-era national artifact, and outrun interceptor SUVs across Langalband & Kanchpur Bridge (N1) down Link Road to Chashara.',
    rewardTaka: 3500,
    rewardRespect: 350,
    accentColor: '#f59e0b',
    stages: [
      'Infiltrate Panam Nagar unseen',
      'Retrieve the Royal Artifact',
      'Escape to Chashara Safehouse',
    ],
    forceNight: true,
    startX: 195 + PANAM_DX,
    startZ: -24,
  },
  {
    id: 'shitalakshya_rescue',
    code: 'MISSION 02',
    title: 'Shitalakshya River Rescue',
    bn: 'শীতলক্ষ্যা নদী উদ্ধার অভিযান',
    zone: 'Riverfront',
    upazila: 'bandar',
    category: 'Naval Combat & Escort',
    briefing:
      'Command an armored patrol speedboat on the wide Shitalakshya River. Ram or blast hostile raider boats with your tactical water-cannon and escort the VIP yacht to Bandar Harbor.',
    rewardTaka: 4000,
    rewardRespect: 400,
    accentColor: '#38bdf8',
    stages: [
      'Intercept wave 1 hostile boats',
      'Neutralize ambush raiders',
      'Escort VIP yacht to Bandar Harbor',
    ],
    startX: RIVER_X,
    startZ: -32,
  },
  {
    id: 'street_championship',
    code: 'MISSION 03',
    title: 'Grand Narayanganj Street Championship',
    bn: 'গ্র্যান্ড নারায়ণগঞ্জ স্ট্রিট চ্যাম্পিয়নশিপ',
    zone: 'Highway to Chashara',
    upazila: 'rupganj',
    category: 'Underground Supercar Race',
    briefing:
      'Blast from Kanchan Bridge down the 6-lane Rupganj Expressway & Link Road through Fatullah Stadium & Panchabati drift corners to Chashara Roundabout. Use Shift nitro boosts to beat 3 rival supercars.',
    rewardTaka: 5000,
    rewardRespect: 500,
    accentColor: '#ef4444',
    stages: [
      'Cross Kanchan North Bridge',
      'Tear down Rupganj Expy & Link Road',
      'Clear Fatullah Drift Loop & finish at Chashara',
    ],
    startX: 540,
    startZ: HWY_NORTH_EW_Z,
  },
  {
    id: 'adamjee_convoy',
    code: 'MISSION 04',
    title: 'Adamjee Convoy Escort',
    bn: 'আদমজী ব্যাংক কনভয় এসকর্ট',
    zone: 'Industrial Zone',
    upazila: 'sadar',
    category: 'Armored Escort',
    briefing:
      'Shield an armored City Bank convoy traveling from Adamjee EPZ down Nawab Salimullah & Shaesta Khan Road past Hajiganj Fort to Chashara City Bank. Block, ram, and EMP-disable ambushing SUVs before armor fails.',
    rewardTaka: 4500,
    rewardRespect: 450,
    accentColor: '#10b981',
    stages: [
      'Escort convoy out of Adamjee EPZ',
      'Fend off Hajiganj ambush SUVs',
      'Deliver vault safely to City Bank',
    ],
    startX: 312,
    startZ: HWY_ADAMJEE_Z,
  },
  {
    id: 'jolshiri_extraction',
    code: 'MISSION 05',
    title: 'Jolshiri Sky Extraction',
    bn: 'জলসিঁড়ি স্কাই এক্সট্র্যাকশন',
    zone: 'Rupganj',
    upazila: 'rupganj',
    category: 'Rooftop Stealth & Flight',
    briefing:
      'Infiltrate the Jolshiri Sky Tower rooftop helipad at night, steal the encrypted data core, board the extraction helicopter, and fly across the Narayanganj skyline to your safehouse.',
    rewardTaka: 6500,
    rewardRespect: 750,
    accentColor: '#a855f7',
    stages: [
      'Evade rooftop patrols & grab data core',
      'Board extraction helicopter',
      'Fly skyline waypoints & land at Safehouse',
    ],
    forceNight: true,
    startX: -88 + JOL_DX,
    startZ: -186 + JOL_DZ,
  },
];

export interface MissionHostBridge {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  bridges: BridgeSpan[];
  shadowTex: THREE.Texture;
  audio: StreetAudioEngine;
  getPlayerPos: () => THREE.Vector3;
  getPlayerYaw: () => number;
  getPlayerSpeed: () => number;
  getDriveMode: () => DriveMode;
  setPlayerPose: (x: number, y: number, z: number, yaw: number, snapCam?: boolean) => void;
  setDriveModeSilent: (mode: DriveMode) => void;
  setLightingModeSilent: (mode: LightingMode) => void;
  addRewards: (taka: number, respect: number) => void;
  grantNitro: (amount: number) => void;
  getNitro: () => number;
  spawnBurst: (x: number, y: number, z: number, colorHex: number, count: number) => void;
  triggerScreenShake: (amount: number) => void;
  emitToast: (title: string, detail: string, accent: HudToast['accent']) => void;
  refreshStreaming: () => void;
  triggerBoatMuzzle: () => void;
}

interface PatrolGuard {
  rig: GuardRig;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  y: number;
  t: number;
  dir: 1 | -1;
  speed: number;
  wait: number;
  range: number;
  halfAngle: number;
  yaw: number;
  sweepBase?: number;
}

interface HostileBoatEntity {
  group: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  healthBar: HealthBarRig;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitCooldown: number;
  speed: number;
  sideOffset: number;
  attackLine: THREE.Line;
}

interface RaceGateDef {
  x: number;
  z: number;
  yaw: number;
  isDrift?: boolean;
  isFinish?: boolean;
}

interface RivalRacer {
  rig: SupercarRig;
  gateIdx: number;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  maxSpeed: number;
  laneOffset: number;
  finished: boolean;
  finishTime: number;
}

interface AmbushEntity {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  strobeMat: THREE.MeshStandardMaterial;
  healthBar: HealthBarRig;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitCooldown: number;
  ramCooldown: number;
  speed: number;
  vx: number;
  vz: number;
}

interface SkyWaypoint {
  x: number;
  y: number;
  z: number;
  yaw: number;
  mesh: THREE.Group;
  passed: boolean;
}

export interface MissionWalkableDeck {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface CinematicCamOverride {
  pos: THREE.Vector3;
  look: THREE.Vector3;
}

const RACE_GATES: RaceGateDef[] = [
  { x: 515, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 450, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 260, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 40, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2, isDrift: true },
  { x: 0, z: -760, yaw: 0 },
  { x: 0, z: BRIDGE_KANCHPUR_Z, yaw: 0 },
  { x: 0, z: -380, yaw: 0 },
  { x: 0, z: -210, yaw: 0 },
  { x: 0, z: -55, yaw: 0, isDrift: true },
  { x: -135, z: 0, yaw: Math.PI / 2 },
  { x: -245, z: 0, yaw: Math.PI / 2, isDrift: true },
  { x: HWY_OLD_DHAKA_X, z: HWY_FATULLAH_Z, yaw: 0, isDrift: true },
  { x: HWY_OLD_DHAKA_X, z: 96, yaw: 0 },
  { x: HWY_OLD_DHAKA_X, z: HWY_BSCIC_Z, yaw: 0.7, isDrift: true },
  { x: -135, z: HWY_BSCIC_Z, yaw: Math.PI / 2 },
  { x: 0, z: 140, yaw: 0 },
  { x: 0, z: 24, yaw: 0, isFinish: true },
];

const NITRO_PAD_COORDS: Array<{ x: number; z: number; yaw: number }> = [
  { x: 482, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 340, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 140, z: HWY_NORTH_EW_Z, yaw: Math.PI / 2 },
  { x: 0, z: -840, yaw: 0 },
  { x: 0, z: -655, yaw: 0 },
  { x: 0, z: -465, yaw: 0 },
  { x: 0, z: -290, yaw: 0 },
  { x: -75, z: 0, yaw: Math.PI / 2 },
  { x: -195, z: 0, yaw: Math.PI / 2 },
  { x: HWY_OLD_DHAKA_X, z: 45, yaw: 0 },
  { x: -200, z: HWY_BSCIC_Z, yaw: Math.PI / 2 },
  { x: 0, z: 180, yaw: 0 },
];

const CONVOY_ROUTE: Array<{ x: number; z: number }> = [
  { x: 322, z: HWY_ADAMJEE_Z },
  { x: HWY_NAWAB_SALIMULLAH_X, z: HWY_ADAMJEE_Z },
  { x: HWY_NAWAB_SALIMULLAH_X, z: -260 },
  { x: HWY_NAWAB_SALIMULLAH_X, z: -126 },
  { x: HWY_NAWAB_SALIMULLAH_X, z: 0 },
  { x: 140, z: 0 },
  { x: 58, z: 0 },
  { x: -16, z: 16 },
];

function updateHealthBarVisual(bar: HealthBarRig, hp: number, maxHp: number, cam: THREE.Camera, isAlly: boolean): void {
  const ratio = Math.max(0.001, Math.min(1, hp / maxHp));
  bar.fill.scale.x = ratio;
  bar.fill.position.x = -(1 - ratio) * 0.5 * (bar.fill.geometry as THREE.PlaneGeometry).parameters.width;
  if (isAlly) {
    bar.fillMat.color.setHex(ratio > 0.5 ? 0x22c55e : ratio > 0.25 ? 0xf59e0b : 0xef4444);
  } else {
    bar.fillMat.color.setHex(0xef4444);
  }
  bar.group.lookAt(cam.position);
}

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

export class MissionManager {
  private host: MissionHostBridge;
  private missionGroup = new THREE.Group();
  private completed = new Set<MissionId>();

  private activeDef: MissionDef | null = null;
  private phase = 0;
  private elapsed = 0;
  private timerLeft = 0;
  private introTimer = 0;
  private banner: MissionBannerState | null = null;
  private cinCamPos = new THREE.Vector3();
  private cinCamLook = new THREE.Vector3();
  private cinFocus = new THREE.Vector3();
  private specialCooldown = 0;

  // Dynamic elevated walkable decks (Jolshiri Sky Tower + Safehouse Helipad)
  private activeDecks: MissionWalkableDeck[] = [];
  private blips: MissionMinimapBlip[] = [];
  private activePrompt: InteractPrompt | null = null;
  private currentMusic: MissionMusicStyle = 'none';

  // Per-mission runtime entities
  private guards: PatrolGuard[] = [];
  private stealthAlert = 0;
  private alarmBeepTimer = 0;
  private artifactObj: { group: THREE.Group; relic: THREE.Group } | null = null;
  private dataCoreObj: { group: THREE.Group; ring: THREE.Object3D } | null = null;
  private getawayCarObj: SupercarRig | null = null;
  private parkedHeliObj: HelicopterRig | null = null;
  private targetBeacon: THREE.Group | null = null;

  // Mission 2 — River Rescue
  private vipYacht: { group: THREE.Group; radar: THREE.Object3D; healthBar: HealthBarRig } | null = null;
  private vipHp = 100;
  private vipZ = -52;
  private hostileBoats: HostileBoatEntity[] = [];
  private riverWave2Spawned = false;

  // Mission 3 — Street Championship
  private raceGateMeshes: Array<{ group: THREE.Group; barMat: THREE.MeshBasicMaterial }> = [];
  private nitroPads: Array<{ x: number; z: number; cooldown: number; mesh: THREE.Group }> = [];
  private playerGateIdx = 0;
  private rivals: RivalRacer[] = [];
  private raceElapsed = 0;

  // Mission 4 — Convoy Escort (+ shared chase SUVs for Mission 1!)
  private bankTruck: {
    group: THREE.Group;
    wheels: THREE.Object3D[];
    beaconMat: THREE.MeshStandardMaterial;
    healthBar: HealthBarRig;
  } | null = null;
  private convoyHp = 100;
  private convoySeg = 0;
  private convoyT = 0;
  private convoyWavesSpawned = 0;
  private ambushSUVs: AmbushEntity[] = [];

  // Mission 5 — Jolshiri Sky Extraction
  private skyRings: SkyWaypoint[] = [];
  private nextSkyRingIdx = 0;
  private pulseRingMesh: THREE.Mesh | null = null;
  private pulseRingTimer = 0;

  constructor(host: MissionHostBridge) {
    this.host = host;
    this.missionGroup.name = 'ActiveMissionRoot';
    this.host.scene.add(this.missionGroup);
  }

  getCompletedIds(): MissionId[] {
    return Array.from(this.completed);
  }

  setCompletedIds(ids: MissionId[]): void {
    this.completed = new Set(ids);
  }

  isActive(): boolean {
    return this.activeDef !== null;
  }

  isInIntro(): boolean {
    return this.activeDef !== null && this.introTimer > 0;
  }

  getBanner(): MissionBannerState | null {
    return this.banner;
  }

  getBlips(): MissionMinimapBlip[] {
    return this.blips;
  }

  getWalkableDecks(): MissionWalkableDeck[] {
    return this.activeDecks;
  }

  getInteractPrompt(): InteractPrompt | null {
    return this.activePrompt;
  }

  getActiveMissionId(): MissionId | null {
    return this.activeDef?.id ?? null;
  }

  getSuggestedSkyAltitude(): number | null {
    if (this.activeDef?.id !== 'jolshiri_extraction' || this.phase !== 2) return null;
    if (this.nextSkyRingIdx < this.skyRings.length) {
      return this.skyRings[this.nextSkyRingIdx].y;
    }
    return 14.5;
  }

  dismissBanner(): void {
    if (this.introTimer > 0) {
      this.introTimer = 0;
    }
    if (this.banner?.kind === 'intro') {
      this.banner = null;
    } else if (this.banner?.kind === 'complete' || this.banner?.kind === 'failed') {
      this.banner = null;
    }
  }

  startMission(id: MissionId): void {
    const def = MISSION_CATALOG.find((m) => m.id === id);
    if (!def) return;

    this.clearMissionEntities();
    this.activeDef = def;
    this.phase = 0;
    this.elapsed = 0;
    this.stealthAlert = 0;
    this.specialCooldown = 0;
    this.activePrompt = null;
    this.blips = [];
    this.activeDecks = [];

    // Ensure soundtrack activates cleanly on user click unless explicitly muted
    this.host.audio.ensureEnabledForMission();
    this.host.audio.playMissionStart();
    triggerHaptic([24, 40, 32]);

    if (def.forceNight) {
      this.host.setLightingModeSilent('night');
    }

    // Build mission-specific actors & initial pose
    switch (id) {
      case 'panam_heist':
        this.setupPanamHeist();
        break;
      case 'shitalakshya_rescue':
        this.setupRiverRescue();
        break;
      case 'street_championship':
        this.setupStreetChampionship();
        break;
      case 'adamjee_convoy':
        this.setupConvoyEscort();
        break;
      case 'jolshiri_extraction':
        this.setupJolshiriExtraction();
        break;
    }

    // Show cinematic intro letterbox banner for 3.2s with sweeping establishing camera
    this.introTimer = 3.2;
    this.banner = {
      kind: 'intro',
      missionId: def.id,
      code: def.code,
      title: def.title,
      bn: def.bn,
      zone: def.zone,
      subtitle: def.briefing,
      rewardTaka: def.rewardTaka,
      rewardRespect: def.rewardRespect,
    };

    this.host.refreshStreaming();
  }

  abortMission(silent = false): void {
    if (!this.activeDef) return;
    const prevMode = this.host.getDriveMode();
    this.clearMissionEntities();
    this.activeDef = null;
    this.introTimer = 0;
    this.banner = null;
    this.activePrompt = null;
    this.blips = [];
    this.setMusic('none');

    // Safely place player on solid land if exiting mid-river or mid-air
    if (prevMode === 'armored_boat') {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(522, 0.08, 68, -Math.PI / 2, true);
    } else if (prevMode === 'helicopter' || this.host.getPlayerPos().y > 8) {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(12.2, 0.16, 21.6, 2.38, true);
    } else if (prevMode === 'supercar') {
      this.host.setDriveModeSilent('car');
    }

    if (!silent) {
      this.host.emitToast('Mission Aborted', 'Returned to Narayanganj free roam', 'amber');
    }
  }

  private setMusic(style: MissionMusicStyle): void {
    if (this.currentMusic === style) return;
    this.currentMusic = style;
    this.host.audio.setMusicStyle(style);
  }

  private completeMission(bonusTaka = 0, bonusText?: string): void {
    if (!this.activeDef) return;
    const def = this.activeDef;
    const totalTaka = def.rewardTaka + bonusTaka;
    this.completed.add(def.id);
    this.host.addRewards(totalTaka, def.rewardRespect);
    this.host.audio.playMissionSuccess();
    this.setMusic('none');
    triggerHaptic([28, 35, 28, 35, 55]);

    const prevMode = this.host.getDriveMode();
    this.clearMissionEntities();
    this.activeDef = null;
    this.introTimer = 0;
    this.activePrompt = null;
    this.blips = [];

    if (prevMode === 'armored_boat') {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(522, 0.08, 128, -Math.PI / 2, true);
    } else if (prevMode === 'helicopter') {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(40, 0.08, -14, Math.PI, true);
    } else if (prevMode === 'supercar') {
      // Keep the player's gleaming GT car for victory laps!
      this.host.setDriveModeSilent('supercar');
    }

    this.banner = {
      kind: 'complete',
      missionId: def.id,
      code: `${def.code} · COMPLETE`,
      title: def.title,
      bn: def.bn,
      zone: def.zone,
      subtitle: 'Objective secured. High-stakes payout wired to your account.',
      rewardTaka: totalTaka,
      rewardRespect: def.rewardRespect,
      bonusText,
    };
  }

  private failMission(reason: string): void {
    if (!this.activeDef) return;
    const def = this.activeDef;
    this.host.audio.playMissionFail();
    this.setMusic('none');
    triggerHaptic([60, 40, 80]);

    const prevMode = this.host.getDriveMode();
    this.clearMissionEntities();
    this.activeDef = null;
    this.introTimer = 0;
    this.activePrompt = null;
    this.blips = [];

    if (prevMode === 'armored_boat') {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(522, 0.08, 68, -Math.PI / 2, true);
    } else if (prevMode === 'helicopter' || this.host.getPlayerPos().y > 8) {
      this.host.setDriveModeSilent('foot');
      this.host.setPlayerPose(12.2, 0.16, 21.6, 2.38, true);
    }

    this.banner = {
      kind: 'failed',
      missionId: def.id,
      code: `${def.code} · FAILED`,
      title: def.title,
      bn: def.bn,
      zone: def.zone,
      subtitle: reason,
    };
  }

  // =========================================================================
  // MISSION SETUP BUILDERS
  // =========================================================================

  private setupPanamHeist(): void {
    this.setMusic('stealth');
    this.timerLeft = 0;

    // Player starts at west entrance of Panam Nagar cobblestone corridor
    this.host.setDriveModeSilent('foot');
    this.host.setPlayerPose(194 + PANAM_DX, 0.06, -24, Math.PI / 2, true);
    this.cinFocus.set(228 + PANAM_DX, 3.5, -24);

    // Subtle stone cover crates along edges so player can duck around flashlight cones
    const coverMat = new THREE.MeshLambertMaterial({ color: 0x4b3f35 });
    for (const [cx, cz] of [
      [204 + PANAM_DX, -27.2],
      [216 + PANAM_DX, -20.8],
      [229 + PANAM_DX, -27.2],
      [242 + PANAM_DX, -20.8],
    ] as const) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 1.6), coverMat);
      box.position.set(cx, 0.68, cz);
      this.missionGroup.add(box);
    }

    // 4 patrolling security guards sweeping the historic brick street
    const guardSpecs = [
      { ax: 210 + PANAM_DX, az: -27.5, bx: 210 + PANAM_DX, bz: -20.5, speed: 2.3, t: 0.15, range: 10.5 },
      { ax: 223 + PANAM_DX, az: -20.5, bx: 223 + PANAM_DX, bz: -27.5, speed: 2.5, t: 0.55, range: 10.5 },
      { ax: 236 + PANAM_DX, az: -27.5, bx: 236 + PANAM_DX, bz: -20.5, speed: 2.4, t: 0.25, range: 10.5 },
      { ax: 247 + PANAM_DX, az: -20.8, bx: 247 + PANAM_DX, bz: -27.2, speed: 2.6, t: 0.7, range: 9.8 },
    ];
    for (const s of guardSpecs) {
      const rig = createStealthGuard(s.range, 0.42);
      rig.group.position.set(s.ax, 0.05, s.az);
      this.missionGroup.add(rig.group);
      this.guards.push({
        rig,
        ax: s.ax,
        az: s.az,
        bx: s.bx,
        bz: s.bz,
        y: 0.05,
        t: s.t,
        dir: 1,
        speed: s.speed,
        wait: 0,
        range: s.range,
        halfAngle: 0.42,
        yaw: 0,
      });
    }

    // Glowing Royal National Artifact on ornate marble display case at east end
    this.artifactObj = createNationalArtifact();
    this.artifactObj.group.position.set(255 + PANAM_DX, 0.05, -24);
    this.missionGroup.add(this.artifactObj.group);

    // Parked getaway supercar waiting outside on 6-lane Dhaka–Chattogram Highway (N1)
    this.getawayCarObj = createSupercar(this.host.shadowTex, 0xdc2626, 0x111317);
    this.getawayCarObj.group.position.set(194 + PANAM_DX, 0.04, -5.5);
    this.getawayCarObj.group.rotation.y = -Math.PI / 2;
    this.getawayCarObj.group.visible = false;
    this.missionGroup.add(this.getawayCarObj.group);

    // Chashara Safehouse extraction beacon (revealed during stage 3)
    this.targetBeacon = createMissionBeacon(0x22c55e, 5.2, 34);
    this.targetBeacon.position.set(16, 0.08, 18);
    this.targetBeacon.visible = false;
    this.missionGroup.add(this.targetBeacon);
  }

  private setupRiverRescue(): void {
    this.setMusic('action');
    this.vipHp = 100;
    this.vipZ = -70;
    this.riverWave2Spawned = false;
    this.timerLeft = 160;

    this.host.setDriveModeSilent('armored_boat');
    this.host.setPlayerPose(RIVER_X, -1.15, -36, 0, true);
    this.cinFocus.set(RIVER_X, 1.8, -48);

    // Luxury VIP Yacht cruising south toward Bandar Harbor along 120m-wide Shitalakshya
    this.vipYacht = createVipYacht();
    this.vipYacht.group.position.set(RIVER_X, -1.15, this.vipZ);
    this.missionGroup.add(this.vipYacht.group);

    // Glowing Bandar Harbor extraction zone
    this.targetBeacon = createMissionBeacon(0x10b981, 13.5, 38);
    this.targetBeacon.position.set(RIVER_X, -1.0, RIVER_GOAL_Z);
    this.missionGroup.add(this.targetBeacon);

    // Spawn Wave 1 (2 hostile raider boats)
    this.spawnHostileBoat(RIVER_X - 24, 18, -14.5);
    this.spawnHostileBoat(RIVER_X + 24, 34, 14.5);
  }

  private spawnHostileBoat(x: number, z: number, sideOffset: number): void {
    const hb = createHostileBoat();
    hb.group.position.set(x, -1.15, z);
    this.missionGroup.add(hb.group);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, 0.6, z),
      new THREE.Vector3(RIVER_X, 1.4, this.vipZ),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xff2b2b,
      transparent: true,
      opacity: 0.0,
    });
    const attackLine = new THREE.Line(lineGeo, lineMat);
    this.missionGroup.add(attackLine);

    this.hostileBoats.push({
      ...hb,
      hp: 100,
      maxHp: 100,
      alive: true,
      hitCooldown: 0,
      speed: 11.5 + Math.random() * 2.5,
      sideOffset,
      attackLine,
    });
  }

  private setupStreetChampionship(): void {
    this.setMusic('race');
    this.playerGateIdx = 0;
    this.raceElapsed = 0;
    this.timerLeft = 185;

    this.host.setDriveModeSilent('supercar');
    this.host.grantNitro(100);
    // Pole grid near Kanchan North Bridge East Approach facing West
    this.host.setPlayerPose(548, 0.05, HWY_NORTH_EW_Z + 2.5, -Math.PI / 2, true);
    this.cinFocus.set(532, 2.2, HWY_NORTH_EW_Z);

    // Build all glowing neon Race & Drift Checkpoints
    this.raceGateMeshes = RACE_GATES.map((g, i) => {
      const gate = createRaceGate(Boolean(g.isDrift), Boolean(g.isFinish));
      const bY = getBridgeElevation(this.host.bridges, g.x, g.z);
      gate.group.position.set(g.x, bY !== null ? bY : 0.03, g.z);
      gate.group.rotation.y = g.yaw;
      gate.group.visible = i <= 3;
      this.missionGroup.add(gate.group);
      return gate;
    });

    // Place glowing cyan Nitro Boost Pads along the multi-lane highways
    this.nitroPads = NITRO_PAD_COORDS.map((p) => {
      const mesh = createNitroPad();
      const bY = getBridgeElevation(this.host.bridges, p.x, p.z);
      mesh.position.set(p.x, (bY !== null ? bY : 0.03) + 0.02, p.z);
      mesh.rotation.y = p.yaw;
      this.missionGroup.add(mesh);
      return { x: p.x, z: p.z, cooldown: 0, mesh };
    });

    // Spawn 3 Rival AI GT Supercars!
    const rivalSpecs = [
      { hex: 0x10b981, x: 540, z: HWY_NORTH_EW_Z - 3.0, lane: -3.4, maxSpeed: 48.0 },
      { hex: 0x3b82f6, x: 542, z: HWY_NORTH_EW_Z + 2.8, lane: 3.4, maxSpeed: 45.8 },
      { hex: 0xfacc15, x: 546, z: HWY_NORTH_EW_Z - 3.0, lane: -0.4, maxSpeed: 43.6 },
    ];
    for (const r of rivalSpecs) {
      const rig = createSupercar(this.host.shadowTex, r.hex, 0x0f172a);
      rig.group.position.set(r.x, 0.04, r.z);
      rig.group.rotation.y = -Math.PI / 2;
      this.missionGroup.add(rig.group);
      this.rivals.push({
        rig,
        gateIdx: 0,
        x: r.x,
        z: r.z,
        yaw: -Math.PI / 2,
        speed: 0,
        maxSpeed: r.maxSpeed,
        laneOffset: r.lane,
        finished: false,
        finishTime: 0,
      });
    }
  }

  private setupConvoyEscort(): void {
    this.setMusic('action');
    this.convoyHp = 100;
    this.convoySeg = 0;
    this.convoyT = 0;
    this.convoyWavesSpawned = 0;
    this.timerLeft = 210;

    // Player in high-torque Interceptor GT Car beside the convoy at Adamjee EPZ (Nawab Salimullah Rd)
    this.host.setDriveModeSilent('supercar');
    this.host.grantNitro(100);
    this.host.setPlayerPose(306, 0.05, HWY_ADAMJEE_Z - 4, -Math.PI / 2, true);
    this.cinFocus.set(318, 2.5, HWY_ADAMJEE_Z);

    // Armored City Bank Convoy Truck
    this.bankTruck = createArmoredBankTruck(this.host.shadowTex);
    this.bankTruck.group.position.set(322, 0.04, HWY_ADAMJEE_Z);
    this.bankTruck.group.rotation.y = -Math.PI / 2;
    this.missionGroup.add(this.bankTruck.group);

    // Chashara City Bank destination arch & beacon
    this.targetBeacon = createMissionBeacon(0x10b981, 6.2, 34);
    this.targetBeacon.position.set(-16, 0.06, 16);
    this.missionGroup.add(this.targetBeacon);

    const bankSignTex = createBannerSignTexture('CITY BANK VAULT', 'CONVOY DROP ZONE', '#0f2922', '#4ade80');
    const bankSignMat = new THREE.MeshBasicMaterial({ map: bankSignTex, side: THREE.FrontSide });
    const sign = new THREE.Group();
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(10.16, 2.64, 0.18), new THREE.MeshLambertMaterial({ color: 0x0f2922 }));
    sign.add(sFrame);
    const sF = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), bankSignMat);
    sF.position.z = 0.1;
    sign.add(sF);
    const sB = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), bankSignMat);
    sB.position.z = -0.1;
    sB.rotation.y = Math.PI;
    sign.add(sB);
    sign.position.set(-16, 7.5, 16);
    this.missionGroup.add(sign);

    // Initial wave of 2 hostile ambush SUVs near Siddhirganj / Adamjee!
    this.spawnAmbushSUV(278, -382, 24.5);
    this.spawnAmbushSUV(296, -320, 25.5);
    this.convoyWavesSpawned = 1;
  }

  private spawnAmbushSUV(x: number, z: number, speed: number): void {
    const suv = createAmbushSUV(this.host.shadowTex);
    const bY = getBridgeElevation(this.host.bridges, x, z);
    suv.group.position.set(x, bY !== null ? bY : 0.04, z);
    this.missionGroup.add(suv.group);
    this.ambushSUVs.push({
      ...suv,
      hp: 100,
      maxHp: 100,
      alive: true,
      hitCooldown: 0,
      ramCooldown: 0,
      speed,
      vx: 0,
      vz: 0,
    });
  }

  private setupJolshiriExtraction(): void {
    this.setMusic('stealth');
    this.timerLeft = 220;
    this.nextSkyRingIdx = 0;

    // 1. Towering Jolshiri Sky Tower Helipad in Rupganj (-328, -958, height 22)
    const jTower = createHelipadTower(
      28,
      30,
      22,
      'JOLSHIRI SKY TOWER',
      'RUPGANJ HELIPAD · RESTRICTED',
      '#facc15',
      5.5,
      -1,
      true
    );
    jTower.position.set(-88 + JOL_DX, 0, -198 + JOL_DZ);
    this.missionGroup.add(jTower);

    // 2. Player Safehouse Rooftop Helipad near Sheikh Russell Park (56, -56, height 12)
    const sTower = createHelipadTower(
      24,
      24,
      12,
      'PLAYER SAFEHOUSE',
      'EXTRACTION HELIPAD · CLEAR',
      '#4ade80',
      0,
      0,
      false
    );
    sTower.position.set(56, 0, -56);
    this.missionGroup.add(sTower);

    // Register elevated rooftop walkable slabs
    this.activeDecks = [
      { minX: -102 + JOL_DX, maxX: -74 + JOL_DX, minZ: -213 + JOL_DZ, maxZ: -183 + JOL_DZ, height: 22.25 },
      { minX: 44, maxX: 68, minZ: -68, maxZ: -44, height: 12.25 },
    ];

    // Spawn player on foot on south perimeter of Jolshiri rooftop
    this.host.setDriveModeSilent('foot');
    this.host.setPlayerPose(-92 + JOL_DX, 22.25, -186 + JOL_DZ, Math.PI, true);
    this.cinFocus.set(-86 + JOL_DX, 25, -198 + JOL_DZ);

    // 3 patrolling rooftop security guards
    const gSpecs = [
      { ax: -97 + JOL_DX, az: -193 + JOL_DZ, bx: -81 + JOL_DX, bz: -193 + JOL_DZ, speed: 2.3, t: 0.7, range: 9.2 },
      { ax: -82 + JOL_DX, az: -201 + JOL_DZ, bx: -97 + JOL_DX, bz: -201 + JOL_DZ, speed: 2.5, t: 0.25, range: 9.2 },
      { ax: -92 + JOL_DX, az: -208 + JOL_DZ, bx: -80 + JOL_DX, bz: -208 + JOL_DZ, speed: 2.2, t: 0.5, range: 8.6 },
    ];
    for (const s of gSpecs) {
      const rig = createStealthGuard(s.range, 0.42);
      rig.group.position.set(s.ax, 22.25, s.az);
      this.missionGroup.add(rig.group);
      this.guards.push({
        rig,
        ax: s.ax,
        az: s.az,
        bx: s.bx,
        bz: s.bz,
        y: 22.25,
        t: s.t,
        dir: 1,
        speed: s.speed,
        wait: 0,
        range: s.range,
        halfAngle: 0.42,
        yaw: 0,
      });
    }

    // Glowing Encrypted Data Server Terminal on NW rooftop
    this.dataCoreObj = createEncryptedDataCore();
    this.dataCoreObj.group.position.set(-96 + JOL_DX, 22.25, -207 + JOL_DZ);
    this.missionGroup.add(this.dataCoreObj.group);

    // Parked Extraction Helicopter idling on the yellow 'H' pad
    this.parkedHeliObj = createExtractionHelicopter();
    this.parkedHeliObj.group.position.set(-82.5 + JOL_DX, 22.25, -199 + JOL_DZ);
    this.parkedHeliObj.group.rotation.y = Math.PI * 0.68;
    this.missionGroup.add(this.parkedHeliObj.group);

    // 5 glowing golden skyline extraction rings sweeping over Rupganj & Shitalakshya skyline!
    const ringDefs = [
      { x: -175, y: 40, z: -790, yaw: 0.9 },
      { x: 0, y: 44, z: -590, yaw: 0.6 },
      { x: 185, y: 42, z: -380, yaw: 0.4 },
      { x: 240, y: 36, z: -170, yaw: -0.35 },
      { x: 115, y: 26, z: -75, yaw: -1.1 },
    ];
    this.skyRings = ringDefs.map((rd) => {
      const mesh = createSkyRing(0xfbbf24);
      mesh.position.set(rd.x, rd.y, rd.z);
      mesh.rotation.y = rd.yaw;
      mesh.visible = false;
      this.missionGroup.add(mesh);
      return { ...rd, mesh, passed: false };
    });

    // Safehouse emerald landing beacon
    this.targetBeacon = createMissionBeacon(0x4ade80, 9.5, 42);
    this.targetBeacon.position.set(56, 12.25, -56);
    this.targetBeacon.visible = false;
    this.missionGroup.add(this.targetBeacon);
  }

  // =========================================================================
  // INTERACTIONS & TACTICAL SPECIAL ABILITY (SPACE IN BOAT / CONVOY / HEIST)
  // =========================================================================

  handleInteract(): boolean {
    if (!this.activeDef || this.introTimer > 0) return false;
    const p = this.host.getPlayerPos();

    if (this.activeDef.id === 'panam_heist') {
      if (this.phase === 0 && Math.hypot(p.x - (255 + PANAM_DX), p.z - -24) <= 4.8) {
        this.grabPanamArtifact();
        return true;
      }
      if (this.phase === 1 && Math.hypot(p.x - (194 + PANAM_DX), p.z - -5.5) <= 6.8) {
        this.enterPanamGetaway();
        return true;
      }
    }

    if (this.activeDef.id === 'jolshiri_extraction') {
      if (this.phase === 0 && Math.hypot(p.x - (-96 + JOL_DX), p.z - (-207 + JOL_DZ)) <= 4.8) {
        this.grabJolshiriData();
        return true;
      }
      if (this.phase === 1 && Math.hypot(p.x - (-82.5 + JOL_DX), p.z - (-199 + JOL_DZ)) <= 7.2) {
        this.boardExtractionHeli();
        return true;
      }
    }

    return false;
  }

  /** Tactical Water-Cannon (Mission 2) or EMP Shockwave Ram (Mission 1 getaway & Mission 4 convoy). */
  handleSpecialAction(): boolean {
    if (!this.activeDef || this.introTimer > 0) return false;
    if (this.specialCooldown > 0) return false;

    const p = this.host.getPlayerPos();

    if (this.activeDef.id === 'shitalakshya_rescue') {
      this.specialCooldown = 0.6;
      this.host.audio.playWaterCannon();
      this.host.triggerBoatMuzzle();
      this.spawnPulseRing(p.x, -0.5, p.z, 0x38bdf8, 22);
      triggerHaptic(22);

      let hitAny = false;
      for (const hb of this.hostileBoats) {
        if (!hb.alive) continue;
        const d = Math.hypot(hb.group.position.x - p.x, hb.group.position.z - p.z);
        if (d <= 28) {
          hitAny = true;
          hb.hp -= 50;
          this.host.spawnBurst(hb.group.position.x, 0.8, hb.group.position.z, 0x7dd3fc, 12);
          this.host.audio.playImpactHit(false);
          if (hb.hp <= 0) {
            this.destroyHostileBoat(hb);
          }
        }
      }
      if (!hitAny) {
        const yaw = this.host.getPlayerYaw();
        this.host.spawnBurst(p.x + Math.sin(yaw) * 7, 0.2, p.z + Math.cos(yaw) * 7, 0xbae6fd, 8);
      }
      return true;
    }

    if (
      this.activeDef.id === 'adamjee_convoy' ||
      (this.activeDef.id === 'panam_heist' && this.phase === 2)
    ) {
      this.specialCooldown = 1.6;
      this.host.audio.playNitroBoost();
      this.spawnPulseRing(p.x, p.y + 0.5, p.z, 0x38bdf8, 17);
      this.host.triggerScreenShake(0.35);
      triggerHaptic([18, 22, 18]);

      for (const suv of this.ambushSUVs) {
        if (!suv.alive) continue;
        const dx = suv.group.position.x - p.x;
        const dz = suv.group.position.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d <= 19) {
          suv.hp -= 45;
          const push = 16 / (d || 1);
          suv.vx += dx * push;
          suv.vz += dz * push;
          this.host.spawnBurst(suv.group.position.x, suv.group.position.y + 1.2, suv.group.position.z, 0x38bdf8, 12);
          this.host.audio.playImpactHit(true);
          if (suv.hp <= 0) {
            this.destroyAmbushSUV(suv);
          }
        }
      }
      return true;
    }

    return false;
  }

  private spawnPulseRing(x: number, y: number, z: number, colorHex: number, maxRadius: number): void {
    if (this.pulseRingMesh) {
      this.missionGroup.remove(this.pulseRingMesh);
      this.pulseRingMesh.geometry.dispose();
      (this.pulseRingMesh.material as THREE.Material).dispose();
    }
    const geo = new THREE.RingGeometry(0.7, 1.0, 12);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData.maxR = maxRadius;
    this.missionGroup.add(m);
    this.pulseRingMesh = m;
    this.pulseRingTimer = 0.36;
  }

  private grabPanamArtifact(): void {
    this.phase = 1;
    this.stealthAlert = 0;
    this.setMusic('action');
    this.timerLeft = 175;
    if (this.artifactObj) this.artifactObj.group.visible = false;
    if (this.getawayCarObj) this.getawayCarObj.group.visible = true;

    // Guards flare red alert lights
    for (const g of this.guards) {
      g.rig.coneMat.color.setHex(0xef4444);
      g.rig.alertDot.color.setHex(0xef4444);
      g.rig.alertDot.emissive.setHex(0xff0000);
    }

    this.host.spawnBurst(255 + PANAM_DX, 2.2, -24, 0xffd700, 20);
    this.host.audio.playCollect(3);
    this.host.audio.playAlarmAlert();
    triggerHaptic([24, 30, 40]);
    this.host.emitToast('Artifact Secured!', 'Sprint to the getaway supercar on Langalband Rd', 'gold');
  }

  private enterPanamGetaway(): void {
    this.phase = 2;
    if (this.getawayCarObj) this.getawayCarObj.group.visible = false;
    if (this.targetBeacon) this.targetBeacon.visible = true;

    this.host.setDriveModeSilent('supercar');
    this.host.grantNitro(100);
    this.host.setPlayerPose(194 + PANAM_DX, 0.05, -4.5, -Math.PI / 2, true);
    this.host.audio.playNitroBoost();
    triggerHaptic(28);

    // Spawn pursuing black interceptor SUVs along Langalband Bridge & Kanchpur Bridge (N1)!
    this.spawnAmbushSUV(1115, 4.5, 34.5);
    this.spawnAmbushSUV(820, -4.5, 32.0);
    this.spawnAmbushSUV(555, BRIDGE_KANCHPUR_Z + 4, 31.0);

    this.host.emitToast(
      'Police Lockdown!',
      'Cross Langalband → North to Kanchpur Bridge (N1) → Link Rd to Chashara',
      'crimson'
    );
  }

  private grabJolshiriData(): void {
    this.phase = 1;
    this.stealthAlert = 0;
    this.setMusic('action');
    if (this.dataCoreObj) this.dataCoreObj.group.visible = false;
    for (const g of this.guards) {
      g.rig.coneMat.color.setHex(0xef4444);
      g.rig.alertDot.emissive.setHex(0xff0000);
    }
    this.host.spawnBurst(-96 + JOL_DX, 24.2, -207 + JOL_DZ, 0x38bdf8, 18);
    this.host.audio.playCollect(3);
    this.host.audio.playAlarmAlert();
    triggerHaptic([20, 25, 35]);
    this.host.emitToast('Encrypted Data Secured!', 'Board the extraction helicopter on the H pad', 'sky');
  }

  private boardExtractionHeli(): void {
    this.phase = 2;
    this.setMusic('sky');
    if (this.parkedHeliObj) this.parkedHeliObj.group.visible = false;
    for (const r of this.skyRings) r.mesh.visible = false;
    if (this.skyRings[0]) this.skyRings[0].mesh.visible = true;
    if (this.skyRings[1]) this.skyRings[1].mesh.visible = true;
    if (this.targetBeacon) this.targetBeacon.visible = true;

    this.host.setDriveModeSilent('helicopter');
    this.host.setPlayerPose(-82.5 + JOL_DX, 25.5, -199 + JOL_DZ, Math.PI * 0.68, true);
    triggerHaptic(32);
    this.host.emitToast(
      'Airborne! Extraction Active',
      'WASD fly · Space climb · Shift descend · Hit golden skyline rings',
      'sky'
    );
  }

  private destroyHostileBoat(hb: HostileBoatEntity): void {
    hb.alive = false;
    hb.group.visible = false;
    hb.attackLine.visible = false;
    this.host.spawnBurst(hb.group.position.x, 1.4, hb.group.position.z, 0xf97316, 20);
    this.host.spawnBurst(hb.group.position.x, 0.8, hb.group.position.z, 0xe0f2fe, 12);
    this.host.audio.playImpactHit(true);
    this.host.triggerScreenShake(0.45);
    triggerHaptic([30, 25, 30]);
    this.host.emitToast('Hostile Boat Disabled!', 'Keep escorting the VIP yacht south', 'emerald');
  }

  private destroyAmbushSUV(suv: AmbushEntity): void {
    suv.alive = false;
    suv.group.visible = false;
    this.host.spawnBurst(suv.group.position.x, suv.group.position.y + 1.4, suv.group.position.z, 0xf97316, 22);
    this.host.audio.playImpactHit(true);
    this.host.triggerScreenShake(0.5);
    triggerHaptic([32, 24, 32]);
    this.host.emitToast('Ambush SUV Neutralized!', 'Convoy lane secured', 'emerald');
  }

  // =========================================================================
  // PER-FRAME UPDATE
  // =========================================================================

  update(dt: number): CinematicCamOverride | null {
    // Animate shockwave pulse ring if active
    if (this.pulseRingMesh && this.pulseRingTimer > 0) {
      this.pulseRingTimer -= dt;
      const t = 1 - Math.max(0, this.pulseRingTimer) / 0.36;
      const maxR = (this.pulseRingMesh.userData.maxR as number) || 18;
      this.pulseRingMesh.scale.setScalar(1 + t * maxR);
      (this.pulseRingMesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.85;
      if (this.pulseRingTimer <= 0) {
        this.pulseRingMesh.visible = false;
      }
    }

    if (!this.activeDef) return null;
    this.elapsed += dt;
    if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);

    // Sweeping cinematic establishing camera during intro banner
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const t = 1 - this.introTimer / 3.2;
      const angle = t * 0.95 - 0.5;
      const rad = this.activeDef.id === 'shitalakshya_rescue' ? 32 : 24;
      const h = this.activeDef.id === 'jolshiri_extraction' ? 14 : 11;
      this.cinCamPos.set(
        this.cinFocus.x + Math.sin(angle) * rad,
        this.cinFocus.y + h - t * 3.5,
        this.cinFocus.z + Math.cos(angle) * rad
      );
      this.cinCamLook.copy(this.cinFocus);

      // Still gently animate spinning rotors / artifact during intro
      if (this.artifactObj) this.artifactObj.relic.rotation.y += dt * 1.8;
      if (this.dataCoreObj) this.dataCoreObj.ring.rotation.y += dt * 2.2;
      if (this.parkedHeliObj) {
        this.parkedHeliObj.mainRotor.rotation.y += dt * 10;
        this.parkedHeliObj.tailRotor.rotation.x += dt * 18;
      }

      if (this.introTimer <= 0 && this.banner?.kind === 'intro') {
        this.banner = null;
      }
      return { pos: this.cinCamPos, look: this.cinCamLook };
    }

    this.activePrompt = null;
    this.blips = [];

    // Countdown timer if mission stage uses one
    if (this.timerLeft > 0) {
      this.timerLeft = Math.max(0, this.timerLeft - dt);
      if (this.timerLeft <= 0) {
        this.failMission('Time expired before reaching the objective.');
        return null;
      }
    }

    switch (this.activeDef.id) {
      case 'panam_heist':
        this.updatePanamHeist(dt);
        break;
      case 'shitalakshya_rescue':
        this.updateRiverRescue(dt);
        break;
      case 'street_championship':
        this.updateStreetChampionship(dt);
        break;
      case 'adamjee_convoy':
        this.updateConvoyEscort(dt);
        break;
      case 'jolshiri_extraction':
        this.updateJolshiriExtraction(dt);
        break;
    }

    return null;
  }

  private updateStealthGuards(dt: number, enforceDetection: boolean): boolean {
    const p = this.host.getPlayerPos();
    let seen = false;

    for (let i = 0; i < this.guards.length; i++) {
      const g = this.guards[i];
      if (g.wait > 0) {
        g.wait -= dt;
        g.rig.leftLeg.rotation.x = 0;
        g.rig.rightLeg.rotation.x = 0;
      } else {
        const len = Math.hypot(g.bx - g.ax, g.bz - g.az) || 1;
        g.t += ((g.speed * dt) / len) * g.dir;
        if (g.t >= 1) {
          g.t = 1;
          g.dir = -1;
          g.wait = 0.85;
        } else if (g.t <= 0) {
          g.t = 0;
          g.dir = 1;
          g.wait = 0.85;
        }
        const leg = Math.sin(this.elapsed * 6.5 + i) * 0.42;
        g.rig.leftLeg.rotation.x = leg;
        g.rig.rightLeg.rotation.x = -leg;
      }

      const gx = THREE.MathUtils.lerp(g.ax, g.bx, g.t);
      const gz = THREE.MathUtils.lerp(g.az, g.bz, g.t);
      g.yaw = g.dir === 1 ? Math.atan2(g.bx - g.ax, g.bz - g.az) : Math.atan2(g.ax - g.bx, g.az - g.bz);
      g.rig.group.position.set(gx, g.y, gz);
      g.rig.group.rotation.y = g.yaw;

      this.blips.push({
        x: gx,
        z: gz,
        kind: 'guard',
        color: enforceDetection ? '#f59e0b' : '#ef4444',
        yaw: g.yaw,
      });

      if (enforceDetection && Math.abs(p.y - g.y) < 2.2) {
        const dx = p.x - gx;
        const dz = p.z - gz;
        const dist = Math.hypot(dx, dz);
        if (dist < g.range) {
          const angleToPlayer = Math.atan2(dx, dz);
          const diff = Math.abs(normalizeAngle(angleToPlayer - g.yaw));
          if (diff < g.halfAngle || dist < 1.85) {
            seen = true;
            g.rig.coneMat.color.setHex(0xef4444);
            g.rig.coneMat.opacity = 0.46;
            continue;
          }
        }
        g.rig.coneMat.color.setHex(0xf59e0b);
        g.rig.coneMat.opacity = 0.24;
      }
    }

    if (enforceDetection) {
      if (seen) {
        this.stealthAlert = Math.min(100, this.stealthAlert + dt * 78);
        this.alarmBeepTimer -= dt;
        if (this.alarmBeepTimer <= 0) {
          this.alarmBeepTimer = 0.28;
          this.host.audio.playAlarmAlert();
          triggerHaptic(12);
        }
        if (this.stealthAlert >= 100) {
          return true; // Spotted!
        }
      } else {
        this.stealthAlert = Math.max(0, this.stealthAlert - dt * 38);
      }
    }
    return false;
  }

  private updatePanamHeist(dt: number): void {
    const p = this.host.getPlayerPos();

    if (this.artifactObj && this.artifactObj.group.visible) {
      this.artifactObj.relic.rotation.y += dt * 1.9;
      this.artifactObj.relic.position.y = 2.15 + Math.sin(this.elapsed * 3) * 0.12;
    }

    const spotted = this.updateStealthGuards(dt, this.phase === 0);
    if (spotted) {
      this.failMission('Spotted inside a Panam Nagar patrol flashlight cone.');
      return;
    }

    if (this.phase === 0) {
      const dist = Math.hypot(p.x - (255 + PANAM_DX), p.z - -24);
      this.blips.push({ x: 255 + PANAM_DX, z: -24, kind: 'objective', color: '#ffd24c', isPrimary: true });
      if (dist <= 2.4) {
        this.grabPanamArtifact();
      } else if (dist <= 5.2) {
        this.activePrompt = {
          action: 'mission_interact',
          label: 'Press E · Retrieve Royal Artifact',
          shortLabel: 'Steal',
        };
      }
    } else if (this.phase === 1) {
      const dist = Math.hypot(p.x - (194 + PANAM_DX), p.z - -5.5);
      this.blips.push({ x: 194 + PANAM_DX, z: -5.5, kind: 'vehicle', color: '#ef4444', isPrimary: true });
      if (dist <= 3.8) {
        this.enterPanamGetaway();
      } else if (dist <= 7.2) {
        this.activePrompt = {
          action: 'mission_interact',
          label: 'Press E · Enter Getaway Supercar',
          shortLabel: 'Drive',
        };
      }
    } else if (this.phase === 2) {
      // Animate pursuing interceptor SUVs trying to stop player
      this.updateAmbushEntities(dt, p.x, p.z, false);

      // Guide player over Kanchpur Bridge (N1) while still east of Shitalakshya
      if (p.x > 505) {
        this.blips.push({ x: SHITALAKSHYA_CENTER_X, z: BRIDGE_KANCHPUR_Z, kind: 'gate', color: '#38bdf8' });
      }
      this.blips.push({ x: 16, z: 18, kind: 'objective', color: '#4ade80', isPrimary: true });
      if (this.targetBeacon) {
        this.targetBeacon.rotation.y += dt * 1.5;
      }

      if (Math.hypot(p.x - 16, p.z - 18) <= 7.5) {
        const timeBonus = this.timerLeft > 40 ? 500 : 0;
        this.completeMission(
          timeBonus,
          timeBonus > 0 ? '+৳500 Clean Getaway Speed Bonus' : undefined
        );
      }
    }
  }

  private updateRiverRescue(dt: number): void {
    const p = this.host.getPlayerPos();
    const pSpeed = this.host.getPlayerSpeed();
    if (!this.vipYacht) return;

    // VIP Yacht advances steadily south along Shitalakshya (slows gently if attacked)
    const aliveHostiles = this.hostileBoats.filter((h) => h.alive);
    const yachtSpeed = aliveHostiles.length > 0 ? 4.8 : 13.5;
    this.vipZ = Math.min(RIVER_GOAL_Z, this.vipZ + yachtSpeed * dt);
    const bob = Math.sin(this.elapsed * 2.2) * 0.1;
    this.vipYacht.group.position.set(RIVER_X, -1.15 + bob, this.vipZ);
    this.vipYacht.radar.rotation.y += dt * 2.8;
    updateHealthBarVisual(this.vipYacht.healthBar, this.vipHp, 100, this.host.camera, true);

    // Spawn Wave 2 when yacht passes south of main bridge (z > 44)
    if (!this.riverWave2Spawned && this.vipZ > 44) {
      this.riverWave2Spawned = true;
      this.phase = 1;
      this.spawnHostileBoat(RIVER_X - 28, this.vipZ + 66, -16.5);
      this.spawnHostileBoat(RIVER_X + 28, this.vipZ + 78, 16.5);
      this.host.audio.playAlarmAlert();
      this.host.emitToast('Wave 2 Raiders Inbound!', 'Press Space for water-cannon or ram them!', 'crimson');
    }

    if (this.riverWave2Spawned && aliveHostiles.length === 0) {
      this.phase = 2;
    }

    // Update each hostile raider boat
    for (const hb of this.hostileBoats) {
      if (!hb.alive) continue;
      if (hb.hitCooldown > 0) hb.hitCooldown -= dt;

      const hx = hb.group.position.x;
      const hz = hb.group.position.z;
      const goalX = THREE.MathUtils.clamp(RIVER_X + hb.sideOffset, RIVER_CLAMP_MIN, RIVER_CLAMP_MAX);
      const goalZ = this.vipZ + 6;
      const dx = goalX - hx;
      const dz = goalZ - hz;
      const dist = Math.hypot(dx, dz) || 1;

      if (dist > 3.5) {
        const move = Math.min(dist, hb.speed * dt);
        hb.group.position.x = THREE.MathUtils.clamp(hx + (dx / dist) * move, RIVER_CLAMP_MIN, RIVER_CLAMP_MAX);
        hb.group.position.z = hz + (dz / dist) * move;
        hb.group.rotation.y = Math.atan2(dx, dz);
      } else {
        hb.group.rotation.y = Math.atan2(RIVER_X - hx, this.vipZ - hz);
      }
      hb.group.position.y = -1.15 + Math.sin(this.elapsed * 4 + hb.sideOffset) * 0.08;
      hb.beaconMat.emissiveIntensity = Math.sin(this.elapsed * 14) > 0 ? 3.8 : 0.4;
      updateHealthBarVisual(hb.healthBar, hb.hp, hb.maxHp, this.host.camera, false);

      // Attack VIP Yacht if within range
      const dYacht = Math.hypot(hb.group.position.x - RIVER_X, hb.group.position.z - this.vipZ);
      const lineMat = hb.attackLine.material as THREE.LineBasicMaterial;
      if (dYacht < 24) {
        this.vipHp = Math.max(0, this.vipHp - dt * 3.1);
        const posAttr = hb.attackLine.geometry.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, hb.group.position.x, 0.55, hb.group.position.z);
        posAttr.setXYZ(1, RIVER_X, 1.4, this.vipZ);
        posAttr.needsUpdate = true;
        lineMat.opacity = Math.sin(this.elapsed * 22) > 0 ? 0.85 : 0.25;
      } else {
        lineMat.opacity = 0;
      }

      // Ramming check with player's armored speedboat!
      const dPlayer = Math.hypot(hb.group.position.x - p.x, hb.group.position.z - p.z);
      if (dPlayer < 5.6 && hb.hitCooldown <= 0) {
        hb.hitCooldown = 0.55;
        const dmg = pSpeed > 14 ? 60 : 38;
        hb.hp -= dmg;
        this.host.spawnBurst(hb.group.position.x, 0.8, hb.group.position.z, 0xbae6fd, 14);
        this.host.audio.playImpactHit(true);
        this.host.triggerScreenShake(0.32);
        triggerHaptic(28);
        // Knock raider back sideways
        const pushX = (hb.group.position.x - p.x) / (dPlayer || 1);
        const pushZ = (hb.group.position.z - p.z) / (dPlayer || 1);
        hb.group.position.x = THREE.MathUtils.clamp(hb.group.position.x + pushX * 5.5, RIVER_CLAMP_MIN, RIVER_CLAMP_MAX);
        hb.group.position.z += pushZ * 5.5;
        if (hb.hp <= 0) {
          this.destroyHostileBoat(hb);
        }
      }

      if (hb.alive) {
        this.blips.push({
          x: hb.group.position.x,
          z: hb.group.position.z,
          kind: 'enemy',
          color: '#ef4444',
          isPrimary: true,
        });
      }
    }

    // Mini-map blips for VIP yacht & harbor
    this.blips.push({
      x: RIVER_X,
      z: this.vipZ,
      kind: 'ally',
      color: '#4ade80',
      isPrimary: aliveHostiles.length === 0,
    });
    this.blips.push({
      x: RIVER_X,
      z: RIVER_GOAL_Z,
      kind: 'objective',
      color: '#38bdf8',
      isPrimary: this.phase === 2,
    });

    if (this.targetBeacon) this.targetBeacon.rotation.y += dt * 1.4;

    if (this.vipHp <= 0) {
      this.failMission('The VIP yacht hull was breached by hostile boats.');
      return;
    }

    if (this.vipZ >= RIVER_GOAL_Z - 6 && this.riverWave2Spawned && this.hostileBoats.every((h) => !h.alive)) {
      const hullBonus = this.vipHp >= 80 ? 500 : 0;
      this.completeMission(
        hullBonus,
        hullBonus > 0 ? '+৳500 Intact VIP Hull Bonus' : undefined
      );
    }
  }

  private updateStreetChampionship(dt: number): void {
    this.raceElapsed += dt;
    const p = this.host.getPlayerPos();

    // Update Nitro Boost Pads
    for (const pad of this.nitroPads) {
      if (pad.cooldown > 0) pad.cooldown -= dt;
      if (pad.cooldown <= 0 && Math.hypot(p.x - pad.x, p.z - pad.z) <= 5.2) {
        pad.cooldown = 3.5;
        this.host.grantNitro(45);
        this.host.audio.playNitroBoost();
        this.host.spawnBurst(pad.x, p.y + 0.6, pad.z, 0x38bdf8, 10);
        triggerHaptic(18);
        this.host.emitToast('Nitro Pad!', '+45% Nitro charged · Hold Shift', 'sky');
      }
      this.blips.push({ x: pad.x, z: pad.z, kind: 'nitro', color: '#06b6d4' });
    }

    // Check player passing current race checkpoint gate
    const gate = RACE_GATES[this.playerGateIdx];
    if (gate) {
      const dGate = Math.hypot(p.x - gate.x, p.z - gate.z);
      if (dGate <= 11.2) {
        if (gate.isDrift) {
          this.host.grantNitro(35);
          this.host.emitToast('Drift Zone Cleared!', '+35% Nitro Boost', 'amber');
        }
        this.host.audio.playCheckpointPing(this.playerGateIdx);
        triggerHaptic(16);
        this.playerGateIdx++;

        // Update phase label
        if (this.playerGateIdx >= 10) this.phase = 2;
        else if (this.playerGateIdx >= 4) this.phase = 1;

        // Show upcoming 3 gates clearly
        this.raceGateMeshes.forEach((gm, idx) => {
          gm.group.visible = idx >= this.playerGateIdx && idx <= this.playerGateIdx + 2;
        });

        if (this.playerGateIdx >= RACE_GATES.length) {
          const place = this.computeRacePosition();
          if (place <= 2) {
            const firstBonus = place === 1 ? 1000 : 0;
            this.completeMission(
              firstBonus,
              place === 1
                ? `1st Place! +৳1,000 Champion Bonus (${this.raceElapsed.toFixed(1)}s)`
                : `2nd Place Podium Finish (${this.raceElapsed.toFixed(1)}s)`
            );
          } else {
            this.failMission(`Finished ${place}th place. Reach 1st or 2nd to claim the trophy!`);
          }
          return;
        }
      }
    }

    // Update 3 rival AI supercars with exciting rubber-banding
    for (const r of this.rivals) {
      if (r.finished) continue;
      const g = RACE_GATES[r.gateIdx];
      if (!g) {
        r.finished = true;
        r.finishTime = this.raceElapsed;
        continue;
      }
      const perpX = Math.cos(g.yaw) * r.laneOffset;
      const perpZ = -Math.sin(g.yaw) * r.laneOffset;
      const tx = g.x + perpX;
      const tz = g.z + perpZ;
      const dx = tx - r.x;
      const dz = tz - r.z;
      const dist = Math.hypot(dx, dz) || 1;

      // Gentle fair rubber-banding so race stays thrilling from start to Chashara!
      const gapGates = r.gateIdx - this.playerGateIdx;
      const rubber = gapGates > 1 ? 0.78 : gapGates < -2 ? 1.18 : 1.0;
      const cornerSlow = g.isDrift && dist < 24 ? 0.74 : 1.0;
      const targetSpd = r.maxSpeed * rubber * cornerSlow;
      r.speed = THREE.MathUtils.lerp(r.speed, targetSpd, Math.min(1, dt * 2.6));

      const desiredYaw = Math.atan2(dx, dz);
      r.yaw = r.yaw + normalizeAngle(desiredYaw - r.yaw) * Math.min(1, dt * 5.2);
      r.x += Math.sin(r.yaw) * r.speed * dt;
      r.z += Math.cos(r.yaw) * r.speed * dt;

      const bY = getBridgeElevation(this.host.bridges, r.x, r.z);
      const y = bY !== null ? bY : 0.04;
      let pitch = 0;
      if (bY !== null) {
        const hf = getBridgeElevation(this.host.bridges, r.x + Math.sin(r.yaw) * 1.4, r.z + Math.cos(r.yaw) * 1.4);
        const hb = getBridgeElevation(this.host.bridges, r.x - Math.sin(r.yaw) * 1.4, r.z - Math.cos(r.yaw) * 1.4);
        if (hf !== null && hb !== null) pitch = -Math.atan2(hf - hb, 2.8);
      }

      r.rig.group.position.set(r.x, y, r.z);
      r.rig.group.rotation.set(pitch, r.yaw, 0);
      for (const w of r.rig.wheels) w.rotation.x += r.speed * dt * 2.8;
      for (const fl of r.rig.nitroFlames) {
        fl.visible = r.speed > 28;
        if (fl.visible) fl.scale.z = 0.7 + Math.random() * 0.6;
      }

      if (dist < 10.5) {
        r.gateIdx++;
        if (r.gateIdx >= RACE_GATES.length) {
          r.finished = true;
          r.finishTime = this.raceElapsed;
        }
      }

      this.blips.push({ x: r.x, z: r.z, kind: 'racer', color: '#60a5fa' });
    }

    // Mini-map primary & next checkpoint
    const nextG = RACE_GATES[this.playerGateIdx];
    if (nextG) {
      this.blips.push({
        x: nextG.x,
        z: nextG.z,
        kind: 'gate',
        color: nextG.isFinish ? '#4ade80' : nextG.isDrift ? '#fbbf24' : '#38bdf8',
        isPrimary: true,
      });
    }
    const afterG = RACE_GATES[this.playerGateIdx + 1];
    if (afterG) {
      this.blips.push({ x: afterG.x, z: afterG.z, kind: 'gate', color: '#94a3b8' });
    }
  }

  private computeRacePosition(): number {
    const p = this.host.getPlayerPos();
    const pg = RACE_GATES[Math.min(this.playerGateIdx, RACE_GATES.length - 1)];
    const pScore = this.playerGateIdx * 1000 - Math.hypot(p.x - pg.x, p.z - pg.z);
    let pos = 1;
    for (const r of this.rivals) {
      if (r.finished) {
        pos++;
        continue;
      }
      const rg = RACE_GATES[Math.min(r.gateIdx, RACE_GATES.length - 1)];
      const rScore = r.gateIdx * 1000 - Math.hypot(r.x - rg.x, r.z - rg.z);
      if (rScore > pScore) pos++;
    }
    return pos;
  }

  private updateConvoyEscort(dt: number): void {
    if (!this.bankTruck) return;

    // Move Armored Bank Convoy along highway route
    const a = CONVOY_ROUTE[this.convoySeg];
    const b = CONVOY_ROUTE[this.convoySeg + 1];
    if (!b) {
      const armorBonus = this.convoyHp >= 75 ? 500 : 0;
      this.completeMission(
        armorBonus,
        armorBonus > 0 ? '+৳500 Heavy Armor Preserved Bonus' : undefined
      );
      return;
    }

    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz) || 1;
    const aliveAmbush = this.ambushSUVs.filter((s) => s.alive).length;
    const convoySpeed = aliveAmbush > 0 ? 10.5 : 19.2;

    this.convoyT += (convoySpeed * dt) / segLen;
    if (this.convoyT >= 1) {
      this.convoyT = 0;
      this.convoySeg++;
    }

    const curA = CONVOY_ROUTE[Math.min(this.convoySeg, CONVOY_ROUTE.length - 1)];
    const curB = CONVOY_ROUTE[Math.min(this.convoySeg + 1, CONVOY_ROUTE.length - 1)];
    const cx = THREE.MathUtils.lerp(curA.x, curB.x, this.convoyT);
    const cz = THREE.MathUtils.lerp(curA.z, curB.z, this.convoyT);
    const cyaw = curA === curB ? 0 : Math.atan2(curB.x - curA.x, curB.z - curA.z);

    this.bankTruck.group.position.set(cx, 0.04, cz);
    this.bankTruck.group.rotation.y = cyaw;
    for (const w of this.bankTruck.wheels) w.rotation.x += convoySpeed * dt * 2.1;
    this.bankTruck.beaconMat.emissiveIntensity = Math.sin(this.elapsed * 10) > 0 ? 3.5 : 0.8;
    updateHealthBarVisual(this.bankTruck.healthBar, this.convoyHp, 100, this.host.camera, true);

    // Trigger Wave 2 & Wave 3 ambush SUVs along Nawab Salimullah Rd & Shaesta Khan Rd!
    if (this.convoyWavesSpawned === 1 && cz > -210) {
      this.convoyWavesSpawned = 2;
      this.phase = 1;
      this.spawnAmbushSUV(266, -135, 27.5);
      this.spawnAmbushSUV(314, -95, 28.0);
      this.host.audio.playAlarmAlert();
      this.host.emitToast('Hajiganj Ambush!', 'Block & ram the incoming SUVs (Space for EMP)', 'crimson');
    } else if (this.convoyWavesSpawned === 2 && this.convoySeg >= 4 && cx < 190) {
      this.convoyWavesSpawned = 3;
      this.phase = 2;
      this.spawnAmbushSUV(110, 12, 29.5);
      this.host.audio.playAlarmAlert();
      this.host.emitToast('Khanpur Interceptor!', 'Protect the vault to Chashara City Bank', 'crimson');
    }

    this.updateAmbushEntities(dt, cx, cz, true);

    this.blips.push({
      x: cx,
      z: cz,
      kind: 'ally',
      color: '#4ade80',
      isPrimary: aliveAmbush === 0,
    });
    this.blips.push({
      x: -16,
      z: 16,
      kind: 'objective',
      color: '#fbbf24',
      isPrimary: this.convoySeg >= 4,
    });

    if (this.targetBeacon) this.targetBeacon.rotation.y += dt * 1.5;

    if (this.convoyHp <= 0) {
      this.failMission('The armored City Bank convoy was disabled by ambushers.');
    }
  }

  private updateAmbushEntities(
    dt: number,
    targetX: number,
    targetZ: number,
    damagesConvoy: boolean
  ): void {
    const p = this.host.getPlayerPos();
    const pSpeed = this.host.getPlayerSpeed();

    for (const suv of this.ambushSUVs) {
      if (!suv.alive) continue;
      if (suv.hitCooldown > 0) suv.hitCooldown -= dt;
      if (suv.ramCooldown > 0) suv.ramCooldown -= dt;

      const sx = suv.group.position.x;
      const sz = suv.group.position.z;
      const dx = targetX - sx;
      const dz = targetZ - sz;
      const dist = Math.hypot(dx, dz) || 1;

      const desiredYaw = Math.atan2(dx, dz);
      suv.group.rotation.y =
        suv.group.rotation.y + normalizeAngle(desiredYaw - suv.group.rotation.y) * Math.min(1, dt * 4.2);

      // Decay knockback velocity smoothly
      suv.vx *= Math.pow(0.08, dt);
      suv.vz *= Math.pow(0.08, dt);

      const moveSpd = dist > 4.5 ? suv.speed : suv.speed * 0.4;
      const nx = sx + (Math.sin(suv.group.rotation.y) * moveSpd + suv.vx) * dt;
      const nz = sz + (Math.cos(suv.group.rotation.y) * moveSpd + suv.vz) * dt;
      const bY = getBridgeElevation(this.host.bridges, nx, nz);
      suv.group.position.set(nx, bY !== null ? bY : 0.04, nz);

      for (const w of suv.wheels) w.rotation.x += moveSpd * dt * 2.5;
      suv.strobeMat.emissiveIntensity = Math.sin(this.elapsed * 16) > 0 ? 3.8 : 0.4;
      updateHealthBarVisual(suv.healthBar, suv.hp, suv.maxHp, this.host.camera, false);

      // Ram convoy check
      if (damagesConvoy && dist < 5.8 && suv.ramCooldown <= 0) {
        suv.ramCooldown = 1.15;
        this.convoyHp = Math.max(0, this.convoyHp - 7.5);
        this.host.spawnBurst(nx, 1.2, nz, 0xfbbf24, 8);
        this.host.audio.playImpactHit(false);
        // Bounce slightly off armored hull
        suv.vx -= (dx / dist) * 8;
        suv.vz -= (dz / dist) * 8;
      }

      // Player blocking / ramming check!
      const pdx = nx - p.x;
      const pdz = nz - p.z;
      const pDist = Math.hypot(pdx, pdz);
      if (pDist < 4.5 && suv.hitCooldown <= 0) {
        suv.hitCooldown = 0.48;
        const dmg = pSpeed > 18 ? 52 : pSpeed > 10 ? 36 : 20;
        suv.hp -= dmg;
        const push = Math.max(10, pSpeed * 0.65) / (pDist || 1);
        suv.vx += pdx * push;
        suv.vz += pdz * push;
        this.host.spawnBurst((nx + p.x) * 0.5, suv.group.position.y + 1.0, (nz + p.z) * 0.5, 0xffd24c, 12);
        this.host.audio.playImpactHit(pSpeed > 15);
        this.host.triggerScreenShake(0.32);
        triggerHaptic(24);
        if (suv.hp <= 0) {
          this.destroyAmbushSUV(suv);
          continue;
        }
      }

      this.blips.push({
        x: nx,
        z: nz,
        kind: 'enemy',
        color: '#ef4444',
        isPrimary: damagesConvoy,
      });
    }
  }

  private updateJolshiriExtraction(dt: number): void {
    const p = this.host.getPlayerPos();

    if (this.dataCoreObj && this.dataCoreObj.group.visible) {
      this.dataCoreObj.ring.rotation.y += dt * 2.4;
      this.dataCoreObj.ring.rotation.x = Math.sin(this.elapsed * 2) * 0.25;
    }
    if (this.parkedHeliObj && this.parkedHeliObj.group.visible) {
      const spin = this.phase === 1 ? 24 : 8;
      this.parkedHeliObj.mainRotor.rotation.y += dt * spin;
      this.parkedHeliObj.tailRotor.rotation.x += dt * (spin * 1.6);
      this.parkedHeliObj.beaconMat.emissiveIntensity = Math.sin(this.elapsed * 8) > 0 ? 3.8 : 0.4;
    }

    const spotted = this.updateStealthGuards(dt, this.phase === 0);
    if (spotted) {
      this.failMission('Detected by Jolshiri rooftop security patrol.');
      return;
    }

    if (this.phase === 0) {
      const dist = Math.hypot(p.x - (-96 + JOL_DX), p.z - (-207 + JOL_DZ));
      this.blips.push({ x: -96 + JOL_DX, z: -207 + JOL_DZ, kind: 'objective', color: '#38bdf8', isPrimary: true });
      if (dist <= 2.4) {
        this.grabJolshiriData();
      } else if (dist <= 5.2) {
        this.activePrompt = {
          action: 'mission_interact',
          label: 'Press E · Download Encrypted Data',
          shortLabel: 'Hack',
        };
      }
      // Keep rooftop player safely inside parapet during on-foot infiltration
      if (p.y < 16) {
        this.host.setPlayerPose(-92 + JOL_DX, 22.25, -186 + JOL_DZ, Math.PI, false);
      }
    } else if (this.phase === 1) {
      const dist = Math.hypot(p.x - (-82.5 + JOL_DX), p.z - (-199 + JOL_DZ));
      this.blips.push({ x: -82.5 + JOL_DX, z: -199 + JOL_DZ, kind: 'vehicle', color: '#facc15', isPrimary: true });
      if (dist <= 4.4) {
        this.boardExtractionHeli();
      } else if (dist <= 7.8) {
        this.activePrompt = {
          action: 'mission_interact',
          label: 'Press E · Board Extraction Helicopter',
          shortLabel: 'Fly',
        };
      }
      if (p.y < 16) {
        this.host.setPlayerPose(-88 + JOL_DX, 22.25, -195 + JOL_DZ, 0, false);
      }
    } else if (this.phase === 2) {
      // Airborne skyline extraction!
      const curRing = this.skyRings[this.nextSkyRingIdx];
      if (curRing) {
        curRing.mesh.rotation.z += dt * 0.9;
        const d3 = Math.hypot(p.x - curRing.x, (p.y - curRing.y) * 0.7, p.z - curRing.z);
        this.blips.push({
          x: curRing.x,
          z: curRing.z,
          kind: 'gate',
          color: '#fbbf24',
          isPrimary: true,
        });
        if (d3 <= 13.5) {
          curRing.passed = true;
          curRing.mesh.visible = false;
          this.nextSkyRingIdx++;
          this.host.audio.playCheckpointPing(this.nextSkyRingIdx + 2);
          this.host.spawnBurst(curRing.x, curRing.y, curRing.z, 0xfbbf24, 16);
          triggerHaptic(18);

          if (this.skyRings[this.nextSkyRingIdx + 1]) {
            this.skyRings[this.nextSkyRingIdx + 1].mesh.visible = true;
          }
          if (this.nextSkyRingIdx >= this.skyRings.length) {
            this.host.emitToast(
              'Cleared Skyline Corridor!',
              'Descend onto the green Safehouse Helipad (Shift)',
              'emerald'
            );
          }
        }
      } else {
        // Final landing on Safehouse Rooftop Helipad (56, 12.25, -56)
        this.blips.push({
          x: 56,
          z: -56,
          kind: 'objective',
          color: '#4ade80',
          isPrimary: true,
        });
        const dHoriz = Math.hypot(p.x - 56, p.z - -56);
        if (dHoriz <= 14.5 && p.y <= 18.8) {
          const speedBonus = this.timerLeft > 75 ? 750 : 0;
          this.completeMission(
            speedBonus,
            speedBonus > 0 ? '+৳750 Ace Pilot Extraction Bonus' : undefined
          );
          return;
        }
      }

      if (this.targetBeacon) {
        this.targetBeacon.rotation.y += dt * 1.4;
      }
    }
  }

  // =========================================================================
  // HUD SNAPSHOT BUILDER
  // =========================================================================

  buildHud(): ActiveMissionHud | null {
    const def = this.activeDef;
    if (!def) return null;
    const p = this.host.getPlayerPos();

    if (def.id === 'panam_heist') {
      if (this.phase === 0) {
        return {
          id: def.id,
          title: def.title,
          zone: def.zone,
          objective: 'Infiltrate Panam Nagar unseen & steal the artifact',
          subObjective: 'Stay outside amber flashlight cones',
          phaseIndex: 1,
          totalPhases: 3,
          distanceToTarget: Math.round(Math.hypot(p.x - (255 + PANAM_DX), p.z - -24)),
          stealthAlertPct: Math.round(this.stealthAlert),
        };
      }
      if (this.phase === 1) {
        return {
          id: def.id,
          title: def.title,
          zone: def.zone,
          objective: 'Reach the red Getaway Supercar on N1 Highway',
          subObjective: 'Alarms triggered — sprint west!',
          phaseIndex: 2,
          totalPhases: 3,
          distanceToTarget: Math.round(Math.hypot(p.x - (194 + PANAM_DX), p.z - -5.5)),
          timerLeft: Math.ceil(this.timerLeft),
        };
      }
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective: 'Escape to Chashara Safehouse across the bridge',
        subObjective: 'Shift Nitro · Space EMP Pulse vs interceptors',
        phaseIndex: 3,
        totalPhases: 3,
        distanceToTarget: Math.round(Math.hypot(p.x - 16, p.z - 18)),
        timerLeft: Math.ceil(this.timerLeft),
        nitroPct: Math.round(this.host.getNitro()),
        actionHint: 'Space: EMP',
      };
    }

    if (def.id === 'shitalakshya_rescue') {
      const left = this.hostileBoats.filter((h) => h.alive).length + (this.riverWave2Spawned ? 0 : 2);
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective:
          left > 0
            ? 'Intercept hostile boats attacking the VIP yacht'
            : 'Escort the VIP yacht into Bandar Harbor',
        subObjective: 'Ram raiders or press Space for water-cannon',
        phaseIndex: this.phase + 1,
        totalPhases: 3,
        distanceToTarget: Math.round(
          left > 0
            ? Math.hypot(p.x - RIVER_X, p.z - this.vipZ)
            : Math.max(0, RIVER_GOAL_Z - this.vipZ)
        ),
        timerLeft: Math.ceil(this.timerLeft),
        healthLabel: 'VIP Yacht Hull',
        healthPct: Math.round(this.vipHp),
        enemiesLeft: left,
        enemiesTotal: 4,
        actionHint: 'Space: Cannon',
      };
    }

    if (def.id === 'street_championship') {
      const g = RACE_GATES[Math.min(this.playerGateIdx, RACE_GATES.length - 1)];
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective: g.isFinish
          ? 'Sprint to the Chashara Finish Line!'
          : g.isDrift
          ? 'Hit the amber Drift Zone for +Nitro!'
          : 'Blast through the glowing race checkpoint',
        subObjective: 'Finish 1st or 2nd · Hold Shift for Nitro',
        phaseIndex: this.phase + 1,
        totalPhases: 3,
        distanceToTarget: Math.round(Math.hypot(p.x - g.x, p.z - g.z)),
        timerLeft: Math.ceil(this.timerLeft),
        nitroPct: Math.round(this.host.getNitro()),
        racePos: this.computeRacePosition(),
        raceTotal: 4,
        raceGate: Math.min(this.playerGateIdx + 1, RACE_GATES.length),
        raceGateTotal: RACE_GATES.length,
      };
    }

    if (def.id === 'adamjee_convoy') {
      const tx = this.bankTruck?.group.position.x ?? 322;
      const tz = this.bankTruck?.group.position.z ?? HWY_ADAMJEE_Z;
      const left =
        this.ambushSUVs.filter((s) => s.alive).length +
        (this.convoyWavesSpawned === 1 ? 3 : this.convoyWavesSpawned === 2 ? 1 : 0);
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective: 'Protect the armored City Bank convoy to Chashara',
        subObjective: 'Block & ram ambush SUVs · Space for EMP',
        phaseIndex: this.phase + 1,
        totalPhases: 3,
        distanceToTarget: Math.round(Math.hypot(tx - -16, tz - 16)),
        timerLeft: Math.ceil(this.timerLeft),
        healthLabel: 'Convoy Armor',
        healthPct: Math.round(this.convoyHp),
        enemiesLeft: left,
        enemiesTotal: 5,
        nitroPct: Math.round(this.host.getNitro()),
        actionHint: 'Space: EMP',
      };
    }

    // Mission 5 — Jolshiri Sky Extraction
    if (this.phase === 0) {
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective: 'Slip past rooftop guards & secure encrypted data',
        subObjective: 'Use HVAC crates & watch flashlight cones',
        phaseIndex: 1,
        totalPhases: 3,
        distanceToTarget: Math.round(Math.hypot(p.x - (-96 + JOL_DX), p.z - (-207 + JOL_DZ))),
        timerLeft: Math.ceil(this.timerLeft),
        stealthAlertPct: Math.round(this.stealthAlert),
      };
    }
    if (this.phase === 1) {
      return {
        id: def.id,
        title: def.title,
        zone: def.zone,
        objective: 'Board the Extraction Helicopter on the H pad',
        subObjective: 'Security alerted — move fast!',
        phaseIndex: 2,
        totalPhases: 3,
        distanceToTarget: Math.round(Math.hypot(p.x - (-82.5 + JOL_DX), p.z - (-199 + JOL_DZ))),
        timerLeft: Math.ceil(this.timerLeft),
      };
    }
    const ring = this.skyRings[this.nextSkyRingIdx];
    const targetDist = ring
      ? Math.hypot(p.x - ring.x, p.z - ring.z)
      : Math.hypot(p.x - 56, p.z - -56);
    return {
      id: def.id,
      title: def.title,
      zone: def.zone,
      objective: ring
        ? `Fly through Skyline Ring ${this.nextSkyRingIdx + 1} / ${this.skyRings.length}`
        : 'Land gently on the emerald Safehouse Helipad',
      subObjective: 'Space Ascend · Shift Descend · WASD Fly',
      phaseIndex: 3,
      totalPhases: 3,
      distanceToTarget: Math.round(targetDist),
      timerLeft: Math.ceil(this.timerLeft),
      altitudeM: Math.max(0, Math.round(p.y)),
    };
  }

  // =========================================================================
  // CLEANUP & DISPOSAL
  // =========================================================================

  private clearMissionEntities(): void {
    this.missionGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          for (const mat of m.material) mat.dispose();
        } else {
          m.material?.dispose();
        }
      } else if ((obj as THREE.Line).isLine) {
        const l = obj as THREE.Line;
        l.geometry?.dispose();
        (l.material as THREE.Material)?.dispose();
      }
    });
    while (this.missionGroup.children.length > 0) {
      this.missionGroup.remove(this.missionGroup.children[0]);
    }

    this.guards = [];
    this.artifactObj = null;
    this.dataCoreObj = null;
    this.getawayCarObj = null;
    this.parkedHeliObj = null;
    this.targetBeacon = null;
    this.vipYacht = null;
    this.hostileBoats = [];
    this.raceGateMeshes = [];
    this.nitroPads = [];
    this.rivals = [];
    this.bankTruck = null;
    this.ambushSUVs = [];
    this.skyRings = [];
    this.pulseRingMesh = null;
    this.pulseRingTimer = 0;
    this.activeDecks = [];
  }

  dispose(): void {
    this.clearMissionEntities();
    this.host.scene.remove(this.missionGroup);
  }
}
