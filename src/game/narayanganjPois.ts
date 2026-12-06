import * as THREE from 'three';
import type { ProceduralTextureLibrary, SignboardSpec } from './textures';
import type { BoxCollider, MinimapRect, UpazilaId, ZoneCluster } from './types';
import { BRIDGE_KANCHPUR_Z } from './worldScale';

export interface AuthenticPoiBuildContext {
  texLib: ProceduralTextureLibrary;
  concreteMat: THREE.Material;
  brickMat: THREE.Material;
  marbleMat: THREE.Material;
  ironMat: THREE.Material;
  colliders: BoxCollider[];
  minimapBuildings: MinimapRect[];
  minimapParks: MinimapRect[];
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
 * Builds all 16 additional real-world Narayanganj 3D landmarks & monuments requested for the
 * authentic Google Maps layout — strictly Free Fire mobile-optimized:
 * MeshLambertMaterial / MeshBasicMaterial only, zero PointLights, zero real-time shadows,
 * low-poly smooth geometry (6-12 segments), and chunk-streamed via ZoneCluster culling.
 */
export function buildNarayanganjAuthenticPois(ctx: AuthenticPoiBuildContext): void {
  const { texLib, concreteMat, brickMat, marbleMat, ironMat, colliders, minimapBuildings, minimapParks, makeCluster } = ctx;

  const makeSign = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    spec: SignboardSpec,
    withPoles = true
  ) => {
    const tex = texLib.createSignboardTexture(spec);
    const signMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
    const board = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.14), ironMat);
    board.add(frame);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
    front.position.z = 0.08;
    board.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
    back.position.z = -0.08;
    back.rotation.y = Math.PI;
    board.add(back);
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    parent.add(board);
    if (withPoles) {
      const pH = Math.max(1.2, y - h * 0.5);
      const pGeo = new THREE.CylinderGeometry(0.11, 0.13, pH, 6);
      const dx = Math.cos(rotY) * (w * 0.38);
      const dz = -Math.sin(rotY) * (w * 0.38);
      for (const s of [-1, 1]) {
        const pole = new THREE.Mesh(pGeo, ironMat);
        pole.position.set(x + dx * s, pH * 0.5, z + dz * s);
        parent.add(pole);
      }
    }
  };

  const addSimpleBuilding = (
    group: THREE.Group,
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    wallHex: number,
    roofHex: number,
    accentHex: number,
    mapColor: string,
    rotY = 0
  ) => {
    const b = new THREE.Group();
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: wallHex })
    );
    wall.position.y = h * 0.5;
    b.add(wall);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.45, d + 0.6),
      new THREE.MeshLambertMaterial({ color: roofHex })
    );
    roof.position.y = h + 0.22;
    b.add(roof);

    // Subtle horizontal cornice & window ribbon bands (low-poly Free Fire style!)
    const floors = Math.max(1, Math.min(5, Math.floor(h / 3.4)));
    const winMat = new THREE.MeshLambertMaterial({ color: accentHex });
    for (let f = 0; f < floors; f++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 1.05, d + 0.16), winMat);
      band.position.y = 2.0 + f * 3.1;
      b.add(band);
    }

    // Rooftop black water tank (authentic Bangladeshi skyline silhouette)
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 1.35, 8),
      new THREE.MeshLambertMaterial({ color: 0x16191f })
    );
    tank.position.set(w * 0.26, h + 1.1, -d * 0.2);
    b.add(tank);

    b.position.set(x, 0, z);
    b.rotation.y = rotY;
    group.add(b);

    const hw = Math.abs(Math.cos(rotY)) * (w * 0.5) + Math.abs(Math.sin(rotY)) * (d * 0.5);
    const hd = Math.abs(Math.sin(rotY)) * (w * 0.5) + Math.abs(Math.cos(rotY)) * (d * 0.5);
    colliders.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, maxY: h, kind: 'building' });
    minimapBuildings.push({ x, z, w: hw * 2, d: hd * 2, color: mapColor });
    return b;
  };

  // =========================================================================
  // 1. BIJOY STAMBHA (Chashara Liberation War Monument beside Roundabout)
  // =========================================================================
  {
    const cl = makeCluster('poi_bijoy_stambha', 'sadar', -13, 13, 240, 150);
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.4, 0.8, 8),
      new THREE.MeshLambertMaterial({ color: 0x7f1d1d })
    );
    base.position.y = 0.4;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 2.6), marbleMat);
    plinth.position.y = 1.6;
    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.88, 12.5, 6),
      new THREE.MeshLambertMaterial({ color: 0x991b1b })
    );
    spire.position.y = 8.4;
    const goldTop = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    goldTop.position.y = 15.1;
    // Twin angled concrete salute fins
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.6, 1.4), marbleMat);
      fin.position.set(s * 1.15, 5.4, 0);
      fin.rotation.z = s * -0.14;
      g.add(fin);
    }
    g.add(base, plinth, spire, goldTop);
    g.position.set(-13.5, 0, 13.5);
    cl.macroGroup.add(g);
    colliders.push({ minX: -16.5, maxX: -10.5, minZ: 10.5, maxZ: 16.5, maxY: 15, kind: 'prop' });
    makeSign(cl.macroGroup, -13.5, 3.2, 9.2, 0, 5.2, 1.4, {
      bn: 'বিজয় স্তম্ভ · চাষাঢ়া',
      en: 'BIJOY STAMBHA',
      sub: 'LIBERATION WAR MONUMENT',
      bg: '#450a0a',
      border: '#facc15',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 2. TANBAZAR YARN & TEXTILE MARKET (East of Bangabandhu Rd, z = 86)
  // =========================================================================
  {
    const cl = makeCluster('poi_tanbazar', 'sadar', 44, 86, 280, 170);
    addSimpleBuilding(cl.macroGroup, 44, 96, 26, 11.5, 11, 0xc8a97e, 0x5c4033, 0x293548, '#f59e0b');
    addSimpleBuilding(cl.macroGroup, 44, 75, 22, 9.5, 9.5, 0xb8966e, 0x4a342a, 0x334155, '#d97706');
    // Colorful cotton yarn awnings
    const yarnColors = [0xdc2626, 0x0284c7, 0x16a34a, 0xeab308, 0x9333ea];
    for (let i = 0; i < 5; i++) {
      const bale = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.35, 2.2),
        new THREE.MeshLambertMaterial({ color: yarnColors[i] })
      );
      bale.position.set(34 + i * 5, 3.4, 89.5);
      bale.rotation.x = 0.25;
      cl.detailGroup.add(bale);
    }
    makeSign(cl.macroGroup, 27, 4.6, 86, -Math.PI / 2, 7.6, 2.0, {
      bn: 'টানবাজার সুতা ও বস্ত্র মার্কেট',
      en: 'TANBAZAR YARN MARKET',
      sub: 'HISTORIC TEXTILE HUB',
      bg: '#7c2d12',
      border: '#fbbf24',
      text: '#ffffff',
      accent: '#fde68a',
    });
  }

  // =========================================================================
  // 3. VICTORIA GENERAL HOSPITAL (Bangabandhu Rd West, -38, 128)
  // =========================================================================
  {
    const cl = makeCluster('poi_victoria_hosp', 'sadar', -38, 128, 320, 180);
    addSimpleBuilding(cl.macroGroup, -38, 128, 28, 12.5, 14, 0xf1f5f9, 0x991b1b, 0x475569, '#ffffff');
    // Bold Red Cross facade emblem facing Bangabandhu Road (+X)
    const redMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const cV = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 1.3), redMat);
    const cH = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.3, 4.2), redMat);
    cV.position.set(-23.8, 8.8, 128);
    cH.position.set(-23.8, 8.8, 128);
    cl.macroGroup.add(cV, cH);
    makeSign(cl.macroGroup, -18, 4.8, 128, Math.PI / 2, 8.6, 2.2, {
      bn: 'ভিক্টোরিয়া জেনারেল হাসপাতাল',
      en: 'VICTORIA GENERAL HOSPITAL',
      sub: '100-BED DISTRICT HOSPITAL · EST. 1885',
      bg: '#7f1d1d',
      border: '#ffffff',
      text: '#ffffff',
      accent: '#fecaca',
    });
  }

  // =========================================================================
  // 4. NARAYANGANJ CITY CORPORATION — NAGAR BHABAN (Bangabandhu Rd East, 38, 152)
  // =========================================================================
  {
    const cl = makeCluster('poi_nagar_bhaban', 'sadar', 38, 152, 340, 190);
    addSimpleBuilding(cl.macroGroup, 40, 152, 30, 18.5, 16, 0xe2e8f0, 0x0f766e, 0x0ea5e9, '#0d9488');
    // Modern teal-glass central atrium tower
    const atrium = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 6.2, 21, 10),
      new THREE.MeshLambertMaterial({ color: 0x0f4c5c })
    );
    atrium.position.set(27, 10.5, 152);
    cl.macroGroup.add(atrium);
    makeSign(cl.macroGroup, 18, 5.2, 152, -Math.PI / 2, 9.6, 2.3, {
      bn: 'নারায়ণগঞ্জ সিটি কর্পোরেশন (নগর ভবন)',
      en: 'NARAYANGANJ CITY CORP.',
      sub: 'NAGAR BHABAN · CIVIC HEADQUARTERS',
      bg: '#064e3b',
      border: '#facc15',
      text: '#ffffff',
      accent: '#6ee7b7',
    });
  }

  // =========================================================================
  // 5. NARAYANGANJ HIGH SCHOOL & 6. MORGAN GIRLS SCHOOL (Bangabandhu Rd)
  // =========================================================================
  {
    const cl = makeCluster('poi_high_school', 'sadar', -34, 192, 300, 170);
    addSimpleBuilding(cl.macroGroup, -36, 192, 24, 9.5, 12, 0x9a3412, 0x451a03, 0xfef3c7, '#ea580c');
    minimapParks.push({ x: -36, z: 205, w: 22, d: 10, color: '#3b6e3f' });
    makeSign(cl.macroGroup, -18, 4.4, 192, Math.PI / 2, 7.8, 2.0, {
      bn: 'নারায়ণগঞ্জ হাই স্কুল অ্যান্ড কলেজ',
      en: 'NARAYANGANJ HIGH SCHOOL',
      sub: 'HISTORIC HERITAGE CAMPUS · EST. 1885',
      bg: '#431407',
      border: '#fdba74',
      text: '#ffffff',
      accent: '#fde68a',
    });
  }
  {
    const cl = makeCluster('poi_morgan_school', 'sadar', 36, 206, 300, 170);
    addSimpleBuilding(cl.macroGroup, 38, 206, 24, 10.2, 12, 0xfde68a, 0x78350f, 0x1e3a8a, '#eab308');
    makeSign(cl.macroGroup, 18, 4.4, 206, -Math.PI / 2, 7.8, 2.0, {
      bn: 'মর্গ্যান গার্লস স্কুল অ্যান্ড কলেজ',
      en: 'MORGAN GIRLS SCHOOL',
      sub: 'FOUNDED 1910 · DEOBHOG',
      bg: '#1e3a8a',
      border: '#fde047',
      text: '#ffffff',
      accent: '#fef08a',
    });
  }

  // =========================================================================
  // 7. MONDOLPARA FIRE SERVICE & 8. SADAR MODEL THANA (Mondolpara, z = 252)
  // =========================================================================
  {
    const cl = makeCluster('poi_mondolpara_fire', 'sadar', -38, 250, 320, 180);
    addSimpleBuilding(cl.macroGroup, -40, 250, 22, 9.5, 14, 0xb91c1c, 0x450a0a, 0xfef2f2, '#dc2626');
    // Watch/hose drying tower
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 17, 4.2),
      new THREE.MeshLambertMaterial({ color: 0x991b1b })
    );
    tower.position.set(-48, 8.5, 244);
    cl.macroGroup.add(tower);
    // Parked bright red Fire Engine truck out front
    const truck = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.6, 2.5),
      new THREE.MeshLambertMaterial({ color: 0xef4444 })
    );
    truck.position.set(-24, 1.4, 250);
    const ladder = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.35, 0.9), marbleMat);
    ladder.position.set(-24, 2.9, 250);
    cl.detailGroup.add(truck, ladder);
    makeSign(cl.macroGroup, -18, 4.8, 244, Math.PI / 2, 8.2, 2.1, {
      bn: 'মন্ডলপাড়া ফায়ার সার্ভিস ও সিভিল ডিফেন্স',
      en: 'MONDOLPARA FIRE SERVICE',
      sub: 'EMERGENCY HOTLINE · 16163',
      bg: '#7f1d1d',
      border: '#fde047',
      text: '#ffffff',
      accent: '#facc15',
    });
  }
  {
    const cl = makeCluster('poi_sadar_thana', 'sadar', 38, 254, 320, 180);
    addSimpleBuilding(cl.macroGroup, 40, 254, 24, 10.5, 13, 0xdbeafe, 0x1e3a8a, 0x1d4ed8, '#2563eb');
    makeSign(cl.macroGroup, 18, 4.8, 254, -Math.PI / 2, 8.2, 2.1, {
      bn: 'নারায়ণগঞ্জ সদর মডেল থানা',
      en: 'SADAR MODEL THANA',
      sub: 'BANGLADESH POLICE · 999',
      bg: '#172554',
      border: '#60a5fa',
      text: '#ffffff',
      accent: '#93c5fd',
    });
  }

  // =========================================================================
  // 9. CENTRAL BUS TERMINAL (River Port Approach, 235, 92)
  // =========================================================================
  {
    const cl = makeCluster('poi_bus_terminal', 'sadar', 235, 92, 340, 200);
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 28),
      new THREE.MeshLambertMaterial({ color: 0x3b4048 })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(235, 0.045, 94);
    cl.macroGroup.add(apron);
    // Steel canopy shelter
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.6, 10),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    canopy.position.set(235, 5.4, 102);
    cl.macroGroup.add(canopy);
    for (let i = -15; i <= 15; i += 7.5) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 5.4, 6), concreteMat);
      col.position.set(235 + i, 2.7, 102);
      cl.macroGroup.add(col);
    }
    // 4 colorful parked Dhaka-Narayanganj buses (Bandhan / Utsab / Shital style!)
    const busColors = [0x16a34a, 0x2563eb, 0xdc2626, 0xd97706];
    for (let i = 0; i < 4; i++) {
      const bus = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 3.1, 9.6),
        new THREE.MeshLambertMaterial({ color: busColors[i] })
      );
      bus.position.set(219 + i * 10.5, 1.65, 91);
      cl.detailGroup.add(bus);
    }
    colliders.push({ minX: 217, maxX: 253, minZ: 98, maxZ: 107, maxY: 6, kind: 'building' });
    minimapBuildings.push({ x: 235, z: 96, w: 38, d: 14, color: '#0284c7' });
    makeSign(cl.macroGroup, 235, 6.9, 80, 0, 10.5, 2.4, {
      bn: 'নারায়ণগঞ্জ কেন্দ্রীয় বাস টার্মিনাল',
      en: 'CENTRAL BUS TERMINAL',
      sub: 'DHAKA · CHATTOGRAM · SYLHET COACHES',
      bg: '#0c4a6e',
      border: '#38bdf8',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 10. OSMANI MUNICIPAL STADIUM (Link Rd East, 58, -152)
  // =========================================================================
  {
    const cl = makeCluster('poi_osmani_stadium', 'sadar', 58, -152, 360, 200);
    const pitch = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 28, 0.16, 16),
      new THREE.MeshLambertMaterial({ color: 0x2e7d32 })
    );
    pitch.position.set(62, 0.08, -152);
    cl.macroGroup.add(pitch);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(30.5, 4.2, 6, 16),
      new THREE.MeshLambertMaterial({ color: 0xd6d3d1 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(62, 3.2, -152);
    cl.macroGroup.add(ring);
    // 4 low-poly stadium floodlight towers
    for (const [fx, fz] of [[40, -174], [84, -174], [40, -130], [84, -130]]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 19, 6), ironMat);
      mast.position.set(fx, 9.5, fz);
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 1.8, 0.7),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      head.position.set(fx, 19.2, fz);
      cl.detailGroup.add(mast, head);
    }
    minimapParks.push({ x: 62, z: -152, w: 62, d: 62, color: '#2e7d32' });
    makeSign(cl.macroGroup, 26, 5.2, -152, -Math.PI / 2, 9.2, 2.2, {
      bn: 'ওসমানী পৌর স্টেডিয়াম',
      en: 'OSMANI MUNICIPAL STADIUM',
      sub: 'FOOTBALL & ATHLETICS ARENA',
      bg: '#14532d',
      border: '#86efac',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 11. NARAYANGANJ ZILA PARISHAD (Link Rd West, -42, -210)
  // =========================================================================
  {
    const cl = makeCluster('poi_zila_parishad', 'sadar', -42, -210, 320, 180);
    addSimpleBuilding(cl.macroGroup, -48, -210, 28, 13.5, 14, 0xfef3c7, 0x065f46, 0x1e293b, '#d97706');
    makeSign(cl.macroGroup, -22, 4.8, -210, Math.PI / 2, 8.6, 2.1, {
      bn: 'নারায়ণগঞ্জ জেলা পরিষদ',
      en: 'ZILA PARISHAD',
      sub: 'LINK ROAD ADMINISTRATIVE ZONE',
      bg: '#064e3b',
      border: '#facc15',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 12. SIGNBOARD INTERCHANGE & 13. KANCHPUR BUS STAND (N1 Highway, z = -560)
  // =========================================================================
  {
    const cl = makeCluster('poi_signboard', 'sadar', 0, BRIDGE_KANCHPUR_Z, 380, 210);
    // Iconic overhead roundabout landmark gantry at Signboard
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(18, 0.9, 6, 12, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0x0f766e })
    );
    arch.position.set(0, 0.2, BRIDGE_KANCHPUR_Z);
    cl.macroGroup.add(arch);
    makeSign(cl.macroGroup, -28, 6.2, BRIDGE_KANCHPUR_Z - 18, 0, 11.5, 2.6, {
      bn: 'সাইনবোর্ড মোড় · ঢাকা-চট্টগ্রাম মহাসড়ক',
      en: 'SIGNBOARD INTERCHANGE',
      sub: '← DHAKA   ↑ RUPGANJ   → KANCHPUR BRIDGE',
      bg: '#0b5d3b',
      border: '#ffffff',
      text: '#ffffff',
      accent: '#fde047',
    });
  }
  {
    const cl = makeCluster('poi_kanchpur_stand', 'bandar', 570, BRIDGE_KANCHPUR_Z, 360, 200);
    addSimpleBuilding(cl.macroGroup, 574, BRIDGE_KANCHPUR_Z - 28, 28, 7.5, 10, 0xcbd5e1, 0x0369a1, 0x0f172a, '#0284c7');
    makeSign(cl.macroGroup, 568, 5.8, BRIDGE_KANCHPUR_Z - 16, 0, 10.2, 2.4, {
      bn: 'কাঁচপুর বাস স্ট্যান্ড',
      en: 'KANCHPUR STAND',
      sub: 'DHAKA–SYLHET & CHATTOGRAM GATEWAY',
      bg: '#0c4a6e',
      border: '#facc15',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 14. BIBI MARIAM'S TOMB (Hajiganj, Nawab Salimullah Rd West, 242, -148)
  // =========================================================================
  {
    const cl = makeCluster('poi_bibi_mariam', 'sadar', 242, -148, 320, 180);
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 18), brickMat);
    base.position.y = 0.6;
    const chamber = new THREE.Mesh(new THREE.BoxGeometry(11.5, 6.8, 11.5), marbleMat);
    chamber.position.y = 4.6;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      marbleMat
    );
    dome.position.y = 8.0;
    const finial = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 1.9, 6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    finial.position.y = 13.0;
    g.add(base, chamber, dome, finial);
    g.position.set(242, 0, -148);
    cl.macroGroup.add(g);
    colliders.push({ minX: 233, maxX: 251, minZ: -157, maxZ: -139, maxY: 12, kind: 'building' });
    minimapBuildings.push({ x: 242, z: -148, w: 18, d: 18, color: '#e2e8f0' });
    makeSign(cl.macroGroup, 260, 4.4, -142, -Math.PI / 2, 7.6, 2.0, {
      bn: 'বিবি মরিয়মের মাজার ও মসজিদ',
      en: "BIBI MARIAM'S TOMB",
      sub: '17TH CENTURY MUGHAL MAUSOLEUM',
      bg: '#14532d',
      border: '#fde68a',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 15. KADAM RASUL DARGAH (Nabiganj / Bandar, 576, -55) & 16. BANDAR THANA (574, 175)
  // =========================================================================
  {
    const cl = makeCluster('poi_kadam_rasul', 'bandar', 576, -55, 340, 190);
    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(18, 22, 3.2, 10),
      new THREE.MeshLambertMaterial({ color: 0x3b6e3f })
    );
    mound.position.set(582, 1.6, -55);
    const shrine = new THREE.Mesh(new THREE.BoxGeometry(12, 7.2, 12), marbleMat);
    shrine.position.set(582, 6.8, -55);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.6, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      new THREE.MeshLambertMaterial({ color: 0x059669 })
    );
    dome.position.set(582, 10.4, -55);
    // Iconic Mughal gateway arch facing the river
    const gate = new THREE.Mesh(new THREE.BoxGeometry(4, 10, 11), brickMat);
    gate.position.set(560, 5, -55);
    cl.macroGroup.add(mound, shrine, dome, gate);
    colliders.push({ minX: 572, maxX: 592, minZ: -65, maxZ: -45, maxY: 14, kind: 'building' });
    minimapBuildings.push({ x: 582, z: -55, w: 18, d: 18, color: '#10b981' });
    makeSign(cl.macroGroup, 554, 4.8, -46, -Math.PI / 2, 8.2, 2.1, {
      bn: 'কদম রসুল দরগাহ · নবীগঞ্জ, বন্দর',
      en: 'KADAM RASUL DARGAH',
      sub: 'HISTORIC SHRINE · EST. 1777',
      bg: '#064e3b',
      border: '#6ee7b7',
      text: '#ffffff',
      accent: '#fde047',
    });
  }
  {
    const cl = makeCluster('poi_bandar_thana', 'bandar', 574, 175, 320, 180);
    addSimpleBuilding(cl.macroGroup, 578, 175, 22, 10, 12, 0xdbeafe, 0x1e3a8a, 0x2563eb, '#2563eb');
    makeSign(cl.macroGroup, 554, 4.6, 175, -Math.PI / 2, 7.6, 2.0, {
      bn: 'বন্দর থানা · নারায়ণগঞ্জ',
      en: 'BANDAR MODEL THANA',
      sub: 'BANGLADESH POLICE · EAST BANK',
      bg: '#172554',
      border: '#60a5fa',
      text: '#ffffff',
      accent: '#93c5fd',
    });
  }

  // =========================================================================
  // 17. MARY ANDERSON FLOATING RESTAURANT (Pagla Buriganga Cove, -432, -395)
  // =========================================================================
  {
    const cl = makeCluster('poi_mary_anderson', 'sadar', -432, -395, 340, 190);
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(26, 2.8, 9.2),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    hull.position.set(-440, -0.1, -395);
    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(22, 3.1, 8.0), marbleMat);
    deck1.position.set(-440, 2.8, -395);
    const deck2 = new THREE.Mesh(
      new THREE.BoxGeometry(15, 2.6, 6.8),
      new THREE.MeshLambertMaterial({ color: 0x991b1b })
    );
    deck2.position.set(-440, 5.6, -395);
    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.15, 4.6, 8),
      new THREE.MeshLambertMaterial({ color: 0xfacc15 })
    );
    funnel.position.set(-442, 8.8, -395);
    // Wooden walkway pier connecting shore (-410) to floating steamer
    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.5, 3.6),
      new THREE.MeshLambertMaterial({ color: 0x78350f })
    );
    pier.position.set(-419, 0.35, -395);
    cl.macroGroup.add(hull, deck1, deck2, funnel, pier);
    minimapBuildings.push({ x: -440, z: -395, w: 26, d: 10, color: '#f59e0b' });
    makeSign(cl.macroGroup, -406, 4.8, -386, Math.PI / 2, 9.2, 2.2, {
      bn: 'মেরি এন্ডারসন ভাসমান রেস্তোরাঁ',
      en: 'MARY ANDERSON RESTAURANT',
      sub: 'PAGLA VIP FLOATING STEAMER · EST. 1933',
      bg: '#0c4a6e',
      border: '#fde047',
      text: '#ffffff',
      accent: '#fde047',
    });
  }

  // =========================================================================
  // 18. LANGALBAND GHAT (Old Brahmaputra Pilgrimage Ghat, 838, 24)
  // =========================================================================
  {
    const cl = makeCluster('poi_langalband', 'sonargaon', 838, 24, 320, 180);
    const steps = new THREE.Mesh(
      new THREE.BoxGeometry(10, 1.4, 24),
      new THREE.MeshLambertMaterial({ color: 0xd6d3d1 })
    );
    steps.position.set(824, -0.35, 28);
    const temple = new THREE.Mesh(
      new THREE.BoxGeometry(10, 6.2, 10),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7 })
    );
    temple.position.set(842, 3.1, 28);
    const shikhara = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 7.5, 8),
      new THREE.MeshLambertMaterial({ color: 0xd97706 })
    );
    shikhara.position.set(842, 9.8, 28);
    cl.macroGroup.add(steps, temple, shikhara);
    minimapBuildings.push({ x: 842, z: 28, w: 12, d: 12, color: '#f59e0b' });
    makeSign(cl.macroGroup, 832, 4.6, 14, 0, 8.2, 2.0, {
      bn: 'লাঙ্গলবন্দ স্নানঘাট · পুরাতন ব্রহ্মপুত্র',
      en: 'LANGALBAND GHAT',
      sub: 'OLD BRAHMAPUTRA HERITAGE BANK',
      bg: '#7c2d12',
      border: '#fde047',
      text: '#ffffff',
      accent: '#fde68a',
    });
  }
}
