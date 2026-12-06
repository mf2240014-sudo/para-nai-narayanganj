import * as THREE from 'three';
import {
  createBgbHeavyTruck,
  createPolicePickup,
  createRabJeep,
  createRoadblockBarrier,
  type LawVehicleRig,
} from './civicModels';
import type {
  ActiveCaseRecord,
  BustedBannerState,
  BridgeSpan,
  WantedForce,
  WantedSnapshot,
} from './types';
import { getBridgeElevation } from './world';
import {
  BRIDGE_KANCHPUR_Z,
  HWY_JALKURI_Z,
  HWY_NAWAB_SALIMULLAH_X,
  HWY_OLD_DHAKA_X,
  shiftCoord,
} from './worldScale';

export interface PursuitUnitBlip {
  x: number;
  z: number;
  yaw: number;
  tier: 'police' | 'rab' | 'bgb';
}

export interface RoadblockBlip {
  x: number;
  z: number;
}

interface ActiveUnit {
  tier: 'police' | 'rab' | 'bgb';
  rig: LawVehicleRig;
  x: number;
  z: number;
  y: number;
  yaw: number;
  speed: number;
  maxSpeed: number;
  radius: number;
  phase: number;
  ramCooldown: number;
  isBlocker: boolean;
}

interface ActiveRoadblock {
  group: THREE.Group;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  tier: 'rab' | 'bgb';
}

const CHARGES_BY_STAR: Record<number, { en: string; bn: string; bail: number }> = {
  1: { en: 'Reckless Driving & Traffic Violation', bn: 'বেপরোয়া গাড়ি চালানো', bail: 350 },
  2: { en: 'Hit-and-Run & Evading Police', bn: 'পুলিশের নির্দেশ অমান্য', bail: 600 },
  3: { en: 'High-Speed Pursuit · RAB-11 Notice', bn: 'উচ্চগতির ধাওয়া ও বিশৃঙ্খলা', bail: 950 },
  4: { en: 'Breaching Tactical Roadblock', bn: 'র‍্যাব ব্যারিকেড ভাঙার অভিযোগ', bail: 1300 },
  5: { en: 'Highway Emergency Lockdown Breach', bn: 'মহাসড়ক নিরাপত্তা ভঙ্গ (বিজিবি)', bail: 1750 },
};

// Shaded alley / park / behind-building spots where players lose Police/RAB/BGB faster!
const ALLEY_COVER_ZONES: Array<{ x: number; z: number; r: number }> = [
  { x: 28, z: 32, r: 14 }, // Chashara inner apartment lane behind Vai Vai Store
  { x: -25, z: 42, r: 14 }, // Behind Bikrampur Bakery alley
  { x: 40, z: -44, r: 22 }, // Sheikh Russell Park trees
  { x: 46, z: 56, r: 18 }, // Inside Hajiganj Fort courtyard
  { x: 158, z: 108, r: 18 }, // Inside Sonakanda Fort courtyard
  { x: 230, z: -24, r: 26 }, // Panam Nagar historic back-lane
  { x: -44, z: -270, r: 30 }, // Zinda Park woodland
  { x: -74, z: -22, r: 18 }, // Tolaram College courtyard
  { x: 158, z: 184, r: 24 }, // Sabdi flower village
].map((z) => {
  const s = shiftCoord(z.x, z.z);
  return { x: s.x, z: s.z, r: z.r };
});

// Major highway exits blocked by 5-Star BGB heavy units from Jalkuri Camp
const BGB_HIGHWAY_EXITS: Array<{ x: number; z: number; rotY: number }> = [
  { x: 0, z: HWY_JALKURI_Z, rotY: 0 }, // Link Road 6-Lane Expressway at Jalkuri BGB Camp
  { x: 345, z: BRIDGE_KANCHPUR_Z, rotY: Math.PI / 2 }, // Kanchpur Bridge West Approach (N1)
  { x: HWY_OLD_DHAKA_X, z: -100, rotY: 0 }, // Old Dhaka–Narayanganj Road at Fatullah
  { x: HWY_NAWAB_SALIMULLAH_X, z: -340, rotY: 0 }, // Nawab Salimullah Road near RAB-11 HQ
];

