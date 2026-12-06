import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  List,
  MapPin,
  Maximize2,
  Minus,
  Navigation,
  Plus,
  Route,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MISSION_CATALOG } from '../game/missions';
import {
  UPAZILA_LIST,
  type GpsWaypoint,
  type LandmarkDef,
  type MissionDef,
  type MissionId,
  type UpazilaId,
} from '../game/types';
import { DISTRICT_LANDMARKS } from '../game/world';
import {
  BRAHMAPUTRA_CENTER_X,
  BRAHMAPUTRA_MAX_X,
  BRAHMAPUTRA_MIN_X,
  BRAHMAPUTRA_START_Z,
  BRIDGE_KANCHAN_Z,
  BRIDGE_KANCHPUR_Z,
  BRIDGE_THIRD_SHITALAKSHYA_Z,
  BURIGANGA_COVE,
  HWY_BANDAR_NS_X,
  HWY_NAWAB_SALIMULLAH_X,
  HWY_NORTH_EW_Z,
  HWY_OLD_DHAKA_X,
  MAYADIP_ISLAND,
  MEGA_MAP_ROADS,
  MEGA_WORLD_BOUNDS,
  MEGHNA_MAX_X,
  MEGHNA_MIN_X,
  ROADSIDE_MARKETS,
  SHITALAKSHYA_MAX_X,
  SHITALAKSHYA_MIN_X,
  TOLL_PLAZAS,
} from '../game/worldScale';

interface GpsMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTeleport: (landmarkId: string) => void;
  onSetWaypoint: (wp: GpsWaypoint | null) => void;
  onLaunchMission?: (id: MissionId) => void;
  gpsWaypoint: GpsWaypoint | null;
  ownedProperties: string[];
  playerX: number;
  playerZ: number;
  playerYaw: number;
  currentUpazila: UpazilaId;
  collectedIds: string[];
  completedMissions: MissionId[];
}

const UPAZILA_COLORS: Record<UpazilaId, string> = UPAZILA_LIST.reduce(
  (acc, u) => {
    acc[u.id] = u.color;
    return acc;
  },
  {} as Record<UpazilaId, string>
);

const SHORT_LABELS: Record<UpazilaId, string> = {
  sadar: 'Sadar',
  bandar: 'Bandar',
  sonargaon: 'Sonargaon',
  rupganj: 'Rupganj',
  araihazar: 'Araihazar',
};

// Full-district default world bounds with comfortable padding so all 5 Upazilas fit cleanly at zoom 1.0
const BASE_MIN_X = MEGA_WORLD_BOUNDS.minX - 60; // -580
const BASE_MAX_X = MEGA_WORLD_BOUNDS.maxX + 40; // 1640
const BASE_MIN_Z = MEGA_WORLD_BOUNDS.minZ - 50; // -1310
const BASE_MAX_Z = MEGA_WORLD_BOUNDS.maxZ + 50; // 1150
const BASE_W = BASE_MAX_X - BASE_MIN_X; // 2220
const BASE_H = BASE_MAX_Z - BASE_MIN_Z; // 2460
const DEFAULT_CX = (BASE_MIN_X + BASE_MAX_X) * 0.5; // 530
const DEFAULT_CZ = (BASE_MIN_Z + BASE_MAX_Z) * 0.5; // -80
const MIN_ZOOM = 1.0;
const MAX_ZOOM = 10.5;

// Google Maps-style POI Filter Categories
type PoiCategory = 'all' | 'landmarks' | 'govt' | 'markets' | 'transport' | 'hospitals';

const CATEGORY_TABS: Array<{ id: PoiCategory; label: string; dot: string }> = [
  { id: 'all', label: 'All', dot: '#facc15' },
  { id: 'landmarks', label: 'Landmarks', dot: '#10b981' },
  { id: 'govt', label: 'Govt/Security', dot: '#3b82f6' },
  { id: 'markets', label: 'Markets', dot: '#f97316' },
  { id: 'transport', label: 'Transport', dot: '#2563eb' },
  { id: 'hospitals', label: 'Hospitals', dot: '#ef4444' },
];

function getLandmarkCategory(lm: LandmarkDef): Exclude<PoiCategory, 'all'> {
  switch (lm.kind) {
    case 'hospital':
      return 'hospitals';
    case 'security':
    case 'civic':
      return 'govt';
    case 'market':
    case 'jewelry':
    case 'shop':
    case 'garage':
    case 'mall':
    case 'showroom':
      return 'markets';
    case 'transport':
    case 'port':
    case 'rail':
      return 'transport';
    case 'hotel':
    case 'education':
    case 'chaa':
    case 'property':
    case 'spot':
    default:
      return 'landmarks';
  }
}

// Priority tiers for zoom-aware, non-overlapping bilingual labels (covers all 50+ POIs)
const LANDMARK_PRIORITY: Record<string, number> = {
  shaheed_minar: 100,
  chashara_mor: 92,
  almas_point_mall: 94,
  shimanto_tower_mall: 93,
  luxury_car_showroom: 92,
  chashara_bike_showroom: 90,
  chashara_grand_hotel: 89,
  hotel_sonargaon_palace: 88,
  shitalakshya_rooftop_hotel: 85,
  bijoy_stambha: 79,
  panam_nagar: 99,
  fatullah_stadium: 96,
  fatullah_thana: 91,
  adamjee_epz: 96,
  rab11_camp: 93,
  judge_court: 95,
  dc_office: 93,
  zila_parishad: 88,
  nagar_bhaban: 94,
  victoria_hospital: 89,
  mondolpara_fire_service: 84,
  sadar_model_thana: 87,
  narayanganj_high_school: 82,
  morgan_girls_school: 80,
  osmani_stadium: 90,
  signboard_interchange: 97,
  kanchpur_stand: 94,
  shitalakshya_bridge: 96, // Kanchpur Bridge (N1)
  kanchan_bridge_lm: 94,
  third_shitalakshya_bridge_lm: 95,
  central_bus_terminal: 91,
  jalkuri_bgb: 94,
  bandar_ghat: 96,
  bandar_thana: 88,
  kadam_rasul_dargah: 92,
  bibi_mariam_tomb: 89,
  mary_anderson: 96,
  langalband_ghat: 94,
  tanbazar_market: 83,
  sonakanda_fort: 95,
  sabdi_flowers: 94,
  folk_art_museum: 93,
  banglar_taj_mahal: 96,
  mayadip_island: 97,
  murapara_bari: 95,
  zinda_park: 97,
  bhulta_gausia: 96,
  bishnandi_ghat: 97,
  satgram_bari: 93,
  five_no_ghat: 92,
  hajiganj_fort: 92,
  khanpur_hospital: 89,
  swarnapatti_bazar: 90,
  kalir_bazar: 85,
  tolaram_college: 88,
  mohila_college: 78,
  rail_gate_2: 83,
  rail_gate_1: 81,
  chashara_station: 84,
  tong_main: 77,
  russell_park: 76,
  nitaiganj_bazar: 89,
  panchabati_bscic: 90,
  sp_office: 82,
  siddhirganj_thana: 82,
  jollarpar_park: 83,
};

// Short, ultra-crisp map labels so Bengali & English fit cleanly without clutter
const MAP_SHORT_NAME: Record<string, { en: string; bn: string }> = {
  shaheed_minar: { en: 'Chashara Shaheed Minar', bn: 'চাষাঢ়া শহীদ মিনার' },
  chashara_mor: { en: 'Chashara Roundabout', bn: 'চাষাঢ়া মোড়' },
  bijoy_stambha: { en: 'Bijoy Stambha', bn: 'বিজয় স্তম্ভ' },
  tolaram_college: { en: 'Tolaram College', bn: 'তোলারাম কলেজ' },
  mohila_college: { en: 'Mohila College', bn: 'মহিলা কলেজ' },
  narayanganj_high_school: { en: 'N.ganj High School', bn: 'নারায়ণগঞ্জ হাই স্কুল' },
  morgan_girls_school: { en: 'Morgan Girls School', bn: 'মর্গ্যান গার্লস স্কুল' },
  osmani_stadium: { en: 'Osmani Stadium', bn: 'ওসমানী স্টেডিয়াম' },
  chashara_station: { en: 'Chashara Station', bn: 'চাষাঢ়া রেলস্টেশন' },
  rail_gate_2: { en: '2 No. Rail Gate', bn: '২ নং রেল গেট' },
  rail_gate_1: { en: '1 No. Rail Gate', bn: '১ নং রেল গেট' },
  central_bus_terminal: { en: 'Central Bus Terminal', bn: 'কেন্দ্রীয় বাস টার্মিনাল' },
  signboard_interchange: { en: 'Signboard', bn: 'সাইনবোর্ড মোড়' },
  kanchpur_stand: { en: 'Kanchpur Stand', bn: 'কাঁচপুর স্ট্যান্ড' },
  swarnapatti_bazar: { en: 'Swarnapatti', bn: 'স্বর্ণপট্টি' },
  kalir_bazar: { en: 'Kalir Bazar', bn: 'কালীর বাজার' },
  tanbazar_market: { en: 'Tanbazar', bn: 'টানবাজার' },
  khanpur_hospital: { en: 'Khanpur 300-Bed Hosp.', bn: 'খানপুর হাসপাতাল' },
  victoria_hospital: { en: 'Victoria Hospital', bn: 'ভিক্টোরিয়া হাসপাতাল' },
  mondolpara_fire_service: { en: 'Mondolpara Fire Svc', bn: 'ফায়ার সার্ভিস' },
  nagar_bhaban: { en: 'Nagar Bhaban (NCC)', bn: 'নগর ভবন' },
  sadar_model_thana: { en: 'Sadar Thana', bn: 'সদর থানা' },
  zila_parishad: { en: 'Zila Parishad', bn: 'জেলা পরিষদ' },
  tong_main: { en: 'Mamar Tong', bn: 'মামার টং' },
  russell_park: { en: 'Sheikh Russell Park', bn: 'শেখ রাসেল পার্ক' },
  jollarpar_park: { en: 'Jollarpar Lake Park', bn: 'জল্লারপাড় লেক' },
  dc_office: { en: 'DC Office', bn: 'ডিসি অফিস' },
  judge_court: { en: 'Judge Court', bn: 'জজ কোর্ট' },
  sp_office: { en: 'SP Office', bn: 'এসপি অফিস' },
  fatullah_thana: { en: 'Fatullah Thana', bn: 'ফতুল্লা থানা' },
  fatullah_stadium: { en: 'Fatullah Stadium', bn: 'ফতুল্লা স্টেডিয়াম' },
  jalkuri_bgb: { en: 'Jalkuri BGB Camp', bn: 'জালকুড়ি বিজিবি' },
  rab11_camp: { en: 'RAB-11 HQ', bn: 'র‍্যাব-১১ ক্যাম্প' },
  adamjee_epz: { en: 'Adamjee EPZ', bn: 'আদমজী ইপিজেড' },
  siddhirganj_thana: { en: 'Siddhirganj Thana', bn: 'সিদ্ধিরগঞ্জ থানা' },
  panchabati_bscic: { en: 'Panchabati BSCIC', bn: 'পঞ্চবটি বিসিক' },
  nitaiganj_bazar: { en: 'Nitaiganj', bn: 'নিতাইগঞ্জ' },
  five_no_ghat: { en: '5 No. Ghat Port', bn: '৫ নং ঘাট' },
  hajiganj_fort: { en: 'Hajiganj Fort', bn: 'হাজীগঞ্জ দুর্গ' },
  bibi_mariam_tomb: { en: "Bibi Mariam's Tomb", bn: 'বিবি মরিয়ম মাজার' },
  mary_anderson: { en: 'Mary Anderson', bn: 'মেরি অ্যান্ডারসন' },
  bandar_ghat: { en: 'Bandar Ferry Ghat', bn: 'বন্দর ফেরি ঘাট' },
  bandar_thana: { en: 'Bandar Thana', bn: 'বন্দর থানা' },
  kadam_rasul_dargah: { en: 'Kadam Rasul Dargah', bn: 'কদম রসুল দরগাহ' },
  sonakanda_fort: { en: 'Sonakanda Fort', bn: 'সোনাকান্দা দুর্গ' },
  sabdi_flowers: { en: 'Sabdi Flower Village', bn: 'সাবদী ফুল গ্রাম' },
  langalband_ghat: { en: 'Langalband Ghat', bn: 'লাঙ্গলবন্দ ঘাট' },
  panam_nagar: { en: 'Panam Nagar', bn: 'পানাম নগর' },
  folk_art_museum: { en: 'Sonargaon Museum', bn: 'কারুশিল্প জাদুঘর' },
  banglar_taj_mahal: { en: 'Banglar Taj Mahal', bn: 'বাংলার তাজমহল' },
  mayadip_island: { en: 'Mayadip Island', bn: 'মায়াদ্বীপ' },
  murapara_bari: { en: 'Murapara Zamindar', bn: 'মুড়াপাড়া জমিদার বাড়ি' },
  zinda_park: { en: 'Zinda Park', bn: 'জিন্দা পার্ক' },
  bhulta_gausia: { en: 'Bhulta Gausia', bn: 'ভুলতা গাউছিয়া' },
  bishnandi_ghat: { en: 'Bishnandi Ferry Ghat', bn: 'বিশনন্দী ফেরি ঘাট' },
  satgram_bari: { en: 'Satgram Zamindar', bn: 'সাতগ্রাম জমিদার বাড়ি' },
  shitalakshya_bridge: { en: 'Kanchpur Bridge', bn: 'কাঁচপুর সেতু' },
  kanchan_bridge_lm: { en: 'Kanchan Bridge', bn: 'কাঞ্চন সেতু' },
  third_shitalakshya_bridge_lm: { en: '3rd Shitalakshya Br.', bn: '৩য় শীতলক্ষ্যা সেতু' },
};

