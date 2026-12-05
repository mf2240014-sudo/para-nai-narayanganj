import * as THREE from 'three';
import type { ShelterAwning } from './types';

export type NpcRole = 'sit_tea' | 'vlogger' | 'lawyer' | 'walk';

type OutfitStyle = 'shirt_pants' | 'panjabi' | 'lungi_tee' | 'saree_drape' | 'lawyer_coat';
type AccessoryKind = 'none' | 'backpack' | 'cap' | 'tupi' | 'sunglasses' | 'shoulder_bag' | 'briefcase' | 'selfie_phone' | 'tea_cup';

interface NpcProfile {
  outfit: OutfitStyle;
  topColor: number;
  bottomColor: number;
  skinColor: number;
  hairColor: number;
  accessory: AccessoryKind;
  umbrellaColor: number;
  heightScale: number;
  buildScale: number;
}

interface SmartNpc {
  role: NpcRole;
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  head: THREE.Object3D;
  umbrella: THREE.Group;
  flashMesh?: THREE.Mesh;
  homeX: number;
  homeZ: number;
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
  hitCooldown: number;
  shelterTarget: { x: number; z: number } | null;
  hasUmbrella: boolean;
}

// Authentic, slightly muted realistic Bangladeshi street cotton/silk colors (no toy neon!)
const TOP_COLORS = [
  0x9e3236, 0x2c4a6e, 0x235947, 0xb07228, 0x563d6e, 0x245e6b,
  0x8f3454, 0xd9d2c4, 0x4f612d, 0x8f4324, 0x1e524a, 0x3b4269,
  0x8a5a2b, 0x7d2939, 0x446685, 0x2f6956,
];
const BOTTOM_COLORS = [
  0x1e242c, 0x2c343e, 0x343438, 0x1e324a, 0x3d3024, 0x283338,
  0x3b244a, 0x19382e, 0x542222, 0x47423c, 0x16191f,
];
const SKIN_TONES = [0xba8862, 0xa87550, 0xc79872, 0x996744, 0xb37f5a, 0x8c5b3b];
const UMBRELLA_COLORS = [0x15181e, 0x8f2424, 0x234475, 0x1d5940, 0x4f306e, 0x9e631c, 0x7d294a];
const CASUAL_OUTFITS: OutfitStyle[] = ['shirt_pants', 'panjabi', 'lungi_tee', 'saree_drape'];
const CASUAL_ACCESSORIES: AccessoryKind[] = ['none', 'backpack', 'cap', 'tupi', 'sunglasses', 'shoulder_bag'];

/**
 * Smart non-repetitive NPC system + lightweight GPU-friendly 3D monsoon rain streaks.
 */
export class SmartNpcAndRainSystem {
  private scene: THREE.Scene;
  private root = new THREE.Group();
  private npcs: SmartNpc[] = [];
  private shelters: ShelterAwning[];
  private fabricBump?: THREE.Texture;

  // Anti-consecutive history so no two sequential pedestrians look identical
  private lastOutfit = '';
  private lastTop = -1;
  private lastBottom = -1;
  private lastSkin = -1;
  private lastAcc = '';
  private seed = 1337;