/**
 * Multi-tier GTA-style Wanted Chase (Narayanganj Police 1-2★, RAB-11 3-4★, BGB 5★)
 * plus Flashing Search Zone, Alley Evasion, Roadblocks, and Court Case (মামলা) ledger.
 */
export class WantedAndCourtSystem {
  private scene: THREE.Scene;
  private bridges: BridgeSpan[];
  private shadowTex: THREE.Texture;
  private root = new THREE.Group();

  private units: ActiveUnit[] = [];
  private roadblocks: ActiveRoadblock[] = [];
  private activeCases: ActiveCaseRecord[] = [];
  private caseSeq = 412;

  private stars = 0;
  private heat = 0; // 0..100 continuous heat within star tier
  private searchCenterX = 0;
  private searchCenterZ = 0;
  private searchRadius = 72;
  private evading = false;
  private evadeTimer = 0;
  private bustedTimer = 0;
  private inAlleyCover = false;
  private bustedBanner: BustedBannerState | null = null;
  private sirenClock = 0;
  private activeBlockTier: 'none' | 'rab' | 'bgb' = 'none';
  private reoffendCooldown = 0;
  private pendingRobberyCharge: { storeName: string; confiscatedLoot: number } | null = null;

  constructor(scene: THREE.Scene, bridges: BridgeSpan[], shadowTex: THREE.Texture) {
    this.scene = scene;
    this.bridges = bridges;
    this.shadowTex = shadowTex;
    this.scene.add(this.root);
  }

  getStars(): number {
    return this.stars;
  }

  getActiveCases(): ActiveCaseRecord[] {
    return this.activeCases;
  }

  setActiveCases(cases: ActiveCaseRecord[]): void {
    this.activeCases = Array.isArray(cases) ? [...cases] : [];
  }

  getTotalBailFee(discountPct = 0): number {
    const raw = this.activeCases.reduce((sum, c) => sum + c.bailFee, 0);
    return Math.round(raw * (1 - discountPct / 100));
  }

  getBustedBanner(): BustedBannerState | null {
    return this.bustedBanner;
  }

  dismissBustedBanner(): void {
    this.bustedBanner = null;
  }

  setRobberyCharge(storeName: string, lootAmount: number): void {
    this.pendingRobberyCharge = {
      storeName,
      confiscatedLoot: Math.max(0, Math.round(lootAmount)),
    };
  }

  clearRobberyCharge(): void {
    this.pendingRobberyCharge = null;
  }

  getForceForStars(s: number): { force: WantedForce; label: string } {
    if (s <= 0) return { force: 'none', label: '' };
    if (s <= 2) return { force: 'police', label: 'Narayanganj Police' };
    if (s <= 4) return { force: 'rab', label: 'RAB-11 Battalion' };
    return { force: 'bgb', label: 'BGB Heavy Patrol' };
  }

  /**
   * Adds crime heat & potentially escalates Wanted Stars (1..5).
   * Returns `{ starChanged, newStars, forceLabel }`.
   */
  addHeat(
    amount: number,
    px: number,
    pz: number,
    minStar = 0
  ): { starChanged: boolean; newStars: number; forceLabel: string } {
    if (this.reoffendCooldown > 0 && minStar === 0) {
      return { starChanged: false, newStars: this.stars, forceLabel: this.getForceForStars(this.stars).label };
    }
    const prevStars = this.stars;
    this.heat = Math.min(500, this.heat + amount);
    const computed = Math.min(5, Math.max(minStar, Math.ceil(this.heat / 100)));
    if (computed > this.stars) {
      this.stars = computed;
      this.heat = Math.max(this.heat, (this.stars - 1) * 100 + 25);
    }

    if (this.stars > 0) {
      this.searchCenterX = px;
      this.searchCenterZ = pz;
      this.searchRadius = 64 + this.stars * 14;
      this.evading = false;
      this.evadeTimer = 0;
      this.reconcileUnitsAndRoadblocks(px, pz);
    }

    return {
      starChanged: this.stars !== prevStars,
      newStars: this.stars,
      forceLabel: this.getForceForStars(this.stars).label,
    };
  }

