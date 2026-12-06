import { Check, Paintbrush, ShieldOff, Sparkles, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { VEHICLE_PAINT_SWATCHES, type DriveMode, type GarageDef } from '../game/types';

interface GarageModalProps {
  garage: GarageDef | null;
  onClose: () => void;
  taka: number;
  driveMode: DriveMode;
  vehicleHealth: number;
  vehiclePaintHex: string;
  wantedStars: number;
  repairCost: number;
  onRepair: () => { ok: boolean; message: string };
  onPaint: (swatchId: string) => { ok: boolean; message: string; clearedStars: number };
  onBundle: (swatchId: string) => { ok: boolean; message: string };
}

export function GarageModal({
  garage,
  onClose,
  taka,
  driveMode,
  vehicleHealth,
  vehiclePaintHex,
  wantedStars,
  repairCost,
  onRepair,
  onPaint,
  onBundle,
}: GarageModalProps) {
  const [selectedId, setSelectedId] = useState<string>('sapphire');
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  if (!garage) return null;

  const selected =
    VEHICLE_PAINT_SWATCHES.find((s) => s.id === selectedId) ?? VEHICLE_PAINT_SWATCHES[0];
  const vehicleName =
    driveMode === 'supercar'
      ? 'GT Supercar'
      : driveMode === 'suv'
      ? 'Land Cruiser Prado V8'
      : driveMode === 'motorbike'
      ? 'Sports Superbike'
      : driveMode === 'cng'
      ? 'CNG Auto-Rickshaw'
      : 'Highway Sedan';
  const bundleCost = Math.round((repairCost + selected.cost) * 0.8);
  const needsRepair = repairCost > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${garage.name} Repair and Paint Garage`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#090c10]/86"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] rounded-xl bg-[#10161c] border border-[#22d3ee]/40 shadow-2xl overflow-hidden text-[#f1f5f9]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-3 px-5 py-3.5 bg-[#0b1f29] border-b border-[#22d3ee]/24">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[#22d3ee] text-[11px] font-mono-num uppercase tracking-wider font-semibold">
              <Wrench className="w-3.5 h-3.5" />
              <span>Repair &amp; Paint Garage · {garage.zone}</span>
            </div>
            <h2 className="font-display text-lg font-bold text-white truncate mt-0.5">
              {garage.name}
            </h2>
            <p className="text-xs text-[#94a3b8]">{garage.bn}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage menu"
            className="p-2 rounded-lg bg-[#162833] hover:bg-[#1e3746] border border-[#22d3ee]/25 text-[#e2e8f0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 space-y-4">
          {/* Active Vehicle Health & Wallet */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[#151e26] border border-[#334155]">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs font-mono-num mb-1.5">
                <span className="font-semibold text-[#e2e8f0] flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm border border-white/40 inline-block"
                    style={{ backgroundColor: vehiclePaintHex }}
                  />
                  {vehicleName}
                </span>
                <span
                  className={
                    vehicleHealth < 20
                      ? 'text-[#f87171] font-bold'
                      : vehicleHealth < 50
                      ? 'text-[#fbbf24] font-bold'
                      : 'text-[#34d399] font-semibold'
                  }
                >
                  {vehicleHealth}% HP
                </span>
              </div>
              <div className="h-2 w-full rounded bg-[#0c1218] overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    vehicleHealth < 20
                      ? 'bg-[#ef4444]'
                      : vehicleHealth < 50
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#10b981]'
                  }`}
                  style={{ width: `${vehicleHealth}%` }}
                />
              </div>
              <div className="mt-1.5 text-[11px] text-[#94a3b8]">
                {vehicleHealth < 20
                  ? 'Critical: Dark smoke & sparks · Limp speed active'
                  : vehicleHealth < 50
                  ? 'Warning: White engine smoke detected'
                  : 'Body & engine condition clean'}
              </div>
            </div>
            <div className="pl-3 border-l border-[#334155] text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider text-[#94a3b8]">Cash</div>
              <div className="text-base font-mono-num font-bold text-[#ffd24c]">
                ৳ {taka.toLocaleString()}
              </div>
            </div>
          </div>

          {wantedStars > 0 && (
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-[#2a1215] border border-[#f87171]/40 text-xs text-[#fecaca]">
              <ShieldOff className="w-4 h-4 text-[#f87171] shrink-0" />
              <span>
                Active <strong>{wantedStars}★ Wanted</strong>! Respraying your paint confuses{' '}
                {wantedStars >= 5 ? 'BGB' : wantedStars >= 3 ? 'RAB-11' : 'Police'} and drops your
                Wanted Stars.
              </span>
            </div>
          )}

          {/* Custom Respray Paint Swatches */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#e2e8f0] flex items-center gap-1.5">
                <Paintbrush className="w-3.5 h-3.5 text-[#22d3ee]" />
                Custom Metallic Respray
              </span>
              <span className="font-mono-num text-[#7dd3fc]">
                {selected.name} · ৳{selected.cost}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {VEHICLE_PAINT_SWATCHES.map((sw) => {
                const active = sw.id === selected.id;
                const isCurrent = sw.hex.toLowerCase() === vehiclePaintHex.toLowerCase();
                return (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => setSelectedId(sw.id)}
                    className={`p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#163240] border-[#22d3ee] text-white'
                        : 'bg-[#141c24] border-[#2d3a46] text-[#cbd5e1] hover:border-[#64748b]'
                    }`}
                  >
                    <div
                      className="h-6 w-full rounded flex items-center justify-end pr-1 border border-white/20"
                      style={{ backgroundColor: sw.hex }}
                    >
                      {isCurrent && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                    </div>
                    <div className="mt-1.5 text-[11px] font-medium truncate leading-tight">
                      {sw.name.split(' ')[1] ?? sw.name}
                    </div>
                    <div className="text-[10px] font-mono-num text-[#94a3b8]">৳{sw.cost}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && (
            <div
              className={`px-3 py-2 rounded-lg text-xs font-medium border ${
                feedback.ok
                  ? 'bg-[#092920] border-[#34d399]/40 text-[#a7f3d0]'
                  : 'bg-[#2a1215] border-[#f87171]/40 text-[#fecaca]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={!needsRepair || taka < repairCost}
              onClick={() => {
                const r = onRepair();
                setFeedback({ text: r.message, ok: r.ok });
              }}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${
                needsRepair && taka >= repairCost
                  ? 'bg-[#0f766e] hover:bg-[#0d9488] border-[#5eead4]/55 text-white cursor-pointer'
                  : 'bg-[#1a232b] border-[#334155] text-[#64748b] cursor-not-allowed'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>{needsRepair ? `Repair Engine · ৳${repairCost}` : 'Engine 100% Clean'}</span>
            </button>

            <button
              type="button"
              disabled={taka < selected.cost}
              onClick={() => {
                const r = onPaint(selected.id);
                setFeedback({
                  text:
                    r.ok && r.clearedStars > 0
                      ? `${r.message} · Dropped ${r.clearedStars} Wanted Star(s)!`
                      : r.message,
                  ok: r.ok,
                });
              }}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${
                taka >= selected.cost
                  ? 'bg-[#0284c7] hover:bg-[#0ea5e9] border-[#7dd3fc]/60 text-white cursor-pointer'
                  : 'bg-[#1a232b] border-[#334155] text-[#64748b] cursor-not-allowed'
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              <span>
                Respray {wantedStars > 0 ? '& Lose ★' : ''} · ৳{selected.cost}
              </span>
            </button>
          </div>

          {needsRepair && (
            <button
              type="button"
              disabled={taka < bundleCost}
              onClick={() => {
                const r = onBundle(selected.id);
                setFeedback({ text: r.message, ok: r.ok });
              }}
              className={`w-full px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${
                taka >= bundleCost
                  ? 'bg-[#d97706] hover:bg-[#ea840c] border-[#fde68a]/65 text-[#fffbeb] cursor-pointer'
                  : 'bg-[#1a232b] border-[#334155] text-[#64748b] cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Full Repair + {selected.name} (20% Off) · ৳{bundleCost}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
