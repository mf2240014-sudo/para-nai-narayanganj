import type { UpazilaId } from './types';

/**
 * Authentic Google Maps Geography for Narayanganj City & District, Bangladesh (~5.0 km²)
 * North = -Z, South = +Z, West = -X, East = +X.
 *
 * Central Anchor: Chashara Roundabout (0, 0) & Bijoy Stambha.
 * Downtown Chashara Core stays at 1:1 tight, walkable authentic proportions
 * (Shaheed Minar, Mamar Tong Dokan, Tolaram College, Mohila College, Chashara Rail Station,
 * 2 No. & 1 No. Rail Gates, Kalir Bazar, Swarnapatti 6 lootable stores, Khanpur Hospital,
 * Sheikh Russell Nagar Park).
 *
 * Outer corridors accurately mirror Google Maps Narayanganj:
 * - Shitalakshya River (x = 390..510): North-South separating western city from Bandar.
 * - Old Brahmaputra River (x = 768..818, z >= -360): bounding Langalband, Sabdi & Sonargaon.
 * - Meghna River (x = 1180..1580): eastern border with Mayadip Island & Bishnandi Ghat.
 * - 3 Major Shitalakshya Bridges:
 *     1. Kanchan Bridge (300ft Highway) at z = -938
 *     2. Kanchpur Bridge (Dhaka–Chattogram Highway N1) at z = -560
 *     3. 3rd Shitalakshya Bridge (Nasim Osman Bridge) at z = 690
 */

export const MEGA_WORLD_BOUNDS = {
  minX: -520,
  maxX: 1600,
  minZ: -1260,
  maxZ: 1100,
} as const;

// Rivers (North -> South channels)
export const SHITALAKSHYA_MIN_X = 390;
export const SHITALAKSHYA_MAX_X = 510;
export const SHITALAKSHYA_CENTER_X = 450; // 120 m wide primary river

export const BRAHMAPUTRA_MIN_X = 768;
export const BRAHMAPUTRA_MAX_X = 818;
export const BRAHMAPUTRA_CENTER_X = 793; // 50 m wide Old Brahmaputra around Langalband
export const BRAHMAPUTRA_START_Z = -360; // Branches south of Madanpur / N1

export const MEGHNA_MIN_X = 1180;
export const MEGHNA_MAX_X = 1580; // 400 m wide eastern border river

// Buriganga western cove near Pagla for Mary Anderson Floating Restaurant
export const BURIGANGA_COVE = {
  minX: -520,
  maxX: -410,
  minZ: -465,
  maxZ: -325,
} as const;

export const MAYADIP_ISLAND = {
  x: 1237,
  z: 722,
  radius: 34,
} as const;

// Major Bridge Z-coordinates across Shitalakshya (x = 370..530)
export const BRIDGE_KANCHAN_Z = -938; // 300ft Highway (Purbachal – Bhulta – Araihazar)
export const BRIDGE_KANCHPUR_Z = -560; // Dhaka–Chattogram National Highway (N1)
export const BRIDGE_THIRD_SHITALAKSHYA_Z = 690; // 3rd Shitalakshya (Nasim Osman) Bridge

// Major Authentic Road Corridors
export const HWY_MAIN_EW_Z = 0; // Chashara E-W / Khanpur Connector / Langalband Rd
export const HWY_MAIN_NS_X = 0; // Bangabandhu Rd (S) / Dhaka–Narayanganj Link Rd (N) / Rupganj Expy
export const HWY_N1_KANCHPUR_Z = BRIDGE_KANCHPUR_Z; // -560: 6-lane Dhaka–Chattogram Hwy (N1)
export const HWY_LINK_ROAD_Z = -272; // Link Road Admin Complex (DC Office / Judge Court / SP Office)
export const HWY_JALKURI_Z = -454; // Jalkuri BGB Camp on Link Road
export const HWY_JOLSHIRI_Z = -770; // Jolshiri Luxury Duplex on Rupganj Expressway
export const HWY_NORTH_EW_Z = BRIDGE_KANCHAN_Z; // -938: 4-lane 300ft / Kanchan–Araihazar Hwy
export const HWY_OLD_DHAKA_X = -284; // Old Dhaka–Narayanganj Road (Panchabati -> Fatullah -> Pagla)
export const HWY_NAWAB_SALIMULLAH_X = 290; // Nawab Salimullah & Shaesta Khan Rd (Hajiganj -> Adamjee EPZ)
export const HWY_NITAIGANJ_Z = 352; // Nitaiganj Wholesale Market
export const HWY_FATULLAH_Z = -20; // Fatullah Stadium (W) & Fatullah Model Thana (E) on Old Rd
export const HWY_BSCIC_Z = 220; // Panchabati BSCIC & Fatullah Garments
export const HWY_ADAMJEE_Z = -412; // Adamjee EPZ, RAB-11 HQ & Siddhirganj Thana (N. Salimullah Rd)
export const HWY_BANDAR_NS_X = 534; // 4-lane Bandar Riverbank Road (Kanchpur -> Bandar -> 3rd Bridge)
export const HWY_SONARGAON_NS_X = 1100; // 4-lane Sonargaon–Araihazar Heritage Highway
export const HWY_BHULTA_ZINDA_X = -284; // Zinda Park connector north from Bhulta Gausia