  /** Instantly bumps up 1 Wanted Star (for keyboard `K` heat escalation / testing). */
  bumpOneStar(px: number, pz: number): { newStars: number; forceLabel: string } {
    const next = Math.min(5, this.stars + 1);
    this.stars = next;
    this.heat = (next - 1) * 100 + 50;
    this.searchCenterX = px;
    this.searchCenterZ = pz;
    this.searchRadius = 64 + this.stars * 14;
    this.evading = false;
    this.evadeTimer = 0;
    this.reconcileUnitsAndRoadblocks(px, pz);
    return { newStars: this.stars, forceLabel: this.getForceForStars(this.stars).label };
  }

  /** Called when respraying paint at a Repair & Paint Garage! */
  reduceStarsFromRespray(px: number, pz: number): number {
    if (this.stars <= 0) return 0;
    const prev = this.stars;
    // Check if a cop is literally staring inside the garage (<11m)
    const copRightHere = this.units.some((u) => Math.hypot(u.x - px, u.z - pz) < 11);
    if (copRightHere && this.stars > 2) {
      this.stars = Math.max(1, this.stars - 2);
      this.heat = (this.stars - 1) * 100 + 20;
      this.reconcileUnitsAndRoadblocks(px, pz);
    } else {
      this.clearPursuit();
    }
    return prev - this.stars;
  }

  clearPursuit(): void {
    this.stars = 0;
    this.heat = 0;
    this.evading = false;
    this.evadeTimer = 0;
    this.bustedTimer = 0;
    this.inAlleyCover = false;
    this.clearAllEntities();
  }

  clearAllCases(): number {
    const count = this.activeCases.length;
    this.activeCases = [];
    this.reoffendCooldown = 4.0;
    return count;
  }

  private clearAllEntities(): void {
    for (const u of this.units) {
      this.root.remove(u.rig.group);
    }
    this.units = [];
    for (const rb of this.roadblocks) {
      this.root.remove(rb.group);
    }
    this.roadblocks = [];
    this.activeBlockTier = 'none';
  }

  private pickSpawnNearPlayer(px: number, pz: number, dist: number, angleOffset: number): { x: number; z: number } {
    const ang = angleOffset + (Math.random() - 0.5) * 0.5;
    let sx = THREE.MathUtils.clamp(px + Math.cos(ang) * dist, -125, 270);
    let sz = THREE.MathUtils.clamp(pz + Math.sin(ang) * dist, -280, 215);
    // Avoid spawning directly in deep Shitalakshya river water
    if (sx > 74 && sx < 132) {
      sx = px < 103 ? 66 : 140;
    }
    return { x: sx, z: sz };
  }

