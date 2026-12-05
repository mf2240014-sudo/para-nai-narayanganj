import { Check, MapPin, Navigation, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { UPAZILA_LIST, type LandmarkDef, type UpazilaId } from '../game/types';
import { DISTRICT_LANDMARKS } from '../game/world';

interface GpsMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTeleport: (landmarkId: string) => void;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  currentUpazila: UpazilaId;
  collectedIds: string[];
}

const UPAZILA_COLORS: Record<UpazilaId, string> = UPAZILA_LIST.reduce(
  (acc, u) => {
    acc[u.id] = u.color;
    return acc;
  },
  {} as Record<UpazilaId, string>
);

const SHORT_LABELS: Record<UpazilaId, string> = {
  sadar: 'Sadar',
  bandar: 'Bandar',
  sonargaon: 'Sonargaon',
  rupganj: 'Rupganj',
  araihazar: 'Araihazar',
};

function formatDist(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export function GpsMapModal({
  isOpen,
  onClose,
  onTeleport,
  playerX,
  playerZ,
  playerYaw,
  currentUpazila,
  collectedIds,
}: GpsMapModalProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | UpazilaId>('all');
  const [selectedId, setSelectedId] = useState<string>('chashara_mor');

  const collectedSet = useMemo(() => new Set(collectedIds), [collectedIds]);

  const filteredLandmarks = useMemo(() => {
    const items =
      activeFilter === 'all'
        ? DISTRICT_LANDMARKS
        : DISTRICT_LANDMARKS.filter((lm) => lm.upazila === activeFilter);
    return items.map((lm) => ({
      lm,
      dist: Math.hypot(lm.x - playerX, lm.z - playerZ),
      visited: lm.kind === 'chaa' ? false : collectedSet.has(lm.id),
    }));
  }, [activeFilter, playerX, playerZ, collectedSet]);

  const selectedLandmark: LandmarkDef = useMemo(() => {
    return DISTRICT_LANDMARKS.find((l) => l.id === selectedId) ?? DISTRICT_LANDMARKS[0];
  }, [selectedId]);

  if (!isOpen) return null;

  // Player heading angle in SVG coordinates (+X right, +Z down; local +Z world forward = (sin(yaw), cos(yaw)))
  const playerAngleDeg = (Math.atan2(Math.cos(playerYaw), Math.sin(playerYaw)) * 180) / Math.PI;
  const selectedDist = Math.hypot(selectedLandmark.x - playerX, selectedLandmark.z - playerZ);

  const handleGo = (id: string) => {
    onTeleport(id);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Narayanganj District GPS and Fast Travel Map"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-[#0b0908]/84"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1040px] max-h-[90vh] flex flex-col rounded-xl bg-[#13100e] border border-[#ffe0b2]/24 shadow-2xl overflow-hidden text-[#f8f1e7]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 border-b border-[#ffe0b2]/14 bg-[#191512]">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#fff5e4] truncate">
              Narayanganj District GPS Map
            </h2>
            <p className="text-[11px] sm:text-xs text-[#cbbca8] truncate">
              5 Upazilas · Select any landmark to teleport or drive across bridges & ferries
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close GPS Map"
            className="p-2 rounded-lg bg-[#251f1b] hover:bg-[#332b26] border border-[#ffe0b2]/18 text-[#f5ebdc] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Body: 2-Column Interactive Map + Upazila Directory */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1.18fr_1fr] overflow-hidden">
          {/* Left Column: Interactive SVG District Map */}
          <div className="flex flex-col border-b lg:border-b-0 lg:border-r border-[#ffe0b2]/14 bg-[#100e0c] p-3 sm:p-4 min-h-[250px]">
            <div className="relative flex-1 min-h-[210px] sm:min-h-[320px] rounded-lg overflow-hidden border border-[#ffe0b2]/16 bg-[#172126]">
              <svg
                viewBox="-145 -312 560 555"
                className="w-full h-full block select-none"
                role="img"
                aria-label="Interactive map of Narayanganj five Upazilas"
              >
                {/* West Bank Land (Rupganj + Sadar & Fatullah) */}
                <rect x="-145" y="-312" width="223" height="555" fill="#232820" />
                {/* Subtle Upazila tint bands */}
                <rect x="-145" y="-312" width="223" height="230" fill="#1f2833" opacity="0.55" />
                <rect x="-145" y="-82" width="223" height="325" fill="#2e271f" opacity="0.52" />

                {/* East Bank Land (Araihazar + Bandar + Sonargaon) */}
                <rect x="128" y="-312" width="157" height="555" fill="#222a21" />
                <rect x="128" y="-312" width="157" height="240" fill="#1c2f24" opacity="0.65" />
                <rect x="128" y="22" width="58" height="221" fill="#30212a" opacity="0.48" />
                <rect x="186" y="-72" width="99" height="315" fill="#302220" opacity="0.45" />

                {/* Shitalakshya River */}
                <rect x="78" y="-312" width="50" height="555" fill="#134e63" />
                <line x1="103" y1="-312" x2="103" y2="243" stroke="#1e6f8c" strokeWidth="2" strokeDasharray="10 14" opacity="0.45" />

                {/* Meghna River */}
                <rect x="285" y="-312" width="130" height="555" fill="#104559" />
                <line x1="378" y1="-312" x2="378" y2="243" stroke="#1c6884" strokeWidth="2" strokeDasharray="12 16" opacity="0.35" />

                {/* Mayadip Island */}
                <circle cx="342" cy="162" r="31" fill="#bfa376" />
                <circle cx="342" cy="162" r="24" fill="#2a6849" />

                {/* Highway & District Road Network */}
                <g strokeLinecap="round" fill="none">
                  {/* North-South Rupganj 4-lane Expressway & Sadar Spine */}
                  <line x1="0" y1="-282" x2="0" y2="212" stroke="#5b5955" strokeWidth="10" />
                  <line x1="0" y1="-282" x2="0" y2="212" stroke="#d4af37" strokeWidth="1.2" strokeDasharray="6 6" />
                  {/* Main East-West Highway (Chashara -> Bridge -> Sonargaon) */}
                  <line x1="-112" y1="0" x2="262" y2="0" stroke="#5b5955" strokeWidth="8.5" />
                  {/* North East-West Highway (Rupganj -> Bridge -> Araihazar -> Bishnandi) */}
                  <line x1="-88" y1="-178" x2="280" y2="-178" stroke="#54534f" strokeWidth="7.5" />
                  {/* Sadar side road to Station / Ghat */}
                  <line x1="-90" y1="68" x2="74" y2="68" stroke="#4c4b47" strokeWidth="5.5" />
                  <line x1="-74" y1="-22" x2="-74" y2="68" stroke="#4c4b47" strokeWidth="4.5" />
                  {/* Bandar & Sabdi River Road */}
                  <line x1="152" y1="0" x2="152" y2="195" stroke="#4f4e4a" strokeWidth="6" />
                  <line x1="132" y1="68" x2="255" y2="68" stroke="#4c4b47" strokeWidth="5.5" />
                  {/* Sonargaon–Araihazar Connector & Mayadip Jetty spur */}
                  <line x1="202" y1="-178" x2="202" y2="162" stroke="#52514d" strokeWidth="6.5" />
                  <line x1="242" y1="0" x2="242" y2="162" stroke="#4c4b47" strokeWidth="5" />
                  <line x1="152" y1="162" x2="282" y2="162" stroke="#4c4b47" strokeWidth="5.5" />
                  {/* Zinda Park, Link Road, Fatullah Thana, RAB-11 & BGB spurs */}
                  <line x1="-44" y1="-242" x2="0" y2="-242" stroke="#4a4945" strokeWidth="4.5" />
                  <line x1="-98" y1="-70" x2="0" y2="-70" stroke="#5a606c" strokeWidth="6" />
                  <line x1="0" y1="-114" x2="34" y2="-114" stroke="#4f544a" strokeWidth="5" />
                  <line x1="-38" y1="128" x2="34" y2="128" stroke="#4a4945" strokeWidth="5" />
                  <line x1="0" y1="154" x2="27" y2="154" stroke="#4a4945" strokeWidth="4.5" />
                  <line x1="-36" y1="186" x2="48" y2="186" stroke="#4a4945" strokeWidth="5.5" />
                </g>

                {/* Two Red Arched Shitalakshya Bridges */}
                <g>
                  <rect x="64" y="-6.5" width="78" height="13" rx="2" fill="#dc4545" stroke="#fecaca" strokeWidth="1" />
                  <rect x="64" y="-184.5" width="78" height="13" rx="2" fill="#dc4545" stroke="#fecaca" strokeWidth="1" />
                </g>

                {/* Dashed Cyan Ferry & Speedboat Crossings */}
                <g stroke="#38bdf8" strokeWidth="2.8" strokeDasharray="5 4" fill="none">
                  <line x1="74" y1="68" x2="132" y2="68" />
                  <line x1="282" y1="162" x2="314" y2="162" />
                  <line x1="280" y1="-178" x2="362" y2="-178" />
                </g>

                {/* River Name Labels */}
                <text
                  x="103"
                  y="-76"
                  textAnchor="middle"
                  fill="#7dd3fc"
                  opacity="0.72"
                  fontSize="10"
                  fontWeight="600"
                  letterSpacing="2.2"
                  transform="rotate(-90 103 -76)"
                >
                  SHITALAKSHYA
                </text>
                <text
                  x="336"
                  y="-46"
                  textAnchor="middle"
                  fill="#7dd3fc"
                  opacity="0.62"
                  fontSize="11"
                  fontWeight="600"
                  letterSpacing="3"
                  transform="rotate(-90 336 -46)"
                >
                  MEGHNA
                </text>

                {/* Upazila Zone Labels */}
                <g fontSize="13" fontWeight="700" letterSpacing="1.2" opacity="0.46">
                  <text x="-66" y="-282" fill="#93c5fd">RUPGANJ</text>
                  <text x="150" y="-282" fill="#6ee7b7">ARAIHAZAR</text>
                  <text x="-126" y="218" fill="#fcd34d">SADAR & FATULLAH</text>
                  <text x="134" y="218" fill="#f9a8d4">BANDAR</text>
                  <text x="200" y="-36" fill="#fca5a5">SONARGAON</text>
                </g>

                {/* Subtle Landmark Pins */}
                {DISTRICT_LANDMARKS.map((lm) => {
                  const isDimmed = activeFilter !== 'all' && lm.upazila !== activeFilter;
                  const isSelected = lm.id === selectedLandmark.id;
                  const isVisited = lm.kind !== 'chaa' && collectedSet.has(lm.id);
                  const col =
                    lm.kind === 'chaa'
                      ? '#ff9f2e'
                      : lm.kind === 'garage'
                      ? '#06b6d4'
                      : lm.kind === 'civic'
                      ? '#facc15'
                      : UPAZILA_COLORS[lm.upazila];

                  return (
                    <g
                      key={lm.id}
                      transform={`translate(${lm.x}, ${lm.z})`}
                      className="cursor-pointer"
                      opacity={isDimmed ? 0.25 : 1}
                      onClick={() => setSelectedId(lm.id)}
                      onDoubleClick={() => handleGo(lm.id)}
                    >
                      <title>{`${lm.name} (${lm.bn}) — Click to preview, double-click to teleport`}</title>
                      {/* Generous invisible hit area for mobile fingers */}
                      <circle r="15" fill="transparent" />
                      {isSelected && (
                        <circle
                          r="12"
                          fill={col}
                          fillOpacity="0.22"
                          stroke="#fff8e7"
                          strokeWidth="2"
                        />
                      )}
                      <circle
                        r={isSelected ? 7.2 : lm.kind === 'chaa' ? 6.2 : 5.4}
                        fill={isVisited ? '#16a34a' : col}
                        stroke="#13100e"
                        strokeWidth="1.8"
                      />
                    </g>
                  );
                })}

                {/* Live Player Heading Marker */}
                <g transform={`translate(${playerX}, ${playerZ}) rotate(${playerAngleDeg})`}>
                  <circle r="10.5" fill="#ffffff" fillOpacity="0.16" />
                  <polygon
                    points="10,0 -6.5,-6 -3.5,0 -6.5,6"
                    fill="#ffffff"
                    stroke="#13100e"
                    strokeWidth="1.8"
                  />
                </g>
              </svg>

              <span
                aria-hidden="true"
                className="absolute top-2 right-2.5 text-[10px] font-mono-num font-bold text-[#fff5e4]/75 bg-[#13100e]/75 px-1.5 py-0.5 rounded border border-[#ffe0b2]/18"
              >
                N ↑
              </span>
            </div>

            {/* Selected Pin Quick-Teleport Bar */}
            <div className="mt-3 flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#1a1512] border border-[#ffe0b2]/18">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: UPAZILA_COLORS[selectedLandmark.upazila] }}
                  />
                  <span className="font-display text-sm font-bold text-[#fff5e4] truncate">
                    {selectedLandmark.name}
                  </span>
                </div>
                <div className="text-[11px] text-[#cbbca8] truncate mt-0.5">
                  {selectedLandmark.bn} · {formatDist(selectedDist)} away
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleGo(selectedLandmark.id)}
                className="px-3.5 py-2 rounded-lg bg-[#d97706] hover:bg-[#e58410] border border-[#fde68a]/60 text-[#fffbeb] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#ffd24c]"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Teleport</span>
              </button>
            </div>

            {/* Simple unboxed map key */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#b9aa96]">
              <span>You: White arrow</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#f87171]">Bridges</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#38bdf8]">Ferries</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#22d3ee]">Garages</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#facc15]">Civic / Security</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#4ade80]">Visited</span>
            </div>
          </div>

          {/* Right Column: Upazila Filter Tabs & Landmark List */}
          <div className="flex flex-col min-h-0 overflow-hidden bg-[#14110f]">
            {/* Functional Segmented Upazila Filter Bar */}
            <div
              role="tablist"
              aria-label="Filter by Upazila"
              className="flex items-center gap-1 px-3 py-2.5 border-b border-[#ffe0b2]/12 overflow-x-auto bg-[#181411]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'all'}
                onClick={() => setActiveFilter('all')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  activeFilter === 'all'
                    ? 'bg-[#362c22] border-[#ffd24c]/55 text-[#fff5e4]'
                    : 'bg-transparent border-transparent text-[#cbbca8] hover:text-white hover:bg-[#241f1b]'
                }`}
              >
                All ({DISTRICT_LANDMARKS.length})
              </button>
              {UPAZILA_LIST.map((u) => {
                const active = activeFilter === u.id;
                const isHere = currentUpazila === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(u.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#2c251f] border-[#ffe0b2]/45 text-[#fff5e4]'
                        : 'bg-transparent border-transparent text-[#cbbca8] hover:text-white hover:bg-[#241f1b]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: u.color }}
                    />
                    <span>{SHORT_LABELS[u.id]}</span>
                    {isHere && <span className="text-[10px] text-[#ffd24c]">•</span>}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Landmarks Directory */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#ffe0b2]/8 px-2 py-1">
              {filteredLandmarks.map(({ lm, dist, visited }) => {
                const isSelected = lm.id === selectedLandmark.id;
                const col =
                  lm.kind === 'chaa'
                    ? '#ff9f2e'
                    : lm.kind === 'garage'
                    ? '#06b6d4'
                    : lm.kind === 'civic'
                    ? '#facc15'
                    : UPAZILA_COLORS[lm.upazila];

                return (
                  <div
                    key={lm.id}
                    onMouseEnter={() => setSelectedId(lm.id)}
                    onClick={() => setSelectedId(lm.id)}
                    className={`flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-lg my-0.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#241e19]' : 'hover:bg-[#1c1714]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="mt-1 w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: visited ? '#22c55e' : col }}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-[#fff5e4] truncate">
                            {lm.name}
                          </span>
                          {visited && (
                            <Check
                              className="w-3.5 h-3.5 text-[#4ade80] shrink-0"
                              aria-label="Visited"
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-[#c7b8a3] truncate">
                          {lm.bn} · {lm.subtitle}
                        </div>
                        <div className="text-[11px] font-mono-num text-[#9f917e] mt-0.5">
                          {SHORT_LABELS[lm.upazila]} · {formatDist(dist)}
                          {lm.kind !== 'chaa' && !visited ? ` · +৳${lm.taka}` : ''}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGo(lm.id);
                      }}
                      className="px-2.5 py-1.5 rounded-md bg-[#2a231e] hover:bg-[#d97706] border border-[#ffe0b2]/18 hover:border-[#fde68a]/60 text-[#f5ebdc] hover:text-[#fffbeb] text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Go</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