/**
 * Deterministic rigid zone-hub offset `(dx, dz)` from legacy compact coordinates
 * into the authentic Google Maps Narayanganj 5.0 km² layout.
 * Every building, collider, sign, checkpoint, ferry jetty, property & mission inside
 * a hub gets the exact same `(dx, dz)` so local 1:1 street proportions stay pristine.
 */
export function getZoneShift(x: number, z: number): [number, number] {
  // 1. East of Old Brahmaputra — Sonargaon, Araihazar & Meghna River (legacy x >= 184)
  if (x >= 184) {
    if (z < -72) return [895, -760]; // Araihazar (Satgram, Village, Bishnandi Ferry Ghat)
    if (z <= 24) return [895, 0]; // Sonargaon North (Panam Nagar -> ~1133, -24)
    if (z <= 86) return [895, 210]; // Sonargaon Folk Art Museum (-> ~1119, 264)
    if (z <= 140) return [895, 410]; // Banglar Taj Mahal & Pyramid (-> ~1143, 518)
    return [895, 560]; // Baidyer Bazar Jetty & Mayadip Island (-> 1237, 722)
  }

  // 2. East Bank — Bandar & Kanchan Bridge East Approach (124 <= x < 184)
  if (x >= 124) {
    if (z < -72) return [382, -760]; // Kanchan Bridge East Approach
    if (z <= 96) return [382, 0]; // Bandar Ferry Ghat (-> 530, 68)
    if (z <= 162) return [382, 260]; // Sonakanda Fort (-> 546, 386)
    return [460, 412]; // Sabdi Flower Village (-> 622, 610, near Old Brahmaputra & 3rd Bridge!)
  }

  // 3. Shitalakshya River channel (80 <= x < 124)
  if (x >= 80) {
    if (z < -72) return [347, -760]; // Kanchan Bridge span (103 -> 450, -938)
    return [347, BRIDGE_KANCHPUR_Z]; // Kanchpur Bridge span (103 -> 450, -560)
  }

  // 4. West Bank — North of Chashara Core (z <= -62)
  if (z < -230) return [-240, -880]; // Zinda Park eco-forest (-> -284, -1150)
  if (z < -164) {
    return x < -12 ? [-240, -760] : [140, -760]; // Bhulta Gausia / Jolshiri (W) vs Murapara (E)
  }
  if (z < -136) return [0, -620]; // Jolshiri Luxury Duplex (-> 38.5, -770)
  if (z < -102) return [0, -340]; // Jalkuri BGB Camp on Link Rd (-> 42, -454)
  if (z <= -62) return [-40, -180]; // Link Road Admin Zone: DC (-80), Court (-122), SP (-156) at z = -272!

  // 5. West Bank — Legacy South clusters mapped to REAL Google Maps Narayanganj locations!
  if (z > 74) {
    if (z <= 112) return [0, 250]; // Jollarpar Lake Park (-62, 334) & Nitaiganj Bazar (48, 352) on Bangabandhu Rd!
    if (z <= 156) return [-275, -148]; // Fatullah Stadium (-331, -20), Thana (-241, -22) & Garage (-247.5, 6) on Old Dhaka Rd!
    if (z <= 179 && x < 0) return [-180, 60]; // Panchabati BSCIC (-268, 220) & Fatullah Garments (-234, 229.5) on Old Rd!
    return [288, -600]; // Adamjee EPZ (330, -412), RAB-11 HQ (252, -414) & Siddhirganj Thana (260, -386) on Nawab Salimullah Rd!
  }

  // 6. West Bank — Sadar Riverfront split:
  //    - 5 No. Ghat Port (68, 42), Shitalakshya Cargo (64, 28) & Sadar Ferry Ghat (74, 68) -> (380, 42..68)
  //    - Hajiganj Fort (46..54, 44..62) -> north along Nawab Salimullah Rd (340, -126)!
  if (x >= 60 && z >= 14) {
    return [312, 0];
  }
  if ((x >= 45 && z >= 40) || (x >= 40 && z >= 48)) {
    return [290, -182];
  }

  // 7. Downtown Chashara Core (1:1 tight, walkable authentic neighborhood!)
  return [0, 0];
}

