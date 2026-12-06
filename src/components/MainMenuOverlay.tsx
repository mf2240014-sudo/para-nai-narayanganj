import {
  ChevronDown,
  ChevronRight,
  Keyboard,
  MapPin,
  Play,
  RotateCcw,
  Sliders,
  Smartphone,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { GRAPHICS_ORDER, GRAPHICS_PRESETS, type GraphicsQuality } from '../game/types';

interface MainMenuOverlayProps {
  isOpen: boolean;
  hasSavedGame: boolean;
  taka: number;
  respect: number;
  ownedPropertiesCount: number;
  completedMissionsCount: number;
  totalMissionsCount: number;
  graphicsQuality: GraphicsQuality;
  onPlay: (spawnLandmarkId?: string) => void;
  onSetGraphics: (q: GraphicsQuality) => void;
  onResetSave: () => void;
}

const SPAWN_ZONES = [
  { id: 'tong_main', name: 'Chashara & Tong Dokan', zone: 'Sadar Central Hub', bn: 'চাষাঢ়া মোড়' },
  { id: 'bandar_ghat', name: 'Bandar Ghat Riverfront', zone: 'Bandar · East Bank', bn: 'বন্দর ঘাট' },
  { id: 'panam_nagar', name: 'Panam Nagar Heritage', zone: 'Sonargaon East', bn: 'পানাম নগর' },
  { id: 'murapara_palace', name: 'Murapara Zamindar Bari', zone: 'Rupganj North', bn: 'মুড়াপাড়া' },
  { id: 'bishnandi_ghat', name: 'Bishnandi Ferry Ghat', zone: 'Araihazar Meghna', bn: 'বিশনন্দী ঘাট' },
];

const GRAPHICS_OPTIONS = GRAPHICS_ORDER.map((id) => GRAPHICS_PRESETS[id]);

export function MainMenuOverlay({
  isOpen,
  hasSavedGame,
  taka,
  respect,
  ownedPropertiesCount,
  completedMissionsCount,
  totalMissionsCount,
  graphicsQuality,
  onPlay,
  onSetGraphics,
  onResetSave,
}: MainMenuOverlayProps) {
  const [selectedSpawn, setSelectedSpawn] = useState<string>('');
  const [showZones, setShowZones] = useState(false);
  const [showGraphics, setShowGraphics] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const activeSpawn = SPAWN_ZONES.find((z) => z.id === selectedSpawn);
  const activeGfx = GRAPHICS_PRESETS[graphicsQuality] ?? GRAPHICS_PRESETS.smooth;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narayanganj Chronicles Main Menu"
      className="fixed inset-0 z-40 flex items-stretch pointer-events-auto bg-gradient-to-r from-[#0b0908]/92 via-[#0e0b0a]/55 to-transparent"
    >
      {/* Left Editorial Menu Column — lets live 3D drone flyover shine across right 60% */}
      <div className="w-full max-w-[460px] flex flex-col justify-between px-6 py-7 sm:px-10 sm:py-10 overflow-y-auto">
        <div>
          <p className="text-[11px] font-mono-num uppercase tracking-[0.28em] text-[#f59e0b] font-semibold">
            Narayanganj District · 5 Upazilas
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-black tracking-tight leading-[0.96] text-[#fff7eb] drop-shadow-[0_3px_14px_rgba(0,0,0,0.8)]">
            NARAYANGANJ
            <br />
            CHRONICLES
          </h1>
          <p className="mt-2.5 text-sm sm:text-base font-medium text-[#e7d8c3] tracking-wide drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
            Rule the River, Own the City
          </p>

          {hasSavedGame && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-num text-[#d8cab6]">
              <span className="text-[#4ade80] font-bold">৳ {taka.toLocaleString()}</span>
              <span aria-hidden="true" className="text-[#ffe0b2]/35">
                ·
              </span>
              <span>{respect} REP</span>
              <span aria-hidden="true" className="text-[#ffe0b2]/35">
                ·
              </span>
              <span>{ownedPropertiesCount}/4 Properties</span>
              <span aria-hidden="true" className="text-[#ffe0b2]/35">
                ·
              </span>
              <span>
                {completedMissionsCount}/{totalMissionsCount} Ops
              </span>
            </div>
          )}

          {/* Primary Menu Actions */}
          <nav aria-label="Main menu actions" className="mt-7 flex flex-col gap-2.5 max-w-[330px]">
            <button
              type="button"
              onClick={() => onPlay(selectedSpawn || undefined)}
              className="w-full px-5 py-3.5 rounded-lg bg-[#d97706] hover:bg-[#ea840c] border border-[#fde68a]/70 text-[#fffbeb] font-display text-base font-extrabold tracking-wider uppercase flex items-center justify-between shadow-xl cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
            >
              <span className="flex items-center gap-2.5">
                <Play className="w-4 h-4 fill-current" />
                <span>{hasSavedGame ? 'Play / Resume' : 'Play'}</span>
              </span>
              <ChevronRight className="w-4 h-4 opacity-85" />
            </button>

            {/* Spawn Zone Accordion */}
            <div className="rounded-lg bg-[#14100e]/90 border border-[#ffe0b2]/20 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setShowZones((p) => !p);
                  setShowGraphics(false);
                }}
                aria-expanded={showZones}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#f5ebdc] hover:bg-[#1f1916] cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-[#f59e0b] shrink-0" />
                  <span className="truncate">
                    Spawn: {activeSpawn ? activeSpawn.name.split(' ')[0] : 'Current'}
                  </span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#cbbca8] transition-transform ${
                    showZones ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showZones && (
                <div className="border-t border-[#ffe0b2]/12 divide-y divide-[#ffe0b2]/8 bg-[#100d0b]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSpawn('');
                      setShowZones(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-xs cursor-pointer transition-colors flex items-center justify-between ${
                      selectedSpawn === ''
                        ? 'bg-[#2a2017] text-[#ffd24c] font-semibold'
                        : 'text-[#d8cab6] hover:bg-[#1c1613]'
                    }`}
                  >
                    <span>Keep Current Position</span>
                    <span className="text-[10px] opacity-75">Default</span>
                  </button>
                  {SPAWN_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        setSelectedSpawn(z.id);
                        setShowZones(false);
                      }}
                      className={`w-full px-4 py-2 text-left cursor-pointer transition-colors ${
                        selectedSpawn === z.id
                          ? 'bg-[#2a2017] text-[#ffd24c]'
                          : 'text-[#e9dcc9] hover:bg-[#1c1613]'
                      }`}
                    >
                      <div className="text-xs font-semibold flex items-center justify-between gap-2">
                        <span className="truncate">{z.name}</span>
                        <span className="text-[10px] text-[#cbbca8] shrink-0">{z.bn}</span>
                      </div>
                      <div className="text-[10px] text-[#a79884]">{z.zone}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Graphics Quality Preset Selector */}
            <div className="rounded-lg bg-[#14100e]/90 border border-[#ffe0b2]/20 overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setShowGraphics((p) => !p);
                  setShowZones(false);
                }}
                aria-expanded={showGraphics}
                className="w-full px-4 py-3 flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#f5ebdc] hover:bg-[#1f1916] cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-[#38bdf8] shrink-0" />
                  <span>Graphics: {activeGfx.label}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#cbbca8] transition-transform ${
                    showGraphics ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {showGraphics && (
                <div className="p-3 border-t border-[#ffe0b2]/12 bg-[#100d0b] space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    {GRAPHICS_OPTIONS.map((opt) => {
                      const active = graphicsQuality === opt.id;
                      const activeStyle =
                        opt.id === 'smooth'
                          ? 'bg-[#0f766e] border-[#99f6e4] text-white'
                          : opt.id === 'standard'
                          ? 'bg-[#0284c7] border-[#bae6fd] text-white'
                          : 'bg-[#b45309] border-[#fde68a] text-white';
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onSetGraphics(opt.id)}
                          className={`py-2 px-1 rounded text-[11px] font-bold uppercase tracking-wide cursor-pointer border transition-colors ${
                            active
                              ? activeStyle
                              : 'bg-[#1c1714] border-[#ffe0b2]/14 text-[#d6c9b8] hover:bg-[#27211d]'
                          }`}
                        >
                          <div>{opt.label}</div>
                          <div className="text-[9px] font-mono-num opacity-85 font-medium mt-0.5">
                            {opt.pixelRatio}× · {opt.viewDistance}m
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#b9aa96]">{activeGfx.note}</p>
                </div>
              )}
            </div>

            {/* Controls Reference Button */}
            <button
              type="button"
              onClick={() => setShowControls(true)}
              className="w-full px-4 py-3 rounded-lg bg-[#14100e]/90 hover:bg-[#1f1916] border border-[#ffe0b2]/20 text-left text-xs font-bold uppercase tracking-wider text-[#f5ebdc] flex items-center justify-between cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Keyboard className="w-4 h-4 text-[#a7f3d0] shrink-0" />
                <span>Controls</span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#cbbca8]" />
            </button>

            {/* Optional Reset Save */}
            {hasSavedGame && !confirmReset && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="mt-1 px-2 py-1.5 text-left text-[11px] text-[#b9aa96] hover:text-[#fca5a5] flex items-center gap-1.5 cursor-pointer transition-colors w-fit"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Saved Progress</span>
              </button>
            )}
            {confirmReset && (
              <div className="mt-1 p-2.5 rounded-lg bg-[#241212] border border-[#ef4444]/45 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-[#fecaca]">Clear local save?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSave();
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 rounded bg-[#dc2626] hover:bg-[#ef4444] text-white font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 rounded bg-[#2c2520] text-[#e7dac8] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </nav>
        </div>

        {/* Quiet Footer Hint */}
        <p className="mt-6 text-[11px] text-[#cbbca8]/85 max-w-[330px] leading-relaxed">
          Progress saves automatically in your browser. Press{' '}
          <span className="font-mono-num text-[#fff5e4]">M</span> for the full GPS Map or{' '}
          <span className="font-mono-num text-[#fff5e4]">F</span> to enter &amp; exit vehicles.
        </p>
      </div>

      {/* Controls Modal Drawer */}
      {showControls && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090706]/85"
          onClick={() => setShowControls(false)}
        >
          <div
            className="w-full max-w-[540px] rounded-xl bg-[#14100e] border border-[#ffe0b2]/24 shadow-2xl overflow-hidden text-[#f8f1e7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#ffe0b2]/14 bg-[#1a1512]">
              <h2 className="font-display text-base font-bold text-[#fff5e4]">
                PC &amp; Mobile Controls
              </h2>
              <button
                type="button"
                onClick={() => setShowControls(false)}
                aria-label="Close controls"
                className="p-1.5 rounded-lg bg-[#26201b] hover:bg-[#342b25] text-[#f5ebdc] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#f59e0b] text-[11px]">
                  <Keyboard className="w-3.5 h-3.5" />
                  <span>PC Keyboard &amp; Mouse</span>
                </div>
                <dl className="space-y-1.5 text-[#e6d8c5]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Move / Steer</dt>
                    <dd className="font-mono-num font-semibold">WASD / Arrows</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Sprint / Nitro</dt>
                    <dd className="font-mono-num font-semibold">Shift</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Jump / Horn / Cannon</dt>
                    <dd className="font-mono-num font-semibold">Space</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Enter / Exit Vehicle</dt>
                    <dd className="font-mono-num font-semibold">F</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Cycle Garage Vehicles</dt>
                    <dd className="font-mono-num font-semibold">V</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Interact / Buy / Heal</dt>
                    <dd className="font-mono-num font-semibold">E</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Full GPS Map</dt>
                    <dd className="font-mono-num font-semibold">M or G</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Missions / Empire</dt>
                    <dd className="font-mono-num font-semibold">J / B</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Day-Night / Rain / Mute</dt>
                    <dd className="font-mono-num font-semibold">N / R / U</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#b9aa96]">Camera Look &amp; Zoom</dt>
                    <dd className="font-mono-num font-semibold">Drag + Scroll</dd>
                  </div>
                </dl>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#38bdf8] text-[11px]">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile Touch</span>
                </div>
                <ul className="space-y-2 text-[#d8cab6] leading-relaxed">
                  <li>
                    <strong className="text-[#fff5e4]">Bottom-Left Stick:</strong> Smooth 360° walk,
                    sprint steering, boat helm, or helicopter pitch.
                  </li>
                  <li>
                    <strong className="text-[#fff5e4]">Right Screen Drag:</strong> Orbit camera view
                    freely over the shoulder.
                  </li>
                  <li>
                    <strong className="text-[#fff5e4]">Bottom-Right Pads:</strong> Dedicated Enter /
                    Exit Vehicle button, Run / Nitro toggle, Jump / Horn / EMP, and contextual
                    Interact pop-up.
                  </li>
                  <li>
                    <strong className="text-[#fff5e4]">Top-Left Radar:</strong> Tap circular
                    mini-map anytime to drop GPS waypoints or fast travel.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