  private reconcileUnitsAndRoadblocks(px: number, pz: number): void {
    const targetPolice = this.stars >= 1 ? (this.stars === 1 ? 2 : 3) : 0;
    const targetRab = this.stars >= 3 ? (this.stars === 3 ? 2 : 3) : 0;
    const targetBgb = this.stars >= 5 ? 2 : 0;

    const countTier = (t: 'police' | 'rab' | 'bgb') =>
      this.units.filter((u) => u.tier === t && !u.isBlocker).length;

    while (countTier('police') < targetPolice) {
      const idx = this.units.length;
      const pt = this.pickSpawnNearPlayer(px, pz, 46 + idx * 8, idx * 1.9);
      const rig = createPolicePickup(this.shadowTex);
      rig.group.position.set(pt.x, 0.04, pt.z);
      this.root.add(rig.group);
      this.units.push({
        tier: 'police',
        rig,
        x: pt.x,
        z: pt.z,
        y: 0.04,
        yaw: 0,
        speed: 14,
        maxSpeed: 28 + this.stars * 2.2,
        radius: 1.65,
        phase: idx * 1.3,
        ramCooldown: 0,
        isBlocker: false,
      });
    }

    while (countTier('rab') < targetRab) {
      const idx = this.units.length;
      const pt = this.pickSpawnNearPlayer(px, pz, 54 + idx * 7, idx * 2.2 + 0.8);
      const rig = createRabJeep(this.shadowTex);
      rig.group.position.set(pt.x, 0.04, pt.z);
      this.root.add(rig.group);
      this.units.push({
        tier: 'rab',
        rig,
        x: pt.x,
        z: pt.z,
        y: 0.04,
        yaw: 0,
        speed: 18,
        maxSpeed: 36 + (this.stars >= 4 ? 3.5 : 0),
        radius: 1.8,
        phase: idx * 1.7,
        ramCooldown: 0,
        isBlocker: false,
      });
    }

    while (countTier('bgb') < targetBgb) {
      const idx = this.units.length;
      const pt = this.pickSpawnNearPlayer(px, pz, 62 + idx * 10, idx * Math.PI + 0.5);
      const rig = createBgbHeavyTruck(this.shadowTex);
      rig.group.position.set(pt.x, 0.04, pt.z);
      this.root.add(rig.group);
      this.units.push({
        tier: 'bgb',
        rig,
        x: pt.x,
        z: pt.z,
        y: 0.04,
        yaw: 0,
        speed: 15,
        maxSpeed: 33,
        radius: 2.35,
        phase: idx * 2.1,
        ramCooldown: 0,
        isBlocker: false,
      });
    }

    // Deploy RAB-11 Roadblocks at 3–4★ and BGB Major Highway Exit Blockades at 5★!
    const desiredBlockTier: 'none' | 'rab' | 'bgb' =
      this.stars >= 5 ? 'bgb' : this.stars >= 3 ? 'rab' : 'none';
    if (desiredBlockTier !== this.activeBlockTier) {
      for (const rb of this.roadblocks) this.root.remove(rb.group);
      this.roadblocks = [];
      // Remove previous stationary blocker vehicles
      this.units = this.units.filter((u) => {
        if (u.isBlocker) {
          this.root.remove(u.rig.group);
          return false;
        }
        return true;
      });
      this.activeBlockTier = desiredBlockTier;

      if (desiredBlockTier === 'rab') {
        const spots = [
          { x: 0, z: -48, rotY: 0 },
          { x: 0, z: 62, rotY: 0 },
          { x: 42, z: 0, rotY: Math.PI / 2 },
        ];
        for (const s of spots) {
          this.spawnRoadblock(s.x, s.z, s.rotY, 'rab');
        }
      } else if (desiredBlockTier === 'bgb') {
        for (const s of BGB_HIGHWAY_EXITS) {
          this.spawnRoadblock(s.x, s.z, s.rotY, 'bgb');
        }
      }
    }
  }

  private spawnRoadblock(x: number, z: number, rotY: number, tier: 'rab' | 'bgb'): void {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    // Leave a narrow daring gap on one edge so skilled drivers can drift around!
    for (const bx of [-3.6, 0, 3.6]) {
      const bar = createRoadblockBarrier(3.0);
      bar.position.set(bx, 0, 0);
      g.add(bar);
    }
    this.root.add(g);
    const isEW = Math.abs(Math.sin(rotY)) > 0.5;
    this.roadblocks.push({
      group: g,
      x,
      z,
      halfW: isEW ? 1.1 : 5.2,
      halfD: isEW ? 5.2 : 1.1,
      tier,
    });

    // Park a flashing tactical RAB jeep or BGB heavy carrier behind the barricade
    const rig = tier === 'bgb' ? createBgbHeavyTruck(this.shadowTex) : createRabJeep(this.shadowTex);
    const backX = x - Math.sin(rotY) * 3.8;
    const backZ = z - Math.cos(rotY) * 3.8;
    rig.group.position.set(backX, 0.04, backZ);
    rig.group.rotation.y = rotY + Math.PI / 2;
    this.root.add(rig.group);
    this.units.push({
      tier,
      rig,
      x: backX,
      z: backZ,
      y: 0.04,
      yaw: rotY + Math.PI / 2,
      speed: 0,
      maxSpeed: 0,
      radius: tier === 'bgb' ? 2.4 : 1.85,
      phase: Math.random() * 6,
      ramCooldown: 0,
      isBlocker: true,
    });
  }

