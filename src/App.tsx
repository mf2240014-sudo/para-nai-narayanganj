import {
  Anchor,
  Bike,
  Building2,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Coffee,
  Coins,
  Crosshair,
  Footprints,
  Gamepad2,
  Gavel,
  Gem,
  Hand,
  HeartPulse,
  Map,
  Menu,
  Moon,
  Plane,
  Route,
  Scale,
  Ship,
  Shirt,
  ShoppingBag,
  Siren,
  Sliders,
  Sparkles,
  Star,
  Sun,
  ArrowUpDown,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { EmpireModal, type EmpireTab } from './components/EmpireModal';
import { GarageModal } from './components/GarageModal';
import { GpsMapModal } from './components/GpsMapModal';
import {
  InteriorActionModal,
  type ActiveInteriorModal,
} from './components/InteriorActionModal';
import { LegalModal } from './components/LegalModal';
import { MainMenuOverlay } from './components/MainMenuOverlay';
import { MissionBanner } from './components/MissionBanner';
import { MissionSelectModal } from './components/MissionSelectModal';
import { MobileControls } from './components/MobileControls';
import { ShonarParaEngine } from './game/engine';
import { MISSION_CATALOG } from './game/missions';
import { GRAPHICS_PRESETS, type GarageDef, type HudSnapshot, type HudToast, type LegalVenueDef } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  taka: 2500,
  respect: 0,
  chaaPoints: 0,
  spotsFound: 0,
  totalSpots: 36,
  wave: 1,
  chaaBoostLeft: 0,
  lightingMode: 'sunset',
  weather: 'clear',
  audioEnabled: false,
  driveMode: 'foot',
  speedKmh: 0,
  altitudeM: 0,
  vehicleHealth: 100,
  vehiclePaintHex: '#d63638',
  vehicleSmokeState: 'none',
  currentUpazila: 'sadar',
  currentUpazilaName: 'Sadar & Fatullah',
  nearestLabel: 'Mamar Tong Dokan',
  nearestDistance: 6,
  interactPrompt: null,
  isRidingBoat: false,
  playerX: 12.2,
  playerZ: 21.6,
  playerYaw: 2.38,
  collectedIds: [],
  completedMissions: [],
  activeMission: null,
  missionBanner: null,
  wanted: {
    stars: 0,
    heat: 0,
    force: 'none',
    forceLabel: '',
    evading: false,
    evadeProgress: 0,
    bustedProgress: 0,
    inAlleyCover: false,
    searchCenterX: 0,
    searchCenterZ: 0,
    searchRadius: 72,
    unitCount: 0,
    roadblockCount: 0,
  },
  activeCases: [],
  totalBailFee: 0,
  bustedBanner: null,
  playerHealth: 100,
  playerStamina: 100,
  gameClock: '12:00',
  graphicsQuality: 'smooth',
  ownedProperties: [],
  pendingIncome: 0,
  incomePerMin: 0,
  ownedVehicles: ['rickshaw', 'cng', 'car'],
  activeOutfitId: 'street_jacket',
  sunglassesEquipped: false,
  gpsWaypoint: null,
  gpsDistance: null,
  inMainMenu: true,
  hasSavedGame: false,
  activeChunks: 0,
  totalChunks: 0,
  webglLost: false,
  activeLoot: null,
  carriedLootTaka: 0,
  carriedLootFrom: null,
  safehouseLabel: 'Chashara Rooftop Safehouse',
};

function detectTouchViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth < 820 ||
    'ontouchstart' in window
  );
}

