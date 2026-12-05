import { CheckCircle2, Gavel, Scale, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveCaseRecord, LegalVenueDef } from '../game/types';

interface LegalModalProps {
  venue: LegalVenueDef | null;
  onClose: () => void;
  taka: number;
  activeCases: ActiveCaseRecord[];
  onPayBail: (venueId: 'court_bail' | 'thana_bail') => { ok: boolean; message: string };
}

export function LegalModal({
  venue,
  onClose,
  taka,
  activeCases,
  onPayBail,
}: LegalModalProps) {
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  if (!venue) return null;

  const isCourt = venue.id === 'court_bail';
  const rawTotal = activeCases.reduce((sum, c) => sum + c.bailFee, 0);
  const finalFee = Math.round(rawTotal * (1 - venue.discountPct / 100));
  const saved = rawTotal - finalFee;
  const canPay = activeCases.length > 0 && taka >= finalFee;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${venue.name} Bail and Case Clearance Desk`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0b0907]/86"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-[520px] rounded-xl bg-[#15120f] border shadow-2xl overflow-hidden text-[#f8f1e7] ${
          isCourt ? 'border-[#facc15]/45' : 'border-[#60a5fa]/45'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className={`flex items-center justify-between gap-3 px-5 py-3.5 border-b ${
            isCourt
              ? 'bg-[#291a09] border-[#facc15]/25'
              : 'bg-[#0f223d] border-[#60a5fa]/25'
          }`}
        >
          <div className="min-w-0">
            <div
              className={`flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider font-semibold ${
                isCourt ? 'text-[#facc15]' : 'text-[#60a5fa]'
              }`}
            >
              {isCourt ? <Scale className="w-3.5 h-3.5" /> : <Gavel className="w-3.5 h-3.5" />}
              <span>{isCourt ? 'District Court Bail Bench' : 'Police Station Legal Desk'}</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#fff8e7] truncate mt-0.5">
              {venue.name}
            </h2>
            <p className="text-xs text-[#cbbca8]">
              {venue.bn} · {venue.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal desk"
            className="p-2 rounded-lg bg-[#241e1a] hover:bg-[#332b24] border border-white/15 text-[#f5ebdc] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#1d1814] border border-[#ffe0b2]/16 text-xs">
            <span className="text-[#cbbca8]">
              Active Cases (মামলা):{' '}
              <strong className={activeCases.length > 0 ? 'text-[#f87171]' : 'text-[#4ade80]'}>
                {activeCases.length}
              </strong>
            </span>
            <span className="font-mono-num font-bold text-[#ffd24c]">
              Wallet: ৳ {taka.toLocaleString()}
            </span>
          </div>

          {activeCases.length === 0 ? (
            <div className="py-6 px-4 text-center rounded-lg bg-[#0d2219] border border-[#34d399]/30 space-y-1.5">
              <CheckCircle2 className="w-8 h-8 text-[#34d399] mx-auto" />
              <div className="font-display text-base font-bold text-[#ecfdf5]">
                Clean Legal Record
              </div>
              <p className="text-xs text-[#a7f3d0]">
                You have no pending cases (মামলা) in Narayanganj District. Drive safely!
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
              {activeCases.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-[#201614] border border-[#f87171]/30 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-[#f87171] font-semibold">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {c.caseNumber} · {c.starsAtArrest}★ ({c.forceName})
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[#fff5e4] mt-0.5">{c.charge}</div>
                    <div className="text-[11px] text-[#cbbca8]">{c.chargeBn}</div>
                  </div>
                  <div className="text-right font-mono-num text-sm font-bold text-[#ffd24c] shrink-0">
                    ৳{c.bailFee.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeCases.length > 0 && saved > 0 && (
            <div className="px-3 py-2 rounded-lg bg-[#261d09] border border-[#facc15]/35 text-xs text-[#fef08a] flex items-center justify-between">
              <span>Advocate Black-Coat Defense Discount ({venue.discountPct}%)</span>
              <span className="font-mono-num font-bold">-৳{saved.toLocaleString()}</span>
            </div>
          )}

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

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-[#26201b] hover:bg-[#332b24] border border-[#ffe0b2]/18 text-xs font-medium text-[#f5ebdc] cursor-pointer"
            >
              Close
            </button>
            {activeCases.length > 0 && (
              <button
                type="button"
                disabled={!canPay}
                onClick={() => {
                  const res = onPayBail(venue.id);
                  setFeedback({ text: res.message, ok: res.ok });
                }}
                className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition-colors ${
                  canPay
                    ? isCourt
                      ? 'bg-[#ca8a04] hover:bg-[#eab308] border-[#fef08a] text-[#14110f] cursor-pointer'
                      : 'bg-[#1d4ed8] hover:bg-[#2563eb] border-[#93c5fd] text-white cursor-pointer'
                    : 'bg-[#241f1c] border-[#443a33] text-[#8d8072] cursor-not-allowed'
                }`}
              >
                <Gavel className="w-4 h-4" />
                <span>
                  Pay Bail &amp; Clear All · ৳{finalFee.toLocaleString()} (+{venue.bonusRespect} REP)
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
