import {
  Anchor,
  ArrowDown,
  ArrowUp,
  Building2,
  Car,
  Coffee,
  Crosshair,
  Flame,
  Gavel,
  Gem,
  HeartPulse,
  LogOut,
  Ship,
  Shirt,
  ShoppingBag,
  Sparkles,
  Volume2,
  Wrench,
  Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { DriveMode, InteractPrompt } from '../game/types';

interface MobileControlsProps {
  onMove: (x: number, y: number) => void;
  onRunChange: (running: boolean) => void;
  onAscendChange: (active: boolean) => void;
  onDescendChange: (active: boolean) => void;
  onJump: () => void;
  onHorn: () => void;
  onInteract: () => void;
  onToggleVehicle: () => void;
  driveMode: DriveMode;
  interactPrompt: InteractPrompt | null;
  hasCombatAction: boolean;
  vehicleLocked?: boolean;
}

const MAX_RADIUS = 42;

export function MobileControls({
  onMove,
  onRunChange,
  onAscendChange,
  onDescendChange,
  onJump,
  onHorn,
  onInteract,
  onToggleVehicle,
  driveMode,
  interactPrompt,
  hasCombatAction,
  vehicleLocked = false,
}: MobileControlsProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });
  const [runLocked, setRunLocked] = useState(false);

  const isHeli = driveMode === 'helicopter';
  const isBoat = driveMode === 'armored_boat';
  const isSuper = driveMode === 'supercar';
  const isDriving = driveMode !== 'foot' && !isHeli;
  const inAnyVehicle = driveMode !== 'foot';

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }
    setKnob({ x: dx, y: dy, active: true });
    onMove(dx / MAX_RADIUS, -dy / MAX_RADIUS);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onMove(0, 0);
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerId.current !== null) return;
    activePointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    updateStick(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.pointerId !== activePointerId.current) return;
    updateStick(e.clientX, e.clientY);
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.pointerId !== activePointerId.current) return;
    resetStick();
  };

  const toggleRun = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const next = !runLocked;
    setRunLocked(next);
    onRunChange(next);
  };

  const renderInteractIcon = () => {
    if (!interactPrompt) return null;
    if (interactPrompt.action === 'loot_store') return <Gem className="w-4 h-4 mb-0.5 text-[#facc15]" />;
    if (interactPrompt.action === 'bank_loot') return <ShoppingBag className="w-4 h-4 mb-0.5 text-[#fde047]" />;
    if (interactPrompt.action === 'tong') return <Coffee className="w-4 h-4 mb-0.5" />;
    if (interactPrompt.action === 'mission_interact') return <Sparkles className="w-4 h-4 mb-0.5" />;
    if (interactPrompt.action === 'garage_chashara' || interactPrompt.action === 'garage_fatullah') {
      return <Wrench className="w-4 h-4 mb-0.5" />;
    }
    if (interactPrompt.action === 'court_bail' || interactPrompt.action === 'thana_bail') {
      return <Gavel className="w-4 h-4 mb-0.5" />;
    }
    if (interactPrompt.action === 'property_desk') return <Building2 className="w-4 h-4 mb-0.5" />;
    if (interactPrompt.action === 'style_shop') return <Shirt className="w-4 h-4 mb-0.5" />;
    if (interactPrompt.action === 'hospital_heal') return <HeartPulse className="w-4 h-4 mb-0.5" />;
    if (interactPrompt.action === 'speedboat_mayadip') return <Ship className="w-4 h-4 mb-0.5" />;
    return <Anchor className="w-4 h-4 mb-0.5" />;
  };

  const interactShortLabel =
    interactPrompt?.shortLabel ??
    (interactPrompt?.action === 'loot_store'
      ? 'LOOT'
      : interactPrompt?.action === 'bank_loot'
      ? 'Stash'
      : interactPrompt?.action === 'tong'
      ? 'Chaa'
      : interactPrompt?.action === 'garage_chashara' || interactPrompt?.action === 'garage_fatullah'
      ? 'Garage'
      : interactPrompt?.action === 'court_bail' || interactPrompt?.action === 'thana_bail'
      ? 'Bail'
      : interactPrompt?.action === 'property_desk'
      ? 'Buy'
      : interactPrompt?.action === 'style_shop'
      ? 'Style'
      : interactPrompt?.action === 'hospital_heal'
      ? 'Heal'
      : interactPrompt?.action === 'speedboat_mayadip'
      ? 'Boat'
      : 'Ferry');

  return (
    <>
      {/* Bottom-Left Virtual Joystick */}
      <div
        ref={baseRef}
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={handleStickUp}
        onPointerCancel={handleStickUp}
        role="application"
        aria-label={
          isHeli
            ? 'Helicopter flight joystick'
            : isDriving
            ? 'Steering and throttle joystick'
            : 'Movement joystick'
        }
        className="fixed left-4 bottom-20 sm:left-6 sm:bottom-24 z-20 w-[116px] h-[116px] rounded-full flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing border border-[#ffe0b2]/30 bg-[#120f0d]/72 shadow-lg"
      >
        <div className="w-[74px] h-[74px] rounded-full border border-dashed border-[#ffe0b2]/18 pointer-events-none" />
        <div
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
          className={`absolute w-12 h-12 rounded-full pointer-events-none transition-colors duration-100 border ${
            knob.active
              ? 'bg-[#e69b2e] border-[#fff0cf] shadow-md'
              : 'bg-[#2c2520]/90 border-[#ffe0b2]/45'
          }`}
        />
      </div>

      {/* Bottom-Right Translucent Circular Action Pads */}
      <div className="fixed right-4 bottom-20 sm:right-6 sm:bottom-24 z-20 flex flex-col items-end gap-2.5 touch-none select-none">
        <div className="flex items-center gap-2.5">
          {!vehicleLocked && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onToggleVehicle();
              }}
              aria-label={inAnyVehicle ? 'Exit vehicle (F)' : 'Enter vehicle (F)'}
              className={`w-12 h-12 rounded-full flex flex-col items-center justify-center border font-semibold text-[10px] leading-none transition-transform active:scale-95 ${
                inAnyVehicle
                  ? 'bg-[#7f1d1d]/86 border-[#fca5a5]/55 text-[#fef2f2]'
                  : 'bg-[#120f0d]/78 border-[#ffe0b2]/30 text-[#f8f1e7]'
              }`}
            >
              {inAnyVehicle ? (
                <>
                  <LogOut className="w-3.5 h-3.5 mb-0.5" />
                  <span>Exit</span>
                </>
              ) : (
                <>
                  <Car className="w-3.5 h-3.5 mb-0.5" />
                  <span>Ride</span>
                </>
              )}
            </button>
          )}

          {interactPrompt && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                if (!interactPrompt.disabled) onInteract();
              }}
              aria-label={interactPrompt.label}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center border font-medium text-[11px] leading-none transition-transform active:scale-95 ${
                !interactPrompt.disabled
                  ? interactPrompt.action === 'loot_store'
                    ? 'bg-[#991b1b] border-[#facc15] text-[#fef9c3] font-bold shadow-lg'
                    : interactPrompt.action === 'bank_loot'
                    ? 'bg-[#15803d] border-[#fde047] text-[#fefce8] font-bold shadow-lg'
                    : interactPrompt.action === 'mission_interact' ||
                      interactPrompt.action === 'court_bail' ||
                      interactPrompt.action === 'thana_bail'
                    ? 'bg-[#eab308] border-[#fef9c3] text-[#14110f] font-bold shadow-lg'
                    : interactPrompt.action === 'property_desk'
                    ? 'bg-[#16a34a] border-[#86efac] text-white font-bold shadow-lg'
                    : interactPrompt.action === 'style_shop'
                    ? 'bg-[#db2777] border-[#fbcfe8] text-white font-bold shadow-lg'
                    : interactPrompt.action === 'hospital_heal'
                    ? 'bg-[#059669] border-[#a7f3d0] text-white font-bold shadow-lg'
                    : interactPrompt.action === 'garage_chashara' ||
                      interactPrompt.action === 'garage_fatullah'
                    ? 'bg-[#ef4444] border-[#fecaca] text-white font-bold shadow-lg'
                    : interactPrompt.action === 'tong'
                    ? 'bg-[#d97706] border-[#fef3c7]/80 text-[#fffbeb] shadow-lg'
                    : 'bg-[#0284c7] border-[#bae6fd]/80 text-[#f0f9ff] shadow-lg'
                  : 'bg-[#1c1714]/82 border-[#ffe0b2]/20 text-[#d6c9b8]'
              }`}
            >
              {renderInteractIcon()}
              <span>{interactShortLabel}</span>
            </button>
          )}
        </div>

        {isHeli ? (
          <div className="flex items-end gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onDescendChange(true);
              }}
              onPointerUp={() => onDescendChange(false)}
              onPointerCancel={() => onDescendChange(false)}
              onPointerLeave={() => onDescendChange(false)}
              aria-label="Descend helicopter"
              className="w-14 h-14 rounded-full flex flex-col items-center justify-center border border-[#93c5fd]/45 bg-[#172554]/84 text-[#e0f2fe] font-medium text-[11px] leading-none active:scale-95"
            >
              <ArrowDown className="w-4 h-4 mb-0.5" />
              <span>Down</span>
            </button>
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onAscendChange(true);
              }}
              onPointerUp={() => onAscendChange(false)}
              onPointerCancel={() => onAscendChange(false)}
              onPointerLeave={() => onAscendChange(false)}
              aria-label="Climb helicopter"
              className="w-16 h-16 rounded-full flex flex-col items-center justify-center border border-[#bae6fd]/75 bg-[#0284c7]/88 text-white font-semibold text-xs leading-none shadow-lg active:scale-95"
            >
              <ArrowUp className="w-5 h-5 mb-0.5" />
              <span>Climb</span>
            </button>
          </div>
        ) : (
          <div className="flex items-end gap-2.5">
            <button
              type="button"
              onPointerDown={toggleRun}
              aria-pressed={runLocked}
              aria-label={isSuper ? 'Toggle Nitro Boost' : isDriving ? 'Toggle turbo boost' : 'Toggle sprint'}
              className={`w-14 h-14 rounded-full flex flex-col items-center justify-center border font-medium text-[11px] leading-none transition-transform active:scale-95 ${
                runLocked
                  ? isSuper
                    ? 'bg-[#0284c7]/90 border-[#bae6fd] text-white shadow-md'
                    : 'bg-[#0f7a4a]/90 border-[#a7f3d0]/70 text-white shadow-md'
                  : 'bg-[#120f0d]/76 border-[#ffe0b2]/28 text-[#f5ebdc]'
              }`}
            >
              {isSuper ? <Flame className="w-4 h-4 mb-0.5" /> : <Zap className="w-4 h-4 mb-0.5" />}
              <span>{isSuper ? 'Nitro' : isDriving ? 'Turbo' : 'Sprint'}</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                if (isDriving) onHorn();
                else onJump();
              }}
              aria-label={
                isBoat
                  ? 'Fire tactical water-cannon'
                  : hasCombatAction
                  ? 'Trigger EMP pulse'
                  : isDriving
                  ? 'Sound horn'
                  : 'Jump'
              }
              className={`w-16 h-16 rounded-full flex flex-col items-center justify-center border font-semibold text-xs leading-none shadow-lg transition-transform active:scale-95 ${
                isBoat || hasCombatAction
                  ? 'border-[#bae6fd]/75 bg-[#0369a1]/90 text-[#f0f9ff]'
                  : 'border-[#ffdfa0]/65 bg-[#c96f1d]/88 text-[#fffaf0]'
              }`}
            >
              {isBoat ? (
                <>
                  <Crosshair className="w-5 h-5 mb-0.5" />
                  <span>Cannon</span>
                </>
              ) : hasCombatAction ? (
                <>
                  <Zap className="w-5 h-5 mb-0.5" />
                  <span>EMP</span>
                </>
              ) : isDriving ? (
                <>
                  <Volume2 className="w-5 h-5 mb-0.5" />
                  <span>Horn</span>
                </>
              ) : (
                <>
                  <ArrowUp className="w-5 h-5 mb-0.5" />
                  <span>Jump</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
