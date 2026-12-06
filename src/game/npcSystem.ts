import * as THREE from 'three';
import type { ProceduralTextureLibrary } from './textures';
import type { ShelterAwning } from './types';
import { getZoneShift } from './worldScale';

export type NpcRole = 'sit_tea' | 'vlogger' | 'lawyer' | 'chat' | 'vendor' | 'walk';

type OutfitStyle =
  | 'shirt_pants'
  | 'panjabi'
  | 'denim_casual'
  | 'saree_drape'
  | 'salwar_kameez'
  | 'lungi_vendor'
  | 'lawyer_coat';

type BeardStyle = 'none' | 'stubble' | 'trimmed' | 'mustache';

type AccessoryKind =
  | 'none'
  | 'backpack'
  | 'cap'
  | 'tupi'
  | 'sunglasses'
  | 'shoulder_bag'
  | 'briefcase'
  | 'selfie_phone'
  | 'tea_cup'
  | 'shopping_bag';

interface NpcProfile {
  outfit: OutfitStyle;
  female: boolean;
  topColor: number;
  bottomColor: number;
  accentColor: number;
  skinColor: number;
  skinHex: string;
  hairColor: number;
  beard: BeardStyle;
  accessory: AccessoryKind;
  umbrellaColor: number;
  heightScale: number;
  buildScale: number;
}

interface SmartNpc {
  role: NpcRole;
  female: boolean;
  group: THREE.Group;
  torsoGroup: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftKnee: THREE.Object3D;
  rightKnee: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftElbow: THREE.Object3D;
  rightElbow: THREE.Object3D;
  head: THREE.Object3D;
  umbrella: THREE.Group;
  flashMesh?: THREE.Mesh;
  homeX: number;
  homeZ: number;
  homeYaw: number;
  baseY: number;
  x: number;
  z: number;
  yaw: number;
  waypoints: Array<{ x: number; z: number }>;
  wpIndex: number;
  walkSpeed: number;
  phase: number;
  flashTimer: number;
  dodgeTimer: number;
  dodgeDirX: number;
  dodgeDirZ: number;
  panicTimer: number;
  panicDirX: number;
  panicDirZ: number;
  hitCooldown: number;
  shelterTarget: { x: number; z: number } | null;
  hasUmbrella: boolean;
}

// Authentic, muted South Asian cotton, linen, silk & jamdani street colors (zero cartoon neon!)
const TOP_COLORS = [
  0x963236, 0x2b496b, 0x225645, 0xa86f2a, 0x543c6b, 0x245a66,
  0x8a3452, 0xd8d1c3, 0x4c5e2e, 0x8a4226, 0x1e4e47, 0x394066,
  0x84572c, 0x782838, 0x436280, 0x2e6452, 0x6e4234, 0xc7bfb0,
];
const FEMALE_COLORS = [
  0x8f2436, 0x1d594e, 0x6b2f5c, 0xa35a24, 0x254873, 0x7d2948,
  0x355c3c, 0x996d26, 0x4a3469, 0x8c3a2b, 0x215b63, 0x6e2330,
];
const BOTTOM_COLORS = [
  0x1d232b, 0x29323d, 0x333338, 0x1e334d, 0x3b2f24, 0x273138,
  0x2c3b4d, 0x1b342b, 0x453f39, 0x181b21, 0x362b26,
];
const LUNGI_COLORS = [0x1c4a6b, 0x7a2328, 0x1e573e, 0x4a2f63, 0x6e3a1e, 0x244954];
const ACCENT_COLORS = [0xd4a94e, 0xe8dec8, 0xb87638, 0xc9963c, 0xd8c39a, 0x9e3236];
const SKIN_TONES: Array<{ num: number; hex: string }> = [
  { num: 0xb8845e, hex: '#b8845e' },
  { num: 0xa6734e, hex: '#a6734e' },
  { num: 0xc69670, hex: '#c69670' },
  { num: 0x966442, hex: '#966442' },
  { num: 0xaf7c57, hex: '#af7c57' },
  { num: 0x895838, hex: '#895838' },
];
const UMBRELLA_COLORS = [0x15181e, 0x872323, 0x22416e, 0x1d543d, 0x4a2e66, 0x945e1c, 0x752845];
const CASUAL_OUTFITS: OutfitStyle[] = [
  'shirt_pants',
  'panjabi',
  'denim_casual',
  'saree_drape',
  'salwar_kameez',
  'lungi_vendor',
];
const CASUAL_ACCESSORIES: AccessoryKind[] = [
  'none',
  'backpack',
  'cap',
  'tupi',
  'sunglasses',
  'shoulder_bag',
  'shopping_bag',
];
const BEARD_STYLES: BeardStyle[] = ['none', 'stubble', 'trimmed', 'mustache'];

/**
 * Realistic non-cartoon 7.5-head adult NPC crowd system (zero repetition,
 * procedural South Asian face & textile maps, idle breathing, chatting, vendor,
 * vlogger, lawyer, dodge, panic & rain-shelter AI) + lightweight monsoon rain streaks.
 * Strictly follows Free Fire mobile budgeting (Lambert materials, flat blob shadows,
 * nearest-N budget & distance culling).
 */
export class SmartNpcAndRainSystem {
  private scene: THREE.Scene;
  private root = new THREE.Group();
  private npcs: SmartNpc[] = [];
  private shelters: ShelterAwning[];
  private texLib?: ProceduralTextureLibrary;
  private shadowMat: THREE.MeshBasicMaterial;
  private shadowGeo = new THREE.PlaneGeometry(0.92, 0.92);

  // Cached procedural face & cloth material pools to avoid per-NPC canvas overhead
  private faceMatCache = new Map<string, THREE.MeshLambertMaterial>();
  private clothTexCache = new Map<string, THREE.CanvasTexture>();
  private ownedMaterials: THREE.Material[] = [];

  // Zero-GC scratch buffers for nearest-N NPC budget culling
  private visibleFlags: Uint8Array = new Uint8Array(0);
  private candidateIdx: Int32Array = new Int32Array(0);
  private candidateDistSq: Float32Array = new Float32Array(0);

  // Anti-consecutive history so no two sequential pedestrians look identical
  private lastOutfit = '';
  private lastTop = -1;
  private lastBottom = -1;
  private lastSkin = -1;
  private lastAcc = '';
  private lastBeard = '';
  private seed = 2026;