export function shiftCoord(x: number, z: number): { x: number; z: number } {
  const [dx, dz] = getZoneShift(x, z);
  return { x: x + dx, z: z + dz };
}

export function getMegaUpazilaAt(x: number, z: number): UpazilaId {
  if (x < SHITALAKSHYA_CENTER_X) {
    return z < -610 ? 'rupganj' : 'sadar';
  }
  if (z < -610) {
    return 'araihazar';
  }
  if (x < BRAHMAPUTRA_CENTER_X) {
    return 'bandar';
  }
  return 'sonargaon';
}

/** Shared descriptor for Google Maps-style color-coded road rendering */
export interface MapRoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  tier: 'national6' | 'regional4' | 'street' | 'rural';
  label?: string;
  bn?: string;
}

export const MEGA_MAP_ROADS: MapRoadSegment[] = [
  // --- 6-LANE NATIONAL HIGHWAYS (Google Maps thick amber-orange/yellow) ---
  {
    x1: 0,
    z1: 0,
    x2: 0,
    z2: HWY_N1_KANCHPUR_Z,
    tier: 'national6',
    label: 'Dhaka–Narayanganj Link Rd',
    bn: 'ঢাকা-নারায়ণগঞ্জ লিংক রোড',
  },
  {
    x1: 0,
    z1: HWY_N1_KANCHPUR_Z,
    x2: 0,
    z2: -990,
    tier: 'national6',
    label: 'Rupganj Expressway',
    bn: 'রূপগঞ্জ এক্সপ্রেসওয়ে',
  },
  {
    x1: -440,
    z1: HWY_N1_KANCHPUR_Z,
    x2: 1176,
    z2: HWY_N1_KANCHPUR_Z,
    tier: 'national6',
    label: 'Dhaka–Chattogram Hwy (N1)',
    bn: 'ঢাকা-চট্টগ্রাম মহাসড়ক',
  },

  // --- 4-LANE REGIONAL HIGHWAYS & ARTERIALS (Google Maps crisp white/cream) ---
  {
    x1: 0,
    z1: 0,
    x2: 0,
    z2: 710,
    tier: 'regional4',
    label: 'Bangabandhu Road',
    bn: 'বঙ্গবন্ধু সড়ক',
  },
  {
    x1: HWY_OLD_DHAKA_X,
    z1: 245,
    x2: HWY_OLD_DHAKA_X,
    z2: HWY_N1_KANCHPUR_Z,
    tier: 'regional4',
    label: 'Old Dhaka–Narayanganj Rd',
    bn: 'পুরাতন ঢাকা-নারায়ণগঞ্জ সড়ক',
  },
  {
    x1: -284,
    z1: 0,
    x2: 0,
    z2: 0,
    tier: 'regional4',
  }, // Chashara <-> Fatullah Old Rd link
  {
    x1: HWY_NAWAB_SALIMULLAH_X,
    z1: 68,
    x2: HWY_NAWAB_SALIMULLAH_X,
    z2: HWY_N1_KANCHPUR_Z,
    tier: 'regional4',
    label: 'Nawab Salimullah Rd',
    bn: 'নবাব সলিমুল্লাহ রোড',
  },
  {
    x1: 0,
    z1: 0,
    x2: HWY_NAWAB_SALIMULLAH_X,
    z2: 0,
    tier: 'regional4',
    label: 'Shaesta Khan Rd',
    bn: 'শায়েস্তা খান রোড',
  },
  {
    x1: -390,
    z1: HWY_NORTH_EW_Z,
    x2: 1176,
    z2: HWY_NORTH_EW_Z,
    tier: 'regional4',
    label: '300ft / Kanchan Hwy',
    bn: '৩০০ ফিট কাঞ্চন হাইওয়ে',
  },
  {
    x1: HWY_BANDAR_NS_X,
    z1: HWY_N1_KANCHPUR_Z,
    x2: HWY_BANDAR_NS_X,
    z2: 740,
    tier: 'regional4',
    label: 'Bandar River Rd',
    bn: 'বন্দর সড়ক',
  },
  {
    x1: HWY_SONARGAON_NS_X,
    z1: -990,
    x2: HWY_SONARGAON_NS_X,
    z2: 735,
    tier: 'regional4',
    label: 'Sonargaon–Araihazar Hwy',
    bn: 'সোনারগাঁও মহাসড়ক',
  },
  {
    x1: 0,
    z1: BRIDGE_THIRD_SHITALAKSHYA_Z,
    x2: 760,
    z2: BRIDGE_THIRD_SHITALAKSHYA_Z,
    tier: 'regional4',
    label: '3rd Shitalakshya Bridge Rd',
    bn: '৩য় শীতলক্ষ্যা সেতু সড়ক',
  },
  {
    x1: 534,
    z1: 0,
    x2: HWY_SONARGAON_NS_X,
    z2: 0,
    tier: 'regional4',
    label: 'Langalband–Panam Rd',
    bn: 'লাঙ্গলবন্দ-পানাম সড়ক',
  },

  // --- CITY STREETS, LOCAL CORRIDORS & HUB SPURS (clean slate grey) ---
  { x1: -102, z1: 42, x2: 382, z2: 42, tier: 'street' }, // Station -> 1 No. Gate -> 5 No. Ghat Port Rd
  { x1: 0, z1: 68, x2: 386, z2: 68, tier: 'street' }, // River Port & Sadar Ferry Ghat Rd
  { x1: -50, z1: 59, x2: 0, z2: 59, tier: 'street', label: 'A.C. Dhar Rd' }, // Swarnapatti & Kalir Bazar
  { x1: 0, z1: 86, x2: 76, z2: 86, tier: 'street', label: 'Tanbazar Rd' }, // Tanbazar Yarn Market
  { x1: 42, z1: 0, x2: 42, z2: 68, tier: 'street' }, // 1 No. Rail Gate N-S connector
  { x1: -74, z1: -30, x2: -74, z2: 42, tier: 'street' }, // Tolaram College lane
  { x1: 0, z1: 352, x2: 365, z2: 352, tier: 'street' }, // Nitaiganj -> River Port loop
  { x1: 365, z1: 42, x2: 365, z2: 352, tier: 'street' }, // Shitalakshya West Ghatfront Rd
  { x1: -284, z1: HWY_BSCIC_Z, x2: 0, z2: HWY_BSCIC_Z, tier: 'street' }, // Panchabati BSCIC -> Bangabandhu Rd
  { x1: -410, z1: -395, x2: HWY_OLD_DHAKA_X, z2: -395, tier: 'street' }, // Pagla -> Mary Anderson Boat Rd
  { x1: -200, z1: HWY_LINK_ROAD_Z, x2: 0, z2: HWY_LINK_ROAD_Z, tier: 'street' }, // Link Rd Admin Complex (DC/Court/SP)
  { x1: -70, z1: -210, x2: 0, z2: -210, tier: 'street' }, // Zila Parishad spur
  { x1: 0, z1: -152, x2: 72, z2: -152, tier: 'street' }, // Osmani Stadium spur
  { x1: 0, z1: HWY_JALKURI_Z, x2: 56, z2: HWY_JALKURI_Z, tier: 'street' }, // Jalkuri BGB spur
  { x1: 0, z1: HWY_JOLSHIRI_Z, x2: 56, z2: HWY_JOLSHIRI_Z, tier: 'street' }, // Jolshiri Duplex spur
  { x1: HWY_BHULTA_ZINDA_X, z1: -1160, x2: HWY_BHULTA_ZINDA_X, z2: HWY_NORTH_EW_Z, tier: 'street' }, // Zinda Park road
  { x1: 230, z1: -135, x2: 355, z2: -135, tier: 'street' }, // Bibi Mariam Tomb <-> Hajiganj Fort
  { x1: 235, z1: HWY_ADAMJEE_Z, x2: 350, z2: HWY_ADAMJEE_Z, tier: 'street' }, // RAB-11 <-> Adamjee EPZ
  { x1: -350, z1: HWY_FATULLAH_Z, x2: -220, z2: HWY_FATULLAH_Z, tier: 'street' }, // Fatullah Stadium <-> Thana
  { x1: -78, z1: 334, x2: 0, z2: 334, tier: 'street' }, // Jollarpar Lake Park spur
  { x1: 514, z1: 68, x2: 580, z2: 68, tier: 'street' }, // Bandar Ferry Ghat approach
  { x1: 534, z1: -55, x2: 590, z2: -55, tier: 'street' }, // Kadam Rasul Dargah spur
  { x1: 534, z1: 175, x2: 588, z2: 175, tier: 'street' }, // Bandar Thana spur
  { x1: 534, z1: 386, x2: 575, z2: 386, tier: 'street' }, // Sonakanda Fort spur
  { x1: 534, z1: 610, x2: 655, z2: 610, tier: 'street' }, // Sabdi Flower Village spur
  { x1: HWY_SONARGAON_NS_X, z1: 264, x2: 1152, z2: 264, tier: 'street' }, // Folk Art Museum
  { x1: HWY_SONARGAON_NS_X, z1: 518, x2: 1158, z2: 518, tier: 'street' }, // Banglar Taj Mahal
  { x1: HWY_SONARGAON_NS_X, z1: 722, x2: 1178, z2: 722, tier: 'street' }, // Mayadip Speedboat Jetty

  // --- RURAL VILLAGE LINKS (dashed stone grey) ---
  { x1: 760, z1: BRIDGE_THIRD_SHITALAKSHYA_Z, x2: HWY_SONARGAON_NS_X, z2: BRIDGE_THIRD_SHITALAKSHYA_Z, tier: 'rural' }, // Sabdi -> Baidyer Bazar over Old Brahmaputra
  { x1: 1119, z1: -938, x2: 1119, z2: -862, tier: 'rural' }, // Araihazar village lane
  { x1: 622, z1: 610, x2: 622, z2: BRIDGE_THIRD_SHITALAKSHYA_Z, tier: 'rural' }, // Sabdi river loop
];

