import {
  Anchor,
  Award,
  Check,
  EyeOff,
  Flag,
  Play,
  Plane,
  Shield,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MISSION_CATALOG } from '../game/missions';
import type { MissionId } from '../game/types';

interface MissionSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunch: (id: MissionId) => void;
  onAbortActive: () => void;
  activeMissionId: MissionId | null;
  completedMissions: MissionId[];
}

function MissionIcon({ id, className }: { id: MissionId; className?: string }) {
  switch (id) {
    case 'panam_heist':
      return <EyeOff className={className} />;
    case 'shitalakshya_rescue':
      return <Anchor className={className} />;
    case 'street_championship':
      return <Flag className={className} />;
    case 'adamjee_convoy':
      return <Shield className={className} />;
    case 'jolshiri_extraction':
      return <Plane className={className} />;
  }
}

export function MissionSelectModal({
  isOpen,
  onClose,
  onLaunch,
  onAbortActive,
  activeMissionId,
  completedMissions,
}: MissionSelectModalProps) {
  const [selectedId, setSelectedId] = useState<MissionId>(
    activeMissionId ?? 'panam_heist'
  );
  const completedSet = useMemo(() => new Set(completedMissions), [completedMissions]);

  const selected = useMemo(
    () => MISSION_CATALOG.find((m) => m.id === selectedId) ?? MISSION_CATALOG[0],
    [selectedId]
  );

  if (!isOpen) return null;

  const isSelectedActive = activeMissionId === selected.id;
  const isSelectedDone = completedSet.has(selected.id);
  const totalRewardTaka = MISSION_CATALOG.reduce((sum, m) => sum + m.rewardTaka, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narayanganj High-Stakes Missions"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-[#080706]/86"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[960px] max-h-[90vh] flex flex-col rounded-xl bg-[#110f0d] border border-[#ffe0b2]/24 shadow-2xl overflow-hidden text-[#f8f1e7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 border-b border-[#ffe0b2]/14 bg-[#181411]">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-xl font-bold tracking-tight text-[#fff5e4] truncate">
              High-Stakes Missions
            </h2>
            <p className="text-[11px] sm:text-xs font-mono-num text-[#cbbca8] truncate mt-0.5">
              {completedMissions.length}/{MISSION_CATALOG.length} Completed · ৳
              {totalRewardTaka.toLocaleString()} Total Payout Pool
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Missions Menu"
            className="p-2 rounded-lg bg-[#251f1b] hover:bg-[#332b26] border border-[#ffe0b2]/18 text-[#f5ebdc] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Body: Left Mission Roster + Right Tactical Briefing */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[1.08fr_1fr] overflow-hidden">
          {/* Left: 5 Mission Selector Rows */}
          <div className="overflow-y-auto divide-y divide-[#ffe0b2]/10 border-b md:border-b-0 md:border-r border-[#ffe0b2]/14 bg-[#13100e] p-2">
            {MISSION_CATALOG.map((m) => {
              const isSel = m.id === selected.id;
              const isDone = completedSet.has(m.id);
              const isLive = activeMissionId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left flex items-start gap-3 px-3 py-3 rounded-lg my-0.5 transition-colors cursor-pointer border ${
                    isSel
                      ? 'bg-[#231d17] border-[#ffd24c]/45'
                      : 'bg-transparent border-transparent hover:bg-[#1b1613]'
                  }`}
                >
                  <div
                    className={`mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                      isDone
                        ? 'bg-[#0f3d29] border-[#4ade80]/50 text-[#4ade80]'
                        : isSel
                        ? 'bg-[#362614] border-[#fbbf24]/55 text-[#ffd24c]'
                        : 'bg-[#1f1a16] border-[#ffe0b2]/16 text-[#d6c9b8]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <MissionIcon id={m.id} className="w-4 h-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num uppercase tracking-wider text-[#b8a894]">
                      <span className="truncate">
                        {m.code} · {m.zone}
                      </span>
                      {isLive && (
                        <span className="text-[#38bdf8] font-bold shrink-0">ACTIVE</span>
                      )}
                      {!isLive && isDone && (
                        <span className="text-[#4ade80] font-semibold shrink-0">CLEARED</span>
                      )}
                    </div>
                    <div className="font-display text-sm font-bold text-[#fff5e4] leading-snug mt-0.5 truncate">
                      {m.title}
                    </div>
                    <div className="text-[11px] font-mono-num text-[#e6d5be] mt-1">
                      <span className="text-[#ffd24c] font-semibold">
                        ৳{m.rewardTaka.toLocaleString()}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#ffe0b2]/35">
                        ·
                      </span>
                      <span className="text-[#c084fc] font-semibold">
                        +{m.rewardRespect} REP
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#ffe0b2]/35">
                        ·
                      </span>
                      <span className="text-[#a89985]">{m.category}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Detailed Cinematic Briefing Panel */}
          <div className="flex flex-col justify-between p-4 sm:p-6 bg-[#100d0b] overflow-y-auto">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#ffd24c]">
                {selected.code} · {selected.zone}
                {selected.forceNight ? ' · Night Op' : ''}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#fff5e4] mt-1 leading-tight">
                {selected.title}
              </h3>
              <p className="text-xs text-[#cbbca8] mt-1">{selected.bn}</p>

              <p className="text-xs sm:text-sm text-[#e8dbc9] leading-relaxed mt-4">
                {selected.briefing}
              </p>

              {/* 3-Stage Operation Breakdown */}
              <div className="mt-5 pt-4 border-t border-[#ffe0b2]/12">
                <div className="text-[11px] font-mono-num uppercase tracking-wider text-[#a89985] mb-2.5">
                  Mission Objectives
                </div>
                <ol className="space-y-2">
                  {selected.stages.map((st, idx) => (
                    <li key={st} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#f2e6d5]">
                      <span className="font-mono-num text-[11px] font-bold text-[#ffd24c] mt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Unboxed Payout Figures */}
              <div className="mt-5 pt-4 border-t border-[#ffe0b2]/12 flex items-center gap-6 font-mono-num">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#a89985]">
                    Cash Payout
                  </div>
                  <div className="text-lg font-bold text-[#ffd24c]">
                    ৳{selected.rewardTaka.toLocaleString()}
                  </div>
                </div>
                <div className="h-7 w-px bg-[#ffe0b2]/14" aria-hidden="true" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#a89985] flex items-center gap-1">
                    <Award className="w-3 h-3 text-[#c084fc]" />
                    <span>Respect</span>
                  </div>
                  <div className="text-lg font-bold text-[#c084fc]">
                    +{selected.rewardRespect} REP
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onLaunch(selected.id);
                  onClose();
                }}
                className="flex-1 px-4 py-3 rounded-lg bg-[#d97706] hover:bg-[#ea840c] border border-[#fde68a]/65 text-[#fffbeb] font-display font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors shadow-lg focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {isSelectedActive
                    ? 'Restart Mission'
                    : isSelectedDone
                    ? 'Replay Mission'
                    : 'Launch Mission'}
                </span>
              </button>

              {isSelectedActive && (
                <button
                  type="button"
                  onClick={() => {
                    onAbortActive();
                    onClose();
                  }}
                  className="px-3.5 py-3 rounded-lg bg-[#2a1d1c] hover:bg-[#3f2220] border border-[#fca5a5]/35 text-[#fecaca] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  Abort
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