  // Smooth anatomical shared geometries (reused across all NPCs for crisp PC & mobile FPS!)
  private torsoGeo = new THREE.CylinderGeometry(0.2, 0.175, 0.48, 10);
  private shoulderGeo = new THREE.CapsuleGeometry(0.095, 0.23, 4, 8);
  private pelvisGeo = new THREE.CylinderGeometry(0.175, 0.19, 0.18, 10);
  private longRobeGeo = new THREE.CylinderGeometry(0.195, 0.235, 0.86, 12);
  private lungiGeo = new THREE.CylinderGeometry(0.185, 0.215, 0.64, 10);
  private neckGeo = new THREE.CylinderGeometry(0.052, 0.062, 0.1, 8);
  private headGeo = new THREE.SphereGeometry(0.125, 12, 10);
  private hairGeo = new THREE.SphereGeometry(0.131, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
  private legGeo = new THREE.CylinderGeometry(0.072, 0.052, 0.56, 8);
  private armGeo = new THREE.CapsuleGeometry(0.044, 0.36, 4, 8);
  private handGeo = new THREE.SphereGeometry(0.038, 7, 6);
  private shoeGeo = new THREE.CapsuleGeometry(0.048, 0.11, 3, 7);
  private umbrellaConeGeo = new THREE.ConeGeometry(0.64, 0.22, 10);
  private umbrellaPoleGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.72, 5);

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
    fabricBump?: THREE.Texture
  ) {
    this.scene = scene;
    this.shelters = shelters;
    this.fabricBump = fabricBump;
    this.scene.add(this.root);

    this.spawnAllNpcs(isSoftwareGl);

    // Build single pooled LineSegments for monsoon rain streaks around the player
    this.rainCount = isSoftwareGl ? 280 : 680;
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
      const idx = (arr.indexOf(prev) + 1) % arr.length;
      choice = arr[idx];
    }
    return choice;
  }

  private generateUniqueProfile(role: NpcRole): NpcProfile {
    const skinColor = this.pickDistinct(SKIN_TONES, this.lastSkin);
    this.lastSkin = skinColor;
    const heightScale = 0.89 + this.rand() * 0.23; // Distinct heights 0.89x..1.12x
    const buildScale = 0.9 + this.rand() * 0.2;
    const umbrellaColor = UMBRELLA_COLORS[Math.floor(this.rand() * UMBRELLA_COLORS.length)];

    if (role === 'lawyer') {
      return {
        outfit: 'lawyer_coat',
        topColor: 0x111317, // Iconic black advocate coat
        bottomColor: 0x14171c,
        skinColor,
        hairColor: this.rand() > 0.72 ? 0x52525b : 0x171412,
        accessory: this.rand() > 0.25 ? 'briefcase' : 'sunglasses',
        umbrellaColor: 0x111827,
        heightScale,
        buildScale,
      };
    }

    const outfit = this.pickDistinct(CASUAL_OUTFITS, this.lastOutfit as OutfitStyle);
    const topColor = this.pickDistinct(TOP_COLORS, this.lastTop);
    const bottomColor = this.pickDistinct(BOTTOM_COLORS, this.lastBottom);
    const accessory: AccessoryKind =
      role === 'vlogger'
        ? 'selfie_phone'
        : role === 'sit_tea'
        ? 'tea_cup'
        : this.pickDistinct(CASUAL_ACCESSORIES, this.lastAcc as AccessoryKind);

    this.lastOutfit = outfit;
    this.lastTop = topColor;
    this.lastBottom = bottomColor;
    this.lastAcc = accessory;

    return {
      outfit,
      topColor,
      bottomColor,
      skinColor,
      hairColor: this.rand() > 0.84 ? 0x4b4642 : 0x171412,
      accessory,
      umbrellaColor,
      heightScale,
      buildScale,
    };
  }

  private buildNpcMesh(profile: NpcProfile, seated: boolean): {
    group: THREE.Group;
    leftLeg: THREE.Object3D;
    rightLeg: THREE.Object3D;
    leftArm: THREE.Object3D;
    rightArm: THREE.Object3D;
    head: THREE.Object3D;
    umbrella: THREE.Group;
    flashMesh?: THREE.Mesh;
  } {
    const g = new THREE.Group();
    const topMat = new THREE.MeshStandardMaterial({
      color: profile.topColor,
      roughness: 0.88,
      metalness: 0.0,
      bumpMap: this.fabricBump,
      bumpScale: 0.007,
    });
    const botMat = new THREE.MeshStandardMaterial({
      color: profile.bottomColor,
      roughness: 0.92,
      metalness: 0.0,
      bumpMap: this.fabricBump,
      bumpScale: 0.008,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: profile.skinColor,
      roughness: 0.74,
      metalness: 0.01,
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: profile.hairColor, roughness: 0.86 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x201f1e, roughness: 0.82 });

    // Smooth tapered legs with hip pivots & contoured shoes
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.095, 0.62, 0);
    const lShin = new THREE.Mesh(this.legGeo, botMat);
    lShin.position.y = -0.28;
    lShin.castShadow = true;
    const lShoe = new THREE.Mesh(this.shoeGeo, shoeMat);
    lShoe.rotation.x = Math.PI / 2;
    lShoe.scale.set(1.05, 1, 0.68);
    lShoe.position.set(0, -0.57, 0.045);
    leftLeg.add(lShin, lShoe);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.095, 0.62, 0);
    const rShin = new THREE.Mesh(this.legGeo, botMat);
    rShin.position.y = -0.28;
    rShin.castShadow = true;
    const rShoe = new THREE.Mesh(this.shoeGeo, shoeMat);
    rShoe.rotation.x = Math.PI / 2;
    rShoe.scale.set(1.05, 1, 0.68);
    rShoe.position.set(0, -0.57, 0.045);
    rightLeg.add(rShin, rShoe);

    if (seated) {
      leftLeg.rotation.x = -Math.PI * 0.45;
      rightLeg.rotation.x = -Math.PI * 0.45;
      leftLeg.position.y = 0.46;
      rightLeg.position.y = 0.46;
    }
    g.add(leftLeg, rightLeg);

    // Sculpted smooth anatomical torso / silhouette variation
    const hipY = seated ? 0.76 : 0.94;
    const shoulders = new THREE.Mesh(this.shoulderGeo, topMat);
    shoulders.rotation.z = Math.PI / 2;
    shoulders.scale.set(1.0, 1.0, 0.78);
    shoulders.position.set(0, hipY + 0.22, 0);
    shoulders.castShadow = true;
    g.add(shoulders);

    if (profile.outfit === 'panjabi' || profile.outfit === 'saree_drape') {
      const robe = new THREE.Mesh(this.longRobeGeo, topMat);
      robe.scale.set(1.04, 1.0, 0.66);
      robe.position.y = hipY - 0.14;
      robe.castShadow = true;
      robe.receiveShadow = true;
      g.add(robe);
      if (profile.outfit === 'saree_drape') {
        const pallu = new THREE.Mesh(
          new THREE.TorusGeometry(0.22, 0.048, 6, 14),
          new THREE.MeshStandardMaterial({
            color: 0xc99c36,
            roughness: 0.64,
            bumpMap: this.fabricBump,
            bumpScale: 0.006,
          })
        );
        pallu.scale.set(0.95, 1.25, 0.62);
        pallu.position.set(0, hipY + 0.04, 0.01);
        pallu.rotation.y = Math.PI / 2;
        pallu.rotation.x = -0.46;
        g.add(pallu);
      }
    } else if (profile.outfit === 'lungi_tee') {
      const wrap = new THREE.Mesh(this.lungiGeo, botMat);
      wrap.scale.set(1.05, 1.0, 0.72);
      wrap.position.y = seated ? 0.38 : 0.46;
      wrap.castShadow = true;
      g.add(wrap);
      const tee = new THREE.Mesh(this.torsoGeo, topMat);
      tee.scale.set(1.04, 1.0, 0.65);
      tee.position.y = hipY;
      tee.castShadow = true;
      g.add(tee);
    } else {
      const torso = new THREE.Mesh(this.torsoGeo, topMat);
      torso.scale.set(1.06, 1.0, 0.66);
      torso.position.y = hipY;
      torso.castShadow = true;
      torso.receiveShadow = true;
      g.add(torso);
      const pelvis = new THREE.Mesh(this.pelvisGeo, botMat);
      pelvis.scale.set(1.05, 1.0, 0.68);
      pelvis.position.y = hipY - 0.28;
      g.add(pelvis);

      if (profile.outfit === 'lawyer_coat') {
        // Crisp white shirt V-front & twin white advocate neck-bands
        const shirt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.06, 0.34, 8),
          new THREE.MeshStandardMaterial({ color: 0xeaeef2, roughness: 0.68 })
        );
        shirt.scale.set(1, 1, 0.55);
        shirt.position.set(0, hipY + 0.08, 0.105);
        const band = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.022, 0.14, 3, 6),
          new THREE.MeshStandardMaterial({ color: 0xf7f9fb, roughness: 0.5 })
        );
        band.scale.set(1.25, 1, 0.35);
        band.position.set(0, hipY + 0.13, 0.14);
        // Flowing advocate coat tails
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.36, 10), topMat);
        tail.scale.set(1.06, 1, 0.68);
        tail.position.set(0, hipY - 0.34, -0.01);
        g.add(shirt, band, tail);
      }
    }

    // Smooth anatomical neck, ovoid head, jawline & hair
    const head = new THREE.Group();
    head.position.set(0, hipY + 0.32, 0);
    const neck = new THREE.Mesh(this.neckGeo, skinMat);
    neck.position.y = 0.02;
    const skull = new THREE.Mesh(this.headGeo, skinMat);
    skull.scale.set(0.9, 1.12, 0.96);
    skull.position.y = 0.16;
    skull.castShadow = true;
    const hair = new THREE.Mesh(this.hairGeo, hairMat);
    hair.scale.set(0.93, 1.04, 1.02);
    hair.position.set(0, 0.18, -0.01);
    hair.rotation.x = -0.15;
    head.add(neck, skull, hair);

    if (profile.outfit === 'saree_drape') {
      // Classic hair bun (khopa)
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), hairMat);
      bun.position.set(0, 0.14, -0.12);
      head.add(bun);
    }

    if (profile.accessory === 'cap') {
      const capMat = new THREE.MeshStandardMaterial({ color: 0x243b5e, roughness: 0.78 });
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.48),
        capMat
      );
      crown.position.y = 0.19;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.018, 10), capMat);
      brim.scale.set(1.0, 1, 0.72);
      brim.position.set(0, 0.21, 0.11);
      head.add(crown, brim);
    } else if (profile.accessory === 'tupi') {
      const tupi = new THREE.Mesh(
        new THREE.CylinderGeometry(0.112, 0.12, 0.095, 12),
        new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.85 })
      );
      tupi.position.y = 0.27;
      head.add(tupi);
    } else if (profile.accessory === 'sunglasses') {
      const shades = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, 0.15, 3, 6),
        new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.15, metalness: 0.75 })
      );
      shades.rotation.z = Math.PI / 2;
      shades.position.set(0, 0.165, 0.11);
      head.add(shades);
    }
    g.add(head);

    // Smooth capsule arms with shoulder pivots & rounded hands
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.23, hipY + 0.21, 0);
    const lArmMesh = new THREE.Mesh(this.armGeo, topMat);
    lArmMesh.position.y = -0.2;
    lArmMesh.castShadow = true;
    const lHand = new THREE.Mesh(this.handGeo, skinMat);
    lHand.scale.set(0.85, 1.2, 0.7);
    lHand.position.y = -0.43;
    leftArm.add(lArmMesh, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.23, hipY + 0.21, 0);
    const rArmMesh = new THREE.Mesh(this.armGeo, topMat);
    rArmMesh.position.y = -0.2;
    rArmMesh.castShadow = true;
    const rHand = new THREE.Mesh(this.handGeo, skinMat);
    rHand.scale.set(0.85, 1.2, 0.7);
    rHand.position.y = -0.43;
    rightArm.add(rArmMesh, rHand);

    // Back / handheld accessories
    let flashMesh: THREE.Mesh | undefined;
    if (profile.accessory === 'backpack') {
      const pack = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.125, 0.17, 5, 8),
        new THREE.MeshStandardMaterial({ color: 0x262e33, roughness: 0.82 })
      );
      pack.scale.set(1.12, 1.0, 0.62);
      pack.position.set(0, hipY + 0.03, -0.17);
      g.add(pack);
    } else if (profile.accessory === 'shoulder_bag') {
      const bag = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.08, 0.12, 4, 8),
        new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.72 })
      );
      bag.scale.set(0.65, 1.15, 1.15);
      bag.position.set(-0.25, hipY - 0.16, 0);
      g.add(bag);
    } else if (profile.accessory === 'briefcase') {
      const bcase = new THREE.Mesh(
        new THREE.BoxGeometry(0.085, 0.27, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x281a12, roughness: 0.48, metalness: 0.22 })
      );
      bcase.position.set(0.02, -0.54, 0.02);
      rightArm.add(bcase);
    } else if (profile.accessory === 'selfie_phone') {
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.013, 0.5, 5),
        new THREE.MeshStandardMaterial({ color: 0x2d3540, metalness: 0.72 })
      );
      stick.position.set(0, -0.45, 0.24);
      stick.rotation.x = Math.PI * 0.42;
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.08, 0.018),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd })
      );
      phone.position.set(0, -0.39, 0.48);
      flashMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
      );
      flashMesh.position.set(0, -0.39, 0.54);
      rightArm.add(stick, phone, flashMesh);
    } else if (profile.accessory === 'tea_cup') {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.032, 0.082, 8),
        new THREE.MeshStandardMaterial({ color: 0xeee5d2, roughness: 0.35 })
      );
      cup.position.set(0, -0.45, 0.05);
      rightArm.add(cup);
    }

    // Pop-open monsoon umbrella (hidden during clear weather!)
    const umbrella = new THREE.Group();
    umbrella.position.set(0, hipY + 0.62, 0.05);
    const pole = new THREE.Mesh(
      this.umbrellaPoleGeo,
      new THREE.MeshStandardMaterial({ color: 0x2e343b, metalness: 0.65 })
    );
    pole.position.y = -0.1;
    const canopy = new THREE.Mesh(
      this.umbrellaConeGeo,
      new THREE.MeshStandardMaterial({ color: profile.umbrellaColor, roughness: 0.5, side: THREE.DoubleSide })
    );
    canopy.position.y = 0.24;
    umbrella.add(pole, canopy);
    umbrella.visible = false;
    g.add(umbrella);

    g.add(leftArm, rightArm);
    g.scale.set(profile.buildScale, profile.heightScale, profile.buildScale);
    return { group: g, leftLeg, rightLeg, leftArm, rightArm, head, umbrella, flashMesh };
  }

  private addNpc(
    role: NpcRole,
    waypoints: Array<{ x: number; z: number }>,
    baseY = 0,
    initialYaw = 0,
    speed = 1.85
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
      ...rig,
      homeX: start.x,
      homeZ: start.z,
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
      hitCooldown: 0,
      shelterTarget: null,
      hasUmbrella: role !== 'sit_tea' && this.rand() > 0.35,
    });
  }

  private spawnAllNpcs(isSoftwareGl: boolean): void {
    // 1. Seated Tea Stall Patrons around Mamar Tong Dokan (Chashara corner)
    this.addNpc('sit_tea', [{ x: 16.4, z: 14.4 }], 0.22, 0.55, 0);
    this.addNpc('sit_tea', [{ x: 17.6, z: 13.6 }], 0.22, 0.42, 0);
    this.addNpc('sit_tea', [{ x: 21.8, z: 18.8 }], 0.22, -2.1, 0);
    this.addNpc('sit_tea', [{ x: 22.8, z: 17.6 }], 0.22, -2.4, 0);

    // 2. Vloggers & Selfie-takers at Central Shaheed Minar!
    this.addNpc('vlogger', [{ x: -29, z: -21.2 }], 0.05, Math.PI, 0);
    this.addNpc('vlogger', [{ x: -24.5, z: -20.5 }], 0.05, Math.PI + 0.35, 0);
    this.addNpc('vlogger', [{ x: -33.2, z: -21.8 }], 0.05, Math.PI - 0.38, 0);
    this.addNpc('vlogger', [{ x: -27.2, z: -23.5 }], 0.45, 0.2, 0); // On lower step filming selfie!

    // 3. Judge Court Lawyers in Black Coats (Link Road · Narayanganj Judge Court)
    const lawyerRoutes: Array<Array<{ x: number; z: number }>> = [
      [{ x: -86, z: -78 }, { x: -78, z: -78 }, { x: -78, z: -83 }, { x: -86, z: -83 }],
      [{ x: -75, z: -76.5 }, { x: -91, z: -76.5 }],
      [{ x: -82, z: -80.5 }, { x: -82, z: -73.5 }, { x: -72, z: -73.5 }],
      [{ x: -90, z: -81 }, { x: -84, z: -81 }],
      [{ x: -74, z: -81.5 }, { x: -66, z: -77 }, { x: -66, z: -73.5 }],
      [{ x: -80, z: -79.5 }], // Standing advocate near bail desk
      [{ x: -84.2, z: -79.2 }], // Consulting colleague
    ];
    for (let i = 0; i < lawyerRoutes.length; i++) {
      this.addNpc('lawyer', lawyerRoutes[i], 0.02, i * 0.9, 1.55);
    }

    // 4. Brisk Pedestrians across Chashara, DC Office, Tolaram, Fatullah, Bandar, Sonargaon & Bhulta!
    const walkerLoops: Array<{ pts: Array<{ x: number; z: number }>; y?: number; spd?: number }> = [
      // Chashara footpaths right around opening scene
      { pts: [{ x: 11, z: 24 }, { x: 28, z: 24 }, { x: 28, z: 33 }, { x: 11, z: 33 }], y: 0.16, spd: 2.0 },
      { pts: [{ x: 26, z: 12 }, { x: 11, z: 12 }, { x: 11, z: 28 }], y: 0.16, spd: 1.8 },
      { pts: [{ x: -13, z: 19 }, { x: -32, z: 19 }, { x: -32, z: 31 }, { x: -13, z: 31 }], spd: 2.1 },
      { pts: [{ x: -16, z: -10 }, { x: -42, z: -10 }, { x: -42, z: -17 }, { x: -16, z: -17 }], spd: 1.9 },
      { pts: [{ x: 14, z: -10 }, { x: 42, z: -10 }, { x: 42, z: -17 }, { x: 14, z: -17 }], spd: 2.2 },
      { pts: [{ x: 9.5, z: 38 }, { x: 9.5, z: 64 }, { x: 14, z: 64 }, { x: 14, z: 38 }], spd: 2.1 },
      { pts: [{ x: -10, z: 16 }, { x: -10, z: 54 }], spd: 2.3 },
      { pts: [{ x: 28, z: 30 }, { x: 42, z: 30 }, { x: 42, z: 18 }], spd: 1.85 },
      // DC Office visitors (Link Road)
      { pts: [{ x: -50, z: -76 }, { x: -29, z: -76 }, { x: -29, z: -83 }, { x: -50, z: -83 }], spd: 1.9 },
      { pts: [{ x: -35, z: -72 }, { x: -58, z: -72 }], spd: 2.1 },
      { pts: [{ x: -44, z: -80 }, { x: -34, z: -80 }], spd: 1.65 },
      // Tolaram College students
      { pts: [{ x: -64, z: -16 }, { x: -84, z: -16 }, { x: -84, z: -8 }, { x: -64, z: -8 }], spd: 2.2 },
      { pts: [{ x: -78, z: -12 }, { x: -68, z: -20 }], spd: 1.95 },
      // Chashara Railway Station commuters
      { pts: [{ x: -56, z: 34 }, { x: -78, z: 34 }], spd: 2.35 },
      { pts: [{ x: -74, z: 37 }, { x: -52, z: 37 }], spd: 2.1 },
      // Sheikh Russell Park walkers
      { pts: [{ x: 26, z: -32 }, { x: 54, z: -32 }, { x: 54, z: -54 }, { x: 26, z: -54 }], y: 0.18, spd: 1.7 },
      // Fatullah Stadium & Thana area
      { pts: [{ x: -10, z: 112 }, { x: -10, z: 144 }], spd: 2.1 },
      { pts: [{ x: 10, z: 116 }, { x: 10, z: 148 }], spd: 2.0 },
      { pts: [{ x: 18, z: 132 }, { x: 26, z: 136 }, { x: 26, z: 118 }], spd: 1.85 },
      // Adamjee / RAB-11 zone
      { pts: [{ x: 10, z: 170 }, { x: 10, z: 196 }], spd: 2.2 },
      { pts: [{ x: -10, z: 174 }, { x: -10, z: 198 }], spd: 2.0 },
      // Bhulta Gausia Market shoppers
      { pts: [{ x: -60, z: -187 }, { x: -32, z: -187 }], spd: 1.95 },
      { pts: [{ x: -34, z: -184 }, { x: -58, z: -184 }], spd: 2.1 },
      // Bandar Ghat & Sabdi
      { pts: [{ x: 144, z: 58 }, { x: 144, z: 82 }], spd: 1.85 },
      { pts: [{ x: 158, z: 168 }, { x: 146, z: 192 }], spd: 1.7 },
      // Panam Nagar visitors
      { pts: [{ x: 204, z: -22 }, { x: 252, z: -22 }], spd: 1.75 },
      { pts: [{ x: 248, z: -26 }, { x: 208, z: -26 }], spd: 1.65 },
    ];

    const count = isSoftwareGl ? 18 : walkerLoops.length;
    for (let i = 0; i < count; i++) {
      const cfg = walkerLoops[i];
      this.addNpc('walk', cfg.pts, cfg.y ?? 0.02, 0, cfg.spd ?? 2.0);
    }

    // Extra lively Chashara crowd right across the plaza so GTA vibe pops immediately
    if (!isSoftwareGl) {
      this.addNpc('walk', [{ x: -18, z: 10 }, { x: -46, z: 10 }], 0.02, -Math.PI / 2, 2.25);
      this.addNpc('walk', [{ x: 18, z: 10 }, { x: 46, z: 10 }], 0.02, Math.PI / 2, 2.15);
      this.addNpc('walk', [{ x: 10, z: -32 }, { x: 10, z: -60 }], 0.02, Math.PI, 2.4);
      this.addNpc('walk', [{ x: -12, z: -30 }, { x: -12, z: -62 }], 0.02, Math.PI, 2.2);
      this.addNpc('vlogger', [{ x: 13.8, z: 24.5 }], 0.16, -0.6, 0); // Street vlogger near Mamar Tong!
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
    // Slight deterministic offset under the awning so NPCs don't stack on one pixel
    const ang = ((x * 13.7 + z * 7.3) % 6.28);
    const r = Math.min(2.1, best.radius * 0.48);
    return { x: best.x + Math.cos(ang) * r, z: best.z + Math.sin(ang) * r };
  }

  /**
   * Advances all smart NPCs and dynamic rain streaks.
   * Returns `true` if the player's moving vehicle clipped an NPC this frame (for Wanted heat!).
   */
  update(
    dt: number,
    playerX: number,
    playerY: number,
    playerZ: number,
    playerYaw: number,
    playerSpeed: number,
    isDrivingLand: boolean,
    isRaining: boolean
  ): { clippedNpc: boolean; clippedX: number; clippedZ: number; rainBlend: number } {
    let clippedNpc = false;
    let clippedX = 0;
    let clippedZ = 0;

    // 1. Update smooth rain intensity & streak buffer centered around player
    const targetRain = isRaining ? 1 : 0;
    this.rainBlend = THREE.MathUtils.lerp(this.rainBlend, targetRain, Math.min(1, dt * 1.8));
    if (this.rainBlend > 0.02) {
      this.rainLines.visible = true;
      this.rainMat.opacity = this.rainBlend * 0.42;
      const arr = this.rainPositions;
      const fall = 27 * dt;
      const windX = -4.2 * dt;
      const windZ = -2.1 * dt;
      for (let i = 0; i < this.rainCount; i++) {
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

    // Vehicle forward vector for fast-approach dodge cone
    const fwdX = Math.sin(playerYaw);
    const fwdZ = Math.cos(playerYaw);
    const activeThreat = isDrivingLand && playerSpeed > 6.5;

    // 2. Update NPCs with distance-based culling (125m active simulation)
    for (let i = 0; i < this.npcs.length; i++) {
      const n = this.npcs[i];
      const dxP = n.x - playerX;
      const dzP = n.z - playerZ;
      const distSq = dxP * dxP + dzP * dzP;

      if (distSq > 130 * 130) {
        n.group.visible = false;
        continue;
      }
      n.group.visible = true;

      if (n.hitCooldown > 0) n.hitCooldown = Math.max(0, n.hitCooldown - dt);

      // Seated tea stall patrons sip & chat gently
      if (n.role === 'sit_tea') {
        n.phase += dt * 1.9;
        const sip = Math.max(0, Math.sin(n.phase * 0.7));
        n.rightArm.rotation.x = -0.75 - sip * 0.72;
        n.leftArm.rotation.x = -0.45 + Math.sin(n.phase * 0.5) * 0.08;
        n.head.rotation.y = Math.sin(n.phase * 0.55) * 0.28;
        n.head.rotation.x = sip * 0.14;
        continue;
      }

      // Check direct vehicle impact (causes NPC dodge tumble + raises Wanted Star!)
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

      // Fast-approaching vehicle dodge! (GTA 5/6 dive sideways off the road)
      if (activeThreat && distSq < 12.5 * 12.5 && n.dodgeTimer <= 0) {
        const d = Math.max(0.5, Math.sqrt(distSq));
        const dotFwd = (dxP * fwdX + dzP * fwdZ) / d;
        if (dotFwd > 0.38 || d < 4.5) {
          // Sideways perpendicular escape direction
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
        moveSpd = 5.4; // Sprint sideways out of harm's way!
        n.x += n.dodgeDirX * moveSpd * dt;
        n.z += n.dodgeDirZ * moveSpd * dt;
        n.yaw = Math.atan2(n.dodgeDirX, n.dodgeDirZ);
        moving = true;
        // Startled arms thrown up!
        n.leftArm.rotation.x = -2.35;
        n.rightArm.rotation.x = -2.2;
      } else if (isRaining) {
        // Rain Shelter AI: Sprint under nearest shop awning / veranda / roof!
        if (!n.shelterTarget) {
          n.shelterTarget = this.findNearestShelter(n.x, n.z);
        }
        if (n.shelterTarget) {
          const sx = n.shelterTarget.x - n.x;
          const sz = n.shelterTarget.z - n.z;
          const sd = Math.hypot(sx, sz);
          if (sd > 0.85) {
            moveSpd = 4.1;
            n.x += (sx / sd) * moveSpd * dt;
            n.z += (sz / sd) * moveSpd * dt;
            n.yaw = Math.atan2(sx, sz);
            moving = true;
            n.umbrella.visible = n.hasUmbrella;
          } else {
            // Safely sheltered dry beneath awning!
            n.umbrella.visible = false;
            n.phase += dt * 2.2;
            n.head.rotation.y = Math.sin(n.phase * 0.7) * 0.45;
            n.leftArm.rotation.x = -0.45;
            n.rightArm.rotation.x = -0.45;
          }
        } else {
          n.umbrella.visible = n.hasUmbrella;
        }
      } else {
        // Clear weather — close umbrella & return to role behavior
        n.umbrella.visible = false;
        n.shelterTarget = null;

        if (n.role === 'vlogger') {
          // Walk back to monument plaza if displaced by rain/dodge
          const hx = n.homeX - n.x;
          const hz = n.homeZ - n.z;
          const hd = Math.hypot(hx, hz);
          if (hd > 0.7) {
            n.x += (hx / hd) * 2.1 * dt;
            n.z += (hz / hd) * 2.1 * dt;
            n.yaw = Math.atan2(hx, hz);
            moving = true;
          } else {
            n.phase += dt * 1.7;
            // Pan camera smoothly for video/selfie recording
            n.yaw = Math.PI + Math.sin(n.phase * 0.55) * 0.58;
            n.rightArm.rotation.x = -1.68 + Math.sin(n.phase * 0.9) * 0.08;
            n.leftArm.rotation.x = -0.3 + Math.sin(n.phase * 1.4) * 0.35; // Expressive vlog wave!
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
          // Stationary standing lawyer conversing near Judge Court bail desk
          const hx = n.homeX - n.x;
          const hz = n.homeZ - n.z;
          const hd = Math.hypot(hx, hz);
          if (hd > 0.7) {
            n.x += (hx / hd) * 1.8 * dt;
            n.z += (hz / hd) * 1.8 * dt;
            n.yaw = Math.atan2(hx, hz);
            moving = true;
          } else {
            n.phase += dt * 1.8;
            n.head.rotation.y = Math.sin(n.phase * 0.75) * 0.32;
            n.leftArm.rotation.x = -0.55 + Math.sin(n.phase * 1.3) * 0.25;
            n.rightArm.rotation.x = -0.05;
          }
        }
      }

      // Natural walk/sprint limb swing & vertical step bounce
      if (moving) {
        n.phase += dt * moveSpd * 3.8;
        const swing = Math.sin(n.phase) * (moveSpd > 3.5 ? 0.85 : 0.52);
        n.leftLeg.rotation.x = swing;
        n.rightLeg.rotation.x = -swing;
        if (n.dodgeTimer <= 0) {
          n.leftArm.rotation.x = -swing * 0.8;
          n.rightArm.rotation.x = n.umbrella.visible ? -1.4 : swing * 0.8;
        }
        n.group.position.set(n.x, n.baseY + Math.abs(Math.cos(n.phase)) * 0.05, n.z);
      } else {
        n.leftLeg.rotation.x *= 0.82;
        n.rightLeg.rotation.x *= 0.82;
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
    this.torsoGeo.dispose();
    this.shoulderGeo.dispose();
    this.pelvisGeo.dispose();
    this.longRobeGeo.dispose();
    this.lungiGeo.dispose();
    this.neckGeo.dispose();
    this.headGeo.dispose();
    this.hairGeo.dispose();
    this.legGeo.dispose();
    this.armGeo.dispose();
    this.handGeo.dispose();
    this.shoeGeo.dispose();
    this.umbrellaConeGeo.dispose();
    this.umbrellaPoleGeo.dispose();
  }
}