export interface TollPlazaDef {
  id: string;
  x: number;
  z: number;
  axis: 'EW' | 'NS';
  lanes: 4 | 6;
  bn: string;
  en: string;
}

export const TOLL_PLAZAS: TollPlazaDef[] = [
  {
    id: 'toll_kanchpur',
    x: 325,
    z: BRIDGE_KANCHPUR_Z,
    axis: 'EW',
    lanes: 6,
    bn: 'কাঁচপুর সেতু টোল প্লাজা',
    en: 'KANCHPUR BRIDGE TOLL',
  },
  {
    id: 'toll_kanchan',
    x: 325,
    z: BRIDGE_KANCHAN_Z,
    axis: 'EW',
    lanes: 4,
    bn: 'কাঞ্চন সেতু টোল প্লাজা',
    en: 'KANCHAN BRIDGE TOLL',
  },
  {
    id: 'toll_third_bridge',
    x: 325,
    z: BRIDGE_THIRD_SHITALAKSHYA_Z,
    axis: 'EW',
    lanes: 4,
    bn: '৩য় শীতলক্ষ্যা সেতু টোল',
    en: '3RD SHITALAKSHYA TOLL',
  },
];

export interface RoadsideMarketDef {
  id: string;
  x: number;
  z: number;
  rotY: number;
  bn: string;
  en: string;
  upazila: UpazilaId;
}