  // True 7.5-head sculpted GTA-style adult anatomical proportions (shared LatheGeometry for zero draw-call bloat!)
  private chestGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.145, -0.17),
    new THREE.Vector2(0.158, -0.06),
    new THREE.Vector2(0.190, 0.08),
    new THREE.Vector2(0.194, 0.14),
    new THREE.Vector2(0.150, 0.175),
  ], 10);
  private abdomenGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.168, -0.115),
    new THREE.Vector2(0.158, -0.03),
    new THREE.Vector2(0.146, 0.06),
    new THREE.Vector2(0.150, 0.115),
  ], 10);
  private shoulderGeo = new THREE.CapsuleGeometry(0.068, 0.26, 4, 8);
  private longKameezGeo = new THREE.CylinderGeometry(0.155, 0.212, 0.56, 10);
  private sareeSkirtGeo = new THREE.CylinderGeometry(0.162, 0.222, 0.82, 10);
  private lungiGeo = new THREE.CylinderGeometry(0.162, 0.192, 0.78, 10);
  private neckGeo = new THREE.CylinderGeometry(0.044, 0.054, 0.11, 8);
  // Head sphere r=0.105 scaled (0.86, 1.10, 0.94) -> vertical diameter = 0.231m (exact 7.5 heads tall!)
  private headGeo = new THREE.SphereGeometry(0.105, 12, 10);
  private jawGeo = new THREE.SphereGeometry(0.075, 8, 6);
  private noseGeo = new THREE.ConeGeometry(0.011, 0.036, 5);
  private hairGeo = new THREE.SphereGeometry(0.111, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58);
  private thighGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.053, -0.20),
    new THREE.Vector2(0.064, -0.08),
    new THREE.Vector2(0.077, 0.08),
    new THREE.Vector2(0.074, 0.20),
  ], 8);
  private calfGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.034, -0.195),
    new THREE.Vector2(0.045, -0.07),
    new THREE.Vector2(0.057, 0.07),
    new THREE.Vector2(0.051, 0.195),
  ], 8);
  private upperArmGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.035, -0.14),
    new THREE.Vector2(0.046, -0.01),
    new THREE.Vector2(0.049, 0.08),
    new THREE.Vector2(0.043, 0.14),
  ], 8);
  private forearmGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.025, -0.13),
    new THREE.Vector2(0.032, -0.02),
    new THREE.Vector2(0.038, 0.08),
    new THREE.Vector2(0.035, 0.13),
  ], 8);
  private handGeo = new THREE.SphereGeometry(0.029, 7, 5);
  private shoeGeo = new THREE.CapsuleGeometry(0.037, 0.118, 3, 7);
  private umbrellaConeGeo = new THREE.ConeGeometry(0.66, 0.22, 8);
  private umbrellaPoleGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.76, 5);

  // Dynamic 3D monsoon rain lines
  private rainLines: THREE.LineSegments;
  private rainPositions: Float32Array;
  private rainMat: THREE.LineBasicMaterial;
  private rainCount: number;
  private rainBlend = 0;

  constructor(
    scene: THREE.Scene,
    shelters: ShelterAwning[],
    isSoftwareGl: boolean,
    shadowTex?: THREE.Texture,
    texLib?: ProceduralTextureLibrary
  ) {
    this.scene = scene;
    this.shelters = shelters;
    this.texLib = texLib;
    this.shadowGeo.rotateX(-Math.PI / 2);
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex ?? null,
      color: shadowTex ? 0xffffff : 0x0a0807,
      transparent: true,
      opacity: shadowTex ? 0.54 : 0.36,
      depthWrite: false,
    });
    this.scene.add(this.root);

    this.spawnAllNpcs(isSoftwareGl);
    this.visibleFlags = new Uint8Array(this.npcs.length);
    this.candidateIdx = new Int32Array(this.npcs.length);
    this.candidateDistSq = new Float32Array(this.npcs.length);

    // Pooled LineSegments for monsoon rain streaks around the player
    this.rainCount = isSoftwareGl ? 240 : 560;
    this.rainPositions = new Float32Array(this.rainCount * 2 * 3);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (this.rand() - 0.5) * 44;
      const ry = this.rand() * 24;
      const rz = (this.rand() - 0.5) * 44;
      const idx = i * 6;
      this.rainPositions[idx] = rx;
      this.rainPositions[idx + 1] = ry;
      this.rainPositions[idx + 2] = rz;
      this.rainPositions[idx + 3] = rx - 0.22;
      this.rainPositions[idx + 4] = ry - 1.35;
      this.rainPositions[idx + 5] = rz - 0.12;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbe8ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);
  }

  private rand(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private pickDistinct<T>(arr: T[], prev: T): T {
    if (arr.length <= 1) return arr[0];
    let choice = arr[Math.floor(this.rand() * arr.length)];
    for (let tries = 0; tries < 6 && choice === prev; tries++) {
      choice = arr[Math.floor(this.rand() * arr.length)];
    }
    if (choice === prev) {
      choice = arr[(arr.indexOf(prev) + 1) % arr.length];
    }
    return choice;
  }

  private getFaceMaterial(skinHex: string, beard: BeardStyle, female: boolean): THREE.MeshLambertMaterial {
    const key = `${skinHex}_${female ? 'f' : beard}`;
    const existing = this.faceMatCache.get(key);
    if (existing) return existing;
    const map = this.texLib
      ? this.texLib.createSouthAsianFaceTexture(skinHex, female ? 'none' : beard, female)
      : undefined;
    const mat = new THREE.MeshLambertMaterial({
      color: map ? 0xffffff : new THREE.Color(skinHex),
      map,
    });
    this.faceMatCache.set(key, mat);
    this.ownedMaterials.push(mat);
    return mat;
  }

  private getClothTex(
    style: 'shirt' | 'panjabi' | 'denim' | 'saree' | 'salwar' | 'lungi',
    colorNum: number,
    accentNum: number
  ): THREE.CanvasTexture | undefined {
    if (!this.texLib) return undefined;
    const hex = `#${colorNum.toString(16).padStart(6, '0')}`;
    const accHex = `#${accentNum.toString(16).padStart(6, '0')}`;
    const key = `${style}_${hex}_${accHex}`;
    const cached = this.clothTexCache.get(key);
    if (cached) return cached;
    const tex = this.texLib.createClothingTexture(style, hex, accHex);
    this.clothTexCache.set(key, tex);
    return tex;
  }

  private trackMat(mat: THREE.MeshLambertMaterial): THREE.MeshLambertMaterial {
    this.ownedMaterials.push(mat);
    return mat;
  }

  private generateUniqueProfile(role: NpcRole): NpcProfile {
    const skinEntry = this.pickDistinct(SKIN_TONES, SKIN_TONES[Math.max(0, this.lastSkin)] ?? SKIN_TONES[0]);
    this.lastSkin = SKIN_TONES.indexOf(skinEntry);
    const umbrellaColor = UMBRELLA_COLORS[Math.floor(this.rand() * UMBRELLA_COLORS.length)];
    const accentColor = ACCENT_COLORS[Math.floor(this.rand() * ACCENT_COLORS.length)];

    if (role === 'lawyer') {
      const beard = this.pickDistinct(BEARD_STYLES, this.lastBeard as BeardStyle);
      this.lastBeard = beard;
      return {
        outfit: 'lawyer_coat',
        female: false,
        topColor: 0x14171c,
        bottomColor: 0x161920,
        accentColor: 0xedeff2,
        skinColor: skinEntry.num,
        skinHex: skinEntry.hex,
        hairColor: this.rand() > 0.65 ? 0x52525b : 0x171412,
        beard,
        accessory: this.rand() > 0.25 ? 'briefcase' : 'sunglasses',
        umbrellaColor: 0x111827,
        heightScale: 0.96 + this.rand() * 0.1,
        buildScale: 0.95 + this.rand() * 0.12,
      };
    }

    if (role === 'vendor') {
      // Authentic Narayanganj hawker / tea-stall / fruit-cart vendor in checkered lungi + shirt/tee!
      const topColor = this.pickDistinct(TOP_COLORS, this.lastTop);
      const lungiColor = this.pickDistinct(LUNGI_COLORS, this.lastBottom);
      const beard = this.pickDistinct(BEARD_STYLES, this.lastBeard as BeardStyle);
      this.lastTop = topColor;
      this.lastBottom = lungiColor;
      this.lastBeard = beard;
      return {
        outfit: 'lungi_vendor',
        female: false,
        topColor,
        bottomColor: lungiColor,
        accentColor,
        skinColor: skinEntry.num,
        skinHex: skinEntry.hex,
        hairColor: this.rand() > 0.72 ? 0x4b4642 : 0x171412,
        beard,
        accessory: this.rand() > 0.62 ? 'tupi' : 'none',
        umbrellaColor,
        heightScale: 0.93 + this.rand() * 0.1,
        buildScale: 0.94 + this.rand() * 0.12,
      };
    }

    const outfit = this.pickDistinct(CASUAL_OUTFITS, this.lastOutfit as OutfitStyle);
    const female = outfit === 'saree_drape' || outfit === 'salwar_kameez';
    const topPalette = female ? FEMALE_COLORS : TOP_COLORS;
    const topColor = this.pickDistinct(topPalette, this.lastTop);
    const bottomColor =
      outfit === 'lungi_vendor'
        ? this.pickDistinct(LUNGI_COLORS, this.lastBottom)
        : outfit === 'denim_casual'
        ? 0x243b5c
        : female
        ? topColor
        : this.pickDistinct(BOTTOM_COLORS, this.lastBottom);
    const beard: BeardStyle = female
      ? 'none'
      : this.pickDistinct(BEARD_STYLES, this.lastBeard as BeardStyle);

    const accessory: AccessoryKind =
      role === 'vlogger'
        ? 'selfie_phone'
        : role === 'sit_tea'
        ? 'tea_cup'
        : female
        ? this.rand() > 0.45
          ? 'shoulder_bag'
          : this.rand() > 0.5
          ? 'shopping_bag'
          : 'none'
        : this.pickDistinct(CASUAL_ACCESSORIES, this.lastAcc as AccessoryKind);

    this.lastOutfit = outfit;
    this.lastTop = topColor;
    this.lastBottom = bottomColor;
    this.lastAcc = accessory;
    if (!female) this.lastBeard = beard;

    return {
      outfit,
      female,
      topColor,
      bottomColor,
      accentColor,
      skinColor: skinEntry.num,
      skinHex: skinEntry.hex,
      hairColor: this.rand() > 0.84 ? 0x47423e : 0x151210,
      beard,
      accessory,
      umbrellaColor,
      heightScale: female ? 0.91 + this.rand() * 0.08 : 0.96 + this.rand() * 0.11,
      buildScale: female ? 0.88 + this.rand() * 0.09 : 0.95 + this.rand() * 0.13,
    };
  }

  private buildNpcMesh(profile: NpcProfile, seated: boolean) {
    const g = new THREE.Group();
    const blobShadow = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    blobShadow.position.y = seated ? -0.04 : 0.025;
    blobShadow.renderOrder = 1;
    g.add(blobShadow);

    // Choose authentic procedural clothing map
    const topStyle =
      profile.outfit === 'panjabi'
        ? 'panjabi'
        : profile.outfit === 'saree_drape'
        ? 'saree'
        : profile.outfit === 'salwar_kameez'
        ? 'salwar'
        : profile.outfit === 'lawyer_coat'
        ? null
        : 'shirt';
    const topTex = topStyle ? this.getClothTex(topStyle, profile.topColor, profile.accentColor) : undefined;
    const topMat = this.trackMat(
      new THREE.MeshLambertMaterial({
        color: topTex ? 0xffffff : profile.topColor,
        map: topTex,
      })
    );

    const botStyle =
      profile.outfit === 'lungi_vendor'
        ? 'lungi'
        : profile.outfit === 'denim_casual'
        ? 'denim'
        : profile.outfit === 'saree_drape'
        ? 'saree'
        : null;
    const botTex = botStyle ? this.getClothTex(botStyle, profile.bottomColor, profile.accentColor) : undefined;
    const botMat = this.trackMat(
      new THREE.MeshLambertMaterial({
        color: botTex ? 0xffffff : profile.bottomColor,
        map: botTex,
      })
    );

    const sleeveSolidMat = this.trackMat(new THREE.MeshLambertMaterial({ color: profile.topColor }));
    const skinMat = this.trackMat(new THREE.MeshLambertMaterial({ color: profile.skinColor }));
    const faceMat = this.getFaceMaterial(profile.skinHex, profile.beard, profile.female);
    const hairMat = this.trackMat(new THREE.MeshLambertMaterial({ color: profile.hairColor }));
    const shoeMat = this.trackMat(new THREE.MeshLambertMaterial({ color: profile.female ? 0x3b2620 : 0x1e1d1c }));

    const hipHeight = seated ? 0.54 : 0.86;
    const shoulderW = profile.female ? 0.175 : 0.21;

    // Articulated 2-segment tapered legs (hip -> thigh -> knee -> calf -> contoured shoe)
    const buildLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * (profile.female ? 0.08 : 0.092), hipHeight, 0);
      const thigh = new THREE.Mesh(this.thighGeo, botMat);
      thigh.position.y = -0.2;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.4, 0);
      const calf = new THREE.Mesh(this.calfGeo, profile.outfit === 'lungi_vendor' ? skinMat : botMat);
      calf.position.y = -0.195;
      const shoe = new THREE.Mesh(this.shoeGeo, shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.0, 1.0, 0.62);
      shoe.position.set(0, -0.41, 0.042);
      knee.add(calf, shoe);
      hip.add(knee);

      if (seated) {
        hip.rotation.x = -Math.PI * 0.48;
        knee.rotation.x = Math.PI * 0.45;
      }
      return { hip, knee };
    };
    const lLeg = buildLeg(-1);
    const rLeg = buildLeg(1);
    g.add(lLeg.hip, rLeg.hip);

    // Upper body breathing pivot group at waist/hip
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = hipHeight;
    g.add(torsoGroup);

    // Tapered anatomical chest + waist/abdomen (rotateY(PI) aligns cloth placket u=0.5 to +Z front!)
    const chest = new THREE.Mesh(this.chestGeo, topMat);
    chest.rotation.y = Math.PI;
    chest.scale.set(profile.female ? 0.88 : 1.04, 1.0, profile.female ? 0.68 : 0.64);
    chest.position.y = 0.41;
    torsoGroup.add(chest);

    const abdomen = new THREE.Mesh(this.abdomenGeo, topMat);
    abdomen.rotation.y = Math.PI;
    abdomen.scale.set(profile.female ? 0.86 : 1.0, 1.0, 0.65);
    abdomen.position.y = 0.14;
    torsoGroup.add(abdomen);

    // Rounded realistic shoulders (anatomical width)
    const shoulders = new THREE.Mesh(this.shoulderGeo, sleeveSolidMat);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.scale.set(1.0, profile.female ? 0.78 : 1.02, 0.74);
    shoulders.position.y = 0.56;
    torsoGroup.add(shoulders);

    // Outfit-specific realistic lower silhouette draping
    if (profile.outfit === 'panjabi' || profile.outfit === 'salwar_kameez') {
      const skirt = new THREE.Mesh(this.longKameezGeo, topMat);
      skirt.rotation.y = Math.PI;
      skirt.scale.set(profile.female ? 0.94 : 1.02, 1.0, 0.68);
      skirt.position.y = -0.18;
      torsoGroup.add(skirt);
      if (profile.outfit === 'salwar_kameez') {
        // Draped orna / dupatta scarf across shoulder
        const orna = new THREE.Mesh(
          new THREE.TorusGeometry(0.185, 0.036, 5, 10),
          this.trackMat(new THREE.MeshLambertMaterial({ color: profile.accentColor }))
        );
        orna.scale.set(0.92, 1.32, 0.66);
        orna.position.set(0, 0.34, 0.015);
        orna.rotation.set(-0.42, Math.PI / 2, 0);
        torsoGroup.add(orna);
      }
    } else if (profile.outfit === 'saree_drape') {
      const drape = new THREE.Mesh(this.sareeSkirtGeo, botMat);
      drape.scale.set(0.96, 1.0, 0.72);
      drape.position.y = seated ? -0.15 : -0.37;
      torsoGroup.add(drape);
      const aanchal = new THREE.Mesh(
        new THREE.TorusGeometry(0.195, 0.04, 5, 10),
        this.trackMat(new THREE.MeshLambertMaterial({ color: profile.accentColor }))
      );
      aanchal.scale.set(0.92, 1.35, 0.68);
      aanchal.position.set(0, 0.36, 0.012);
      aanchal.rotation.set(-0.48, Math.PI / 2, 0);
      torsoGroup.add(aanchal);
    } else if (profile.outfit === 'lungi_vendor') {
      const wrap = new THREE.Mesh(this.lungiGeo, botMat);
      wrap.scale.set(1.02, 1.0, 0.72);
      wrap.position.y = seated ? -0.14 : -0.34;
      torsoGroup.add(wrap);
      // Folded red-white gamcha towel tossed over shoulder on half of vendors!
      if (this.rand() > 0.45) {
        const gamcha = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.44, 0.16),
          this.trackMat(new THREE.MeshLambertMaterial({ color: 0xa62626 }))
        );
        gamcha.position.set(-0.14, 0.46, 0.01);
        gamcha.rotation.z = 0.08;
        torsoGroup.add(gamcha);
      }
    } else if (profile.outfit === 'lawyer_coat') {
      const shirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.048, 0.32, 6),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0xeef2f6 }))
      );
      shirt.scale.set(1, 1, 0.52);
      shirt.position.set(0, 0.42, 0.095);
      const band = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.018, 0.12, 2, 5),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0xffffff }))
      );
      band.scale.set(1.25, 1, 0.35);
      band.position.set(0, 0.47, 0.125);
      const coatTail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.168, 0.195, 0.34, 8),
        topMat
      );
      coatTail.scale.set(1.04, 1, 0.68);
      coatTail.position.set(0, -0.09, -0.008);
      torsoGroup.add(shirt, band, coatTail);
    }

    // Realistic adult 7.5-head-ratio neck, ovoid skull with painted South Asian face & sculpted jaw
    const head = new THREE.Group();
    head.position.set(0, 0.61, 0);
    const neck = new THREE.Mesh(this.neckGeo, skinMat);
    neck.position.y = 0.045;
    const skull = new THREE.Mesh(this.headGeo, faceMat);
    skull.scale.set(0.86, 1.1, 0.94);
    skull.position.y = 0.165;
    const jaw = new THREE.Mesh(this.jawGeo, skinMat);
    jaw.scale.set(0.84, 0.82, 0.86);
    jaw.position.set(0, 0.105, 0.015);
    const hair = new THREE.Mesh(this.hairGeo, hairMat);
    hair.scale.set(0.89, 1.05, 1.0);
    hair.position.set(0, 0.185, -0.01);
    hair.rotation.x = -0.18;
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.094, 7, 6),
      hairMat
    );
    hairBack.scale.set(0.86, 0.88, 0.56);
    hairBack.position.set(0, 0.155, -0.058);
    const nose = new THREE.Mesh(this.noseGeo, skinMat);
    nose.rotation.x = 0.28;
    nose.position.set(0, 0.152, 0.098);
    head.add(neck, skull, jaw, nose, hair, hairBack);

    if (profile.female) {
      if (this.rand() < 0.44) {
        // Authentic Bangladeshi draped hijab / headscarf wrapping crown, sides & neck
        const hijabMat = this.trackMat(new THREE.MeshLambertMaterial({ color: profile.accentColor }));
        const wrapTop = new THREE.Mesh(
          new THREE.SphereGeometry(0.116, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68),
          hijabMat
        );
        wrapTop.scale.set(0.95, 1.08, 1.05);
        wrapTop.position.set(0, 0.175, -0.012);
        wrapTop.rotation.x = -0.32;
        const wrapNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.128, 0.135, 9), hijabMat);
        wrapNeck.scale.set(1.0, 1.0, 0.92);
        wrapNeck.position.set(0, 0.058, -0.008);
        const hijabBack = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), hijabMat);
        hijabBack.scale.set(0.95, 1.02, 0.72);
        hijabBack.position.set(0, 0.125, -0.068);
        hair.visible = false;
        hairBack.visible = false;
        head.add(wrapTop, wrapNeck, hijabBack);
      } else {
        // Sculpted hair bun (khopa)
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), hairMat);
        bun.position.set(0, 0.135, -0.102);
        head.add(bun);
      }
    } else if (this.rand() < 0.22 && profile.accessory === 'none') {
      // Stylish street sunglasses on select male NPCs
      const glassMat = this.trackMat(new THREE.MeshLambertMaterial({ color: 0x0f172a }));
      const shades = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.028, 0.022), glassMat);
      shades.position.set(0, 0.174, 0.094);
      head.add(shades);
    }

    if (profile.accessory === 'cap') {
      const capMat = this.trackMat(new THREE.MeshLambertMaterial({ color: 0x223859 }));
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.48),
        capMat
      );
      crown.scale.set(0.92, 1, 1);
      crown.position.y = 0.2;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.1, 0.014, 8), capMat);
      brim.scale.set(1.0, 1, 0.72);
      brim.position.set(0, 0.215, 0.092);
      head.add(crown, brim);
    } else if (profile.accessory === 'tupi') {
      const tupi = new THREE.Mesh(
        new THREE.CylinderGeometry(0.092, 0.1, 0.082, 8),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0xedeae2 }))
      );
      tupi.position.y = 0.265;
      head.add(tupi);
    } else if (profile.accessory === 'sunglasses') {
      const shades = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.017, 0.125, 2, 5),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0x12161c }))
      );
      shades.rotation.z = Math.PI / 2;
      shades.position.set(0, 0.172, 0.095);
      head.add(shades);
    }
    torsoGroup.add(head);

    // Articulated 2-segment tapered arms (shoulder -> upperArm -> elbow -> forearm -> hand)
    const shortSleeve = profile.outfit === 'shirt_pants' || profile.outfit === 'lungi_vendor' || profile.outfit === 'saree_drape';
    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * shoulderW, 0.545, 0);
      const uArm = new THREE.Mesh(this.upperArmGeo, sleeveSolidMat);
      uArm.position.y = -0.14;
      shoulder.add(uArm);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.275, 0);
      const fArm = new THREE.Mesh(this.forearmGeo, shortSleeve ? skinMat : sleeveSolidMat);
      fArm.position.y = -0.13;
      const hand = new THREE.Mesh(this.handGeo, skinMat);
      hand.scale.set(0.8, 1.25, 0.65);
      hand.position.y = -0.275;
      elbow.add(fArm, hand);
      shoulder.add(elbow);
      return { shoulder, elbow };
    };
    const lArm = buildArm(-1);
    const rArm = buildArm(1);
    torsoGroup.add(lArm.shoulder, rArm.shoulder);

    // Back / handheld accessories
    let flashMesh: THREE.Mesh | undefined;
    if (profile.accessory === 'backpack') {
      const pack = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.11, 0.18, 3, 6),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0x242c33 }))
      );
      pack.scale.set(1.08, 1.0, 0.56);
      pack.position.set(0, 0.36, -0.145);
      torsoGroup.add(pack);
    } else if (profile.accessory === 'shoulder_bag') {
      const bag = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.068, 0.11, 3, 6),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0x5c361a }))
      );
      bag.scale.set(0.62, 1.15, 1.15);
      bag.position.set(-shoulderW - 0.02, 0.16, 0);
      torsoGroup.add(bag);
    } else if (profile.accessory === 'shopping_bag') {
      const sbag = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.24, 0.2),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0xb91c1c }))
      );
      sbag.position.set(0.02, -0.38, 0.02);
      rArm.elbow.add(sbag);
    } else if (profile.accessory === 'briefcase') {
      const bcase = new THREE.Mesh(
        new THREE.BoxGeometry(0.078, 0.25, 0.36),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0x261810 }))
      );
      bcase.position.set(0.02, -0.37, 0.02);
      rArm.elbow.add(bcase);
    } else if (profile.accessory === 'selfie_phone') {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.46, 5),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0x3b4450 }))
      );
      stick.position.set(0, -0.28, 0.22);
      stick.rotation.x = Math.PI * 0.42;
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.068, 0.015),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd })
      );
      phone.position.set(0, -0.23, 0.44);
      flashMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 5),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
      );
      flashMesh.position.set(0, -0.23, 0.49);
      rArm.elbow.add(stick, phone, flashMesh);
    } else if (profile.accessory === 'tea_cup') {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.025, 0.068, 7),
        this.trackMat(new THREE.MeshLambertMaterial({ color: 0xeee5d2 }))
      );
      cup.position.set(0, -0.28, 0.04);
      rArm.elbow.add(cup);
    }

    // Pop-open monsoon umbrella (hidden during clear weather!)
    const umbrella = new THREE.Group();
    umbrella.position.set(0, 0.94, 0.04);
    const pole = new THREE.Mesh(
      this.umbrellaPoleGeo,
      this.trackMat(new THREE.MeshLambertMaterial({ color: 0x353d45 }))
    );
    pole.position.y = -0.1;
    const canopy = new THREE.Mesh(
      this.umbrellaConeGeo,
      this.trackMat(new THREE.MeshLambertMaterial({ color: profile.umbrellaColor, side: THREE.DoubleSide }))
    );
    canopy.position.y = 0.26;
    umbrella.add(pole, canopy);
    umbrella.visible = false;
    torsoGroup.add(umbrella);

    g.scale.set(profile.buildScale, profile.heightScale, profile.buildScale);
    return {
      group: g,
      torsoGroup,
      leftLeg: lLeg.hip,
      rightLeg: rLeg.hip,
      leftKnee: lLeg.knee,
      rightKnee: rLeg.knee,
      leftArm: lArm.shoulder,
      rightArm: rArm.shoulder,
      leftElbow: lArm.elbow,
      rightElbow: rArm.elbow,
      head,
      umbrella,
      flashMesh,
    };
  }

  private addNpc(
    role: NpcRole,
    waypoints: Array<{ x: number; z: number }>,
    baseY = 0,
    initialYaw = 0,
    speed = 1.65
  ): void {
    const profile = this.generateUniqueProfile(role);
    const seated = role === 'sit_tea';
    const rig = this.buildNpcMesh(profile, seated);
    const start = waypoints[0];
    rig.group.position.set(start.x, baseY, start.z);
    rig.group.rotation.y = initialYaw;
    this.root.add(rig.group);

    this.npcs.push({
      role,
      female: profile.female,
      ...rig,
      homeX: start.x,
      homeZ: start.z,
      homeYaw: initialYaw,
      baseY,
      x: start.x,
      z: start.z,
      yaw: initialYaw,
      waypoints,
      wpIndex: waypoints.length > 1 ? 1 : 0,
      walkSpeed: speed * (0.9 + this.rand() * 0.24),
      phase: this.rand() * Math.PI * 2,
      flashTimer: 1.5 + this.rand() * 4.5,
      dodgeTimer: 0,
      dodgeDirX: 0,
      dodgeDirZ: 0,
      panicTimer: 0,
      panicDirX: 0,
      panicDirZ: 0,
      hitCooldown: 0,
      shelterTarget: null,
      hasUmbrella: role !== 'sit_tea' && role !== 'vendor' && this.rand() > 0.35,
    });
  }

  /** Triggers local panic sprint among pedestrians within radius of a store robbery alarm! */
  triggerPanicNear(originX: number, originZ: number, radius = 42): void {
    const rSq = radius * radius;
    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i];
      if (n.role === 'sit_tea') continue;
      const dx = n.x - originX;
      const dz = n.z - originZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < rSq) {
        const d = Math.max(0.5, Math.sqrt(dSq));
        n.panicDirX = dx / d + (this.rand() - 0.5) * 0.35;
        n.panicDirZ = dz / d + (this.rand() - 0.5) * 0.35;
        const len = Math.hypot(n.panicDirX, n.panicDirZ) || 1;
        n.panicDirX /= len;
        n.panicDirZ /= len;
        n.panicTimer = 4.5 + this.rand() * 3.0;
      }
    }
  }

  private spawnAllNpcs(isSoftwareGl: boolean): void {
    // 1. Seated Tea Stall Patrons at Mamar Tong Dokan (Chashara corner)
    this.addNpc('sit_tea', [{ x: 16.4, z: 14.4 }], 0.22, 0.55, 0);
    this.addNpc('sit_tea', [{ x: 17.6, z: 13.6 }], 0.22, 0.42, 0);
    this.addNpc('sit_tea', [{ x: 21.8, z: 18.8 }], 0.22, -2.1, 0);
    this.addNpc('sit_tea', [{ x: 22.8, z: 17.6 }], 0.22, -2.4, 0);

    // 2. Central Shaheed Minar Vloggers, Evening Adda Chatters & Fuchka/Chotpoti Cart Vendors!
    this.addNpc('vlogger', [{ x: -29, z: -20.5 }], 0.05, Math.PI, 0);
    this.addNpc('vlogger', [{ x: -24.5, z: -19.8 }], 0.05, Math.PI + 0.35, 0);
    this.addNpc('vlogger', [{ x: -33.2, z: -20.8 }], 0.05, Math.PI - 0.38, 0);
    // Fuchka / Chotpoti / Jhalmuri vendors behind the Shaheed Minar carts
    this.addNpc('vendor', [{ x: -37.2, z: -18.4 }], 0.04, 0.25, 0);
    this.addNpc('vendor', [{ x: -21.0, z: -18.4 }], 0.04, -0.3, 0);
    // Chatting evening crowd pairs around Shaheed Minar food carts
    this.addNpc('chat', [{ x: -35.8, z: -16.8 }], 0.04, -2.4, 0);
    this.addNpc('chat', [{ x: -37.6, z: -16.4 }], 0.04, 0.7, 0);
    this.addNpc('chat', [{ x: -21.8, z: -16.6 }], 0.04, 1.1, 0);
    this.addNpc('chat', [{ x: -20.2, z: -16.4 }], 0.04, -1.9, 0);
    this.addNpc('chat', [{ x: -27.4, z: -22.2 }], 0.48, 0.65, 0);
    this.addNpc('chat', [{ x: -26.0, z: -22.2 }], 0.04 + 0.44, -0.8, 0);

    // 3. Footpath Hawker Vendors in checkered lungi along Bangabandhu Road, 2 No. Rail Gate & Kalir Bazar
    this.addNpc('vendor', [{ x: 9.8, z: 22.5 }], 0.16, -Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: -9.8, z: 22.0 }], 0.16, Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: 9.8, z: 45.0 }], 0.16, -Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: -9.8, z: 48.0 }], 0.16, Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: 9.8, z: 62.0 }], 0.16, -Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: 9.8, z: 71.0 }], 0.16, -Math.PI / 2, 0);
    this.addNpc('vendor', [{ x: -18.0, z: 54.0 }], 0.16, 0, 0);
    this.addNpc('vendor', [{ x: -34.0, z: 64.0 }], 0.16, Math.PI, 0);
    this.addNpc('vendor', [{ x: 35.0, z: 37.2 }], 0.16, Math.PI, 0);

    // 4. Kalir Bazar & Swarnapatti shoppers & chatting gold-bazaar patrons (A.C. Dhar Road!)
    this.addNpc('chat', [{ x: -12.5, z: 54.6 }], 0.14, 0.9, 0);
    this.addNpc('chat', [{ x: -11.3, z: 54.8 }], 0.14, -1.9, 0);
    this.addNpc('chat', [{ x: -26.8, z: 54.5 }], 0.14, -0.7, 0);
    this.addNpc('chat', [{ x: -28.0, z: 54.7 }], 0.14, 1.3, 0);
    this.addNpc('chat', [{ x: -21.5, z: 63.4 }], 0.14, 2.2, 0);
    this.addNpc('chat', [{ x: -20.2, z: 63.6 }], 0.14, -1.2, 0);

    // 5. Judge Court Lawyers in Black Coats (Link Road · Narayanganj Judge Court)
    const lawyerRoutes: Array<Array<{ x: number; z: number }>> = [
      [{ x: -86, z: -78 }, { x: -78, z: -78 }, { x: -78, z: -83 }, { x: -86, z: -83 }],
      [{ x: -75, z: -76.5 }, { x: -91, z: -76.5 }],
      [{ x: -82, z: -80.5 }, { x: -82, z: -73.5 }, { x: -72, z: -73.5 }],
      [{ x: -90, z: -81 }, { x: -84, z: -81 }],
      [{ x: -80, z: -79.5 }],
      [{ x: -84.2, z: -79.2 }],
    ];
    for (let i = 0; i < lawyerRoutes.length; i++) {
      const [dx, dz] = getZoneShift(lawyerRoutes[i][0].x, lawyerRoutes[i][0].z);
      const shifted = lawyerRoutes[i].map((pt) => ({ x: pt.x + dx, z: pt.z + dz }));
      this.addNpc('lawyer', shifted, 0.02, i * 0.9, 1.48);
    }

    // 6. Bustling Sidewalk Foot Traffic across Chashara, Bangabandhu Road, Rail Gates & Kalir Bazar!
    const walkerLoops: Array<{ pts: Array<{ x: number; z: number }>; y?: number; spd?: number }> = [
      // Chashara corner & Mamar Tong sidewalk
      { pts: [{ x: 11.2, z: 12 }, { x: 26, z: 12 }, { x: 26, z: 27 }, { x: 11.2, z: 27 }], y: 0.16, spd: 1.75 },
      { pts: [{ x: 24, z: 25 }, { x: 11, z: 25 }, { x: 11, z: 14 }], y: 0.16, spd: 1.6 },
      // Bangabandhu Road East & West crowded footpaths (Chashara -> 2 No. Rail Gate -> Kalir Bazar!)
      { pts: [{ x: 8.2, z: 16 }, { x: 8.2, z: 76 }], y: 0.16, spd: 1.85 },
      { pts: [{ x: 8.4, z: 74 }, { x: 8.4, z: 18 }], y: 0.16, spd: 1.72 },
      { pts: [{ x: -8.2, z: 16 }, { x: -8.2, z: 74 }], y: 0.16, spd: 1.9 },
      { pts: [{ x: -8.4, z: 70 }, { x: -8.4, z: 20 }], y: 0.16, spd: 1.68 },
      { pts: [{ x: 8.3, z: 46 }, { x: 8.3, z: 72 }], y: 0.16, spd: 1.78 },
      { pts: [{ x: -8.3, z: 50 }, { x: -8.3, z: 72 }], y: 0.16, spd: 1.82 },
      // Kalir Bazar & Swarnapatti A.C. Dhar Road lively gold-market footpaths!
      { pts: [{ x: -6, z: 54.4 }, { x: -45, z: 54.4 }], y: 0.14, spd: 1.55 },
      { pts: [{ x: -44, z: 54.7 }, { x: -7, z: 54.7 }], y: 0.14, spd: 1.65 },
      { pts: [{ x: -7, z: 63.6 }, { x: -45, z: 63.6 }], y: 0.14, spd: 1.6 },
      { pts: [{ x: -43, z: 63.2 }, { x: -8, z: 63.2 }], y: 0.14, spd: 1.75 },
      // 2 No. Rail Gate <-> 1 No. Rail Gate commuter walkway
      { pts: [{ x: 8, z: 36.8 }, { x: 48, z: 36.8 }], y: 0.14, spd: 1.88 },
      { pts: [{ x: 46, z: 36.2 }, { x: 10, z: 36.2 }], y: 0.14, spd: 1.72 },
      { pts: [{ x: -12, z: 37.2 }, { x: -56, z: 37.2 }], y: 0.12, spd: 1.95 },
      // Shaheed Minar & Chashara North sidewalk
      { pts: [{ x: -16, z: -10 }, { x: -42, z: -10 }, { x: -42, z: -16.5 }, { x: -16, z: -16.5 }], spd: 1.7 },
      { pts: [{ x: 14, z: -10 }, { x: 56, z: -10 }], spd: 1.85 },
      { pts: [{ x: 54, z: -11.5 }, { x: 18, z: -11.5 }], spd: 1.65 },
      // Chashara Railway Station commuters
      { pts: [{ x: -56, z: 29.2 }, { x: -80, z: 29.2 }], y: 0.72, spd: 1.8 },
      { pts: [{ x: -76, z: 38.5 }, { x: -50, z: 38.5 }], spd: 1.9 },
      // DC Office visitors (Link Road)
      { pts: [{ x: -50, z: -76 }, { x: -29, z: -76 }, { x: -29, z: -83 }, { x: -50, z: -83 }], spd: 1.75 },
      // Tolaram College students
      { pts: [{ x: -64, z: -16 }, { x: -84, z: -16 }, { x: -84, z: -8 }, { x: -64, z: -8 }], spd: 1.9 },
      // Sheikh Russell Park walkers
      { pts: [{ x: 26, z: -32 }, { x: 54, z: -32 }, { x: 54, z: -54 }, { x: 26, z: -54 }], y: 0.18, spd: 1.55 },
      // Fatullah & Adamjee
      { pts: [{ x: -10, z: 112 }, { x: -10, z: 144 }], spd: 1.85 },
      { pts: [{ x: 10, z: 116 }, { x: 10, z: 148 }], spd: 1.8 },
      { pts: [{ x: 10, z: 170 }, { x: 10, z: 196 }], spd: 1.9 },
      // Bhulta, Bandar, Panam Nagar
      { pts: [{ x: -60, z: -187 }, { x: -32, z: -187 }], spd: 1.75 },
      { pts: [{ x: 144, z: 58 }, { x: 144, z: 82 }], spd: 1.65 },
      { pts: [{ x: 204, z: -22 }, { x: 252, z: -22 }], spd: 1.6 },
    ];

    const count = isSoftwareGl ? 22 : walkerLoops.length;
    for (let i = 0; i < count; i++) {
      const cfg = walkerLoops[i];
      const [dx, dz] = getZoneShift(cfg.pts[0].x, cfg.pts[0].z);
      const shiftedPts = dx === 0 && dz === 0 ? cfg.pts : cfg.pts.map((pt) => ({ x: pt.x + dx, z: pt.z + dz }));
      this.addNpc('walk', shiftedPts, cfg.y ?? 0.02, 0, cfg.spd ?? 1.75);
    }

    if (!isSoftwareGl) {
      this.addNpc('vlogger', [{ x: 13.8, z: 23.5 }], 0.16, -0.6, 0);
      this.addNpc('chat', [{ x: 52.5, z: -11.5 }], 0.04, 1.4, 0);
      this.addNpc('chat', [{ x: 53.8, z: -11.4 }], 0.04, -1.6, 0);
    }
  }

  private findNearestShelter(x: number, z: number): { x: number; z: number } | null {
    let best: ShelterAwning | null = null;
    let bestD = 58 * 58;
    for (let i = 0; i < this.shelters.length; i++) {
      const s = this.shelters[i];
      const dx = s.x - x;
      const dz = s.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestD) {
        bestD = dSq;
        best = s;
      }
    }
    if (!best) return null;
    const ang = (x * 13.7 + z * 7.3) % 6.28;
    const r = Math.min(2.1, best.radius * 0.48);
    return { x: best.x + Math.cos(ang) * r, z: best.z + Math.sin(ang) * r };
  }

  update(
    dt: number,
    playerX: number,
    playerY: number,
    playerZ: number,
    playerYaw: number,
    playerSpeed: number,
    isDrivingLand: boolean,
    isRaining: boolean,
    viewDistance = 130,
    maxVisibleNpcs = 8,
    rainFactor = 1.0
  ): { clippedNpc: boolean; clippedX: number; clippedZ: number; rainBlend: number } {
    let clippedNpc = false;
    let clippedX = 0;
    let clippedZ = 0;

    // 1. Dynamic rain streaks
    const targetRain = isRaining ? 1 : 0;
    this.rainBlend = THREE.MathUtils.lerp(this.rainBlend, targetRain, Math.min(1, dt * 1.8));
    if (this.rainBlend > 0.02) {
      const activeRain = Math.max(80, Math.min(this.rainCount, Math.round(this.rainCount * rainFactor)));
      this.rainLines.visible = true;
      this.rainMat.opacity = this.rainBlend * 0.42;
      this.rainLines.geometry.setDrawRange(0, activeRain * 2);
      const arr = this.rainPositions;
      const fall = 27 * dt;
      const windX = -4.2 * dt;
      const windZ = -2.1 * dt;
      for (let i = 0; i < activeRain; i++) {
        const idx = i * 6;
        let x = arr[idx] + windX;
        let y = arr[idx + 1] - fall;
        let z = arr[idx + 2] + windZ;
        if (y < -1) {
          y += 25;
          x = (Math.random() - 0.5) * 44;
          z = (Math.random() - 0.5) * 44;
        }
        arr[idx] = x;
        arr[idx + 1] = y;
        arr[idx + 2] = z;
        arr[idx + 3] = x - 0.22;
        arr[idx + 4] = y - 1.38;
        arr[idx + 5] = z - 0.12;
      }
      this.rainLines.position.set(playerX, playerY, playerZ);
      (this.rainLines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    } else {
      this.rainLines.visible = false;
    }

    const fwdX = Math.sin(playerYaw);
    const fwdZ = Math.cos(playerYaw);
    const activeThreat = isDrivingLand && playerSpeed > 6.5;

    // 2. Zero-GC nearest-N Free Fire NPC budget culling
    const maxDistSq = viewDistance * viewDistance;
    const totalNpcs = this.npcs.length;
    this.visibleFlags.fill(0);
    let candCount = 0;
    for (let i = 0; i < totalNpcs; i++) {
      const n = this.npcs[i];
      const dxP = n.x - playerX;
      const dzP = n.z - playerZ;
      const dSq = dxP * dxP + dzP * dzP;
      if (dSq <= maxDistSq) {
        this.candidateIdx[candCount] = i;
        this.candidateDistSq[candCount] = dSq;
        candCount++;
      }
    }

    if (candCount <= maxVisibleNpcs) {
      for (let c = 0; c < candCount; c++) {
        this.visibleFlags[this.candidateIdx[c]] = 1;
      }
    } else {
      const k = Math.max(0, maxVisibleNpcs);
      for (let sel = 0; sel < k; sel++) {
        let bestPos = sel;
        let bestD = this.candidateDistSq[sel];
        for (let j = sel + 1; j < candCount; j++) {
          if (this.candidateDistSq[j] < bestD) {
            bestD = this.candidateDistSq[j];
            bestPos = j;
          }
        }
        if (bestPos !== sel) {
          const tmpI = this.candidateIdx[sel];
          this.candidateIdx[sel] = this.candidateIdx[bestPos];
          this.candidateIdx[bestPos] = tmpI;
          const tmpD = this.candidateDistSq[sel];
          this.candidateDistSq[sel] = this.candidateDistSq[bestPos];
          this.candidateDistSq[bestPos] = tmpD;
        }
        this.visibleFlags[this.candidateIdx[sel]] = 1;
      }
    }

    // 3. Simulate & animate ONLY active budget NPCs
    for (let i = 0; i < totalNpcs; i++) {
      const n = this.npcs[i];
      if (this.visibleFlags[i] === 0) {
        if (n.group.visible) n.group.visible = false;
        continue;
      }
      if (!n.group.visible) n.group.visible = true;

      const dxP = n.x - playerX;
      const dzP = n.z - playerZ;
      const distSq = dxP * dxP + dzP * dzP;
      if (n.hitCooldown > 0) n.hitCooldown = Math.max(0, n.hitCooldown - dt);

      // Subtle natural idle breathing chest expansion
      const breath = Math.sin(n.phase * 0.9);
      n.torsoGroup.scale.set(1 + breath * 0.014, 1 + breath * 0.01, 1 + breath * 0.018);

      if (n.role === 'sit_tea') {
        n.phase += dt * 1.9;
        const sip = Math.max(0, Math.sin(n.phase * 0.7));
        n.rightArm.rotation.x = -0.62 - sip * 0.52;
        n.rightElbow.rotation.x = -0.75 - sip * 0.45;
        n.leftArm.rotation.x = -0.4 + Math.sin(n.phase * 0.5) * 0.07;
        n.leftElbow.rotation.x = -0.5;
        n.head.rotation.y = Math.sin(n.phase * 0.55) * 0.26;
        n.head.rotation.x = sip * 0.14;
        continue;
      }

      // Vehicle clip / impact check
      if (isDrivingLand && playerSpeed > 5.0 && distSq < 2.25 * 2.25 && n.hitCooldown <= 0) {
        n.hitCooldown = 2.6;
        const d = Math.max(0.2, Math.sqrt(distSq));
        n.dodgeDirX = dxP / d;
        n.dodgeDirZ = dzP / d;
        n.dodgeTimer = 1.6;
        n.x += n.dodgeDirX * 1.6;
        n.z += n.dodgeDirZ * 1.6;
        clippedNpc = true;
        clippedX = n.x;
        clippedZ = n.z;
      }

      // Fast-approaching vehicle dodge
      if (activeThreat && distSq < 12.5 * 12.5 && n.dodgeTimer <= 0) {
        const d = Math.max(0.5, Math.sqrt(distSq));
        const dotFwd = (dxP * fwdX + dzP * fwdZ) / d;
        if (dotFwd > 0.38 || d < 4.5) {
          const cross = dxP * fwdZ - dzP * fwdX;
          const side = cross >= 0 ? 1 : -1;
          n.dodgeDirX = fwdZ * side;
          n.dodgeDirZ = -fwdX * side;
          n.dodgeTimer = 1.35;
        }
      }

      let moving = false;
      let moveSpd = n.walkSpeed;

      if (n.dodgeTimer > 0) {
        n.dodgeTimer -= dt;
        moveSpd = 5.2;
        n.x += n.dodgeDirX * moveSpd * dt;
        n.z += n.dodgeDirZ * moveSpd * dt;
        n.yaw = Math.atan2(n.dodgeDirX, n.dodgeDirZ);
        moving = true;
        n.leftArm.rotation.x = -2.25;
        n.rightArm.rotation.x = -2.1;
        n.leftElbow.rotation.x = -0.4;
        n.rightElbow.rotation.x = -0.4;
      } else if (n.panicTimer > 0) {
        // Store robbery alarm panic sprint!
        n.panicTimer -= dt;
        moveSpd = 4.65;
        n.x += n.panicDirX * moveSpd * dt;
        n.z += n.panicDirZ * moveSpd * dt;
        n.yaw = Math.atan2(n.panicDirX, n.panicDirZ);
        moving = true;
        n.leftArm.rotation.x = -2.45 + Math.sin(n.phase * 1.8) * 0.25;
        n.rightArm.rotation.x = -2.35 - Math.sin(n.phase * 1.8) * 0.25;
        n.leftElbow.rotation.x = -0.55;
        n.rightElbow.rotation.x = -0.55;
        n.head.rotation.y = Math.sin(n.phase * 1.4) * 0.45;
      } else if (isRaining && n.role !== 'vendor') {
        if (!n.shelterTarget) {
          n.shelterTarget = this.findNearestShelter(n.x, n.z);
        }
        if (n.shelterTarget) {
          const sx = n.shelterTarget.x - n.x;
          const sz = n.shelterTarget.z - n.z;
          const sd = Math.hypot(sx, sz);
          if (sd > 0.85) {
            moveSpd = 3.9;
            n.x += (sx / sd) * moveSpd * dt;
            n.z += (sz / sd) * moveSpd * dt;
            n.yaw = Math.atan2(sx, sz);
            moving = true;
            n.umbrella.visible = n.hasUmbrella;
          } else {
            n.umbrella.visible = false;
            n.phase += dt * 2.1;
            n.head.rotation.y = Math.sin(n.phase * 0.7) * 0.4;
            n.leftArm.rotation.x = -0.35;
            n.rightArm.rotation.x = -0.35;
            n.leftElbow.rotation.x = -0.6;
            n.rightElbow.rotation.x = -0.6;
          }
        } else {
          n.umbrella.visible = n.hasUmbrella;
        }
      } else {
        n.umbrella.visible = false;
        n.shelterTarget = null;

        if (n.role === 'vlogger') {
          const hx = n.homeX - n.x;
          const hz = n.homeZ - n.z;
          const hd = Math.hypot(hx, hz);
          if (hd > 0.7) {
            n.x += (hx / hd) * 2.0 * dt;
            n.z += (hz / hd) * 2.0 * dt;
            n.yaw = Math.atan2(hx, hz);
            moving = true;
          } else {
            n.phase += dt * 1.7;
            n.yaw = n.homeYaw + Math.sin(n.phase * 0.55) * 0.52;
            n.rightArm.rotation.x = -1.45 + Math.sin(n.phase * 0.9) * 0.08;
            n.rightElbow.rotation.x = -0.25;
            n.leftArm.rotation.x = -0.3 + Math.sin(n.phase * 1.4) * 0.3;
            n.leftElbow.rotation.x = -0.45;
            n.head.rotation.y = Math.sin(n.phase * 0.8) * 0.2;
            if (n.flashMesh) {
              n.flashTimer -= dt;
              const fm = n.flashMesh.material as THREE.MeshBasicMaterial;
              if (n.flashTimer <= 0) {
                n.flashTimer = 3.2 + Math.random() * 4.5;
                fm.opacity = 0.95;
              } else if (fm.opacity > 0.01) {
                fm.opacity = Math.max(0, fm.opacity - dt * 6.5);
              }
            }
          }
        } else if (n.role === 'chat' || n.role === 'vendor') {
          const hx = n.homeX - n.x;
          const hz = n.homeZ - n.z;
          const hd = Math.hypot(hx, hz);
          if (hd > 0.75) {
            n.x += (hx / hd) * 1.8 * dt;
            n.z += (hz / hd) * 1.8 * dt;
            n.yaw = Math.atan2(hx, hz);
            moving = true;
          } else {
            n.phase += dt * (n.role === 'vendor' ? 2.2 : 1.75);
            n.yaw = n.homeYaw + Math.sin(n.phase * 0.45) * 0.16;
            const g1 = Math.sin(n.phase * 1.25);
            const g2 = Math.cos(n.phase * 0.95);
            n.head.rotation.y = Math.sin(n.phase * 0.72) * 0.28;
            n.head.rotation.x = Math.sin(n.phase * 1.6) * 0.07; // Natural nodding while chatting
            if (n.role === 'vendor') {
              // Expressive beckoning / serving street-food gesture
              n.rightArm.rotation.x = -0.68 + g1 * 0.34;
              n.rightElbow.rotation.x = -0.78 - g2 * 0.22;
              n.leftArm.rotation.x = -0.48 + g2 * 0.2;
              n.leftElbow.rotation.x = -0.65;
            } else {
              n.leftArm.rotation.x = -0.32 + Math.max(0, g1) * -0.35;
              n.leftElbow.rotation.x = -0.58 - Math.max(0, g1) * 0.3;
              n.rightArm.rotation.x = -0.25 + Math.max(0, -g2) * -0.28;
              n.rightElbow.rotation.x = -0.45;
            }
          }
        } else if (n.waypoints.length > 1) {
          const wp = n.waypoints[n.wpIndex];
          const tx = wp.x - n.x;
          const tz = wp.z - n.z;
          const td = Math.hypot(tx, tz);
          if (td < 0.75) {
            n.wpIndex = (n.wpIndex + 1) % n.waypoints.length;
          } else {
            n.x += (tx / td) * moveSpd * dt;
            n.z += (tz / td) * moveSpd * dt;
            n.yaw = Math.atan2(tx, tz);
            moving = true;
          }
        } else {
          // Stationary standing lawyer conversing near Judge Court
          const hx = n.homeX - n.x;
          const hz = n.homeZ - n.z;
          const hd = Math.hypot(hx, hz);
          if (hd > 0.7) {
            n.x += (hx / hd) * 1.7 * dt;
            n.z += (hz / hd) * 1.7 * dt;
            n.yaw = Math.atan2(hx, hz);
            moving = true;
          } else {
            n.phase += dt * 1.8;
            n.head.rotation.y = Math.sin(n.phase * 0.75) * 0.3;
            n.leftArm.rotation.x = -0.45 + Math.sin(n.phase * 1.3) * 0.22;
            n.leftElbow.rotation.x = -0.55;
            n.rightArm.rotation.x = -0.05;
            n.rightElbow.rotation.x = -0.1;
          }
        }
      }

      // Natural articulated walk/sprint cycle (hip + knee bend + elbow bend + subtle vertical gait)
      if (moving) {
        n.phase += dt * moveSpd * 3.7;
        const fast = moveSpd > 3.2;
        const s = Math.sin(n.phase);
        const swing = s * (fast ? 0.78 : 0.44);
        n.leftLeg.rotation.x = swing;
        n.rightLeg.rotation.x = -swing;
        n.leftKnee.rotation.x = Math.max(0, -s) * (fast ? 0.74 : 0.32);
        n.rightKnee.rotation.x = Math.max(0, s) * (fast ? 0.74 : 0.32);
        if (n.dodgeTimer <= 0 && n.panicTimer <= 0) {
          n.leftArm.rotation.x = -swing * 0.78;
          n.rightArm.rotation.x = n.umbrella.visible ? -1.35 : swing * 0.78;
          n.leftElbow.rotation.x = -(fast ? 0.55 : 0.2);
          n.rightElbow.rotation.x = n.umbrella.visible ? -0.3 : -(fast ? 0.55 : 0.2);
          n.head.rotation.y *= 0.85;
        }
        n.group.position.set(n.x, n.baseY + Math.abs(Math.cos(n.phase)) * (fast ? 0.065 : 0.036), n.z);
      } else {
        n.leftLeg.rotation.x *= 0.82;
        n.rightLeg.rotation.x *= 0.82;
        n.leftKnee.rotation.x *= 0.82;
        n.rightKnee.rotation.x *= 0.82;
        n.group.position.set(n.x, n.baseY, n.z);
      }
      n.group.rotation.y = n.yaw;
    }

    return { clippedNpc, clippedX, clippedZ, rainBlend: this.rainBlend };
  }

  dispose(): void {
    this.scene.remove(this.root);
    this.scene.remove(this.rainLines);
    this.rainLines.geometry.dispose();
    this.rainMat.dispose();
    this.chestGeo.dispose();
    this.abdomenGeo.dispose();
    this.shoulderGeo.dispose();
    this.longKameezGeo.dispose();
    this.sareeSkirtGeo.dispose();
    this.lungiGeo.dispose();
    this.neckGeo.dispose();
    this.headGeo.dispose();
    this.jawGeo.dispose();
    this.hairGeo.dispose();
    this.thighGeo.dispose();
    this.calfGeo.dispose();
    this.upperArmGeo.dispose();
    this.forearmGeo.dispose();
    this.handGeo.dispose();
    this.shoeGeo.dispose();
    this.umbrellaConeGeo.dispose();
    this.umbrellaPoleGeo.dispose();
    this.shadowGeo.dispose();
    this.shadowMat.dispose();
    for (const m of this.ownedMaterials) m.dispose();
    this.ownedMaterials = [];
    this.faceMatCache.clear();
    this.clothTexCache.clear();
  }
}