  /**
   * Advances pursuit vehicles, siren strobes, search-zone evasion, roadblock hits, and arrest checks.
   */
  update(
    dt: number,
    px: number,
    pz: number,
    playerSpeed: number,
    isDriving: boolean,
    missionActive: boolean
  ): {
    nearestUnitDist: number;
    vehicleImpactDamage: number;
    wasBusted: BustedBannerState | null;
    clearedWanted: boolean;
    hitRoadblock: boolean;
  } {
    if (this.reoffendCooldown > 0) this.reoffendCooldown = Math.max(0, this.reoffendCooldown - dt);
    this.sirenClock += dt;

    if (this.stars <= 0 || missionActive) {
      if (missionActive && this.stars > 0) {
        this.clearPursuit();
      }
      return {
        nearestUnitDist: 999,
        vehicleImpactDamage: 0,
        wasBusted: null,
        clearedWanted: false,
        hitRoadblock: false,
      };
    }

    let nearestDist = 999;
    let vehicleImpactDamage = 0;
    let hitRoadblock = false;
    let anyUnitHasSight = false;

    // Alley / park cover check
    this.inAlleyCover = ALLEY_COVER_ZONES.some(
      (z) => Math.hypot(px - z.x, pz - z.z) <= z.r && playerSpeed < 10
    );

    const flash = Math.sin(this.sirenClock * 15) > 0;

    // 1. Update pursuing & blockade units
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      if (u.ramCooldown > 0) u.ramCooldown = Math.max(0, u.ramCooldown - dt);

      // Flash alternating red/blue roof lightbar strobes
      const uFlash = Math.sin(this.sirenClock * 16 + u.phase) > 0;
      u.rig.redBeaconMat.emissiveIntensity = uFlash ? 3.8 : 0.25;
      u.rig.blueBeaconMat.emissiveIntensity = uFlash ? 0.25 : 3.8;

      const dx = px - u.x;
      const dz = pz - u.z;
      const d = Math.hypot(dx, dz);
      if (d < nearestDist) nearestDist = d;

      // Line-of-sight range shrinks when player hides inside a shaded alley!
      const sightRange = this.inAlleyCover ? 26 : 52;
      if (d < sightRange) {
        anyUnitHasSight = true;
      }

      if (!u.isBlocker) {
        // Relocate lagging units closer if player bolts far away while spotted
        if (!this.evading && d > 155) {
          const pt = this.pickSpawnNearPlayer(px, pz, 64, i * 2.1);
          u.x = pt.x;
          u.z = pt.z;
        }

        // Chase target: direct intercept if sighted, else patrol around last-known Search Center
        const targetX = this.evading
          ? this.searchCenterX + Math.cos(this.sirenClock * 0.45 + i * 2.1) * (this.searchRadius * 0.55)
          : px + Math.cos(i * 2.4) * 3.5;
        const targetZ = this.evading
          ? this.searchCenterZ + Math.sin(this.sirenClock * 0.45 + i * 2.1) * (this.searchRadius * 0.55)
          : pz + Math.sin(i * 2.4) * 3.5;

        const tx = targetX - u.x;
        const tz = targetZ - u.z;
        const td = Math.max(0.1, Math.hypot(tx, tz));
        const desiredYaw = Math.atan2(tx, tz);

        // Smooth angle turn
        let diff = desiredYaw - u.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        u.yaw += THREE.MathUtils.clamp(diff, -2.6 * dt, 2.6 * dt);

        const desiredSpeed = this.evading
          ? u.maxSpeed * 0.55
          : d < 8
          ? Math.max(8, playerSpeed * 0.92)
          : Math.min(u.maxSpeed, Math.max(16, playerSpeed * 1.12));
        u.speed = THREE.MathUtils.lerp(u.speed, desiredSpeed, Math.min(1, dt * 3.2));

        let nextX = u.x + Math.sin(u.yaw) * u.speed * dt;
        let nextZ = u.z + Math.cos(u.yaw) * u.speed * dt;

        // Keep patrol units out of deep Shitalakshya river water except across the two bridges
        const bridgeH = getBridgeElevation(this.bridges, nextX, nextZ);
        if (nextX > 76 && nextX < 130 && bridgeH === null) {
          // Steer toward nearest bridge Z (0 or -178)
          const nearBridgeZ = Math.abs(u.z) < Math.abs(u.z + 178) ? 0 : -178;
          nextX = u.x;
          nextZ += Math.sign(nearBridgeZ - u.z) * u.speed * dt * 0.7;
        }

        // Soft separation from other patrol units
        for (let j = 0; j < this.units.length; j++) {
          if (i === j) continue;
          const o = this.units[j];
          const sx = nextX - o.x;
          const sz = nextZ - o.z;
          const sd = Math.hypot(sx, sz);
          const minSep = u.radius + o.radius + 0.8;
          if (sd > 0.01 && sd < minSep) {
            nextX += (sx / sd) * (minSep - sd) * 0.4;
            nextZ += (sz / sd) * (minSep - sd) * 0.4;
          }
        }

        u.x = THREE.MathUtils.clamp(nextX, -135, 275);
        u.z = THREE.MathUtils.clamp(nextZ, -295, 225);
        const targetY = getBridgeElevation(this.bridges, u.x, u.z) ?? 0.04;
        u.y = THREE.MathUtils.lerp(u.y, targetY, Math.min(1, dt * 12));

        // Pitch subtly on bridge ramps
        const aheadY =
          getBridgeElevation(this.bridges, u.x + Math.sin(u.yaw) * 1.6, u.z + Math.cos(u.yaw) * 1.6) ??
          0.04;
        const pitch = -Math.atan2(aheadY - u.y, 1.6);

        u.rig.group.position.set(u.x, u.y, u.z);
        u.rig.group.rotation.set(pitch, u.yaw, 0);

        for (let w = 0; w < u.rig.wheels.length; w++) {
          u.rig.wheels[w].rotation.x += (u.speed / 0.42) * dt;
        }
      }

      // Collision / Ramming damage against player vehicle
      const contactR = u.radius + (isDriving ? 1.55 : 0.7);
      if (d < contactR && u.ramCooldown <= 0) {
        u.ramCooldown = 0.85;
        if (isDriving) {
          vehicleImpactDamage += u.tier === 'bgb' ? 16 : u.tier === 'rab' ? 11 : 7;
        }
        // Slight bounce back
        if (d > 0.01 && !u.isBlocker) {
          u.x -= (dx / d) * 1.1;
          u.z -= (dz / d) * 1.1;
        }
      }
    }