export const ROADSIDE_MARKETS: RoadsideMarketDef[] = [
  {
    id: 'mkt_shimrail',
    x: 168,
    z: BRIDGE_KANCHPUR_Z - 26,
    rotY: 0,
    bn: 'শিমরাইল চিটাগাং রোড বাজার',
    en: 'SHIMRAIL CHITTAGONG RD',
    upazila: 'sadar',
  },
  {
    id: 'mkt_madanpur',
    x: 755,
    z: BRIDGE_KANCHPUR_Z - 26,
    rotY: 0,
    bn: 'মদনপুর হাইওয়ে বাজার',
    en: 'MADANPUR BAZAR',
    upazila: 'bandar',
  },
  {
    id: 'mkt_postoffice',
    x: -260,
    z: 96,
    rotY: -Math.PI / 2,
    bn: 'পোস্ট অফিস মোড় বাজার',
    en: 'POST OFFICE BAZAR',
    upazila: 'sadar',
  },
  {
    id: 'mkt_pagla',
    x: -256,
    z: -365,
    rotY: -Math.PI / 2,
    bn: 'পাগলা বাজার',
    en: 'PAGLA BAZAR',
    upazila: 'sadar',
  },
  {
    id: 'mkt_dhamgar',
    x: 805,
    z: HWY_NORTH_EW_Z + 22,
    rotY: Math.PI,
    bn: 'ধামগড় গ্রামীণ হাট',
    en: 'DHAMGAR RURAL HAAT',
    upazila: 'araihazar',
  },
];
