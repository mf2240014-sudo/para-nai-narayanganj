import {
  ArrowDown,
  ArrowUp,
  Bike,
  Car,
  Check,
  HeartPulse,
  Sparkles,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FOOD_MENU_CATALOG,
  VEHICLE_PAINT_SWATCHES,
  type DriveMode,
  type ElevatorDef,
  type RestaurantCounterDef,
  type ShowroomStandDef,
} from '../game/types';

export type ActiveInteriorModal =
  | { kind: 'showroom'; stand: ShowroomStandDef }
  | { kind: 'elevator'; elevator: ElevatorDef }
  | { kind: 'restaurant'; counter: RestaurantCounterDef }
  | null;

interface InteriorActionModalProps {
  modal: ActiveInteriorModal;
  onClose: () => void;
  taka: number;
  playerHealth: number;
  playerStamina: number;
  ownedVehicles: Array<Exclude<DriveMode, 'foot'>>;
  onBuyOrSpawnStand: (
    standId: string,
    paintHex?: string
  ) => { ok: boolean; message: string };
  onSelectElevatorFloor: (elevatorId: string, floorIdx: number) => void;
  onOrderFood: (
    itemId: string,
    venueName: string
  ) => { ok: boolean; message: string };
}

export function InteriorActionModal({
  modal,
  onClose,
  taka,
  playerHealth,
  playerStamina,
  ownedVehicles,
  onBuyOrSpawnStand,
  onSelectElevatorFloor,
  onOrderFood,
}: InteriorActionModalProps) {
  const [selectedHex, setSelectedHex] = useState<string>('#d63638');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (modal?.kind === 'showroom') {
      setSelectedHex(modal.stand.colorHex);
    }
    setFeedback(null);
  }, [modal]);

  if (!modal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        modal.kind === 'showroom'
          ? modal.stand.showroomName
          : modal.kind === 'elevator'
          ? `${modal.elevator.buildingName} Elevator`
          : `${modal.counter.venueName} Menu`
      }
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#090b0f]/86"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          modal.kind === 'elevator' ? 'max-w-[380px]' : 'max-w-[540px]'
        } max-h-[86vh] flex flex-col rounded-xl bg-[#12161d] border border-[#cbd5e1]/20 shadow-2xl overflow-hidden text-[#f1f5f9]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* SHOWROOM VEHICLE STAND */}
        {modal.kind === 'showroom' && (() => {
          const { stand } = modal;
          const owned = ownedVehicles.includes(stand.mode);
          const canAfford = taka >= stand.price;
          const isBike = stand.mode === 'motorbike';

          return (
            <>
              <header className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#cbd5e1]/12 bg-[#171d26]">
                <div className="min-w-0">
                  <div className="text-[10.5px] font-mono-num uppercase tracking-wider text-[#94a3b8] truncate">
                    {stand.showroomName}
                  </div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                    {stand.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close showroom panel"
                  className="p-2 rounded-lg bg-[#232b38] hover:bg-[#303a4b] border border-[#cbd5e1]/16 text-[#e2e8f0] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              {feedback && (
                <div
                  className={`px-5 py-2 text-xs font-medium border-b ${
                    feedback.ok
                      ? 'bg-[#0f291e] border-[#22c55e]/35 text-[#86efac]'
                      : 'bg-[#2b1414] border-[#ef4444]/35 text-[#fca5a5]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="p-5 space-y-4 overflow-y-auto">
                {/* Vehicle Summary Header */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#18202b] border border-[#cbd5e1]/14">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-12 h-12 rounded-lg border border-white/25 flex items-center justify-center shrink-0"
                      style={{ backgroundColor: selectedHex }}
                    >
                      {isBike ? (
                        <Bike className="w-6 h-6 text-white drop-shadow" />
                      ) : (
                        <Car className="w-6 h-6 text-white drop-shadow" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#cbd5e1] truncate">{stand.bn}</div>
                      <div className="mt-0.5 text-[11px] font-mono-num text-[#94a3b8]">
                        {stand.category} · Top Speed{' '}
                        <span className="text-[#38bdf8] font-bold">{stand.topSpeedLabel}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    {owned ? (
                      <div className="text-xs font-mono-num font-bold text-[#4ade80] flex items-center gap-1 justify-end">
                        <Check className="w-3.5 h-3.5" />
                        <span>Owned</span>
                      </div>
                    ) : (
                      <div
                        className={`text-base font-mono-num font-extrabold ${
                          canAfford ? 'text-[#facc15]' : 'text-[#fca5a5]'
                        }`}
                      >
                        ৳{stand.price.toLocaleString()}
                      </div>
                    )}
                    <div className="text-[10.5px] font-mono-num text-[#94a3b8]">
                      Cash: ৳{taka.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Factory Paint Swatches */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#e2e8f0]">
                      Choose Delivery Paint
                    </span>
                    <span className="text-[11px] font-mono-num text-[#94a3b8] uppercase">
                      {selectedHex}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedHex(stand.colorHex)}
                      title="Showroom Signature Color"
                      className={`h-9 rounded-lg border-2 cursor-pointer transition-transform ${
                        selectedHex.toLowerCase() === stand.colorHex.toLowerCase()
                          ? 'border-white scale-[1.04]'
                          : 'border-white/20 hover:border-white/60'
                      }`}
                      style={{ backgroundColor: stand.colorHex }}
                    />
                    {VEHICLE_PAINT_SWATCHES.filter(
                      (s) => s.hex.toLowerCase() !== stand.colorHex.toLowerCase()
                    )
                      .slice(0, 11)
                      .map((sw) => {
                        const active =
                          selectedHex.toLowerCase() === sw.hex.toLowerCase();
                        return (
                          <button
                            key={sw.id}
                            type="button"
                            onClick={() => setSelectedHex(sw.hex)}
                            title={sw.name}
                            className={`h-9 rounded-lg border-2 cursor-pointer transition-transform ${
                              active
                                ? 'border-white scale-[1.04]'
                                : 'border-white/20 hover:border-white/60'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        );
                      })}
                  </div>
                </div>

                <p className="text-xs text-[#94a3b8]">
                  Delivered directly to the main showroom forecourt facing the highway so you can drive straight out.
                </p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#cbd5e1]/12">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#1e2633] hover:bg-[#2a3444] border border-[#cbd5e1]/16 text-[#cbd5e1] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onBuyOrSpawnStand(stand.id, selectedHex);
                      if (res.ok) {
                        onClose();
                      } else {
                        setFeedback({ ok: false, text: res.message });
                      }
                    }}
                    className={`px-5 py-2.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                      owned
                        ? 'bg-[#0284c7] hover:bg-[#0ea5e9] border-[#7dd3fc]/60 text-white'
                        : canAfford
                        ? 'bg-[#16a34a] hover:bg-[#22c55e] border-[#86efac]/60 text-white'
                        : 'bg-[#282022] border-[#f87171]/35 text-[#fca5a5]'
                    }`}
                  >
                    {owned
                      ? 'Drive Out Free'
                      : `Buy & Drive Out · ৳${stand.price.toLocaleString()}`}
                  </button>
                </div>
              </div>
            </>
          );
        })()}

        {/* WORKING MULTI-STORY ELEVATOR / LIFT PANEL */}
        {modal.kind === 'elevator' && (() => {
          const { elevator } = modal;
          const orderedFloors = elevator.floors
            .map((floor, idx) => ({ floor, idx }))
            .reverse();

          return (
            <>
              <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#cbd5e1]/14 bg-[#171d26]">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-num uppercase tracking-wider text-[#38bdf8]">
                    Glass Passenger Lift
                  </div>
                  <h2 className="font-display text-base font-bold text-white truncate">
                    {elevator.buildingName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close elevator panel"
                  className="p-2 rounded-lg bg-[#232b38] hover:bg-[#303a4b] border border-[#cbd5e1]/16 text-[#e2e8f0] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="p-4 space-y-2.5 bg-[#0f1319]">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#090c10] border border-[#38bdf8]/25 text-xs font-mono-num">
                  <span className="text-[#94a3b8]">Current Floor</span>
                  <span className="text-[#38bdf8] font-bold">
                    {elevator.floors[elevator.currentFloorIdx]?.shortCode ?? 'G'} ·{' '}
                    {elevator.floors[elevator.currentFloorIdx]?.label ?? 'Lobby'}
                  </span>
                </div>

                <div className="space-y-2 pt-1">
                  {orderedFloors.map(({ floor, idx }) => {
                    const isHere = idx === elevator.currentFloorIdx;
                    const goingUp = idx > elevator.currentFloorIdx;
                    return (
                      <button
                        key={floor.shortCode}
                        type="button"
                        onClick={() => {
                          onSelectElevatorFloor(elevator.id, idx);
                          onClose();
                        }}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-left cursor-pointer transition-colors ${
                          isHere
                            ? 'bg-[#1a2736] border-[#38bdf8]/60 text-white'
                            : 'bg-[#161c25] hover:bg-[#202a38] border-[#cbd5e1]/16 text-[#e2e8f0]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-lg font-mono-num text-sm font-extrabold flex items-center justify-center border shrink-0 ${
                              isHere
                                ? 'bg-[#0284c7] border-[#7dd3fc] text-white'
                                : 'bg-[#0d1117] border-[#cbd5e1]/22 text-[#f8fafc]'
                            }`}
                          >
                            {floor.shortCode}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">
                              {floor.label}
                            </div>
                            <div className="text-[11px] text-[#94a3b8] truncate">
                              {floor.bn}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono-num font-semibold shrink-0 flex items-center gap-1 whitespace-nowrap">
                          {isHere ? (
                            <span className="text-[#7dd3fc]">HERE</span>
                          ) : goingUp ? (
                            <span className="text-[#4ade80] flex items-center gap-0.5">
                              <ArrowUp className="w-3.5 h-3.5" /> Ride Up
                            </span>
                          ) : (
                            <span className="text-[#fbbf24] flex items-center gap-0.5">
                              <ArrowDown className="w-3.5 h-3.5" /> Ride Down
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-center text-[#64748b] pt-1">
                  Or use the illuminated staircase inside the atrium anytime.
                </p>
              </div>
            </>
          );
        })()}

        {/* RESTAURANT & ROOFTOP CAFE FOOD ORDER MENU */}
        {modal.kind === 'restaurant' && (() => {
          const { counter } = modal;
          return (
            <>
              <header className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#cbd5e1]/14 bg-[#171d26]">
                <div className="min-w-0 flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#78350f] border border-[#f59e0b]/45 flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="w-4 h-4 text-[#fde68a]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-mono-num uppercase tracking-wider text-[#fbbf24] truncate">
                      {counter.floorLabel} · {counter.bn}
                    </div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                      {counter.venueName}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close restaurant menu"
                  className="p-2 rounded-lg bg-[#232b38] hover:bg-[#303a4b] border border-[#cbd5e1]/16 text-[#e2e8f0] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              {/* Current Health, Stamina & Cash Strip */}
              <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-[#0f1319] border-b border-[#cbd5e1]/10 text-xs font-mono-num">
                <div className="flex items-center gap-3.5">
                  <span className="flex items-center gap-1 text-[#f87171] font-bold">
                    <HeartPulse className="w-3.5 h-3.5" />
                    HP {playerHealth}%
                  </span>
                  <span className="flex items-center gap-1 text-[#e2e8f0] font-bold">
                    <Zap className="w-3.5 h-3.5 text-[#38bdf8]" />
                    STM {playerStamina}%
                  </span>
                </div>
                <span className="text-[#4ade80] font-bold">
                  ৳{taka.toLocaleString()}
                </span>
              </div>

              {feedback && (
                <div
                  className={`px-5 py-2 text-xs font-medium border-b flex items-center gap-1.5 ${
                    feedback.ok
                      ? 'bg-[#0f291e] border-[#22c55e]/35 text-[#86efac]'
                      : 'bg-[#2b1414] border-[#ef4444]/35 text-[#fca5a5]'
                  }`}
                >
                  {feedback.ok && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="p-4 sm:p-5 space-y-2.5 overflow-y-auto">
                {FOOD_MENU_CATALOG.map((item) => {
                  const canAfford = taka >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#18202b] border border-[#cbd5e1]/14"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <h3 className="font-display text-sm font-bold text-white">
                            {item.name}
                          </h3>
                          <span className="text-[11px] text-[#cbd5e1]">{item.bn}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#94a3b8]">
                          {item.description}
                        </p>
                        <div className="mt-1 text-[10.5px] font-mono-num text-[#6ee7b7]">
                          100% Health &amp; Stamina · +{item.boostSeconds}s Sprint Boost
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onOrderFood(item.id, counter.venueName);
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className={`px-3.5 py-2 rounded-lg text-xs font-mono-num font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          canAfford
                            ? 'bg-[#d97706] hover:bg-[#f59e0b] border-[#fde68a]/60 text-[#fffbeb]'
                            : 'bg-[#262124] border-[#f87171]/30 text-[#fca5a5]'
                        }`}
                      >
                        Order · ৳{item.price}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}