function formatOrdinal(n: number): string {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function formatDist(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const minimapNodeRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShonarParaEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [toast, setToast] = useState<HudToast | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [gpsOpen, setGpsOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [empireState, setEmpireState] = useState<{
    open: boolean;
    tab: EmpireTab;
    focusId?: string | null;
  }>({ open: false, tab: 'properties', focusId: null });
  const [openGarage, setOpenGarage] = useState<GarageDef | null>(null);
  const [openLegalVenue, setOpenLegalVenue] = useState<LegalVenueDef | null>(null);
  const [interiorModal, setInteriorModal] = useState<ActiveInteriorModal>(null);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => detectTouchViewport());
  const [sirenFlash, setSirenFlash] = useState(false);

  const setMinimapRef = useCallback((el: HTMLCanvasElement | null) => {
    minimapNodeRef.current = el;
    engineRef.current?.setMinimapCanvas(el);
  }, []);

  useEffect(() => {
    if (hud.wanted.stars <= 0) return;
    const id = window.setInterval(() => setSirenFlash((prev) => !prev), 260);
    return () => window.clearInterval(id);
  }, [hud.wanted.stars]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new ShonarParaEngine(mount, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onToast: (nextToast) => {
        setToast(nextToast);
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setToast((cur) => (cur?.id === nextToast.id ? null : cur));
        }, 2500);
      },
      onOpenGarage: (garage) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenLegalVenue(null);
        setOpenGarage(garage);
      },
      onOpenLegalVenue: (venue) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(venue);
      },
      onOpenEmpire: (tab, focusId) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setInteriorModal(null);
        setEmpireState({ open: true, tab, focusId: focusId ?? null });
      },
      onOpenShowroomStand: (stand) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setInteriorModal({ kind: 'showroom', stand });
      },
      onOpenElevator: (elevator) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setInteriorModal({ kind: 'elevator', elevator });
      },
      onOpenRestaurant: (counter) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setInteriorModal({ kind: 'restaurant', counter });
      },
    });

    engine.setMinimapCanvas(minimapNodeRef.current);
    engineRef.current = engine;

    const handleFirstTouch = () => {
      setShowTouchPad(true);
    };
    const handleShortcuts = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyJ' && !e.repeat) {
        e.preventDefault();
        setGpsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setMissionsOpen((prev) => !prev);
      } else if ((e.code === 'KeyM' || e.code === 'KeyG') && !e.repeat) {
        e.preventDefault();
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setGpsOpen((prev) => !prev);
      } else if (e.code === 'KeyB' && !e.repeat) {
        e.preventDefault();
        setMissionsOpen(false);
        setGpsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setEmpireState((prev) => ({ ...prev, open: !prev.open }));
      } else if (e.code === 'KeyP' && !e.repeat) {
        e.preventDefault();
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        engineRef.current?.openMainMenu();
      } else if (e.code === 'KeyH' && !e.repeat) {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        setGpsOpen(false);
        setMissionsOpen(false);
        setEmpireState((s) => ({ ...s, open: false }));
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setInteriorModal(null);
        engineRef.current?.dismissBustedBanner();
      }
    };

    window.addEventListener('touchstart', handleFirstTouch, { once: true, passive: true });
    window.addEventListener('keydown', handleShortcuts);

    return () => {
      window.removeEventListener('touchstart', handleFirstTouch);
      window.removeEventListener('keydown', handleShortcuts);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const modalBlocking =
    hud.inMainMenu ||
    gpsOpen ||
    missionsOpen ||
    empireState.open ||
    openGarage !== null ||
    openLegalVenue !== null ||
    interiorModal !== null ||
    hud.bustedBanner !== null ||
    hud.missionBanner?.kind === 'complete' ||
    hud.missionBanner?.kind === 'failed';

  useEffect(() => {
    engineRef.current?.setPausedInput(modalBlocking);
  }, [modalBlocking]);

  const isNight = hud.lightingMode === 'night';
  const isHeli = hud.driveMode === 'helicopter';
  const isBoat = hud.driveMode === 'armored_boat';
  const isBike = hud.driveMode === 'motorbike';
  const isDriving = hud.driveMode !== 'foot';
  const isLandVehicle =
    hud.driveMode === 'rickshaw' ||
    hud.driveMode === 'cng' ||
    hud.driveMode === 'motorbike' ||
    hud.driveMode === 'car' ||
    hud.driveMode === 'suv' ||
    hud.driveMode === 'supercar';

  const driveLabel =
    hud.driveMode === 'helicopter'
      ? 'Heli'
      : hud.driveMode === 'armored_boat'
      ? 'Boat'
      : hud.driveMode === 'supercar'
      ? 'Supercar'
      : hud.driveMode === 'suv'
      ? 'Prado SUV'
      : hud.driveMode === 'motorbike'
      ? 'Bike'
      : hud.driveMode === 'car'
      ? 'Car'
      : hud.driveMode === 'cng'
      ? 'CNG'
      : hud.driveMode === 'rickshaw'
      ? 'Rickshaw'
      : 'On Foot';

  const activeM = hud.activeMission;
  const inCinemaIntro = hud.missionBanner?.kind === 'intro';
  const showGameplayHud = !hud.inMainMenu && !inCinemaIntro;
  const hasCombatAction = Boolean(activeM?.actionHint);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#161210] text-[#f8f1e7] select-none">
      {/* Isolated WebGL canvas container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Narayanganj Chronicles 3D open world"
      />

      {/* WebGL Context Loss Fallback */}
      {hud.webglLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#181311]/95 px-6 text-center">
          <div className="max-w-sm space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#f8f1e7]">Graphics Paused</h1>
            <p className="text-sm text-[#d6c9b8]">
              The 3D graphics context was interrupted. Waiting for your browser to restore it.
            </p>
          </div>
        </div>
      )}

      {/* Live 3D Drone Flyover Main Menu */}
      <MainMenuOverlay
        isOpen={hud.inMainMenu}
        hasSavedGame={hud.hasSavedGame}
        taka={hud.taka}
        respect={hud.respect}
        ownedPropertiesCount={hud.ownedProperties.length}
        completedMissionsCount={hud.completedMissions.length}
        totalMissionsCount={MISSION_CATALOG.length}
        graphicsQuality={hud.graphicsQuality}
        onPlay={(spawnId) => engineRef.current?.startFromMenu(spawnId)}
        onSetGraphics={(q) => engineRef.current?.setGraphicsQuality(q)}
        onResetSave={() => engineRef.current?.resetSaveData()}
      />

      {/* TOP-LEFT HUD: Classic GTA Circular Radar Mini-Map with rotating 'N' compass */}
      {showGameplayHud && (
        <aside
          aria-label="Circular radar mini-map"
          className="fixed top-3 left-3 sm:top-4 sm:left-5 z-10 flex flex-col items-start gap-1.5"
        >
          <button
            type="button"
            onClick={() => {
              setMissionsOpen(false);
              setEmpireState((s) => ({ ...s, open: false }));
              setGpsOpen(true);
            }}
            aria-label="Open Narayanganj GPS Map (M)"
            title="Open Full GPS Map (M)"
            className="relative rounded-full p-0.5 bg-[#0d0b0a]/88 hover:bg-[#1a1512] shadow-2xl cursor-pointer transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
          >
            <canvas
              ref={setMinimapRef}
              width={168}
              height={168}
              className="block w-[112px] h-[112px] sm:w-[144px] sm:h-[144px] rounded-full"
            />
          </button>

          {/* Quiet 1-line zone & active waypoint readout directly beneath radar */}
          <div className="pointer-events-none px-2 py-0.5 rounded bg-[#0e0c0a]/84 border border-[#ffe0b2]/16 text-[10.5px] sm:text-[11px] text-[#efe3d1] whitespace-nowrap max-w-[170px] sm:max-w-[215px] truncate">
            <span className="font-semibold text-[#fff5e4]">{hud.currentUpazilaName}</span>
            <span aria-hidden="true" className="mx-1 text-[#ffe0b2]/35">
              ·
            </span>
            {hud.gpsWaypoint && hud.gpsDistance !== null ? (
              <span className="font-mono-num text-[#f0abfc]">
                GPS {formatDist(hud.gpsDistance)}
              </span>
            ) : (
              <span className="font-mono-num text-[#ffd24c]">
                {activeM ? `${activeM.distanceToTarget}m` : formatDist(hud.nearestDistance)}
              </span>
            )}
          </div>

          {hud.gpsWaypoint && (
            <button
              type="button"
              onClick={() => engineRef.current?.setGpsWaypoint(null)}
              className="pointer-events-auto flex items-center gap-1 px-2 py-0.5 rounded bg-[#2c1233]/92 hover:bg-[#3f1a4a] border border-[#e879f9]/50 text-[10px] text-[#f5d0fe] cursor-pointer max-w-[180px] truncate"
            >
              <Route className="w-3 h-3 shrink-0" />
              <span className="truncate">{hud.gpsWaypoint.label}</span>
              <X className="w-2.5 h-2.5 shrink-0 opacity-80" />
            </button>
          )}

          {/* Active Court Case (মামলা) quick teleport */}
          {hud.activeCases.length > 0 && (
            <button
              type="button"
              onClick={() => engineRef.current?.fastTravelTo('judge_court')}
              title="Click to teleport to Narayanganj Judge Court to pay bail"
              className="pointer-events-auto flex items-center gap-1.5 px-2 py-1 rounded bg-[#2c1215]/95 hover:bg-[#3f181c] border border-[#f87171]/55 text-[10.5px] text-[#fecaca] cursor-pointer transition-colors"
            >
              <Scale className="w-3 h-3 text-[#facc15] shrink-0" />
              <span className="font-semibold">মামলা ({hud.activeCases.length})</span>
              <span className="font-mono-num text-[#fde047] font-bold">
                ৳{hud.totalBailFee.toLocaleString()}
              </span>
            </button>
          )}
        </aside>
      )}

      {/* TOP-CENTER: Dynamic Active AAA Mission Objective Tracker */}
      {activeM && showGameplayHud && (
        <section
          aria-label="Active mission objective"
          className="fixed top-[148px] left-3 sm:top-4 sm:left-1/2 sm:-translate-x-1/2 z-10 w-[min(320px,62vw)] sm:w-[348px] px-3.5 py-2.5 rounded-lg bg-[#120f0d]/92 border border-[#ffd24c]/42 shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num uppercase tracking-wider text-[#ffd24c]">
            <span className="truncate font-semibold">
              {activeM.title} · {activeM.phaseIndex}/{activeM.totalPhases}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {activeM.timerLeft !== undefined && (
                <span
                  className={
                    activeM.timerLeft <= 15 ? 'text-[#f87171] font-bold' : 'text-[#f8f1e7] font-semibold'
                  }
                >
                  {formatTimer(activeM.timerLeft)}
                </span>
              )}
              <button
                type="button"
                onClick={() => engineRef.current?.abortMission()}
                title="Abort mission"
                aria-label="Abort active mission"
                className="p-0.5 rounded hover:bg-[#332622] text-[#cbbca8] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-1 text-xs sm:text-[13px] font-semibold text-[#fff7e8] leading-snug">
            {activeM.objective}
          </div>

          <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-[#cbbca8]">
            <span className="truncate">{activeM.subObjective}</span>
            <span className="font-mono-num text-[#ffd24c] shrink-0 font-semibold">
              {activeM.distanceToTarget}m
            </span>
          </div>

          {activeM.racePos !== undefined && (
            <div className="mt-2 pt-1.5 border-t border-[#ffe0b2]/12 flex items-center justify-between text-xs font-mono-num">
              <span className="text-[#ffd24c] font-bold">
                POS {formatOrdinal(activeM.racePos)} / {activeM.raceTotal}
              </span>
              <span className="text-[#7dd3fc]">
                GATE {activeM.raceGate} / {activeM.raceGateTotal}
              </span>
            </div>
          )}

          {activeM.stealthAlertPct !== undefined && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] font-mono-num text-[#e7dac8] mb-0.5">
                <span>STEALTH ALERT</span>
                <span className={activeM.stealthAlertPct > 45 ? 'text-[#f87171] font-bold' : ''}>
                  {activeM.stealthAlertPct}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#2a241f] overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    activeM.stealthAlertPct > 55 ? 'bg-[#ef4444]' : 'bg-[#f59e0b]'
                  }`}
                  style={{ width: `${activeM.stealthAlertPct}%` }}
                />
              </div>
            </div>
          )}

          {activeM.healthPct !== undefined && activeM.healthLabel && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] font-mono-num text-[#e7dac8] mb-0.5">
                <span>{activeM.healthLabel.toUpperCase()}</span>
                <span>
                  {activeM.healthPct}%
                  {activeM.enemiesLeft !== undefined ? ` · ${activeM.enemiesLeft} Hostiles` : ''}
                </span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#2a241f] overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    activeM.healthPct > 50
                      ? 'bg-[#22c55e]'
                      : activeM.healthPct > 25
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#ef4444]'
                  }`}
                  style={{ width: `${activeM.healthPct}%` }}
                />
              </div>
            </div>
          )}

          {activeM.nitroPct !== undefined && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] font-mono-num text-[#bae6fd] mb-0.5">
                <span>NITRO BOOST (SHIFT)</span>
                <span>{activeM.nitroPct}%</span>
              </div>
              <div className="h-1.5 w-full rounded bg-[#1d2630] overflow-hidden">
                <div
                  className="h-full bg-[#38bdf8] transition-all duration-100"
                  style={{ width: `${activeM.nitroPct}%` }}
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* TOP-RIGHT HUD: Classic GTA SA / GTA 5 Cluster (Clock, Green Cash, Red Health, White Stamina, Fist Box, 5-Star Wanted) */}
      {showGameplayHud && (
        <section
          aria-label="Player status"
          className="fixed top-3 right-3 sm:top-4 sm:right-5 z-10 flex flex-col items-end gap-1.5 pointer-events-none"
        >
          <div className="flex items-start gap-2.5 px-3 py-2 rounded-lg bg-[#0d0b0a]/84 border border-[#ffe0b2]/18 shadow-xl">
            {/* Digital Clock, Bars & Green Cash Stack */}
            <div className="flex flex-col items-end min-w-[104px] sm:min-w-[126px]">
              <div className="flex items-baseline gap-2 leading-none">
                <span className="text-[10px] font-mono-num text-[#cbbca8]">
                  {hud.respect} REP
                </span>
                <span className="font-mono-num text-sm sm:text-base font-extrabold tracking-wider text-[#fff7eb]">
                  {hud.gameClock}
                </span>
              </div>

              {/* Bold Green GTA Cash Counter */}
              <div className="mt-0.5 font-mono-num text-base sm:text-xl font-black tracking-tight text-[#4ade80] leading-none">
                ৳{hud.taka.toLocaleString()}
              </div>

              {/* Red Health Bar */}
              <div
                title={`Health ${hud.playerHealth}%`}
                className="mt-1.5 w-full h-2 bg-[#2b1010] border border-black/80 overflow-hidden"
              >
                <div
                  className="h-full bg-[#dc2626] transition-all duration-150"
                  style={{ width: `${hud.playerHealth}%` }}
                />
              </div>

              {/* White Armor / Stamina Bar */}
              <div
                title={`Stamina ${hud.playerStamina}%`}
                className="mt-1 w-full h-1.5 bg-[#232528] border border-black/80 overflow-hidden"
              >
                <div
                  className="h-full bg-[#f1f5f9] transition-all duration-100"
                  style={{ width: `${hud.playerStamina}%` }}
                />
              </div>
            </div>

            {/* Classic Clickable Action / Fist Icon Box */}
            <button
              type="button"
              onClick={() => engineRef.current?.triggerPunchAction()}
              title={isDriving ? 'Sound horn / Special action' : 'Quick strike / action'}
              aria-label={isDriving ? 'Vehicle horn or action' : 'Fist action'}
              className="pointer-events-auto w-11 h-11 sm:w-12 sm:h-12 rounded-md bg-[#181411] hover:bg-[#27201b] border border-[#ffe0b2]/35 flex flex-col items-center justify-center text-[#fff5e4] cursor-pointer active:scale-95 transition-transform shrink-0"
            >
              {isHeli ? (
                <Plane className="w-5 h-5 text-[#7dd3fc]" />
              ) : isBoat ? (
                <Anchor className="w-5 h-5 text-[#7dd3fc]" />
              ) : isBike ? (
                <Bike className="w-5 h-5 text-[#fb7185]" />
              ) : isDriving ? (
                <Car className="w-5 h-5 text-[#ffd24c]" />
              ) : (
                <Hand className="w-5 h-5 text-[#f5ebdc]" />
              )}
              <span className="text-[8px] font-mono-num uppercase tracking-tighter text-[#cbbca8] mt-0.5 leading-none">
                {isDriving ? `${hud.speedKmh}` : 'FIST'}
              </span>
            </button>
          </div>

          {/* 5-Star Wanted Indicator (always subtle outlines or flashing red/blue when chased!) */}
          <div
            role="status"
            aria-label={`Wanted level ${hud.wanted.stars} of 5`}
            className={`px-2.5 py-1 rounded-md border flex flex-col items-end transition-colors ${
              hud.wanted.stars > 0
                ? hud.wanted.evading
                  ? 'bg-[#0e1620]/92 border-[#38bdf8]/70 shadow-lg w-[178px]'
                  : sirenFlash
                  ? 'bg-[#1a0d0e]/94 border-[#ef4444] shadow-lg w-[178px]'
                  : 'bg-[#0e1221]/94 border-[#3b82f6] shadow-lg w-[178px]'
                : 'bg-[#0d0b0a]/55 border-transparent'
            }`}
          >
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => {
                const lit = n <= hud.wanted.stars;
                return (
                  <Star
                    key={n}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                      lit
                        ? hud.wanted.evading
                          ? 'text-[#7dd3fc] fill-[#38bdf8]'
                          : sirenFlash
                          ? 'text-[#f87171] fill-[#ef4444]'
                          : 'text-[#60a5fa] fill-[#3b82f6]'
                        : 'text-[#665b50]/65'
                    }`}
                  />
                );
              })}
            </div>

            {hud.wanted.stars > 0 && (
              <div className="mt-1 w-full">
                <div className="flex items-center justify-between text-[9.5px] font-mono-num font-bold uppercase tracking-wide">
                  <span
                    className={
                      hud.wanted.force === 'bgb'
                        ? 'text-[#fde047]'
                        : hud.wanted.force === 'rab'
                        ? 'text-[#fbbf24]'
                        : 'text-[#93c5fd]'
                    }
                  >
                    {hud.wanted.force === 'bgb'
                      ? 'BGB LOCKDOWN'
                      : hud.wanted.force === 'rab'
                      ? 'RAB-11 UNIT'
                      : 'POLICE CHASE'}
                  </span>
                  <span className="text-[#e2e8f0]">{hud.wanted.unitCount}u</span>
                </div>
                {hud.wanted.bustedProgress > 2 ? (
                  <div className="mt-1">
                    <div className="text-[9px] font-mono-num font-bold text-[#f87171] uppercase">
                      BUSTED RISK {hud.wanted.bustedProgress}%
                    </div>
                    <div className="h-1.5 w-full rounded bg-[#2c1515] overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-[#ef4444]"
                        style={{ width: `${hud.wanted.bustedProgress}%` }}
                      />
                    </div>
                  </div>
                ) : hud.wanted.evading ? (
                  <div className="mt-1">
                    <div className="text-[9px] font-mono-num text-[#7dd3fc] uppercase">
                      {hud.wanted.inAlleyCover ? 'ALLEY COVER · 2×' : 'EVADING SEARCH'}
                    </div>
                    <div className="h-1 w-full rounded bg-[#1a2634] overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-[#38bdf8]"
                        style={{ width: `${hud.wanted.evadeProgress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-0.5 text-[9px] text-[#cbd5e1] text-right">
                    Evade zone or repaint
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pending Passive Income Quick-Collect Button */}
          {hud.pendingIncome >= 10 && (
            <button
              type="button"
              onClick={() => engineRef.current?.collectPropertyIncome()}
              className="pointer-events-auto px-2.5 py-1 rounded bg-[#122b1e]/92 hover:bg-[#166534] border border-[#4ade80]/55 text-[11px] font-mono-num font-bold text-[#86efac] flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Collect +৳{hud.pendingIncome.toLocaleString()}</span>
            </button>
          )}

          {/* Compact Vehicle HP & Speed / Altitude Bar when driving */}
          {(isLandVehicle || isHeli || isBoat) && (
            <div className="px-2.5 py-1.5 rounded bg-[#0d0b0a]/86 border border-[#ffe0b2]/18 w-[166px] sm:w-[184px]">
              <div className="flex items-center justify-between text-[10px] font-mono-num">
                <span className="text-[#e7dac8] font-semibold truncate">{driveLabel}</span>
                <span className="text-[#7dd3fc] font-bold">
                  {hud.speedKmh} km/h{isHeli ? ` · ${hud.altitudeM}m` : ''}
                </span>
              </div>
              {isLandVehicle && (
                <>
                  <div className="mt-1 h-1.5 w-full rounded bg-[#27211d] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        hud.vehicleHealth < 20
                          ? 'bg-[#ef4444]'
                          : hud.vehicleHealth < 50
                          ? 'bg-[#f59e0b]'
                          : 'bg-[#10b981]'
                      }`}
                      style={{ width: `${hud.vehicleHealth}%` }}
                    />
                  </div>
                  {hud.vehicleSmokeState !== 'none' && (
                    <div
                      className={`mt-0.5 text-[9px] font-mono-num font-bold text-right ${
                        hud.vehicleSmokeState === 'dark' ? 'text-[#f87171]' : 'text-[#fbbf24]'
                      }`}
                    >
                      {hud.vehicleSmokeState === 'dark'
                        ? `CRITICAL ${hud.vehicleHealth}%`
                        : `ENGINE SMOKE ${hud.vehicleHealth}%`}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {hud.chaaBoostLeft > 0 && (
            <div className="px-2 py-0.5 rounded bg-[#0f291e]/88 border border-[#34d399]/35 text-[10.5px] font-mono-num text-[#a7f3d0]">
              Chaa Boost · {Math.ceil(hud.chaaBoostLeft)}s
            </div>
          )}
        </section>
      )}

      {/* Rising Reward / Crossing Toast */}
      {toast && showGameplayHud && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`toast-rise fixed left-1/2 z-20 pointer-events-none px-4 py-2 rounded-lg bg-[#14110f]/94 border border-[#ffe0b2]/26 shadow-lg text-center whitespace-nowrap max-w-[92vw] ${
            activeM ? 'top-36 sm:top-32' : 'top-16 sm:top-6'
          }`}
        >
          <div
            className={`font-display text-sm font-bold leading-tight truncate ${
              toast.accent === 'emerald'
                ? 'text-[#6ee7b7]'
                : toast.accent === 'crimson'
                ? 'text-[#f87171]'
                : toast.accent === 'sky'
                ? 'text-[#7dd3fc]'
                : toast.accent === 'amber'
                ? 'text-[#ffb347]'
                : 'text-[#ffd24c]'
            }`}
          >
            {toast.title}
          </div>
          <div className="text-[11px] font-mono-num text-[#f0e4d2] mt-0.5 truncate">
            {toast.detail}
          </div>
        </div>
      )}

      {/* Active 6-Second Cash & Gold Bagging Progress Bar (zero backdrop-blur) */}
      {hud.activeLoot && !modalBlocking && !inCinemaIntro && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,360px)] rounded-lg bg-[#14110f]/95 border border-[#f59e0b]/75 shadow-2xl px-4 py-3"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-[#facc15] font-bold truncate">
              <Gem className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
              Bagging Gold &amp; Cash
            </span>
            <span className="text-[#fca5a5] font-bold shrink-0">
              {hud.activeLoot.secondsLeft.toFixed(1)}s
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <span className="text-xs font-semibold text-[#f8f1e7] truncate">
              {hud.activeLoot.storeName}
            </span>
            <span className="text-xs font-mono-num font-bold text-[#fde047] shrink-0">
              ৳{hud.activeLoot.estimatedLoot.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-sm bg-[#29211b] overflow-hidden border border-[#f59e0b]/30">
            <div
              className="h-full bg-[#eab308] transition-[width] duration-100 ease-linear"
              style={{ width: `${hud.activeLoot.progressPct}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#cbbca8]">
            <span>{hud.activeLoot.storeBn} · Stay near counter</span>
            <span className="text-[#f87171] font-semibold">ALARM ACTIVE</span>
          </div>
        </div>
      )}

      {/* Carried Stolen Loot Duffel Status Bar */}
      {hud.carriedLootTaka > 0 && !hud.activeLoot && !modalBlocking && !inCinemaIntro && (
        <div className="fixed bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-md bg-[#14110f]/94 border border-[#f59e0b]/55 shadow-lg flex items-center gap-2.5 text-[11px] whitespace-nowrap">
          <ShoppingBag className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
          <span className="font-mono-num font-bold text-[#fde047]">
            ৳{hud.carriedLootTaka.toLocaleString()} LOOT
          </span>
          <span className="text-[#786c5f]">|</span>
          {hud.wanted.stars > 0 ? (
            <span className="font-semibold tracking-wide text-[#f87171] uppercase">
              Escape Search Zone
            </span>
          ) : (
            <span className="font-semibold tracking-wide text-[#4ade80] uppercase">
              Stash at {hud.safehouseLabel.replace(' Safehouse', '')}
            </span>
          )}
        </div>
      )}

      {/* Contextual Action Prompt */}
      {hud.interactPrompt && !modalBlocking && !inCinemaIntro && (
        <div className="fixed bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => engineRef.current?.triggerInteract()}
            disabled={hud.interactPrompt.disabled}
            className={`px-4 py-2 rounded-lg border text-xs sm:text-sm font-semibold whitespace-nowrap shadow-lg transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd24c] ${
              hud.interactPrompt.disabled
                ? 'bg-[#1a1512]/92 border-[#ffe0b2]/20 text-[#cfc2b0] cursor-default'
                : hud.interactPrompt.action === 'loot_store'
                ? 'bg-[#991b1b] hover:bg-[#b91c1c] border-[#facc15] text-[#fef9c3] font-bold tracking-wide cursor-pointer'
                : hud.interactPrompt.action === 'bank_loot'
                ? 'bg-[#15803d] hover:bg-[#16a34a] border-[#fde047] text-[#fefce8] font-bold cursor-pointer'
                : hud.interactPrompt.action === 'mission_interact' ||
                  hud.interactPrompt.action === 'court_bail'
                ? 'bg-[#eab308] hover:bg-[#facc15] border-[#fef9c3] text-[#14110f] cursor-pointer'
                : hud.interactPrompt.action === 'property_desk'
                ? 'bg-[#16a34a] hover:bg-[#22c55e] border-[#86efac] text-white cursor-pointer'
                : hud.interactPrompt.action === 'style_shop'
                ? 'bg-[#db2777] hover:bg-[#ec4899] border-[#fbcfe8] text-white cursor-pointer'
                : hud.interactPrompt.action === 'hospital_heal'
                ? 'bg-[#059669] hover:bg-[#10b981] border-[#a7f3d0] text-white cursor-pointer'
                : hud.interactPrompt.action === 'thana_bail'
                ? 'bg-[#1d4ed8] hover:bg-[#2563eb] border-[#93c5fd] text-white cursor-pointer'
                : hud.interactPrompt.action === 'garage_chashara' ||
                  hud.interactPrompt.action === 'garage_fatullah'
                ? 'bg-[#dc2626] hover:bg-[#ef4444] border-[#fecaca] text-white cursor-pointer'
                : hud.interactPrompt.action === 'showroom_stand'
                ? 'bg-[#0284c7] hover:bg-[#0ea5e9] border-[#bae6fd] text-white cursor-pointer'
                : hud.interactPrompt.action === 'elevator_call'
                ? 'bg-[#1e293b] hover:bg-[#334155] border-[#38bdf8] text-[#e0f2fe] cursor-pointer'
                : hud.interactPrompt.action === 'restaurant_order'
                ? 'bg-[#b45309] hover:bg-[#d97706] border-[#fde68a] text-[#fffbeb] cursor-pointer'
                : hud.interactPrompt.action === 'tong'
                ? 'bg-[#b45309]/95 hover:bg-[#c9620f] border-[#fde68a]/65 text-[#fffbeb] cursor-pointer'
                : 'bg-[#0369a1]/95 hover:bg-[#0284c7] border-[#bae6fd]/65 text-[#f0f9ff] cursor-pointer'
            }`}
          >
            {hud.interactPrompt.action === 'loot_store' ? (
              <Gem className="w-4 h-4 shrink-0 text-[#facc15]" />
            ) : hud.interactPrompt.action === 'bank_loot' ? (
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#fde047]" />
            ) : hud.interactPrompt.action === 'mission_interact' ? (
              <Sparkles className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'property_desk' ? (
              <Building2 className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'style_shop' ? (
              <Shirt className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'showroom_stand' ? (
              <Car className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'elevator_call' ? (
              <ArrowUpDown className="w-4 h-4 shrink-0 text-[#38bdf8]" />
            ) : hud.interactPrompt.action === 'restaurant_order' ? (
              <UtensilsCrossed className="w-4 h-4 shrink-0 text-[#fde68a]" />
            ) : hud.interactPrompt.action === 'hospital_heal' ? (
              <HeartPulse className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'garage_chashara' ||
              hud.interactPrompt.action === 'garage_fatullah' ? (
              <Wrench className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'court_bail' ||
              hud.interactPrompt.action === 'thana_bail' ? (
              <Gavel className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'tong' ? (
              <Coffee className="w-4 h-4 shrink-0" />
            ) : hud.interactPrompt.action === 'speedboat_mayadip' ? (
              <Ship className="w-4 h-4 shrink-0" />
            ) : (
              <Anchor className="w-4 h-4 shrink-0" />
            )}
            <span>{hud.interactPrompt.label}</span>
          </button>
        </div>
      )}

      {/* Automatic / Toggleable Mobile Multi-Touch Controls */}
      {showTouchPad && !modalBlocking && !inCinemaIntro && (
        <MobileControls
          onMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
          onRunChange={(r) => engineRef.current?.setTouchRunning(r)}
          onAscendChange={(a) => engineRef.current?.setTouchAscend(a)}
          onDescendChange={(d) => engineRef.current?.setTouchDescend(d)}
          onJump={() => engineRef.current?.triggerJump()}
          onHorn={() => engineRef.current?.triggerHorn()}
          onInteract={() => engineRef.current?.triggerInteract()}
          onToggleVehicle={() => engineRef.current?.toggleEnterExitVehicle()}
          driveMode={hud.driveMode}
          interactPrompt={hud.interactPrompt}
          hasCombatAction={hasCombatAction}
          vehicleLocked={activeM !== null || hud.isRidingBoat}
        />
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      {showGameplayHud && (
        <div
          className={`fixed bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center transition-transform duration-200 ease-out max-w-[96vw] ${
            dockOpen ? 'translate-y-[-10px]' : 'translate-y-[calc(100%-26px)]'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            aria-expanded={dockOpen}
            className="px-3 py-0.5 rounded-t-md bg-[#120f0d]/88 border border-b-0 border-[#ffe0b2]/20 text-[10.5px] font-medium text-[#e7dac8] hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3 h-3" />
                <span>Hide Bar</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3" />
                <span>Bar</span>
              </>
            )}
          </button>

          <nav
            aria-label="Game controls"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#120f0d]/92 border border-[#ffe0b2]/20 shadow-xl overflow-x-auto max-w-[96vw]"
          >
            <button
              type="button"
              onClick={() => {
                setGpsOpen(false);
                setEmpireState((s) => ({ ...s, open: false }));
                setMissionsOpen(true);
              }}
              className="px-2.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-[#d97706] hover:bg-[#ea840c] border border-[#fde68a]/65 text-[#fffbeb]"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Missions</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGpsOpen(false);
                setMissionsOpen(false);
                setEmpireState({ open: true, tab: 'properties', focusId: null });
              }}
              title="Properties, Vehicle Showroom & Style Shop (B)"
              className="px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-[#143324] hover:bg-[#1a4531] border border-[#4ade80]/40 text-[#dcfce7]"
            >
              <Building2 className="w-3.5 h-3.5 text-[#4ade80]" />
              <span>Empire</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMissionsOpen(false);
                setEmpireState((s) => ({ ...s, open: false }));
                setGpsOpen(true);
              }}
              title="Full GPS Map (M)"
              className="px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-[#2a221b] hover:bg-[#3a2f25] border border-[#ffe0b2]/22 text-[#fff5e4]"
            >
              <Map className="w-3.5 h-3.5 text-[#ffd24c]" />
              <span>Map</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.cycleDriveMode()}
              disabled={hud.isRidingBoat || activeM !== null}
              title="Cycle unlocked vehicles (V) · Enter/Exit (F)"
              className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border ${
                hud.isRidingBoat || activeM !== null
                  ? 'bg-[#1c1714] border-[#ffe0b2]/14 text-[#b5a796] cursor-default'
                  : hud.driveMode === 'supercar' || hud.driveMode === 'motorbike'
                  ? 'bg-[#991b1b] border-[#fca5a5]/55 text-[#fef2f2] hover:bg-[#b91c1c] cursor-pointer'
                  : hud.driveMode === 'car' || hud.driveMode === 'suv'
                  ? 'bg-[#1e3a5f] border-[#93c5fd]/45 text-[#eff6ff] hover:bg-[#254977] cursor-pointer'
                  : hud.driveMode === 'cng'
                  ? 'bg-[#0f5c3a] border-[#6ee7b7]/45 text-[#ecfdf5] hover:bg-[#137048] cursor-pointer'
                  : 'bg-[#241f1c] border-[#ffe0b2]/18 text-[#f5ebdc] hover:bg-[#312a26] cursor-pointer'
              }`}
            >
              {isHeli ? (
                <Plane className="w-3.5 h-3.5" />
              ) : isBoat ? (
                <Anchor className="w-3.5 h-3.5" />
              ) : isBike ? (
                <Bike className="w-3.5 h-3.5" />
              ) : isDriving ? (
                <Car className="w-3.5 h-3.5" />
              ) : (
                <Footprints className="w-3.5 h-3.5" />
              )}
              <span>{driveLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleLightingMode()}
              title="Toggle Sunny Day (12:00) / Night (N)"
              className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                isNight
                  ? 'bg-[#1e2d4d] border-[#93c5fd]/40 text-[#e0f2fe] hover:bg-[#263861]'
                  : 'bg-[#0c4a6e] border-[#7dd3fc]/45 text-[#e0f2fe] hover:bg-[#075985]'
              }`}
            >
              {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isNight ? 'Day' : 'Night'}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleWeather()}
              aria-pressed={hud.weather === 'rain'}
              title="Toggle Monsoon Rain (R)"
              className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                hud.weather === 'rain'
                  ? 'bg-[#0c4a6e] border-[#7dd3fc]/55 text-[#e0f2fe] hover:bg-[#075985]'
                  : 'bg-[#241f1c] border-[#ffe0b2]/16 text-[#e7dac8] hover:bg-[#312a26]'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rain</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.escalateWantedStar()}
              disabled={activeM !== null}
              title="Escalate Wanted Level (K)"
              className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border ${
                activeM !== null
                  ? 'bg-[#1c1714] border-[#ffe0b2]/12 text-[#8e8172] cursor-default'
                  : hud.wanted.stars > 0
                  ? 'bg-[#7f1d1d] hover:bg-[#991b1b] border-[#fca5a5]/55 text-[#fef2f2] cursor-pointer'
                  : 'bg-[#241f1c] hover:bg-[#3a1f1f] border-[#ffe0b2]/16 text-[#e7dac8] cursor-pointer'
              }`}
            >
              <Siren className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {hud.wanted.stars > 0 ? `${hud.wanted.stars}★+` : 'Chase'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleAudio()}
              aria-pressed={hud.audioEnabled}
              title="Toggle Sound (U)"
              className={`p-2 rounded-lg text-xs font-medium flex items-center justify-center shrink-0 transition-colors cursor-pointer border ${
                hud.audioEnabled
                  ? 'bg-[#0f5c3a] border-[#6ee7b7]/40 text-[#ecfdf5] hover:bg-[#137048]'
                  : 'bg-[#241f1c] border-[#ffe0b2]/16 text-[#e7dac8] hover:bg-[#312a26]'
              }`}
            >
              {hud.audioEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowTouchPad((prev) => !prev)}
              aria-pressed={showTouchPad}
              title="Toggle On-Screen Touch Controls"
              className={`p-2 rounded-lg text-xs font-medium flex items-center justify-center shrink-0 transition-colors cursor-pointer border ${
                showTouchPad
                  ? 'bg-[#3b2f23] border-[#ffd24c]/45 text-[#fff0cf]'
                  : 'bg-[#241f1c] border-[#ffe0b2]/16 text-[#e7dac8] hover:bg-[#312a26]'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.cycleGraphicsQuality()}
              title={`Graphics: ${GRAPHICS_PRESETS[hud.graphicsQuality].label} (${GRAPHICS_PRESETS[hud.graphicsQuality].note}) — tap to switch`}
              aria-label={`Cycle graphics quality, currently ${GRAPHICS_PRESETS[hud.graphicsQuality].label}`}
              className={`px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                hud.graphicsQuality === 'smooth'
                  ? 'bg-[#11423e] hover:bg-[#15544f] border-[#5eead4]/45 text-[#ccfbf1]'
                  : hud.graphicsQuality === 'standard'
                  ? 'bg-[#0c4a6e] hover:bg-[#075985] border-[#7dd3fc]/45 text-[#e0f2fe]'
                  : 'bg-[#78350f] hover:bg-[#92400e] border-[#fde68a]/50 text-[#fef3c7]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span>{GRAPHICS_PRESETS[hud.graphicsQuality].shortLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.openMainMenu()}
              title="Main Menu & Graphics Settings (P)"
              className="px-2.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border bg-[#201b18] hover:bg-[#2f2823] border-[#ffe0b2]/18 text-[#e7dac8]"
            >
              <Menu className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Menu</span>
            </button>
          </nav>
        </div>
      )}

      {/* AAA Cinematic Mission Intro / Complete / Failed Banner */}
      <MissionBanner
        banner={hud.missionBanner}
        onDismiss={() => engineRef.current?.dismissMissionBanner()}
        onRetry={(id) => engineRef.current?.startMission(id)}
        onNextMission={(id) => engineRef.current?.startMission(id)}
      />

      {/* 5 High-Stakes Missions Select Modal */}
      <MissionSelectModal
        isOpen={missionsOpen}
        onClose={() => setMissionsOpen(false)}
        onLaunch={(id) => engineRef.current?.startMission(id)}
        onAbortActive={() => engineRef.current?.abortMission()}
        activeMissionId={activeM?.id ?? null}
        completedMissions={hud.completedMissions}
      />

      {/* Empire Modal: Properties, Vehicle Showroom & Style Shop */}
      <EmpireModal
        isOpen={empireState.open}
        initialTab={empireState.tab}
        focusPropertyId={empireState.focusId}
        onClose={() => setEmpireState((s) => ({ ...s, open: false }))}
        taka={hud.taka}
        ownedProperties={hud.ownedProperties}
        pendingIncome={hud.pendingIncome}
        incomePerMin={hud.incomePerMin}
        ownedVehicles={hud.ownedVehicles}
        activeDriveMode={hud.driveMode}
        activeOutfitId={hud.activeOutfitId}
        sunglassesEquipped={hud.sunglassesEquipped}
        onBuyProperty={(id) =>
          engineRef.current?.buyProperty(id) ?? { ok: false, message: 'Unavailable' }
        }
        onCollectIncome={() =>
          engineRef.current?.collectPropertyIncome() ?? {
            ok: false,
            amount: 0,
            message: 'Unavailable',
          }
        }
        onBuyOrSpawnVehicle={(mode) =>
          engineRef.current?.buyOrSpawnVehicle(mode) ?? { ok: false, message: 'Unavailable' }
        }
        onBuyOrEquipOutfit={(id) =>
          engineRef.current?.buyOrEquipOutfit(id) ?? { ok: false, message: 'Unavailable' }
        }
        onToggleSunglasses={() =>
          engineRef.current?.toggleSunglasses() ?? {
            ok: false,
            equipped: false,
            message: 'Unavailable',
          }
        }
        onSetWaypoint={(wp) => engineRef.current?.setGpsWaypoint(wp)}
        onTeleport={(id) => engineRef.current?.fastTravelTo(id)}
      />

      {/* Enterable Interior Action Modal: Luxury Showrooms, Glass Elevators & Rooftop Restaurants */}
      <InteriorActionModal
        modal={interiorModal}
        onClose={() => setInteriorModal(null)}
        taka={hud.taka}
        playerHealth={hud.playerHealth}
        playerStamina={hud.playerStamina}
        ownedVehicles={hud.ownedVehicles}
        onBuyOrSpawnStand={(standId, paintHex) =>
          engineRef.current?.buyOrSpawnShowroomStand(standId, paintHex) ?? {
            ok: false,
            message: 'Unavailable',
          }
        }
        onSelectElevatorFloor={(elevatorId, floorIdx) =>
          engineRef.current?.selectElevatorFloor(elevatorId, floorIdx)
        }
        onOrderFood={(itemId, venueName) =>
          engineRef.current?.orderRestaurantFood(itemId, venueName) ?? {
            ok: false,
            message: 'Unavailable',
          }
        }
      />

      {/* Full-Screen Interactive GPS & Pause Map Modal */}
      <GpsMapModal
        isOpen={gpsOpen}
        onClose={() => setGpsOpen(false)}
        onTeleport={(id) => engineRef.current?.fastTravelTo(id)}
        onSetWaypoint={(wp) => engineRef.current?.setGpsWaypoint(wp)}
        onLaunchMission={(id) => engineRef.current?.startMission(id)}
        gpsWaypoint={hud.gpsWaypoint}
        ownedProperties={hud.ownedProperties}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        playerYaw={hud.playerYaw}
        currentUpazila={hud.currentUpazila}
        collectedIds={hud.collectedIds}
        completedMissions={hud.completedMissions}
      />

      {/* Repair & Paint Garage Modal */}
      <GarageModal
        garage={openGarage}
        onClose={() => setOpenGarage(null)}
        taka={hud.taka}
        driveMode={hud.driveMode}
        vehicleHealth={hud.vehicleHealth}
        vehiclePaintHex={hud.vehiclePaintHex}
        wantedStars={hud.wanted.stars}
        repairCost={engineRef.current?.getRepairCost() ?? 0}
        onRepair={() => engineRef.current?.repairVehicle() ?? { ok: false, message: 'Unavailable' }}
        onPaint={(swatchId) =>
          engineRef.current?.paintVehicle(swatchId) ?? {
            ok: false,
            message: 'Unavailable',
            clearedStars: 0,
          }
        }
        onBundle={(swatchId) =>
          engineRef.current?.repairAndPaintBundle(swatchId) ?? { ok: false, message: 'Unavailable' }
        }
      />

      {/* Court & Police Station Case (মামলা) Bail Modal */}
      <LegalModal
        venue={openLegalVenue}
        onClose={() => setOpenLegalVenue(null)}
        taka={hud.taka}
        activeCases={hud.activeCases}
        onPayBail={(venueId) =>
          engineRef.current?.payBailAtVenue(venueId) ?? { ok: false, message: 'Unavailable' }
        }
      />

      {/* Dramatic GTA-Style BUSTED / Case (মামলা) Filed Overlay */}
      {hud.bustedBanner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Arrested and Case Filed"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a0707]/88"
        >
          <div className="w-full max-w-[440px] rounded-xl bg-[#160f0f] border border-[#ef4444]/60 shadow-2xl p-6 text-center space-y-3.5">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-[#f87171] font-bold">
              {hud.bustedBanner.forceName} · {hud.bustedBanner.stars}★ Arrest
            </div>
            <h2 className="font-display text-4xl font-extrabold tracking-wider text-[#ef4444]">
              BUSTED
            </h2>
            <p className="text-xs text-[#e2d4c5]">
              Active <strong>Case (মামলা)</strong> registered on your district record.
            </p>
            <div className="p-3.5 rounded-lg bg-[#221414] border border-[#f87171]/30 text-left space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono-num">
                <span className="text-[#fca5a5] font-semibold">{hud.bustedBanner.caseNumber}</span>
                <span className="text-[#fde047] font-bold">
                  Bail: ৳{hud.bustedBanner.bailFee.toLocaleString()}
                </span>
              </div>
              <div className="text-sm font-semibold text-white">{hud.bustedBanner.charge}</div>
              <div className="text-xs text-[#cbbca8]">{hud.bustedBanner.chargeBn}</div>
              {hud.bustedBanner.confiscatedLoot && hud.bustedBanner.confiscatedLoot > 0 && (
                <div className="pt-1.5 mt-1.5 border-t border-[#f87171]/25 flex items-center justify-between text-[11px] font-mono-num">
                  <span className="text-[#fca5a5]">Confiscated Stolen Loot</span>
                  <span className="text-[#f87171] font-bold">
                    -৳{hud.bustedBanner.confiscatedLoot.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-[#b9aa96]">
              Released outside <strong>{hud.bustedBanner.releasedAt}</strong>. Walk up to the Bail
              Desk to clear your মামলা with legal fees.
            </p>
            <button
              type="button"
              onClick={() => engineRef.current?.dismissBustedBanner()}
              className="w-full py-2.5 rounded-lg bg-[#dc2626] hover:bg-[#ef4444] border border-[#fca5a5]/60 text-white text-xs font-bold tracking-wide cursor-pointer transition-colors"
            >
              Continue at {hud.bustedBanner.releasedAt}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
