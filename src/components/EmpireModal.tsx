import {
  Building2,
  Car,
  Check,
  Coins,
  Glasses,
  MapPin,
  Navigation,
  Shirt,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  OUTFIT_CATALOG,
  PROPERTY_CATALOG,
  VEHICLE_SHOWROOM_CATALOG,
  type DriveMode,
  type GpsWaypoint,
} from '../game/types';

export type EmpireTab = 'properties' | 'showroom' | 'style';

interface EmpireModalProps {
  isOpen: boolean;
  initialTab: EmpireTab;
  focusPropertyId?: string | null;
  onClose: () => void;
  taka: number;
  ownedProperties: string[];
  pendingIncome: number;
  incomePerMin: number;
  ownedVehicles: Array<Exclude<DriveMode, 'foot'>>;
  activeDriveMode: DriveMode;
  activeOutfitId: string;
  sunglassesEquipped: boolean;
  onBuyProperty: (id: string) => { ok: boolean; message: string };
  onCollectIncome: () => { ok: boolean; amount: number; message: string };
  onBuyOrSpawnVehicle: (mode: Exclude<DriveMode, 'foot'>) => { ok: boolean; message: string };
  onBuyOrEquipOutfit: (id: string) => { ok: boolean; message: string };
  onToggleSunglasses: () => { ok: boolean; equipped: boolean; message: string };
  onSetWaypoint: (wp: GpsWaypoint) => void;
  onTeleport: (landmarkId: string) => void;
}

