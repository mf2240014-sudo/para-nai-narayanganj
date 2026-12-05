import {
  Anchor,
  Car,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Coffee,
  Crosshair,
  Footprints,
  Gamepad2,
  Gavel,
  Map,
  Moon,
  Plane,
  Scale,
  Ship,
  Siren,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GarageModal } from './components/GarageModal';
import { GpsMapModal } from './components/GpsMapModal';
import { LegalModal } from './components/LegalModal';
import { MissionBanner } from './components/MissionBanner';
import { MissionSelectModal } from './components/MissionSelectModal';
import { MobileControls } from './components/MobileControls';
import { ShonarParaEngine } from './game/engine';
import { MISSION_CATALOG } from './game/missions';
import type { GarageDef, HudSnapshot, HudToast, LegalVenueDef } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  taka: 1000,
  respect: 0,
  chaaPoints: 0,
  spotsFound: 0,
  totalSpots: 30,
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
  activeChunks: 0,
  totalChunks: 0,
  webglLost: false,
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

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ShonarParaEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [toast, setToast] = useState<HudToast | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [gpsOpen, setGpsOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [openGarage, setOpenGarage] = useState<GarageDef | null>(null);
  const [openLegalVenue, setOpenLegalVenue] = useState<LegalVenueDef | null>(null);
  const [showTouchPad, setShowTouchPad] = useState<boolean>(() => detectTouchViewport());
  const [sirenFlash, setSirenFlash] = useState(false);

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
        setOpenLegalVenue(null);
        setOpenGarage(garage);
      },
      onOpenLegalVenue: (venue) => {
        setGpsOpen(false);
        setMissionsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(venue);
      },
    });

    engine.setMinimapCanvas(minimapRef.current);
    engineRef.current = engine;

    const handleFirstTouch = () => {
      setShowTouchPad(true);
    };
    const handleShortcuts = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyJ' && !e.repeat) {
        e.preventDefault();
        setGpsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setMissionsOpen((prev) => !prev);
      } else if (e.code === 'KeyG' && !e.repeat) {
        e.preventDefault();
        setMissionsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(null);
        setGpsOpen((prev) => !prev);
      } else if (e.code === 'KeyH' && !e.repeat) {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        setGpsOpen(false);
        setMissionsOpen(false);
        setOpenGarage(null);
        setOpenLegalVenue(null);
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
    gpsOpen ||
    missionsOpen ||
    openGarage !== null ||
    openLegalVenue !== null ||
    hud.bustedBanner !== null ||
    hud.missionBanner?.kind === 'complete' ||
    hud.missionBanner?.kind === 'failed';
  useEffect(() => {
    engineRef.current?.setPausedInput(modalBlocking);
  }, [modalBlocking]);

  const isNight = hud.lightingMode === 'night';
  const isHeli = hud.driveMode === 'helicopter';
  const isBoat = hud.driveMode === 'armored_boat';
  const isDriving = hud.driveMode !== 'foot';
  const driveLabel =
    hud.driveMode === 'helicopter'
      ? 'Heli'
      : hud.driveMode === 'armored_boat'
      ? 'Patrol Boat'
      : hud.driveMode === 'supercar'
      ? 'Supercar'
      : hud.driveMode === 'car'
      ? 'Car'
      : hud.driveMode === 'cng'
      ? 'CNG'
      : 'On Foot';

  const activeM = hud.activeMission;
  const inCinemaIntro = hud.missionBanner?.kind === 'intro';
  const hasCombatAction = Boolean(activeM?.actionHint);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#1a1412] text-[#f8f1e7] select-none">
      {/* Isolated WebGL canvas container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Shonar Para Narayanganj 3D open world"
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

      {/* Top-Left Brand, Current Upazila & Unboxed Cash / Respect HUD */}
      {!inCinemaIntro && (
        <section
          aria-label="District progress"
          className="fixed top-3 left-3 sm:top-4 sm:left-5 z-10 pointer-events-none px-3.5 py-2.5 rounded-lg bg-[#14110f]/86 border border-[#ffe0b2]/20 shadow-md max-w-[66vw]"
        >
          <div className="flex items-baseline gap-2 whitespace-nowrap truncate">
            <h1 className="font-display text-base sm:text-lg font-bold tracking-tight leading-tight text-[#fff5e4]">
              Shonar Para
            </h1>
            <span aria-hidden="true" className="text-[#ffe0b2]/35 text-xs">
              ·
            </span>
            <span className="text-xs font-medium text-[#e9dcc9] truncate">
              {hud.currentUpazilaName}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] font-mono-num text-[#e9dcc9] whitespace-nowrap">
            <span className="text-[#ffd24c] font-semibold">৳ {hud.taka.toLocaleString()}</span>
            <span aria-hidden="true" className="text-[#ffe0b2]/35">
              ·
            </span>
            <span className="text-[#c084fc] font-semibold">{hud.respect} REP</span>
            <span aria-hidden="true" className="text-[#ffe0b2]/35">
              ·
            </span>
            <span>
              {hud.completedMissions.length}/{MISSION_CATALOG.length} Ops
            </span>
            {(isDriving || hud.isRidingBoat) && (
              <>
                <span aria-hidden="true" className="text-[#ffe0b2]/35">
                  ·
                </span>
                <span className="text-[#7dd3fc] font-semibold">{hud.speedKmh} km/h</span>
              </>
            )}
            {isHeli && (
              <>
                <span aria-hidden="true" className="text-[#ffe0b2]/35">
                  ·
                </span>
                <span className="text-[#fde047] font-semibold">ALT {hud.altitudeM}m</span>
              </>
            )}
          </div>

          {/* Live Land Vehicle Health Bar & Smoke Warning */}
          {(hud.driveMode === 'car' || hud.driveMode === 'supercar' || hud.driveMode === 'cng') && (
            <div className="mt-1.5 pt-1.5 border-t border-[#ffe0b2]/12">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num">
                <span className="text-[#d6c9b8] flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-xs border border-white/40 inline-block"
                    style={{ backgroundColor: hud.vehiclePaintHex }}
                  />
                  VEHICLE HP
                </span>
                <span
                  className={
                    hud.vehicleHealth < 20
                      ? 'text-[#f87171] font-bold'
                      : hud.vehicleHealth < 50
                      ? 'text-[#fbbf24] font-semibold'
                      : 'text-[#6ee7b7]'
                  }
                >
                  {hud.vehicleHealth}%
                  {hud.vehicleSmokeState === 'dark'
                    ? ' · CRITICAL'
                    : hud.vehicleSmokeState === 'white'
                    ? ' · SMOKE'
                    : ''}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full rounded bg-[#27211d] overflow-hidden">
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
            </div>
          )}

          {hud.chaaBoostLeft > 0 && (
            <div className="mt-1 text-[11px] font-mono-num text-[#a7f3d0] whitespace-nowrap">
              Chaa Boost · {Math.ceil(hud.chaaBoostLeft)}s
            </div>
          )}

          {/* Active Court Case (মামলা) HUD Strip — click to fast-travel straight to Judge Court */}
          {hud.activeCases.length > 0 && (
            <button
              type="button"
              onClick={() => engineRef.current?.fastTravelTo('judge_court')}
              title="Click to teleport to Narayanganj Judge Court to pay bail"
              className="pointer-events-auto mt-1.5 w-full flex items-center justify-between gap-2 px-2 py-1 rounded bg-[#2c1215] hover:bg-[#3f181c] border border-[#f87171]/50 text-[11px] text-[#fecaca] cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-1 font-semibold truncate">
                <Scale className="w-3 h-3 text-[#facc15] shrink-0" />
                <span>
                  Case (মামলা): {hud.activeCases.length}
                </span>
              </span>
              <span className="font-mono-num text-[#fde047] font-bold shrink-0">
                ৳{hud.totalBailFee.toLocaleString()} · Court →
              </span>
            </button>
          )}
        </section>
      )}

      {/* Dynamic Active AAA Mission Objective Tracker */}
      {activeM && !inCinemaIntro && (
        <section
          aria-label="Active mission objective"
          className="fixed top-[76px] left-3 sm:top-4 sm:left-1/2 sm:-translate-x-1/2 z-10 w-[min(340px,64vw)] sm:w-[360px] px-3.5 py-2.5 rounded-lg bg-[#120f0d]/90 border border-[#ffd24c]/38 shadow-lg"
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

          {/* Contextual Live Telemetry Bars */}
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
                  {activeM.enemiesLeft !== undefined
                    ? ` · ${activeM.enemiesLeft} Hostiles`
                    : ''}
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

      {/* Top-Right Clickable Radar Mini-Map */}
      {!inCinemaIntro && (
        <aside
          aria-label="Local radar mini-map"
          className="fixed top-3 right-3 sm:top-4 sm:right-5 z-10 flex flex-col items-end gap-1"
        >
          <button
            type="button"
            onClick={() => {
              setMissionsOpen(false);
              setGpsOpen(true);
            }}
            aria-label="Open Narayanganj GPS Map"
            title="Open GPS & Fast Travel Map (G)"
            className="relative p-1 rounded-lg bg-[#14110f]/86 hover:bg-[#1e1915] border border-[#ffe0b2]/22 hover:border-[#ffd24c]/55 shadow-md cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
          >
            <canvas
              ref={minimapRef}
              width={136}
              height={136}
              className="block w-[92px] h-[92px] sm:w-[126px] sm:h-[126px] rounded-[5px]"
            />
            <span
              aria-hidden="true"
              className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[9px] font-mono-num font-semibold text-[#fff5e4]/85"
            >
              N
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-1.5 right-2 text-[9px] font-medium text-[#ffd24c]/90 bg-[#14110f]/80 px-1 rounded"
            >
              GPS
            </span>
          </button>

          <div className="pointer-events-none px-2 py-0.5 rounded bg-[#14110f]/82 border border-[#ffe0b2]/16 text-[11px] text-[#e7dac8] whitespace-nowrap max-w-[152px] sm:max-w-[196px] truncate">
            <span>{activeM ? activeM.zone : hud.nearestLabel}</span>
            <span aria-hidden="true" className="mx-1 text-[#ffe0b2]/40">
              ·
            </span>
            <span className="font-mono-num text-[#ffd24c]">
              {activeM
                ? `${activeM.distanceToTarget}m`
                : hud.nearestDistance >= 1000
                ? `${(hud.nearestDistance / 1000).toFixed(1)}km`
                : `${hud.nearestDistance}m`}
            </span>
          </div>

          {/* GTA-Style Multi-Tier 5-Star Wanted Chase Display (Police / RAB-11 / BGB) */}
          {hud.wanted.stars > 0 && (
            <div
              role="status"
              aria-label={`Wanted level ${hud.wanted.stars} of 5 by ${hud.wanted.forceLabel}`}
              className={`pointer-events-none mt-0.5 px-2.5 py-1.5 rounded-lg bg-[#120e0e]/92 border shadow-lg w-[148px] sm:w-[172px] transition-colors ${
                hud.wanted.evading
                  ? 'border-[#38bdf8]/65'
                  : sirenFlash
                  ? 'border-[#ef4444]'
                  : 'border-[#3b82f6]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                {[1, 2, 3, 4, 5].map((n) => {
                  const lit = n <= hud.wanted.stars;
                  return (
                    <Star
                      key={n}
                      className={`w-4 h-4 ${
                        lit
                          ? hud.wanted.evading
                            ? 'text-[#7dd3fc] fill-[#38bdf8]'
                            : sirenFlash
                            ? 'text-[#f87171] fill-[#ef4444]'
                            : 'text-[#60a5fa] fill-[#3b82f6]'
                          : 'text-[#443c36]'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] font-mono-num font-bold uppercase tracking-wide">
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
                    {hud.wanted.inAlleyCover ? 'ALLEY COVER · 2× CLEAR' : 'EVADING SEARCH ZONE'}
                  </div>
                  <div className="h-1 w-full rounded bg-[#1a2634] overflow-hidden mt-0.5">
                    <div
                      className="h-full bg-[#38bdf8]"
                      style={{ width: `${hud.wanted.evadeProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-0.5 text-[9px] text-[#cbd5e1] leading-tight">
                  Escape flashing zone or repaint
                </div>
              )}
            </div>
          )}
        </aside>
      )}

      {/* Rising Reward / Crossing Toast */}
      {toast && !inCinemaIntro && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`toast-rise fixed left-1/2 z-20 pointer-events-none px-4 py-2 rounded-lg bg-[#14110f]/94 border border-[#ffe0b2]/26 shadow-lg text-center whitespace-nowrap max-w-[92vw] ${
            activeM ? 'top-36 sm:top-32' : 'top-20'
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

      {/* Contextual Action Prompt (Mission Objective / Mamar Tong Chaa / Ferries / Speedboat) */}
      {hud.interactPrompt && !modalBlocking && !inCinemaIntro && (
        <div className="fixed bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => engineRef.current?.triggerInteract()}
            disabled={hud.interactPrompt.disabled}
            className={`px-4 py-2 rounded-lg border text-xs sm:text-sm font-semibold whitespace-nowrap shadow-lg transition-colors flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd24c] ${
              hud.interactPrompt.disabled
                ? 'bg-[#1a1512]/90 border-[#ffe0b2]/20 text-[#cfc2b0] cursor-default'
                : hud.interactPrompt.action === 'mission_interact' ||
                  hud.interactPrompt.action === 'court_bail'
                ? 'bg-[#eab308] hover:bg-[#facc15] border-[#fef9c3] text-[#14110f] cursor-pointer'
                : hud.interactPrompt.action === 'thana_bail'
                ? 'bg-[#1d4ed8] hover:bg-[#2563eb] border-[#93c5fd] text-white cursor-pointer'
                : hud.interactPrompt.action === 'garage_chashara' ||
                  hud.interactPrompt.action === 'garage_fatullah'
                ? 'bg-[#0891b2] hover:bg-[#06b6d4] border-[#a5f3fc] text-white cursor-pointer'
                : hud.interactPrompt.action === 'tong'
                ? 'bg-[#b45309]/95 hover:bg-[#c9620f] border-[#fde68a]/65 text-[#fffbeb] cursor-pointer'
                : 'bg-[#0369a1]/95 hover:bg-[#0284c7] border-[#bae6fd]/65 text-[#f0f9ff] cursor-pointer'
            }`}
          >
            {hud.interactPrompt.action === 'mission_interact' ? (
              <Sparkles className="w-4 h-4 shrink-0" />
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
          driveMode={hud.driveMode}
          interactPrompt={hud.interactPrompt}
          hasCombatAction={hasCombatAction}
        />
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      {!inCinemaIntro && (
        <div
          className={`fixed bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center transition-transform duration-200 ease-out max-w-[96vw] ${
            dockOpen ? 'translate-y-[-12px]' : 'translate-y-[calc(100%-28px)]'
          }`}
        >
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            aria-expanded={dockOpen}
            className="px-3 py-1 rounded-t-md bg-[#14110f]/88 border border-b-0 border-[#ffe0b2]/20 text-[11px] font-medium text-[#e7dac8] hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Controls</span>
              </>
            )}
          </button>

          <nav
            aria-label="Game controls"
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-xl bg-[#14110f]/90 border border-[#ffe0b2]/20 shadow-xl overflow-x-auto max-w-[96vw]"
          >
            <button
              type="button"
              onClick={() => {
                setGpsOpen(false);
                setMissionsOpen(true);
              }}
              className="px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-[#d97706] hover:bg-[#ea840c] border border-[#fde68a]/65 text-[#fffbeb] focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Missions</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMissionsOpen(false);
                setGpsOpen(true);
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer bg-[#2a221b] hover:bg-[#3a2f25] border border-[#ffe0b2]/22 text-[#fff5e4] focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
            >
              <Map className="w-3.5 h-3.5 text-[#ffd24c]" />
              <span>GPS Map</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.cycleDriveMode()}
              disabled={hud.isRidingBoat || activeM !== null}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
                hud.isRidingBoat || activeM !== null
                  ? 'bg-[#1c1714] border-[#ffe0b2]/14 text-[#b5a796] cursor-default'
                  : hud.driveMode === 'supercar'
                  ? 'bg-[#991b1b] border-[#fca5a5]/55 text-[#fef2f2] hover:bg-[#b91c1c] cursor-pointer'
                  : hud.driveMode === 'car'
                  ? 'bg-[#7f1d1d] border-[#fca5a5]/40 text-[#fef2f2] hover:bg-[#991b1b] cursor-pointer'
                  : hud.driveMode === 'cng'
                  ? 'bg-[#0f5c3a] border-[#6ee7b7]/45 text-[#ecfdf5] hover:bg-[#137048] cursor-pointer'
                  : 'bg-[#241f1c] border-[#ffe0b2]/18 text-[#f5ebdc] hover:bg-[#312a26] cursor-pointer'
              }`}
            >
              {isHeli ? (
                <Plane className="w-3.5 h-3.5" />
              ) : isBoat ? (
                <Anchor className="w-3.5 h-3.5" />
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
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
                isNight
                  ? 'bg-[#1e2d4d] border-[#93c5fd]/40 text-[#e0f2fe] hover:bg-[#263861]'
                  : 'bg-[#5c3018] border-[#fdba74]/35 text-[#fff3e0] hover:bg-[#723b1e]'
              }`}
            >
              {isNight ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isNight ? 'Day Mode' : 'Night Mode'}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleWeather()}
              aria-pressed={hud.weather === 'rain'}
              title="Toggle Monsoon Rain (R) — NPCs run under awnings"
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
                hud.weather === 'rain'
                  ? 'bg-[#0c4a6e] border-[#7dd3fc]/55 text-[#e0f2fe] hover:bg-[#075985]'
                  : 'bg-[#241f1c] border-[#ffe0b2]/16 text-[#e7dac8] hover:bg-[#312a26]'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span>{hud.weather === 'rain' ? 'Rain On' : 'Rain'}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.escalateWantedStar()}
              disabled={activeM !== null}
              title="Escalate Wanted Level (K) — Police → RAB-11 → BGB"
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
                activeM !== null
                  ? 'bg-[#1c1714] border-[#ffe0b2]/12 text-[#8e8172] cursor-default'
                  : hud.wanted.stars > 0
                  ? 'bg-[#7f1d1d] hover:bg-[#991b1b] border-[#fca5a5]/55 text-[#fef2f2] cursor-pointer'
                  : 'bg-[#241f1c] hover:bg-[#3a1f1f] border-[#ffe0b2]/16 text-[#e7dac8] cursor-pointer'
              }`}
            >
              <Siren className="w-3.5 h-3.5" />
              <span>{hud.wanted.stars > 0 ? `+Star (${hud.wanted.stars}★)` : 'Chase'}</span>
            </button>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleAudio()}
              aria-pressed={hud.audioEnabled}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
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
              <span>{hud.audioEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTouchPad((prev) => !prev)}
              aria-pressed={showTouchPad}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-2 focus-visible:outline-[#ffd24c] ${
                showTouchPad
                  ? 'bg-[#3b2f23] border-[#ffd24c]/45 text-[#fff0cf]'
                  : 'bg-[#241f1c] border-[#ffe0b2]/16 text-[#e7dac8] hover:bg-[#312a26]'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Touch</span>
            </button>

            <div
              aria-hidden="true"
              className="hidden 2xl:block h-5 w-px bg-[#ffe0b2]/15 mx-1 shrink-0"
            />

            <div className="hidden 2xl:flex items-center gap-1.5 text-[11px] text-[#cbbca8] whitespace-nowrap shrink-0 pr-1">
              <span>J Ops</span>
              <span aria-hidden="true">·</span>
              <span>G Map</span>
              <span aria-hidden="true">·</span>
              <span>V Drive</span>
              <span aria-hidden="true">·</span>
              <span>R Rain</span>
              <span aria-hidden="true">·</span>
              <span>K +Star</span>
            </div>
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

      {/* 5 High-Stakes Missions Select & Tactical Briefing Modal */}
      <MissionSelectModal
        isOpen={missionsOpen}
        onClose={() => setMissionsOpen(false)}
        onLaunch={(id) => engineRef.current?.startMission(id)}
        onAbortActive={() => engineRef.current?.abortMission()}
        activeMissionId={activeM?.id ?? null}
        completedMissions={hud.completedMissions}
      />

      {/* Interactive Fast Travel / GPS Map Modal */}
      <GpsMapModal
        isOpen={gpsOpen}
        onClose={() => setGpsOpen(false)}
        onTeleport={(id) => engineRef.current?.fastTravelTo(id)}
        playerX={hud.playerX}
        playerZ={hud.playerZ}
        playerYaw={hud.playerYaw}
        currentUpazila={hud.currentUpazila}
        collectedIds={hud.collectedIds}
      />

      {/* Repair & Paint Garage Modal (Chashara & Fatullah) */}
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

      {/* Court & Police Station Case (মামলা) Bail Clearance Modal */}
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