    // 2. Check roadblock barrier impacts
    for (let i = this.roadblocks.length - 1; i >= 0; i--) {
      const rb = this.roadblocks[i];
      if (Math.abs(px - rb.x) < rb.halfW + 1.2 && Math.abs(pz - rb.z) < rb.halfD + 1.2) {
        if (isDriving && playerSpeed > 12) {
          // Smash through the blockade with damage & escalate heat!
          hitRoadblock = true;
          vehicleImpactDamage += rb.tier === 'bgb' ? 20 : 13;
          this.root.remove(rb.group);
          this.roadblocks.splice(i, 1);
          if (this.stars < 5) {
            this.addHeat(65, px, pz);
          }
        }
      }
    }

    // 3. Search Zone & Evasion Logic
    const distFromSearch = Math.hypot(px - this.searchCenterX, pz - this.searchCenterZ);
    if (anyUnitHasSight) {
      this.searchCenterX = THREE.MathUtils.lerp(this.searchCenterX, px, Math.min(1, dt * 4.5));
      this.searchCenterZ = THREE.MathUtils.lerp(this.searchCenterZ, pz, Math.min(1, dt * 4.5));
      this.evading = false;
      this.evadeTimer = Math.max(0, this.evadeTimer - dt * 1.8);
    } else if (distFromSearch > this.searchRadius || this.inAlleyCover) {
      this.evading = true;
      const speedMult = this.inAlleyCover ? 2.25 : 1.15;
      const clearNeed = 6.5 + this.stars * 1.6;
      this.evadeTimer += dt * speedMult;
      if (this.evadeTimer >= clearNeed) {
        this.clearPursuit();
        this.pendingRobberyCharge = null;
        return {
          nearestUnitDist: 999,
          vehicleImpactDamage,
          wasBusted: null,
          clearedWanted: true,
          hitRoadblock,
        };
      }
    } else {
      // Inside search zone, momentarily unseen — slowly build evasion
      this.evading = true;
      this.evadeTimer += dt * 0.45;
    }