function formatDist(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(2)} km`;
  return `${Math.round(meters)} m`;
}

function formatDriveTime(meters: number, speedMps: number): string {
  const sec = Math.max(2, Math.round(meters / speedMps));
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function getMarkerColor(lm: LandmarkDef, owned: boolean): string {
  switch (lm.kind) {
    case 'hospital':
      return '#dc2626'; // Red Cross
    case 'security':
      return '#3b82f6'; // Shield Blue
    case 'civic':
      return '#0d9488'; // Govt Teal Shield
    case 'transport':
    case 'port':
    case 'rail':
      return '#2563eb'; // Google Maps Transit Blue
    case 'education':
      return '#8b5cf6'; // Academic Purple
    case 'market':
      return '#f97316'; // Market Orange
    case 'jewelry':
      return '#f59e0b'; // Swarnapatti Amber-Gold
    case 'garage':
      return '#fb923c';
    case 'shop':
      return '#ea580c';
    case 'property':
      return owned ? '#38bdf8' : '#22c55e';
    case 'chaa':
      return '#fbbf24';
    default:
      return '#10b981'; // Heritage / Parks Emerald
  }
}

type SelectedTarget =
  | { kind: 'landmark'; lm: LandmarkDef }
  | { kind: 'mission'; m: MissionDef }
  | { kind: 'poi'; x: number; z: number; en: string; bn: string; tag: string; color: string }
  | { kind: 'custom'; x: number; z: number; label: string };

interface ViewCamera {
  cx: number;
  cz: number;
  zoom: number;
}

interface PlacedLabel {
  id: string;
  anchorX: number;
  anchorZ: number;
  textX: number;
  textY: number;
  textAnchor: 'start' | 'middle' | 'end';
  en: string;
  bn: string;
  color: string;
  showBn: boolean;
  leader: boolean;
  priority: number;
  isSelected: boolean;
}

function clampCamera(cx: number, cz: number, zoom: number): ViewCamera {
  const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
  if (z <= 1.01) {
    return { cx: DEFAULT_CX, cz: DEFAULT_CZ, zoom: 1.0 };
  }
  const halfW = (BASE_W / z) * 0.5;
  const halfH = (BASE_H / z) * 0.5;
  const minCx = BASE_MIN_X + halfW * 0.55;
  const maxCx = BASE_MAX_X - halfW * 0.55;
  const minCz = BASE_MIN_Z + halfH * 0.55;
  const maxCz = BASE_MAX_Z - halfH * 0.55;
  return {
    cx: minCx < maxCx ? Math.max(minCx, Math.min(maxCx, cx)) : DEFAULT_CX,
    cz: minCz < maxCz ? Math.max(minCz, Math.min(maxCz, cz)) : DEFAULT_CZ,
    zoom: z,
  };
}

export function GpsMapModal({
  isOpen,
  onClose,
  onTeleport,
  onSetWaypoint,
  onLaunchMission,
  gpsWaypoint,
  ownedProperties,
  playerX,
  playerZ,
  playerYaw,
  currentUpazila,
  collectedIds,
  completedMissions,
}: GpsMapModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animRef = useRef<number | null>(null);

  const [cam, setCam] = useState<ViewCamera>({ cx: DEFAULT_CX, cz: DEFAULT_CZ, zoom: 1.0 });
  const camRef = useRef<ViewCamera>(cam);
  camRef.current = cam;

  const [containerSize, setContainerSize] = useState<{ w: number; h: number }>({ w: 960, h: 640 });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 920 : true
  );
  const [legendOpen, setLegendOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<'all' | UpazilaId>('all');
  const [activeCategory, setActiveCategory] = useState<PoiCategory>('all');
  const [selected, setSelected] = useState<SelectedTarget>(() => ({
    kind: 'landmark',
    lm: DISTRICT_LANDMARKS.find((l) => l.id === 'shaheed_minar') ?? DISTRICT_LANDMARKS[0],
  }));

  // Multi-touch & mouse drag state refs (zero React re-renders during pointer bookkeeping)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragMovedRef = useRef<boolean>(false);
  const lastPanRef = useRef<{ x: number; y: number } | null>(null);
  const lastPinchRef = useRef<{ dist: number; midX: number; midY: number } | null>(null);

  // Reset to clean full-district overview whenever the map opens
  useEffect(() => {
    if (!isOpen) return;
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    setCam({ cx: DEFAULT_CX, cz: DEFAULT_CZ, zoom: 1.0 });
    setSearchQuery('');
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 920;
    setSidebarOpen(!isNarrow);
  }, [isOpen]);

  // Measure map viewport container so SVG aspect ratio fills 100% edge-to-edge without letterboxing
  useEffect(() => {
    if (!isOpen) return;
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setContainerSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, sidebarOpen]);

  // Esc key closes map
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Compute true SVG viewBox preserving aspect ratio so ENTIRE district fits at zoom = 1.0
  const viewBox = useMemo(() => {
    const aspect = containerSize.w / Math.max(1, containerSize.h);
    const baseAspect = BASE_W / BASE_H;
    let fitW = BASE_W;
    let fitH = BASE_H;
    if (aspect > baseAspect) {
      fitW = BASE_H * aspect;
    } else {
      fitH = BASE_W / aspect;
    }
    const vw = fitW / cam.zoom;
    const vh = fitH / cam.zoom;
    return {
      x: cam.cx - vw * 0.5,
      y: cam.cz - vh * 0.5,
      w: vw,
      h: vh,
      // World meters per CSS pixel
      mPerPx: vw / Math.max(1, containerSize.w),
    };
  }, [cam, containerSize]);

  const viewBoxRef = useRef(viewBox);
  viewBoxRef.current = viewBox;

  const stopFly = useCallback(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  const flyTo = useCallback((targetCx: number, targetCz: number, targetZoom: number) => {
    stopFly();
    const start = { ...camRef.current };
    const end = clampCamera(targetCx, targetCz, targetZoom);
    const t0 = performance.now();
    const duration = 360;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      setCam({
        cx: start.cx + (end.cx - start.cx) * ease,
        cz: start.cz + (end.cz - start.cz) * ease,
        zoom: start.zoom + (end.zoom - start.zoom) * ease,
      });
      if (p < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        animRef.current = null;
      }
    };
    animRef.current = requestAnimationFrame(step);
  }, [stopFly]);

  // Mouse wheel smooth zoom anchored at cursor world coordinate
  useEffect(() => {
    if (!isOpen) return;
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopFly();
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      const vb = viewBoxRef.current;
      const worldX = vb.x + nx * vb.w;
      const worldZ = vb.y + ny * vb.h;

      const cur = camRef.current;
      const factor = e.deltaY < 0 ? 1.24 : 1 / 1.24;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cur.zoom * factor));
      const scaleRatio = cur.zoom / nextZoom;
      const nextW = vb.w * scaleRatio;
      const nextH = vb.h * scaleRatio;
      const nextCx = worldX - (nx - 0.5) * nextW;
      const nextCz = worldZ - (ny - 0.5) * nextH;
      setCam(clampCamera(nextCx, nextCz, nextZoom));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isOpen, stopFly]);

  const collectedSet = useMemo(() => new Set(collectedIds), [collectedIds]);
  const ownedPropSet = useMemo(() => new Set(ownedProperties), [ownedProperties]);
  const completedMissionSet = useMemo(() => new Set(completedMissions), [completedMissions]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredLandmarks = useMemo(() => {
    return DISTRICT_LANDMARKS.filter((lm) => {
      if (activeFilter !== 'all' && lm.upazila !== activeFilter) return false;
      if (activeCategory !== 'all' && getLandmarkCategory(lm) !== activeCategory) return false;
      if (!normalizedQuery) return true;
      return (
        lm.name.toLowerCase().includes(normalizedQuery) ||
        lm.bn.includes(searchQuery.trim()) ||
        lm.subtitle.toLowerCase().includes(normalizedQuery) ||
        SHORT_LABELS[lm.upazila].toLowerCase().includes(normalizedQuery) ||
        (MAP_SHORT_NAME[lm.id]?.en.toLowerCase().includes(normalizedQuery) ?? false)
      );
    })
      .map((lm) => ({
        lm,
        dist: Math.hypot(lm.x - playerX, lm.z - playerZ),
        visited: lm.kind === 'chaa' || lm.kind === 'property' ? false : collectedSet.has(lm.id),
        ownedProp: lm.propertyId ? ownedPropSet.has(lm.propertyId) : false,
      }))
      .sort((a, b) => {
        if (normalizedQuery) return a.dist - b.dist;
        const pa = LANDMARK_PRIORITY[a.lm.id] ?? 50;
        const pb = LANDMARK_PRIORITY[b.lm.id] ?? 50;
        if (pb !== pa) return pb - pa;
        return a.dist - b.dist;
      });
  }, [activeFilter, activeCategory, normalizedQuery, searchQuery, playerX, playerZ, collectedSet, ownedPropSet]);

  const filteredMissions = useMemo(() => {
    return MISSION_CATALOG.filter((m) => {
      if (activeFilter !== 'all' && m.upazila !== activeFilter) return false;
      if (!normalizedQuery) return true;
      return (
        m.title.toLowerCase().includes(normalizedQuery) ||
        m.bn.includes(searchQuery.trim()) ||
        m.zone.toLowerCase().includes(normalizedQuery)
      );
    }).map((m) => ({
      m,
      dist: Math.hypot(m.startX - playerX, m.startZ - playerZ),
      done: completedMissionSet.has(m.id),
    }));
  }, [activeFilter, normalizedQuery, searchQuery, playerX, playerZ, completedMissionSet]);

  const filteredMarkets = useMemo(() => {
    if (!normalizedQuery) return [];
    return ROADSIDE_MARKETS.filter(
      (r) =>
        r.en.toLowerCase().includes(normalizedQuery) || r.bn.includes(searchQuery.trim())
    ).map((r) => ({ ...r, dist: Math.hypot(r.x - playerX, r.z - playerZ) }));
  }, [normalizedQuery, searchQuery, playerX, playerZ]);

  const selectedId =
    selected.kind === 'landmark'
      ? selected.lm.id
      : selected.kind === 'mission'
      ? `m_${selected.m.id}`
      : null;

  // Dynamic 2D bounding-box non-overlapping bilingual label layout engine
  const placedLabels = useMemo<PlacedLabel[]>(() => {
    const mpp = viewBox.mPerPx;
    const zoom = cam.zoom;
    const boxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

    const overlaps = (x1: number, y1: number, x2: number, y2: number): boolean => {
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1) return true;
      }
      return false;
    };

    const marginX = viewBox.w * 0.1;
    const marginY = viewBox.h * 0.1;

    // Candidate list: all landmarks sorted by priority (selected always first!)
    const candidates = DISTRICT_LANDMARKS.filter((lm) => {
      if (
        lm.x < viewBox.x - marginX ||
        lm.x > viewBox.x + viewBox.w + marginX ||
        lm.z < viewBox.y - marginY ||
        lm.z > viewBox.y + viewBox.h + marginY
      ) {
        return false;
      }
      if (activeCategory !== 'all' && getLandmarkCategory(lm) !== activeCategory && selectedId !== lm.id) {
        return false;
      }
      const p = LANDMARK_PRIORITY[lm.id] ?? 45;
      if (selectedId === lm.id) return true;
      if (activeCategory !== 'all') return true;
      if (zoom < 1.7) return p >= 86;
      if (zoom < 3.0) return p >= 74;
      return true;
    }).sort((a, b) => {
      if (a.id === selectedId) return -1;
      if (b.id === selectedId) return 1;
      return (LANDMARK_PRIORITY[b.id] ?? 45) - (LANDMARK_PRIORITY[a.id] ?? 45);
    });

    const out: PlacedLabel[] = [];
    const padPx = zoom < 1.8 ? 4 : 3;
    const showBnGlobal = zoom >= 1.0;

    // Keep player dot & icon clear of overlapping text
    boxes.push({
      x1: playerX - 11 * mpp,
      y1: playerZ - 11 * mpp,
      x2: playerX + 11 * mpp,
      y2: playerZ + 11 * mpp,
    });

    for (const lm of candidates) {
      const isSel = lm.id === selectedId;
      const prio = LANDMARK_PRIORITY[lm.id] ?? 45;
      const short = MAP_SHORT_NAME[lm.id];
      const en = short ? short.en : lm.name;
      const bn = short ? short.bn : lm.bn;
      const showBn = isSel || (showBnGlobal && (prio >= 91 || zoom >= 2.1));

      const fontPx = isSel ? 11.5 : prio >= 95 ? 10.5 : zoom >= 3.0 ? 10.2 : 9.4;
      const bnPx = isSel ? 9.5 : 8.4;
      const estW = Math.max(en.length * fontPx * 0.58, showBn ? bn.length * bnPx * 0.56 : 0) + 6;
      const estH = showBn ? fontPx + bnPx + 4 : fontPx + 2;
      const wM = (estW + padPx * 2) * mpp;
      const hM = (estH + padPx * 2) * mpp;

      const dotOffset = (isSel ? 11 : 8) * mpp;

      // Prefer side away from rivers or edges for cleaner reading
      const preferLeft = lm.x > 1060 || (lm.x > 310 && lm.x < 395);
      const offsets: Array<{
        dx: number;
        dy: number;
        anchor: 'start' | 'middle' | 'end';
        leader: boolean;
      }> = preferLeft
        ? [
            { dx: -dotOffset, dy: -2 * mpp, anchor: 'end', leader: false },
            { dx: 0, dy: -(dotOffset + hM * 0.45), anchor: 'middle', leader: false },
            { dx: 0, dy: dotOffset + fontPx * mpp * 0.7, anchor: 'middle', leader: false },
            { dx: dotOffset, dy: -2 * mpp, anchor: 'start', leader: false },
            { dx: -dotOffset * 2.1, dy: -14 * mpp, anchor: 'end', leader: true },
            { dx: -dotOffset * 2.1, dy: 18 * mpp, anchor: 'end', leader: true },
          ]
        : [
            { dx: dotOffset, dy: -2 * mpp, anchor: 'start', leader: false },
            { dx: 0, dy: -(dotOffset + hM * 0.45), anchor: 'middle', leader: false },
            { dx: 0, dy: dotOffset + fontPx * mpp * 0.7, anchor: 'middle', leader: false },
            { dx: -dotOffset, dy: -2 * mpp, anchor: 'end', leader: false },
            { dx: dotOffset * 2.1, dy: -14 * mpp, anchor: 'start', leader: true },
            { dx: -dotOffset * 2.1, dy: 18 * mpp, anchor: 'end', leader: true },
          ];

      let placed = false;
      for (const o of offsets) {
        const tx = lm.x + o.dx;
        const ty = lm.z + o.dy;
        const x1 = o.anchor === 'start' ? tx : o.anchor === 'end' ? tx - wM : tx - wM * 0.5;
        const x2 = x1 + wM;
        const y1 = ty - fontPx * mpp * 0.85;
        const y2 = y1 + hM;

        if (isSel || !overlaps(x1, y1, x2, y2)) {
          boxes.push({ x1, y1, x2, y2 });
          out.push({
            id: lm.id,
            anchorX: lm.x,
            anchorZ: lm.z,
            textX: tx,
            textY: ty,
            textAnchor: o.anchor,
            en,
            bn,
            color: getMarkerColor(lm, lm.propertyId ? ownedPropSet.has(lm.propertyId) : false),
            showBn,
            leader: o.leader,
            priority: prio,
            isSelected: isSel,
          });
          placed = true;
          break;
        }
      }
      if (!placed && isSel) {
        out.push({
          id: lm.id,
          anchorX: lm.x,
          anchorZ: lm.z,
          textX: lm.x + dotOffset,
          textY: lm.z - dotOffset,
          textAnchor: 'start',
          en,
          bn,
          color: '#facc15',
          showBn: true,
          leader: true,
          priority: 101,
          isSelected: true,
        });
      }
    }

    return out;
  }, [viewBox, cam.zoom, selectedId, activeCategory, ownedPropSet, playerX, playerZ]);

  // Dynamic map scale bar calculation (nice rounded metric length ~90px wide)
  const scaleBar = useMemo(() => {
    const targetMeters = viewBox.mPerPx * 88;
    const steps = [25, 50, 100, 200, 250, 500, 1000];
    let best = steps[0];
    for (const s of steps) {
      if (Math.abs(s - targetMeters) < Math.abs(best - targetMeters)) best = s;
    }
    return {
      meters: best,
      label: best >= 1000 ? `${best / 1000} km` : `${best} m`,
      px: Math.max(36, Math.min(130, best / Math.max(0.01, viewBox.mPerPx))),
    };
  }, [viewBox.mPerPx]);

  if (!isOpen) return null;

  // Pointer handlers (1-finger/mouse pan, 2-finger touch pinch-to-zoom, tap to drop custom pin)
  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    stopFly();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      dragMovedRef.current = false;
      lastPanRef.current = { x: e.clientX, y: e.clientY };
      lastPinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      dragMovedRef.current = true;
      const pts = Array.from(pointersRef.current.values());
      lastPinchRef.current = {
        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
        midX: (pts[0].x + pts[1].x) * 0.5,
        midY: (pts[0].y + pts[1].y) * 0.5,
      };
      lastPanRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const vb = viewBoxRef.current;

    if (pointersRef.current.size === 1 && lastPanRef.current) {
      const dxPx = e.clientX - lastPanRef.current.x;
      const dyPx = e.clientY - lastPanRef.current.y;
      if (Math.hypot(dxPx, dyPx) > 4) dragMovedRef.current = true;
      lastPanRef.current = { x: e.clientX, y: e.clientY };
      if (camRef.current.zoom > 1.01) {
        setCam(
          clampCamera(
            camRef.current.cx - dxPx * vb.mPerPx,
            camRef.current.cz - dyPx * vb.mPerPx,
            camRef.current.zoom
          )
        );
      }
    } else if (pointersRef.current.size === 2 && lastPinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.max(12, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
      const midX = (pts[0].x + pts[1].x) * 0.5;
      const midY = (pts[0].y + pts[1].y) * 0.5;

      const prev = lastPinchRef.current;
      const ratio = dist / Math.max(12, prev.dist);
      const cur = camRef.current;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cur.zoom * ratio));

      const nx = (midX - rect.left) / Math.max(1, rect.width);
      const ny = (midY - rect.top) / Math.max(1, rect.height);
      const anchorWorldX = vb.x + ((prev.midX - rect.left) / Math.max(1, rect.width)) * vb.w;
      const anchorWorldZ = vb.y + ((prev.midY - rect.top) / Math.max(1, rect.height)) * vb.h;

      const nextW = vb.w * (cur.zoom / nextZoom);
      const nextH = vb.h * (cur.zoom / nextZoom);
      const nextCx = anchorWorldX - (nx - 0.5) * nextW;
      const nextCz = anchorWorldZ - (ny - 0.5) * nextH;

      lastPinchRef.current = { dist, midX, midY };
      setCam(clampCamera(nextCx, nextCz, nextZoom));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 1) {
      const only = Array.from(pointersRef.current.values())[0];
      lastPanRef.current = { x: only.x, y: only.y };
      lastPinchRef.current = null;
    } else {
      lastPanRef.current = null;
      lastPinchRef.current = null;
    }
  };

  const handleMapBackgroundClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragMovedRef.current) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    const wx = Math.round(
      Math.max(MEGA_WORLD_BOUNDS.minX + 10, Math.min(MEGA_WORLD_BOUNDS.maxX - 10, viewBox.x + nx * viewBox.w))
    );
    const wz = Math.round(
      Math.max(MEGA_WORLD_BOUNDS.minZ + 10, Math.min(MEGA_WORLD_BOUNDS.maxZ - 10, viewBox.y + ny * viewBox.h))
    );
    const label = `GPS Pin (${wx}, ${wz})`;
    setSelected({ kind: 'custom', x: wx, z: wz, label });
    onSetWaypoint({ x: wx, z: wz, label, color: '#e879f9' });
  };

  // Selecting from Quick Location Finder: sets GPS waypoint + smoothly pans & zooms map!
  const focusLandmark = (lm: LandmarkDef, autoRoute: boolean, closeDrawerOnMobile: boolean) => {
    setSelected({ kind: 'landmark', lm });
    const isCore = Math.hypot(lm.x, lm.z) < 95;
    const targetZoom = isCore ? Math.max(camRef.current.zoom, 6.2) : Math.max(camRef.current.zoom, 3.0);
    flyTo(lm.x, lm.z, targetZoom);
    if (autoRoute) {
      onSetWaypoint({
        x: lm.x,
        z: lm.z,
        label: lm.name,
        color: getMarkerColor(lm, lm.propertyId ? ownedPropSet.has(lm.propertyId) : false),
      });
    }
    if (closeDrawerOnMobile && typeof window !== 'undefined' && window.innerWidth < 920) {
      setSidebarOpen(false);
    }
  };

  const focusMission = (m: MissionDef, autoRoute: boolean, closeDrawerOnMobile: boolean) => {
    setSelected({ kind: 'mission', m });
    flyTo(m.startX, m.startZ, Math.max(camRef.current.zoom, 3.0));
    if (autoRoute) {
      onSetWaypoint({ x: m.startX, z: m.startZ, label: m.title, color: m.accentColor });
    }
    if (closeDrawerOnMobile && typeof window !== 'undefined' && window.innerWidth < 920) {
      setSidebarOpen(false);
    }
  };

  const focusPoi = (x: number, z: number, en: string, bn: string, tag: string, color: string) => {
    setSelected({ kind: 'poi', x, z, en, bn, tag, color });
    flyTo(x, z, Math.max(camRef.current.zoom, 3.4));
    onSetWaypoint({ x, z, label: en, color });
    if (typeof window !== 'undefined' && window.innerWidth < 920) {
      setSidebarOpen(false);
    }
  };

  const mpp = viewBox.mPerPx;
  const selX =
    selected.kind === 'landmark'
      ? selected.lm.x
      : selected.kind === 'mission'
      ? selected.m.startX
      : selected.x;
  const selZ =
    selected.kind === 'landmark'
      ? selected.lm.z
      : selected.kind === 'mission'
      ? selected.m.startZ
      : selected.z;
  const selDist = Math.hypot(selX - playerX, selZ - playerZ);
  const selTitle =
    selected.kind === 'landmark'
      ? selected.lm.name
      : selected.kind === 'mission'
      ? selected.m.title
      : selected.kind === 'poi'
      ? selected.en
      : selected.label;
  const selBn =
    selected.kind === 'landmark'
      ? selected.lm.bn
      : selected.kind === 'mission'
      ? selected.m.bn
      : selected.kind === 'poi'
      ? selected.bn
      : 'কাস্টম জিপিএস পিন';
  const selColor =
    selected.kind === 'landmark'
      ? getMarkerColor(
          selected.lm,
          selected.lm.propertyId ? ownedPropSet.has(selected.lm.propertyId) : false
        )
      : selected.kind === 'mission'
      ? selected.m.accentColor
      : selected.kind === 'poi'
      ? selected.color
      : '#e879f9';

  const playerAngleDeg = (Math.atan2(Math.sin(playerYaw), -Math.cos(playerYaw)) * 180) / Math.PI;
  const currentUpazilaInfo = UPAZILA_LIST.find((u) => u.id === currentUpazila);

  // Average open-world highway speed estimates: Car ~36 m/s (~130 km/h), CNG ~18 m/s (~65 km/h)
  const carEta = formatDriveTime(selDist, 36);
  const cngEta = formatDriveTime(selDist, 18);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#090e14] text-stone-100 select-none"
      role="dialog"
      aria-label="Narayanganj District Interactive GPS Map"
    >
      {/* Top Cartographic Header Bar (Solid high-contrast, zero backdrop-blur!) */}
      <header className="flex items-center justify-between gap-3 border-b border-stone-800 bg-[#0e151f] px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-md border border-stone-700 bg-[#16202d] px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:border-amber-400/70 hover:bg-[#1d2a3b]"
            title="Toggle Quick Location Finder"
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Locations</span>
            {sidebarOpen ? (
              <ChevronLeft className="h-3.5 w-3.5 text-stone-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h2 className="truncate text-sm font-bold tracking-wide text-stone-100 sm:text-base">
                NARAYANGANJ DISTRICT GPS
              </h2>
              <span className="hidden text-xs font-medium text-amber-400/90 md:inline">
                নারায়ণগঞ্জ জেলা মানচিত্র
              </span>
            </div>
            <p className="truncate text-[11px] text-stone-400">
              Now in <span className="font-semibold text-stone-200">{currentUpazilaInfo?.name ?? 'Sadar'}</span>
              {' · '}5.0 km² Open World
              {' · '}
              {gpsWaypoint ? (
                <span className="font-medium text-fuchsia-300">
                  Route: {gpsWaypoint.label} ({formatDist(Math.hypot(gpsWaypoint.x - playerX, gpsWaypoint.z - playerZ))})
                </span>
              ) : (
                'Tap map or pick a spot for GPS route'
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {gpsWaypoint && (
            <button
              type="button"
              onClick={() => onSetWaypoint(null)}
              className="hidden items-center gap-1 rounded-md border border-fuchsia-500/40 bg-fuchsia-950/70 px-2.5 py-1.5 text-[11px] font-semibold text-fuchsia-200 hover:bg-fuchsia-900/70 sm:flex"
            >
              <X className="h-3 w-3" />
              Clear Route
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-md border border-stone-700 bg-stone-800 px-3 py-1.5 text-xs font-semibold text-stone-100 transition hover:border-stone-500 hover:bg-stone-700"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </header>

      {/* Google Maps-Style Interactive Category Filter Bar (filters both map pins & sidebar!) */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-stone-800 bg-[#0b1119] px-3 py-1.5 sm:px-4">
        <span className="mr-1 hidden shrink-0 text-[10px] font-bold tracking-wider text-stone-500 uppercase sm:inline">
          Filter:
        </span>
        {CATEGORY_TABS.map((tab) => {
          const active = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'border-amber-400 bg-amber-400 text-stone-950'
                  : 'border-stone-700/80 bg-[#141e2b] text-stone-200 hover:border-stone-500 hover:bg-[#1a2636]'
              }`}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: active ? '#0c0a09' : tab.dot }}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace: Collapsible Quick Location Finder + Full-Bleed Interactive SVG Map */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Collapsible "Quick Location Finder" Sidebar */}
        {sidebarOpen && (
          <aside className="absolute inset-y-0 left-0 z-30 flex w-[296px] max-w-[86vw] flex-col border-r border-stone-800 bg-[#0d141d] shadow-2xl lg:static lg:w-[310px] lg:shadow-none">
            <div className="border-b border-stone-800 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                  Quick Location Finder
                </span>
                <button
                  type="button"
                  onClick={() => flyTo(0, 18, 6.2)}
                  className="text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                >
                  Zoom Chashara →
                </button>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search English or বাংলা..."
                  className="w-full rounded-md border border-stone-700 bg-[#141e2b] py-1.5 pr-7 pl-8 text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-stone-400 hover:text-stone-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Clean interactive Upazila filter tabs */}
              <div className="mt-2.5 flex flex-wrap gap-1">
                {(['all', 'sadar', 'bandar', 'sonargaon', 'rupganj', 'araihazar'] as const).map(
                  (id) => {
                    const active = activeFilter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveFilter(id)}
                        className={`rounded px-2 py-1 text-[10px] font-semibold tracking-wide transition ${
                          active
                            ? 'bg-amber-400 text-stone-950'
                            : 'bg-[#16202e] text-stone-300 hover:bg-[#1e2c3e]'
                        }`}
                      >
                        {id === 'all' ? 'All (5)' : SHORT_LABELS[id]}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Scrollable Location Rows */}
            <div className="flex-1 divide-y divide-stone-800/70 overflow-y-auto">
              {/* Missions section */}
              {filteredMissions.length > 0 && (
                <div>
                  <div className="sticky top-0 z-10 border-b border-stone-800 bg-[#0b1119] px-3 py-1.5 text-[10px] font-bold tracking-wider text-amber-300/90 uppercase">
                    Story Missions · {filteredMissions.length}
                  </div>
                  {filteredMissions.map(({ m, dist, done }) => {
                    const isSel = selected.kind === 'mission' && selected.m.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => focusMission(m, true, true)}
                        className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition ${
                          isSel ? 'bg-amber-500/15' : 'hover:bg-[#15202e]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rotate-45"
                              style={{ backgroundColor: m.accentColor }}
                            />
                            <span className="truncate text-xs font-semibold text-stone-100">
                              {m.title}
                            </span>
                            {done && <Check className="h-3 w-3 shrink-0 text-emerald-400" />}
                          </div>
                          <p className="mt-0.5 truncate pl-3.5 text-[10px] text-stone-400">
                            {m.bn} · ৳{m.rewardTaka.toLocaleString()}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-[11px] font-bold text-amber-300 tabular-nums">
                            {formatDist(dist)}
                          </div>
                          <div className="text-[9px] text-stone-500 tabular-nums">
                            {formatDriveTime(dist, 36)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Landmarks section */}
              <div>
                <div className="sticky top-0 z-10 border-b border-stone-800 bg-[#0b1119] px-3 py-1.5 text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                  District Landmarks · {filteredLandmarks.length}
                </div>
                {filteredLandmarks.map(({ lm, dist, visited, ownedProp }) => {
                  const isSel = selected.kind === 'landmark' && selected.lm.id === lm.id;
                  const dotColor = getMarkerColor(lm, ownedProp);
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      onClick={() => focusLandmark(lm, true, true)}
                      className={`flex w-full items-start justify-between gap-2 px-3 py-2 text-left transition ${
                        isSel ? 'bg-amber-500/15' : 'hover:bg-[#15202e]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-stone-950"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span className="truncate text-xs font-semibold text-stone-100">
                            {lm.name}
                          </span>
                          {visited && <Check className="h-3 w-3 shrink-0 text-emerald-400" />}
                        </div>
                        <p className="mt-0.5 truncate pl-4 text-[10px] text-stone-400">
                          {lm.bn} · {SHORT_LABELS[lm.upazila]}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-[11px] font-bold text-stone-200 tabular-nums">
                          {formatDist(dist)}
                        </div>
                        <div className="text-[9px] text-stone-500 tabular-nums">
                          {formatDriveTime(dist, 36)}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredLandmarks.length === 0 && filteredMarkets.length === 0 && (
                  <div className="px-4 py-8 text-center text-xs text-stone-500">
                    No matching locations found.
                  </div>
                )}
              </div>

              {/* Matching Roadside Markets when searching */}
              {filteredMarkets.length > 0 && (
                <div>
                  <div className="sticky top-0 z-10 border-b border-stone-800 bg-[#0b1119] px-3 py-1.5 text-[10px] font-bold tracking-wider text-orange-300 uppercase">
                    Roadside Markets · {filteredMarkets.length}
                  </div>
                  {filteredMarkets.map((mkt) => (
                    <button
                      key={mkt.id}
                      type="button"
                      onClick={() =>
                        focusPoi(mkt.x, mkt.z, mkt.en, mkt.bn, 'Roadside Bazar', '#fb923c')
                      }
                      className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-[#15202e]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-stone-100">{mkt.en}</div>
                        <div className="truncate text-[10px] text-stone-400">{mkt.bn}</div>
                      </div>
                      <div className="shrink-0 text-right text-[11px] font-bold text-orange-300 tabular-nums">
                        {formatDist(mkt.dist)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Full-District Interactive SVG Map Canvas */}
        <div
          ref={containerRef}
          className="relative min-w-0 flex-1 overflow-hidden bg-[#11191d]"
          style={{ touchAction: 'none' }}
        >
          <svg
            ref={svgRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleMapBackgroundClick}
          >
            {/* Outer subtle background */}
            <rect
              x={BASE_MIN_X - 1800}
              y={BASE_MIN_Z - 1800}
              width={BASE_W + 3600}
              height={BASE_H + 3600}
              fill="#0d1418"
            />

            {/* Subtle Regional Upazila Landmass Tints (Authentic Google Maps Narayanganj Layout) */}
            {/* Rupganj (NW, z < -610) */}
            <rect x={-560} y={-1280} width={950} height={670} fill="#1b261e" />
            {/* Sadar, Chashara, Fatullah & Siddhirganj (W bank, z >= -610) */}
            <rect x={-560} y={-610} width={950} height={1730} fill="#23261f" />
            {/* Araihazar (NE, z < -610) */}
            <rect x={510} y={-1280} width={670} height={670} fill="#1c271d" />
            {/* Bandar (East bank between Shitalakshya 510 & Old Brahmaputra 768) */}
            <rect x={510} y={-610} width={283} height={1730} fill="#1f2822" />
            {/* Sonargaon (Between Old Brahmaputra 793 & Meghna 1180) */}
            <rect x={793} y={-610} width={387} height={1730} fill="#22271d" />
            {/* Far East Meghna Bank */}
            <rect x={MEGHNA_MAX_X} y={-1280} width={260} height={2400} fill="#19231b" />

            {/* Subtle Topographic Coordinate Grid (every 250m) */}
            <g stroke="#ffffff" strokeOpacity={0.04} strokeWidth={1 * mpp}>
              {[-500, -250, 0, 250, 500, 750, 1000, 1250, 1500].map((gx) => (
                <line key={`gx${gx}`} x1={gx} y1={-1280} x2={gx} y2={1120} />
              ))}
              {[-1250, -1000, -750, -500, -250, 0, 250, 500, 750, 1000].map((gz) => (
                <line key={`gz${gz}`} x1={-560} y1={gz} x2={1640} y2={gz} />
              ))}
            </g>

            {/* Lush Green Agricultural Paddy Fields, Parks & Golden Mustard Patches */}
            <g>
              {/* Zinda Park eco-forest */}
              <rect x={-370} y={-1215} width={175} height={140} rx={16} fill="#1f4d32" />
              {/* Rupganj greenery */}
              <rect x={-255} y={-865} width={210} height={210} rx={10} fill="#213d26" />
              <rect x={85} y={-860} width={200} height={195} rx={10} fill="#3f461f" />
              {/* Sadar–Link Rd fields */}
              <rect x={-228} y={-205} width={165} height={140} rx={8} fill="#264026" />
              <rect x={-232} y={-505} width={175} height={170} rx={8} fill="#223e25" />
              <rect x={58} y={-345} width={175} height={210} rx={8} fill="#2d4727" />
              {/* South Sadar fields */}
              <rect x={-260} y={380} width={210} height={220} rx={10} fill="#233d25" />
              <rect x={75} y={408} width={220} height={215} rx={10} fill="#244026" />
              {/* Bandar lush fields (strictly x = 510..768) */}
              <rect x={578} y={-300} width={155} height={215} rx={12} fill="#214027" />
              <rect x={592} y={102} width={145} height={215} rx={12} fill="#254629" />
              {/* Sabdi Flower Village bloom patch near Old Brahmaputra */}
              <rect x={574} y={562} width={96} height={88} rx={12} fill="#2d5a3b" />
              {/* Sonargaon lush fields (strictly x = 818..1180) */}
              <rect x={868} y={-300} width={195} height={215} rx={12} fill="#224227" />
              <rect x={868} y={98} width={195} height={245} rx={12} fill="#244528" />
              <rect x={868} y={408} width={195} height={215} rx={12} fill="#224026" />
              {/* Araihazar rural paddy & mustard fields */}
              <rect x={585} y={-865} width={350} height={210} rx={16} fill="#3f461f" />
              <rect x={580} y={-1160} width={450} height={145} rx={14} fill="#234828" />
              {/* Urban Parks: Sheikh Russell Park, Jollarpar Lake Park, Osmani & Fatullah Stadiums */}
              <rect x={22} y={-62} width={44} height={42} rx={4} fill="#26633d" />
              <rect x={-96} y={306} width={54} height={54} rx={8} fill="#1f5742" />
              <circle cx={-331} cy={-20} r={30} fill="#25633a" />
              <circle cx={58} cy={-152} r={24} fill="#25633a" />
            </g>

            {/* District Watermarks (Subtle Uppercase Upazila Zone Titles) */}
            <g
              pointerEvents="none"
              textAnchor="middle"
              fontWeight={800}
              letterSpacing={2.6 * mpp}
              fill="#e2e8f0"
              fillOpacity={cam.zoom < 2.6 ? 0.14 : 0.06}
              fontSize={14 * mpp}
            >
              <text x={-180} y={-760}>RUPGANJ · রূপগঞ্জ</text>
              <text x={-160} y={475}>SADAR & FATULLAH · সদর</text>
              <text x={825} y={-760}>ARAIHAZAR · আড়াইহাজার</text>
              <text x={965} y={190}>SONARGAON · সোনারগাঁও</text>
              <text x={645} y={295}>BANDAR · বন্দর</text>
            </g>

            {/* Google Maps Rich Blue Rivers: Shitalakshya, Old Brahmaputra, Meghna & Buriganga Cove */}
            <g>
              {/* Buriganga Western Cove at Pagla (Mary Anderson Floating Restaurant) */}
              <rect
                x={BURIGANGA_COVE.minX - 6}
                y={BURIGANGA_COVE.minZ - 6}
                width={BURIGANGA_COVE.maxX - BURIGANGA_COVE.minX + 12}
                height={BURIGANGA_COVE.maxZ - BURIGANGA_COVE.minZ + 12}
                rx={12}
                fill="#4a4839"
              />
              <rect
                x={BURIGANGA_COVE.minX}
                y={BURIGANGA_COVE.minZ}
                width={BURIGANGA_COVE.maxX - BURIGANGA_COVE.minX}
                height={BURIGANGA_COVE.maxZ - BURIGANGA_COVE.minZ}
                rx={10}
                fill="#1a73a8"
              />
              <text
                x={(BURIGANGA_COVE.minX + BURIGANGA_COVE.maxX) * 0.5}
                y={BURIGANGA_COVE.maxZ - 14}
                textAnchor="middle"
                fill="#bae6fd"
                fillOpacity={0.82}
                fontSize={7.2 * mpp}
                fontWeight={700}
                pointerEvents="none"
              >
                Buriganga · বুড়িগঙ্গা
              </text>

              {/* Shitalakshya River (x = 390..510) */}
              <rect
                x={SHITALAKSHYA_MIN_X - 8}
                y={-1290}
                width={SHITALAKSHYA_MAX_X - SHITALAKSHYA_MIN_X + 16}
                height={2430}
                fill="#4a4839"
              />
              <rect
                x={SHITALAKSHYA_MIN_X}
                y={-1290}
                width={SHITALAKSHYA_MAX_X - SHITALAKSHYA_MIN_X}
                height={2430}
                fill="#1a73a8"
              />
              <rect
                x={SHITALAKSHYA_MIN_X + 24}
                y={-1290}
                width={SHITALAKSHYA_MAX_X - SHITALAKSHYA_MIN_X - 48}
                height={2430}
                fill="#135b87"
              />
              <path
                d="M 432 -1240 Q 460 -860 432 -480 T 432 280 T 432 1040"
                fill="none"
                stroke="#7dd3fc"
                strokeOpacity={0.18}
                strokeWidth={3.5 * mpp}
                strokeDasharray={`${14 * mpp} ${18 * mpp}`}
              />

              {/* Old Brahmaputra River (x = 768..818, z >= -360) around Langalband & Sabdi */}
              <rect
                x={BRAHMAPUTRA_MIN_X - 6}
                y={BRAHMAPUTRA_START_Z - 6}
                width={BRAHMAPUTRA_MAX_X - BRAHMAPUTRA_MIN_X + 12}
                height={1140 - BRAHMAPUTRA_START_Z + 12}
                rx={12}
                fill="#4a4839"
              />
              <rect
                x={BRAHMAPUTRA_MIN_X}
                y={BRAHMAPUTRA_START_Z}
                width={BRAHMAPUTRA_MAX_X - BRAHMAPUTRA_MIN_X}
                height={1140 - BRAHMAPUTRA_START_Z}
                rx={10}
                fill="#1a73a8"
              />
              <rect
                x={BRAHMAPUTRA_MIN_X + 12}
                y={BRAHMAPUTRA_START_Z + 6}
                width={BRAHMAPUTRA_MAX_X - BRAHMAPUTRA_MIN_X - 24}
                height={1140 - BRAHMAPUTRA_START_Z}
                fill="#135b87"
              />

              {/* Meghna River (x = 1180..1580) */}
              <rect
                x={MEGHNA_MIN_X - 9}
                y={-1290}
                width={MEGHNA_MAX_X - MEGHNA_MIN_X + 18}
                height={2430}
                fill="#4d4a3a"
              />
              <rect
                x={MEGHNA_MIN_X}
                y={-1290}
                width={MEGHNA_MAX_X - MEGHNA_MIN_X}
                height={2430}
                fill="#146496"
              />
              <rect
                x={MEGHNA_MIN_X + 70}
                y={-1290}
                width={MEGHNA_MAX_X - MEGHNA_MIN_X - 140}
                height={2430}
                fill="#0e4c73"
              />
              <path
                d="M 1340 -1240 Q 1390 -780 1340 -320 T 1340 600 T 1340 1080"
                fill="none"
                stroke="#7dd3fc"
                strokeOpacity={0.15}
                strokeWidth={4 * mpp}
                strokeDasharray={`${16 * mpp} ${22 * mpp}`}
              />

              {/* Mayadip Island in Meghna River */}
              <circle
                cx={MAYADIP_ISLAND.x}
                cy={MAYADIP_ISLAND.z}
                r={MAYADIP_ISLAND.radius + 5}
                fill="#228bc4"
                opacity={0.5}
              />
              <circle
                cx={MAYADIP_ISLAND.x}
                cy={MAYADIP_ISLAND.z}
                r={MAYADIP_ISLAND.radius}
                fill="#cbb282"
              />
              <circle
                cx={MAYADIP_ISLAND.x}
                cy={MAYADIP_ISLAND.z}
                r={MAYADIP_ISLAND.radius * 0.78}
                fill="#2b6e44"
              />

              {/* Vertical Bilingual River Labels */}
              <text
                x={450}
                y={-220}
                textAnchor="middle"
                fill="#bae6fd"
                fillOpacity={0.85}
                fontSize={9.6 * mpp}
                fontWeight={700}
                letterSpacing={1.5 * mpp}
                transform="rotate(-90 450 -220)"
                pointerEvents="none"
              >
                SHITALAKSHYA RIVER · শীতলক্ষ্যা নদী
              </text>
              <text
                x={BRAHMAPUTRA_CENTER_X}
                y={340}
                textAnchor="middle"
                fill="#bae6fd"
                fillOpacity={0.82}
                fontSize={7.8 * mpp}
                fontWeight={700}
                letterSpacing={1.1 * mpp}
                transform={`rotate(-90 ${BRAHMAPUTRA_CENTER_X} 340)`}
                pointerEvents="none"
              >
                OLD BRAHMAPUTRA · পুরাতন ব্রহ্মপুত্র
              </text>
              <text
                x={1420}
                y={-120}
                textAnchor="middle"
                fill="#bae6fd"
                fillOpacity={0.78}
                fontSize={10.8 * mpp}
                fontWeight={700}
                letterSpacing={1.8 * mpp}
                transform="rotate(-90 1420 -120)"
                pointerEvents="none"
              >
                MEGHNA RIVER · মেঘনা নদী
              </text>
            </g>

            {/* Color-Coded Road Network from MEGA_MAP_ROADS */}
            <g strokeLinecap="round">
              {/* Layer 1: Rural roads (dashed stone grey) */}
              {MEGA_MAP_ROADS.filter((r) => r.tier === 'rural').map((r, i) => (
                <line
                  key={`ru${i}`}
                  x1={r.x1}
                  y1={r.z1}
                  x2={r.x2}
                  y2={r.z2}
                  stroke="#9c9488"
                  strokeWidth={Math.max(4, 2.2 * mpp)}
                  strokeDasharray={`${5 * mpp} ${4 * mpp}`}
                />
              ))}

              {/* Layer 2: City streets (grey with dark casing) */}
              {MEGA_MAP_ROADS.filter((r) => r.tier === 'street').map((r, i) => (
                <g key={`st${i}`}>
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#0d1218"
                    strokeWidth={Math.max(7.5, 4.2 * mpp)}
                  />
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#94a3b8"
                    strokeWidth={Math.max(5.0, 2.6 * mpp)}
                  />
                </g>
              ))}

              {/* Layer 3: 4-Lane Regional Highways (crisp warm white with dark casing & thin amber divider) */}
              {MEGA_MAP_ROADS.filter((r) => r.tier === 'regional4').map((r, i) => (
                <g key={`r4_${i}`}>
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#0b0f14"
                    strokeWidth={Math.max(15, 7.6 * mpp)}
                  />
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#f1f5f9"
                    strokeWidth={Math.max(11, 5.2 * mpp)}
                  />
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#eab308"
                    strokeOpacity={0.75}
                    strokeWidth={Math.max(1.2, 0.8 * mpp)}
                  />
                </g>
              ))}

              {/* Layer 4: 6-Lane National Highways (thick amber-yellow with dark casing & white centerline) */}
              {MEGA_MAP_ROADS.filter((r) => r.tier === 'national6').map((r, i) => (
                <g key={`n6_${i}`}>
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#1c1404"
                    strokeWidth={Math.max(22, 10.6 * mpp)}
                  />
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#facc15"
                    strokeWidth={Math.max(16.5, 7.4 * mpp)}
                  />
                  <line
                    x1={r.x1}
                    y1={r.z1}
                    x2={r.x2}
                    y2={r.z2}
                    stroke="#fef9c3"
                    strokeWidth={Math.max(1.6, 1.0 * mpp)}
                    strokeDasharray={`${6 * mpp} ${6 * mpp}`}
                  />
                </g>
              ))}
            </g>

            {/* Authentic Narayanganj Highway Corridor Route Badges */}
            <g pointerEvents="none" fontWeight={800} fontSize={7.6 * mpp} textAnchor="middle">
              <g transform={`translate(185, ${BRIDGE_KANCHPUR_Z})`}>
                <rect x={-44 * mpp} y={-6.5 * mpp} width={88 * mpp} height={13 * mpp} rx={3 * mpp} fill="#1c1404" stroke="#facc15" strokeWidth={1 * mpp} />
                <text y={2.6 * mpp} fill="#fde047">N1 · DHAKA–CTG HWY</text>
              </g>
              <g transform={`translate(880, ${BRIDGE_KANCHPUR_Z})`}>
                <rect x={-26 * mpp} y={-6.5 * mpp} width={52 * mpp} height={13 * mpp} rx={3 * mpp} fill="#1c1404" stroke="#facc15" strokeWidth={1 * mpp} />
                <text y={2.6 * mpp} fill="#fde047">N1 · 6-LANE</text>
              </g>
              <g transform="translate(0, -355)">
                <rect x={-26 * mpp} y={-6.5 * mpp} width={52 * mpp} height={13 * mpp} rx={3 * mpp} fill="#1c1404" stroke="#facc15" strokeWidth={1 * mpp} />
                <text y={2.6 * mpp} fill="#fde047">LINK ROAD</text>
              </g>
              <g transform="translate(0, -760)">
                <rect x={-30 * mpp} y={-6.5 * mpp} width={60 * mpp} height={13 * mpp} rx={3 * mpp} fill="#1c1404" stroke="#facc15" strokeWidth={1 * mpp} />
                <text y={2.6 * mpp} fill="#fde047">RUPGANJ EXPY</text>
              </g>
              <g transform="translate(0, 480)">
                <rect x={-36 * mpp} y={-6 * mpp} width={72 * mpp} height={12 * mpp} rx={3 * mpp} fill="#0f172a" stroke="#e2e8f0" strokeWidth={0.9 * mpp} />
                <text y={2.5 * mpp} fill="#f8fafc">BANGABANDHU RD</text>
              </g>
              <g transform={`translate(175, ${BRIDGE_KANCHAN_Z})`}>
                <rect x={-26 * mpp} y={-6 * mpp} width={52 * mpp} height={12 * mpp} rx={3 * mpp} fill="#0f172a" stroke="#e2e8f0" strokeWidth={0.9 * mpp} />
                <text y={2.5 * mpp} fill="#f8fafc">300FT HWY</text>
              </g>
              {cam.zoom >= 1.5 && (
                <>
                  <g transform={`translate(${HWY_OLD_DHAKA_X}, -220)`}>
                    <rect x={-30 * mpp} y={-5.8 * mpp} width={60 * mpp} height={11.6 * mpp} rx={2.5 * mpp} fill="#0f172a" stroke="#cbd5e1" strokeWidth={0.8 * mpp} />
                    <text y={2.4 * mpp} fill="#f1f5f9">OLD DHAKA RD</text>
                  </g>
                  <g transform={`translate(${HWY_NAWAB_SALIMULLAH_X}, -260)`}>
                    <rect x={-34 * mpp} y={-5.8 * mpp} width={68 * mpp} height={11.6 * mpp} rx={2.5 * mpp} fill="#0f172a" stroke="#cbd5e1" strokeWidth={0.8 * mpp} />
                    <text y={2.4 * mpp} fill="#f1f5f9">N. SALIMULLAH RD</text>
                  </g>
                  <g transform="translate(175, 0)">
                    <rect x={-32 * mpp} y={-5.8 * mpp} width={64 * mpp} height={11.6 * mpp} rx={2.5 * mpp} fill="#0f172a" stroke="#cbd5e1" strokeWidth={0.8 * mpp} />
                    <text y={2.4 * mpp} fill="#f1f5f9">SHAESTA KHAN RD</text>
                  </g>
                  <g transform={`translate(${HWY_BANDAR_NS_X}, 290)`}>
                    <rect x={-26 * mpp} y={-5.8 * mpp} width={52 * mpp} height={11.6 * mpp} rx={2.5 * mpp} fill="#0f172a" stroke="#cbd5e1" strokeWidth={0.8 * mpp} />
                    <text y={2.4 * mpp} fill="#f1f5f9">BANDAR RD</text>
                  </g>
                </>
              )}
              {cam.zoom >= 3.2 && (
                <>
                  <text x={-25} y={59 - 4 * mpp} fill="#fde68a" fontSize={6.8 * mpp} paintOrder="stroke" stroke="#090d14" strokeWidth={2.2 * mpp}>
                    A.C. Dhar Rd
                  </text>
                  <text x={38} y={86 - 4 * mpp} fill="#e2e8f0" fontSize={6.8 * mpp} paintOrder="stroke" stroke="#090d14" strokeWidth={2.2 * mpp}>
                    Tanbazar Rd
                  </text>
                </>
              )}
            </g>

            {/* Black-and-White Dashed Narayanganj Railway Corridor (z = 32.95, x = -126..368) */}
            <g>
              <line
                x1={-126}
                y1={32.95}
                x2={368}
                y2={32.95}
                stroke="#090d12"
                strokeWidth={Math.max(4.5, 4.2 * mpp)}
              />
              <line
                x1={-126}
                y1={32.95}
                x2={368}
                y2={32.95}
                stroke="#ffffff"
                strokeWidth={Math.max(2.6, 2.2 * mpp)}
                strokeDasharray={`${5.5 * mpp} ${5.5 * mpp}`}
              />
              {cam.zoom >= 1.5 && (
                <text
                  x={210}
                  y={32.95 - 5.5 * mpp}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize={7.8 * mpp}
                  fontWeight={700}
                  paintOrder="stroke"
                  stroke="#090d14"
                  strokeWidth={2.5 * mpp}
                  pointerEvents="none"
                >
                  RAILWAY · রেললাইন
                </text>
              )}
            </g>

            {/* 5 Realistic Bridges: 3 Shitalakshya Steel Arch + 2 Old Brahmaputra Crossings */}
            <g>
              {/* 1. Kanchan Bridge (300ft Hwy, z = -938) */}
              <rect
                x={370}
                y={BRIDGE_KANCHAN_Z - Math.max(10, 5 * mpp)}
                width={160}
                height={Math.max(20, 10 * mpp)}
                fill="#dc2626"
                stroke="#fef2f2"
                strokeWidth={Math.max(1.5, 1.0 * mpp)}
              />
              {/* 2. Kanchpur Bridge (Dhaka–Chattogram Hwy N1, z = -560, 6-lane) */}
              <rect
                x={370}
                y={BRIDGE_KANCHPUR_Z - Math.max(12, 6 * mpp)}
                width={160}
                height={Math.max(24, 12 * mpp)}
                fill="#dc2626"
                stroke="#fef2f2"
                strokeWidth={Math.max(1.6, 1.1 * mpp)}
              />
              <line
                x1={370}
                y1={BRIDGE_KANCHPUR_Z}
                x2={530}
                y2={BRIDGE_KANCHPUR_Z}
                stroke="#facc15"
                strokeWidth={Math.max(2, 1.4 * mpp)}
                strokeDasharray={`${5 * mpp} ${4 * mpp}`}
              />
              {/* 3. 3rd Shitalakshya Bridge (Nasim Osman Bridge, z = 690) */}
              <rect
                x={370}
                y={BRIDGE_THIRD_SHITALAKSHYA_Z - Math.max(10, 5 * mpp)}
                width={160}
                height={Math.max(20, 10 * mpp)}
                fill="#dc2626"
                stroke="#fef2f2"
                strokeWidth={Math.max(1.5, 1.0 * mpp)}
              />
              {/* 4. Langalband Bridge over Old Brahmaputra (z = 0, x = 752..834) */}
              <rect
                x={752}
                y={-Math.max(8, 4 * mpp)}
                width={82}
                height={Math.max(16, 8 * mpp)}
                fill="#ea580c"
                stroke="#fff7ed"
                strokeWidth={Math.max(1.3, 0.9 * mpp)}
              />
              {/* 5. Sabdi–Sonargaon Bridge over Old Brahmaputra (z = 690, x = 752..834) */}
              <rect
                x={752}
                y={BRIDGE_THIRD_SHITALAKSHYA_Z - Math.max(7, 3.5 * mpp)}
                width={82}
                height={Math.max(14, 7 * mpp)}
                fill="#ea580c"
                stroke="#fff7ed"
                strokeWidth={Math.max(1.2, 0.85 * mpp)}
              />
              {cam.zoom >= 1.6 && (
                <text
                  x={BRAHMAPUTRA_CENTER_X}
                  y={-Math.max(12, 7 * mpp)}
                  textAnchor="middle"
                  fill="#fed7aa"
                  fontSize={7.2 * mpp}
                  fontWeight={700}
                  paintOrder="stroke"
                  stroke="#090d14"
                  strokeWidth={2.2 * mpp}
                  pointerEvents="none"
                >
                  Langalband Bridge
                </text>
              )}
            </g>

            {/* Dashed Cyan River Ferry & Speedboat Crossings */}
            <g
              stroke="#38bdf8"
              strokeWidth={Math.max(3, 2.2 * mpp)}
              strokeDasharray={`${4 * mpp} ${4 * mpp}`}
              fill="none"
            >
              <line x1={386} y1={68} x2={514} y2={68} />
              <line x1={1177} y1={MAYADIP_ISLAND.z} x2={1212} y2={MAYADIP_ISLAND.z} />
              <line x1={1175} y1={HWY_NORTH_EW_Z} x2={1355} y2={HWY_NORTH_EW_Z} />
            </g>

            {/* Downtown Chashara Core Frame (visible when zoomed out so player can 1-tap inspect dense streets) */}
            {cam.zoom < 2.5 && (
              <g
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  flyTo(0, 18, 6.2);
                }}
              >
                <rect
                  x={-100}
                  y={-68}
                  width={168}
                  height={146}
                  rx={6 * mpp}
                  fill="#facc15"
                  fillOpacity={0.07}
                  stroke="#facc15"
                  strokeOpacity={0.75}
                  strokeWidth={1.3 * mpp}
                  strokeDasharray={`${4 * mpp} ${3 * mpp}`}
                />
                <text
                  x={-16}
                  y={-72 - 3 * mpp}
                  textAnchor="middle"
                  fill="#fde047"
                  fontSize={7.8 * mpp}
                  fontWeight={800}
                  paintOrder="stroke"
                  stroke="#090d14"
                  strokeWidth={2.6 * mpp}
                >
                  CHASHARA CORE (TAP TO ZOOM)
                </text>
              </g>
            )}

            {/* Toll Plaza Badges */}
            {TOLL_PLAZAS.map((tp) => (
              <g
                key={tp.id}
                transform={`translate(${tp.x}, ${tp.z})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  focusPoi(tp.x, tp.z, tp.en, tp.bn, 'Highway Toll Plaza', '#f59e0b');
                }}
              >
                <rect
                  x={-7.5 * mpp}
                  y={-7.5 * mpp}
                  width={15 * mpp}
                  height={15 * mpp}
                  rx={2.5 * mpp}
                  fill="#0f172a"
                  stroke="#facc15"
                  strokeWidth={1.5 * mpp}
                />
                <text
                  textAnchor="middle"
                  y={3.2 * mpp}
                  fill="#facc15"
                  fontSize={8.5 * mpp}
                  fontWeight={900}
                  pointerEvents="none"
                >
                  T
                </text>
              </g>
            ))}

            {/* Roadside Local Markets (visible clearly with labels when zoomed >= 2.0) */}
            {ROADSIDE_MARKETS.map((mkt) => (
              <g
                key={mkt.id}
                transform={`translate(${mkt.x}, ${mkt.z})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  focusPoi(mkt.x, mkt.z, mkt.en, mkt.bn, 'Roadside Local Market', '#fb923c');
                }}
              >
                <rect
                  x={-4 * mpp}
                  y={-4 * mpp}
                  width={8 * mpp}
                  height={8 * mpp}
                  rx={1.5 * mpp}
                  fill="#fb923c"
                  stroke="#090d14"
                  strokeWidth={1.2 * mpp}
                />
                {cam.zoom >= 2.1 && (
                  <text
                    x={7 * mpp}
                    y={3 * mpp}
                    fill="#fed7aa"
                    fontSize={8.2 * mpp}
                    fontWeight={700}
                    paintOrder="stroke"
                    stroke="#090d14"
                    strokeWidth={2.5 * mpp}
                    pointerEvents="none"
                  >
                    {mkt.en}
                  </text>
                )}
              </g>
            ))}

            {/* Active GPS Waypoint Route Line (bold magenta dashed path) */}
            {gpsWaypoint && (
              <g pointerEvents="none">
                <line
                  x1={playerX}
                  y1={playerZ}
                  x2={gpsWaypoint.x}
                  y2={gpsWaypoint.z}
                  stroke="#2e1065"
                  strokeWidth={5.2 * mpp}
                />
                <line
                  x1={playerX}
                  y1={playerZ}
                  x2={gpsWaypoint.x}
                  y2={gpsWaypoint.z}
                  stroke="#e879f9"
                  strokeWidth={3.0 * mpp}
                  strokeDasharray={`${8 * mpp} ${5 * mpp}`}
                />
                <circle
                  cx={gpsWaypoint.x}
                  cy={gpsWaypoint.z}
                  r={12 * mpp}
                  fill="none"
                  stroke="#e879f9"
                  strokeWidth={2.2 * mpp}
                />
                <circle
                  cx={gpsWaypoint.x}
                  cy={gpsWaypoint.z}
                  r={4.5 * mpp}
                  fill="#f0abfc"
                  stroke="#2e1065"
                  strokeWidth={1.2 * mpp}
                />
              </g>
            )}

            {/* Google Maps-Style Categorized Landmark Marker Pins */}
            {DISTRICT_LANDMARKS.map((lm) => {
              const isSel = selected.kind === 'landmark' && selected.lm.id === lm.id;
              const owned = lm.propertyId ? ownedPropSet.has(lm.propertyId) : false;
              const color = getMarkerColor(lm, owned);
              const prio = LANDMARK_PRIORITY[lm.id] ?? 45;
              const matchesCat = activeCategory === 'all' || getLandmarkCategory(lm) === activeCategory;
              // At full overview zoom, subtly hide ultra-minor dense downtown dots unless filtering or zoomed in
              if (!isSel && activeCategory === 'all' && cam.zoom < 2.2 && Math.hypot(lm.x, lm.z) < 88 && prio < 88) {
                return null;
              }
              const r = (isSel ? 7.6 : matchesCat && activeCategory !== 'all' ? 6.0 : prio >= 92 ? 5.2 : 4.2) * mpp;
              const opacity = isSel || matchesCat ? 1 : 0.2;
              return (
                <g
                  key={lm.id}
                  transform={`translate(${lm.x}, ${lm.z})`}
                  opacity={opacity}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    focusLandmark(lm, true, false);
                  }}
                >
                  {isSel && (
                    <circle
                      r={13.5 * mpp}
                      fill={color}
                      fillOpacity={0.24}
                      stroke={color}
                      strokeWidth={1.8 * mpp}
                    />
                  )}
                  {lm.kind === 'hospital' ? (
                    /* Hospitals & Emergency: White rounded badge with bold Red Cross */
                    <g>
                      <rect
                        x={-r * 1.18}
                        y={-r * 1.18}
                        width={r * 2.36}
                        height={r * 2.36}
                        rx={2 * mpp}
                        fill="#ffffff"
                        stroke="#7f1d1d"
                        strokeWidth={1.2 * mpp}
                      />
                      <rect x={-r * 0.28} y={-r * 0.82} width={r * 0.56} height={r * 1.64} fill="#dc2626" />
                      <rect x={-r * 0.82} y={-r * 0.28} width={r * 1.64} height={r * 0.56} fill="#dc2626" />
                    </g>
                  ) : lm.kind === 'security' || lm.kind === 'civic' ? (
                    /* Govt & Security: Shield Pin */
                    <polygon
                      points={`0,${-r * 1.28} ${r * 1.12},${-r * 0.42} ${r * 0.82},${r * 1.05} 0,${r * 1.42} ${-r * 0.82},${r * 1.05} ${-r * 1.12},${-r * 0.42}`}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={1.15 * mpp}
                    />
                  ) : lm.kind === 'transport' || lm.kind === 'port' || lm.kind === 'rail' ? (
                    /* Transport: Blue Pin with crisp white transit core */
                    <g>
                      <circle r={r * 1.1} fill="#2563eb" stroke="#eff6ff" strokeWidth={1.25 * mpp} />
                      <rect x={-r * 0.42} y={-r * 0.42} width={r * 0.84} height={r * 0.84} rx={r * 0.16} fill="#ffffff" />
                    </g>
                  ) : lm.kind === 'education' ? (
                    /* Education & Sports: Academic Purple Cap Diamond */
                    <g>
                      <polygon
                        points={`0,${-r * 1.22} ${r * 1.26},0 0,${r * 1.22} ${-r * 1.26},0`}
                        fill="#8b5cf6"
                        stroke="#ffffff"
                        strokeWidth={1.15 * mpp}
                      />
                      <circle r={r * 0.34} fill="#fef08a" />
                    </g>
                  ) : lm.kind === 'market' || lm.kind === 'jewelry' || lm.kind === 'shop' || lm.kind === 'garage' ? (
                    /* Markets & Industry: Orange Bag/Square Pin */
                    <g>
                      <rect
                        x={-r * 1.05}
                        y={-r * 1.05}
                        width={r * 2.1}
                        height={r * 2.1}
                        rx={r * 0.45}
                        fill={color}
                        stroke={lm.kind === 'jewelry' ? '#fef08a' : '#090d14'}
                        strokeWidth={1.3 * mpp}
                      />
                      <circle r={r * 0.36} fill="#fff7ed" />
                    </g>
                  ) : lm.kind === 'property' ? (
                    /* Purchasable Property House */
                    <polygon
                      points={`0,${-r * 1.3} ${r * 1.2},${-r * 0.1} ${r * 0.85},${-r * 0.1} ${r * 0.85},${r * 1.1} ${-r * 0.85},${r * 1.1} ${-r * 0.85},${-r * 0.1} ${-r * 1.2},${-r * 0.1}`}
                      fill={color}
                      stroke="#090d14"
                      strokeWidth={1.2 * mpp}
                    />
                  ) : (
                    /* Heritage, Parks & Leisure: Emerald Pin with Star core */
                    <g>
                      <circle r={r * 1.06} fill={color} stroke="#052e16" strokeWidth={1.35 * mpp} />
                      <circle r={r * 0.36} fill="#fef9c3" />
                    </g>
                  )}
                </g>
              );
            })}

            {/* Mission Diamonds */}
            {MISSION_CATALOG.map((m) => {
              const isSel = selected.kind === 'mission' && selected.m.id === m.id;
              const done = completedMissionSet.has(m.id);
              const s = (isSel ? 8.5 : 6.2) * mpp;
              return (
                <g
                  key={m.id}
                  transform={`translate(${m.startX}, ${m.startZ})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    focusMission(m, true, false);
                  }}
                >
                  <polygon
                    points={`0,${-s} ${s},0 0,${s} ${-s},0`}
                    fill={done ? '#10b981' : m.accentColor}
                    stroke="#090d14"
                    strokeWidth={1.6 * mpp}
                  />
                  <text
                    textAnchor="middle"
                    y={2.8 * mpp}
                    fill="#090d14"
                    fontSize={7.2 * mpp}
                    fontWeight={900}
                    pointerEvents="none"
                  >
                    ★
                  </text>
                </g>
              );
            })}

            {/* Crisp Non-Overlapping Bilingual (English + বাংলা) Labels */}
            <g pointerEvents="none">
              {placedLabels.map((lbl) => {
                const fontPx = lbl.isSelected
                  ? 11.5
                  : lbl.priority >= 95
                  ? 10.5
                  : cam.zoom >= 3.0
                  ? 10.2
                  : 9.4;
                const bnPx = lbl.isSelected ? 9.4 : 8.3;
                return (
                  <g key={lbl.id}>
                    {lbl.leader && (
                      <line
                        x1={lbl.anchorX}
                        y1={lbl.anchorZ}
                        x2={lbl.textX}
                        y2={lbl.textY - 2 * mpp}
                        stroke={lbl.isSelected ? '#facc15' : '#cbd5e1'}
                        strokeOpacity={0.75}
                        strokeWidth={1.0 * mpp}
                      />
                    )}
                    <text
                      x={lbl.textX}
                      y={lbl.textY}
                      textAnchor={lbl.textAnchor}
                      fill={lbl.isSelected ? '#fde047' : '#f8fafc'}
                      fontSize={fontPx * mpp}
                      fontWeight={lbl.isSelected || lbl.priority >= 95 ? 800 : 700}
                      paintOrder="stroke"
                      stroke="#080c12"
                      strokeWidth={3.4 * mpp}
                      strokeLinejoin="round"
                    >
                      {lbl.en}
                    </text>
                    {lbl.showBn && (
                      <text
                        x={lbl.textX}
                        y={lbl.textY + (bnPx + 1.5) * mpp}
                        textAnchor={lbl.textAnchor}
                        fill={lbl.isSelected ? '#fef08a' : '#cbd5e1'}
                        fontSize={bnPx * mpp}
                        fontWeight={600}
                        paintOrder="stroke"
                        stroke="#080c12"
                        strokeWidth={3.0 * mpp}
                        strokeLinejoin="round"
                      >
                        {lbl.bn}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Player Live Position Arrow + Heading Cone */}
            <g
              transform={`translate(${playerX}, ${playerZ}) rotate(${playerAngleDeg})`}
              pointerEvents="none"
            >
              <circle r={13 * mpp} fill="#22c55e" fillOpacity={0.2} stroke="#4ade80" strokeWidth={1.3 * mpp} />
              <polygon
                points={`0,${-10 * mpp} ${7 * mpp},${8 * mpp} 0,${4 * mpp} ${-7 * mpp},${8 * mpp}`}
                fill="#ffffff"
                stroke="#052e16"
                strokeWidth={1.8 * mpp}
              />
            </g>
          </svg>

          {/* Top-Left Compact Compass & Scale Bar */}
          <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
            <div className="flex items-center gap-2 rounded-md border border-stone-700/90 bg-[#0d141d]/95 px-2.5 py-1.5 text-[11px] font-bold text-stone-200">
              <Compass className="h-3.5 w-3.5 text-amber-400" />
              <span>N</span>
              <span className="text-stone-600">|</span>
              <span className="tabular-nums text-amber-300">{cam.zoom.toFixed(1)}×</span>
            </div>
            <div className="rounded-md border border-stone-700/90 bg-[#0d141d]/95 px-2.5 py-1">
              <div
                className="h-1.5 border-x-2 border-b-2 border-stone-200"
                style={{ width: `${scaleBar.px}px` }}
              />
              <div className="mt-0.5 text-center text-[10px] font-semibold text-stone-300 tabular-nums">
                {scaleBar.label}
              </div>
            </div>
          </div>

          {/* Right-Side Floating Zoom / Fit-All / Locate-Me Toolbar */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => flyTo(cam.cx, cam.cz, Math.min(MAX_ZOOM, cam.zoom * 1.55))}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-700 bg-[#0e1620] text-stone-100 shadow-lg hover:border-amber-400 hover:text-amber-300"
              title="Zoom In"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => flyTo(cam.cx, cam.cz, Math.max(MIN_ZOOM, cam.zoom / 1.55))}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-700 bg-[#0e1620] text-stone-100 shadow-lg hover:border-amber-400 hover:text-amber-300"
              title="Zoom Out"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => flyTo(DEFAULT_CX, DEFAULT_CZ, 1.0)}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-stone-700 bg-[#0e1620] text-stone-100 shadow-lg hover:border-amber-400 hover:text-amber-300"
              title="Fit Entire Narayanganj District"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => flyTo(playerX, playerZ, Math.max(cam.zoom, 3.8))}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-emerald-500/50 bg-[#0d1f1a] text-emerald-300 shadow-lg hover:border-emerald-400"
              title="Locate Player"
            >
              <Crosshair className="h-4 w-4" />
            </button>
          </div>

          {/* Bottom-Left Collapsible Color-Coded Road & Map Legend */}
          <div className="absolute bottom-3 left-3 z-20">
            {legendOpen ? (
              <div className="w-52 rounded-md border border-stone-700 bg-[#0d141d] p-2.5 text-[10px] text-stone-300 shadow-xl">
                <div className="mb-1.5 flex items-center justify-between font-bold tracking-wider text-stone-200 uppercase">
                  <span>Map Legend</span>
                  <button
                    type="button"
                    onClick={() => setLegendOpen(false)}
                    className="text-stone-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-6 rounded-sm bg-yellow-400" />
                    <span>6-Lane National Hwy (N1)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-6 rounded-sm bg-slate-100" />
                    <span>4-Lane Regional Hwy</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1 w-6 rounded-sm bg-slate-400" />
                    <span>City Streets & Lanes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-1 w-6 border-t-2 border-dashed border-white bg-black" />
                    <span>Railway Track (রেললাইন)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-6 rounded-sm bg-[#1a73a8]" />
                    <span>Shitalakshya / Brahmaputra / Meghna</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-6 rounded-sm bg-red-600" />
                    <span>Shitalakshya / Langalband Bridge</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-0.5 w-6 border-t-2 border-dashed border-sky-400" />
                    <span>River Ferry / Speedboat</span>
                  </div>
                  <div className="my-1 border-t border-stone-800 pt-1 text-[9px] font-bold tracking-wider text-stone-400 uppercase">
                    Categorized Pins
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[9.5px]">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600 ring-1 ring-white" />
                      <span>Transport</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-[2px] bg-white text-[8px] font-black text-red-600">+</span>
                      <span>Hospital</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-500 ring-1 ring-white" />
                      <span>Security/Govt</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rotate-45 bg-violet-500" />
                      <span>Education</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <span>Heritage/Park</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-[2px] bg-orange-500" />
                      <span>Market/EPZ</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLegendOpen(true)}
                className="rounded-md border border-stone-700 bg-[#0d141d] px-2.5 py-1.5 text-[10px] font-bold tracking-wider text-stone-300 uppercase shadow-lg hover:border-amber-400 hover:text-amber-300"
              >
                Legend
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Selected Target Bar with Exact Distance, Drive Time ETA & Action Buttons */}
      <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-800 bg-[#0e151f] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-stone-700 bg-[#15202e]"
            style={{ color: selColor }}
          >
            <MapPin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="truncate text-sm font-bold text-stone-100">{selTitle}</span>
              <span className="truncate text-xs text-amber-300/90">{selBn}</span>
            </div>
            <p className="truncate text-[11px] text-stone-400 tabular-nums">
              <span className="font-semibold text-stone-200">{formatDist(selDist)}</span>
              {' · '}Car ~{carEta}
              {' · '}CNG ~{cngEta}
              {selected.kind === 'landmark' && ` · ${SHORT_LABELS[selected.lm.upazila]}`}
              {selected.kind === 'poi' && ` · ${selected.tag}`}
              {selected.kind === 'mission' && ` · ৳${selected.m.rewardTaka.toLocaleString()} Reward`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSetWaypoint({ x: selX, z: selZ, label: selTitle, color: selColor });
            }}
            className="flex items-center gap-1.5 rounded-md border border-fuchsia-500/60 bg-fuchsia-950/80 px-3 py-1.5 text-xs font-bold text-fuchsia-200 transition hover:bg-fuchsia-900"
          >
            <Route className="h-3.5 w-3.5" />
            Set GPS
          </button>

          {selected.kind === 'landmark' && (
            <button
              type="button"
              onClick={() => {
                onTeleport(selected.lm.id);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-md bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-stone-950 transition hover:bg-amber-300"
            >
              <Navigation className="h-3.5 w-3.5" />
              Fast Travel
            </button>
          )}

          {selected.kind === 'mission' && onLaunchMission && (
            <button
              type="button"
              onClick={() => {
                onLaunchMission(selected.m.id);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-md bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-stone-950 transition hover:bg-amber-300"
            >
              <Navigation className="h-3.5 w-3.5" />
              Start Op
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
