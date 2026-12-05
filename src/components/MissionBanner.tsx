import { ArrowRight, Award, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { MISSION_CATALOG } from '../game/missions';
import type { MissionBannerState, MissionId } from '../game/types';

interface MissionBannerProps {
  banner: MissionBannerState | null;
  onDismiss: () => void;
  onRetry: (id: MissionId) => void;
  onNextMission: (id: MissionId) => void;
}

export function MissionBanner({
  banner,
  onDismiss,
  onRetry,
  onNextMission,
}: MissionBannerProps) {
  if (!banner) return null;

  // 1. Widescreen Letterbox Cinematic Intro Banner
  if (banner.kind === 'intro') {
    return (
      <div
        role="status"
        aria-live="assertive"
        onClick={onDismiss}
        className="fixed inset-0 z-40 flex flex-col justify-between pointer-events-auto cursor-pointer select-none"
      >
        {/* Top Letterbox Cinema Bar */}
        <div className="w-full h-14 sm:h-16 bg-[#070606]/95 border-b border-[#ffe0b2]/16 flex items-center justify-between px-5 sm:px-8">
          <span className="font-mono-num text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#ffd24c] font-semibold">
            {banner.code} · {banner.zone}
          </span>
          <span className="text-[11px] font-mono-num text-[#cbbca8]/80">
            Tap or press Space to skip
          </span>
        </div>

        {/* Center Title Card (clean subtle dark band so sweeping 3D camera shines through!) */}
        <div className="px-4 sm:px-8 py-6 bg-[#090807]/74 border-y border-[#ffe0b2]/18 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#fff7e8] leading-tight">
              {banner.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#ffd24c] mt-1 font-medium">{banner.bn}</p>
            <p className="text-xs sm:text-sm text-[#e8dbc9] mt-2.5 leading-relaxed">
              {banner.subtitle}
            </p>
            {banner.rewardTaka && (
              <div className="mt-3 font-mono-num text-xs text-[#f8f1e7] flex items-center justify-center gap-3">
                <span className="text-[#ffd24c] font-bold">
                  Reward: ৳{banner.rewardTaka.toLocaleString()}
                </span>
                <span aria-hidden="true" className="text-[#ffe0b2]/35">
                  ·
                </span>
                <span className="text-[#c084fc] font-bold">
                  +{banner.rewardRespect} REP
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Letterbox Cinema Bar */}
        <div className="w-full h-14 sm:h-16 bg-[#070606]/95 border-t border-[#ffe0b2]/16 flex items-center justify-center">
          <span className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-[#e5d6c3]/80">
            Establishing Scene · Live Operation
          </span>
        </div>
      </div>
    );
  }

  // 2. Mission Complete / Failed Debrief Card
  const isWin = banner.kind === 'complete';
  const curIdx = MISSION_CATALOG.findIndex((m) => m.id === banner.missionId);
  const nextMission =
    curIdx >= 0 ? MISSION_CATALOG[(curIdx + 1) % MISSION_CATALOG.length] : MISSION_CATALOG[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isWin ? 'Mission Complete' : 'Mission Failed'}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070606]/78"
    >
      <div
        className={`w-full max-w-md rounded-xl bg-[#13100e] border shadow-2xl p-6 text-center ${
          isWin ? 'border-[#ffd24c]/55' : 'border-[#ef4444]/55'
        }`}
      >
        <div
          className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center border ${
            isWin
              ? 'bg-[#2f230e] border-[#ffd24c]/60 text-[#ffd24c]'
              : 'bg-[#2e1212] border-[#ef4444]/60 text-[#f87171]'
          }`}
        >
          {isWin ? <Trophy className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
        </div>

        <div
          className={`mt-3 font-mono-num text-[11px] uppercase tracking-[0.2em] font-bold ${
            isWin ? 'text-[#4ade80]' : 'text-[#f87171]'
          }`}
        >
          {banner.code}
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#fff5e4] mt-1 leading-tight">
          {banner.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#e0d2bf] mt-2 leading-relaxed">{banner.subtitle}</p>

        {isWin && banner.rewardTaka !== undefined && (
          <div className="mt-5 py-3 px-4 rounded-lg bg-[#1b1612] border border-[#ffe0b2]/16">
            <div className="flex items-center justify-center gap-5 font-mono-num">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#b5a592]">Cash Earned</div>
                <div className="text-xl font-extrabold text-[#ffd24c]">
                  +৳{banner.rewardTaka.toLocaleString()}
                </div>
              </div>
              <div className="h-8 w-px bg-[#ffe0b2]/16" aria-hidden="true" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#b5a592] flex items-center justify-center gap-1">
                  <Award className="w-3 h-3 text-[#c084fc]" />
                  <span>Respect</span>
                </div>
                <div className="text-xl font-extrabold text-[#c084fc]">
                  +{banner.rewardRespect} REP
                </div>
              </div>
            </div>
            {banner.bonusText && (
              <div className="mt-2 text-[11px] font-mono-num text-[#6ee7b7] font-semibold">
                {banner.bonusText}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-2.5">
          {isWin ? (
            <button
              type="button"
              onClick={() => onNextMission(nextMission.id)}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#d97706] hover:bg-[#ea840c] border border-[#fde68a]/65 text-[#fffbeb] font-semibold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <span>Next Mission</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRetry(banner.missionId)}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#dc2626] hover:bg-[#ef4444] border border-[#fecaca]/55 text-white font-semibold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Mission</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDismiss}
            className="px-4 py-2.5 rounded-lg bg-[#241f1c] hover:bg-[#332b26] border border-[#ffe0b2]/18 text-[#f5ebdc] text-sm font-medium whitespace-nowrap cursor-pointer transition-colors"
          >
            Free Roam
          </button>
        </div>
      </div>
    </div>
  );
}