    // 4. Busted / Arrest check when pinned by Police / RAB-11 / BGB!
    const pinned = nearestDist < 7.2 && playerSpeed < 5.8;
    if (pinned) {
      this.bustedTimer += dt * (this.stars >= 3 ? 1.2 : 0.95);
      if (this.bustedTimer >= 2.8) {
        const arrestedStars = this.stars;
        const { label: forceName } = this.getForceForStars(arrestedStars);
        const info = CHARGES_BY_STAR[arrestedStars] ?? CHARGES_BY_STAR[1];
        const caseNumber = `GR-2026-${this.caseSeq++}`;
        const robbery = this.pendingRobberyCharge;
        const chargeEn = robbery ? `Armed Store Robbery · ${robbery.storeName}` : info.en;
        const chargeBn = robbery ? 'স্বর্ণপট্টি দোকান ডাকাতি' : info.bn;
        const bailFee = robbery
          ? Math.max(2500, Math.round(robbery.confiscatedLoot * 0.08))
          : info.bail;
        const rec: ActiveCaseRecord = {
          id: caseNumber,
          caseNumber,
          charge: chargeEn,
          chargeBn,
          starsAtArrest: arrestedStars,
          forceName,
          bailFee,
        };
        this.activeCases.push(rec);
        const releasedAt = arrestedStars >= 3 ? 'Narayanganj Judge Court' : 'Fatullah Model Thana';
        this.bustedBanner = {
          caseNumber,
          charge: chargeEn,
          chargeBn,
          forceName,
          stars: arrestedStars,
          bailFee,
          releasedAt,
          confiscatedLoot: robbery && robbery.confiscatedLoot > 0 ? robbery.confiscatedLoot : undefined,
        };
        this.pendingRobberyCharge = null;
        this.clearPursuit();
        this.reoffendCooldown = 5.0;
        return {
          nearestUnitDist: 999,
          vehicleImpactDamage: 0,
          wasBusted: this.bustedBanner,
          clearedWanted: false,
          hitRoadblock: false,
        };
      }
    } else {
      this.bustedTimer = Math.max(0, this.bustedTimer - dt * 1.4);
    }

    // Keep unused variable warning clear
    void flash;

    return {
      nearestUnitDist: nearestDist,
      vehicleImpactDamage,
      wasBusted: null,
      clearedWanted: false,
      hitRoadblock,
    };
  }

  getUnitBlips(): PursuitUnitBlip[] {
    return this.units.map((u) => ({
      x: u.x,
      z: u.z,
      yaw: u.yaw,
      tier: u.tier,
    }));
  }

  getRoadblockBlips(): RoadblockBlip[] {
    return this.roadblocks.map((r) => ({ x: r.x, z: r.z }));
  }

  buildSnapshot(): WantedSnapshot {
    const { force, label } = this.getForceForStars(this.stars);
    const clearNeed = 6.5 + this.stars * 1.6;
    return {
      stars: this.stars,
      heat: Math.round((this.heat % 100) || (this.stars > 0 ? 100 : 0)),
      force,
      forceLabel: label,
      evading: this.evading,
      evadeProgress: this.stars > 0 ? Math.min(100, Math.round((this.evadeTimer / clearNeed) * 100)) : 0,
      bustedProgress: this.stars > 0 ? Math.min(100, Math.round((this.bustedTimer / 2.8) * 100)) : 0,
      inAlleyCover: this.inAlleyCover,
      searchCenterX: this.searchCenterX,
      searchCenterZ: this.searchCenterZ,
      searchRadius: this.searchRadius,
      unitCount: this.units.length,
      roadblockCount: this.roadblocks.length,
    };
  }

  dispose(): void {
    this.clearAllEntities();
    this.scene.remove(this.root);
  }
}