export function EmpireModal({
  isOpen,
  initialTab,
  focusPropertyId,
  onClose,
  taka,
  ownedProperties,
  pendingIncome,
  incomePerMin,
  ownedVehicles,
  activeDriveMode,
  activeOutfitId,
  sunglassesEquipped,
  onBuyProperty,
  onCollectIncome,
  onBuyOrSpawnVehicle,
  onBuyOrEquipOutfit,
  onToggleSunglasses,
  onSetWaypoint,
  onTeleport,
}: EmpireModalProps) {
  const [tab, setTab] = useState<EmpireTab>(initialTab);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setFeedback(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const ownedPropSet = new Set(ownedProperties);
  const ownedVehSet = new Set(ownedVehicles);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narayanganj Empire Properties, Vehicle Showroom, and Style Shop"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-[#0a0807]/86"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[88vh] flex flex-col rounded-xl bg-[#13100e] border border-[#ffe0b2]/24 shadow-2xl overflow-hidden text-[#f8f1e7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 border-b border-[#ffe0b2]/14 bg-[#191512]">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#fff5e4] truncate">
              Narayanganj Empire &amp; Showroom
            </h2>
            <div className="flex items-center gap-2 text-xs font-mono-num text-[#cbbca8]">
              <span className="text-[#4ade80] font-bold">৳ {taka.toLocaleString()}</span>
              <span aria-hidden="true" className="opacity-40">
                ·
              </span>
              <span>
                {ownedProperties.length}/{PROPERTY_CATALOG.length} Properties
              </span>
              {incomePerMin > 0 && (
                <>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span className="text-[#ffd24c]">+৳{incomePerMin.toLocaleString()}/min</span>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Empire menu"
            className="p-2 rounded-lg bg-[#251f1b] hover:bg-[#332b26] border border-[#ffe0b2]/18 text-[#f5ebdc] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tabs */}
        <div
          role="tablist"
          className="flex items-center gap-1.5 px-4 py-2.5 border-b border-[#ffe0b2]/12 bg-[#171310] overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'properties'}
            onClick={() => {
              setTab('properties');
              setFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer border transition-colors ${
              tab === 'properties'
                ? 'bg-[#2a2219] border-[#ffd24c]/55 text-[#fff5e4]'
                : 'bg-transparent border-transparent text-[#cbbca8] hover:text-white hover:bg-[#221c18]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-[#4ade80]" />
            <span>Properties ({ownedProperties.length}/4)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'showroom'}
            onClick={() => {
              setTab('showroom');
              setFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer border transition-colors ${
              tab === 'showroom'
                ? 'bg-[#2a2219] border-[#ffd24c]/55 text-[#fff5e4]'
                : 'bg-transparent border-transparent text-[#cbbca8] hover:text-white hover:bg-[#221c18]'
            }`}
          >
            <Car className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Vehicle Showroom</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'style'}
            onClick={() => {
              setTab('style');
              setFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer border transition-colors ${
              tab === 'style'
                ? 'bg-[#2a2219] border-[#ffd24c]/55 text-[#fff5e4]'
                : 'bg-transparent border-transparent text-[#cbbca8] hover:text-white hover:bg-[#221c18]'
            }`}
          >
            <Shirt className="w-3.5 h-3.5 text-[#f472b6]" />
            <span>Style Shop</span>
          </button>
        </div>

        {/* Inline Feedback Strip */}
        {feedback && (
          <div
            className={`px-4 py-2 text-xs font-medium border-b ${
              feedback.ok
                ? 'bg-[#0f291e] border-[#22c55e]/35 text-[#86efac]'
                : 'bg-[#2b1414] border-[#ef4444]/35 text-[#fca5a5]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'properties' && (
            <div className="space-y-4">
              {/* Passive Income Vault Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg bg-[#1a1612] border border-[#ffe0b2]/18">
                <div>
                  <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#b9aa96]">
                    Pending Business Revenue
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-2.5">
                    <span className="font-mono-num text-xl font-bold text-[#4ade80]">
                      ৳ {pendingIncome.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#cbbca8]">
                      {incomePerMin > 0
                        ? `Generating +৳${incomePerMin.toLocaleString()} / min`
                        : 'Buy a property below to earn passive Taka'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={pendingIncome <= 0}
                  onClick={() => {
                    const res = onCollectIncome();
                    setFeedback({ ok: res.ok, text: res.message });
                  }}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition-colors ${
                    pendingIncome > 0
                      ? 'bg-[#16a34a] hover:bg-[#22c55e] border-[#86efac]/60 text-white cursor-pointer'
                      : 'bg-[#211c18] border-[#ffe0b2]/12 text-[#8e8172] cursor-default'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>Collect Income</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {PROPERTY_CATALOG.map((prop) => {
                  const owned = ownedPropSet.has(prop.id);
                  const canAfford = taka >= prop.price;
                  const isFocused = focusPropertyId === prop.id;
                  return (
                    <article
                      key={prop.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        isFocused
                          ? 'bg-[#211b15] border-[#ffd24c]/60'
                          : owned
                          ? 'bg-[#131a24] border-[#3b82f6]/45'
                          : 'bg-[#181411] border-[#ffe0b2]/16'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-sm font-bold text-[#fff5e4]">
                              {prop.name}
                            </h3>
                            <p className="text-[11px] text-[#cbbca8]">
                              {prop.bn} · {prop.zone}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-mono-num font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                              owned
                                ? 'bg-[#1d4ed8]/30 text-[#93c5fd] border border-[#3b82f6]/40'
                                : 'bg-[#14532d]/35 text-[#86efac] border border-[#22c55e]/35'
                            }`}
                          >
                            {owned ? 'Owned' : 'For Sale'}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#d6c9b8] leading-relaxed">
                          {prop.description}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[#ffe0b2]/10 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="text-[#ffd24c] font-semibold">
                            +৳{prop.incomePerMin.toLocaleString()} / min
                          </span>
                          {!owned && (
                            <span
                              className={
                                canAfford ? 'text-[#4ade80] font-bold' : 'text-[#fca5a5] font-semibold'
                              }
                            >
                              ৳{prop.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {!owned ? (
                            <button
                              type="button"
                              onClick={() => {
                                const res = onBuyProperty(prop.id);
                                setFeedback({ ok: res.ok, text: res.message });
                              }}
                              className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                                canAfford
                                  ? 'bg-[#16a34a] hover:bg-[#22c55e] border-[#86efac]/55 text-white'
                                  : 'bg-[#261f1b] border-[#ffe0b2]/14 text-[#b9aa96] hover:bg-[#312822]'
                              }`}
                            >
                              Buy Property
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onTeleport(`lm_${prop.id}`);
                                onClose();
                              }}
                              className="flex-1 py-2 rounded-lg text-xs font-bold bg-[#2563eb] hover:bg-[#3b82f6] border border-[#93c5fd]/55 text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Navigation className="w-3.5 h-3.5" />
                              <span>Fast Travel</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onSetWaypoint({ x: prop.x, z: prop.z, label: prop.name });
                              onClose();
                            }}
                            title="Set GPS route line"
                            className="px-2.5 py-2 rounded-lg text-xs font-medium bg-[#251f1a] hover:bg-[#342b24] border border-[#ffe0b2]/18 text-[#f5ebdc] flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[#e879f9]" />
                            <span>GPS</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'showroom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {VEHICLE_SHOWROOM_CATALOG.map((v) => {
                const owned = ownedVehSet.has(v.mode);
                const active = activeDriveMode === v.mode;
                const canAfford = taka >= v.price;
                return (
                  <article
                    key={v.mode}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                      active
                        ? 'bg-[#1f1a14] border-[#ffd24c]/60'
                        : 'bg-[#181411] border-[#ffe0b2]/16'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className="mt-1 w-3.5 h-3.5 rounded shrink-0 border border-white/30"
                          style={{ backgroundColor: v.colorHex }}
                        />
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-[#fff5e4] truncate">
                            {v.name}
                          </h3>
                          <p className="text-[11px] text-[#cbbca8]">
                            {v.bn} · {v.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-num text-[#7dd3fc] font-semibold shrink-0">
                        {v.topSpeedLabel}
                      </span>
                    </div>

                    <p className="text-xs text-[#b9aa96]">{v.spawnNote}</p>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ffe0b2]/10">
                      <span className="text-xs font-mono-num font-bold">
                        {owned ? (
                          <span className="text-[#86efac] flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Unlocked
                          </span>
                        ) : (
                          <span className={canAfford ? 'text-[#ffd24c]' : 'text-[#fca5a5]'}>
                            ৳{v.price.toLocaleString()}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onBuyOrSpawnVehicle(v.mode);
                          setFeedback({ ok: res.ok, text: res.message });
                          if (res.ok) onClose();
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#3b2f21] border-[#ffd24c]/55 text-[#ffd24c]'
                            : owned
                            ? 'bg-[#d97706] hover:bg-[#ea840c] border-[#fde68a]/60 text-[#fffbeb]'
                            : canAfford
                            ? 'bg-[#16a34a] hover:bg-[#22c55e] border-[#86efac]/55 text-white'
                            : 'bg-[#251f1b] border-[#ffe0b2]/14 text-[#b9aa96]'
                        }`}
                      >
                        {active ? 'Driving' : owned ? 'Spawn Now' : 'Buy & Spawn'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {tab === 'style' && (
            <div className="space-y-4">
              {/* Toggleable 3D Aviator Sunglasses Accessory */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#1a1612] border border-[#ffe0b2]/18">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#25201b] border border-[#ffd24c]/35 flex items-center justify-center shrink-0">
                    <Glasses className="w-5 h-5 text-[#ffd24c]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-[#fff5e4]">
                      Classic 3D Aviator Sunglasses
                    </div>
                    <div className="text-xs text-[#cbbca8]">
                      Available at Almas Point &amp; Shimanto Tower boutiques · Works with any outfit
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = onToggleSunglasses();
                    setFeedback({ ok: res.ok, text: res.message });
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                    sunglassesEquipped
                      ? 'bg-[#362c20] hover:bg-[#46392a] border-[#ffd24c]/60 text-[#ffd24c]'
                      : 'bg-[#2563eb] hover:bg-[#3b82f6] border-[#93c5fd]/55 text-white'
                  }`}
                >
                  {sunglassesEquipped ? 'Remove Shades' : 'Wear Sunglasses'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {OUTFIT_CATALOG.map((o) => {
                  const equipped = activeOutfitId === o.id;
                  const canAfford = taka >= o.price;
                  return (
                    <article
                      key={o.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        equipped
                          ? 'bg-[#211b15] border-[#ffd24c]/65'
                          : 'bg-[#181411] border-[#ffe0b2]/16'
                      }`}
                    >
                      <div>
                        {/* Live Fabric Swatch Strip */}
                        <div className="h-8 rounded-md overflow-hidden flex border border-[#ffe0b2]/18 mb-3">
                          <div className="flex-[2]" style={{ backgroundColor: o.topHex }} title="Top" />
                          <div className="flex-1" style={{ backgroundColor: o.collarHex }} title="Trim" />
                          <div className="flex-[1.6]" style={{ backgroundColor: o.pantsHex }} title="Trousers" />
                          <div className="flex-[0.8]" style={{ backgroundColor: o.shoeHex }} title="Shoes" />
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#fff5e4]">{o.name}</h3>
                          {o.hasSunglasses && (
                            <Glasses className="w-3.5 h-3.5 text-[#ffd24c] shrink-0 mt-0.5" aria-label="Includes sunglasses" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#cbbca8]">{o.bn}</p>
                        <p className="mt-1 text-xs text-[#a79884]">{o.style}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const res = onBuyOrEquipOutfit(o.id);
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className={`w-full py-2 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap transition-colors ${
                          equipped
                            ? 'bg-[#362c20] border-[#ffd24c]/55 text-[#ffd24c]'
                            : o.price === 0
                            ? 'bg-[#2a231d] hover:bg-[#392f27] border-[#ffe0b2]/22 text-[#fff5e4]'
                            : canAfford
                            ? 'bg-[#db2777] hover:bg-[#ec4899] border-[#fbcfe8]/55 text-white'
                            : 'bg-[#241e1a] border-[#ffe0b2]/14 text-[#b9aa96]'
                        }`}
                      >
                        {equipped
                          ? 'Equipped'
                          : o.price === 0
                          ? 'Equip Free'
                          : `Wear · ৳${o.price.toLocaleString()}`}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
